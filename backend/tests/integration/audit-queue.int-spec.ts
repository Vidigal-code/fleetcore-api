import { ConfigService } from '@nestjs/config';
import {
  connect,
  type Channel,
  type ChannelModel,
  type GetMessage,
} from 'amqplib';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { MessagingService } from '../../src/modules/messaging/messaging.service';
import { AuditService } from '../../src/modules/audit/audit.service';
import { AuditEventsConsumer } from '../../src/modules/audit/consumers/audit-events.consumer';
import { AuditWriterService } from '../../src/modules/audit/audit-writer.service';

const TEST_TIMEOUT_MS = 10000;
const entry = {
  eventId: 'event-1',
  action: 'vehicle.created',
  entity: 'vehicle',
  entityId: 'v-1',
  actor: 'aivacol',
};

function unavailableMongo(): Error {
  const error = new Error('Database unavailable');
  error.name = 'MongoNetworkError';
  return error;
}

async function eventually(
  assertion: () => Promise<void> | void,
): Promise<void> {
  const deadline = Date.now() + TEST_TIMEOUT_MS;
  for (;;) {
    try {
      await assertion();
      return;
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      await delay(20);
    }
  }
}

describe('RabbitMQ quorum audit queue', () => {
  let connection: ChannelModel;
  let channel: Channel;
  let messaging: MessagingService;
  let consumer: AuditEventsConsumer;
  let audit: AuditService;
  let queue: string;
  const persist = jest.fn<Promise<void>, [unknown, unknown]>();

  beforeAll(async () => {
    connection = await connect(process.env.RABBITMQ_URL!);
    channel = await connection.createChannel();
  });
  beforeEach(() => {
    persist.mockReset().mockResolvedValue(undefined);
    queue = `fleetcore.audit.test.${randomUUID()}`;
    const config = new ConfigService({
      messaging: {
        url: process.env.RABBITMQ_URL,
        auditQueue: queue,
        maxAttempts: 3,
        retryDelayMs: 20,
        retryMaxDelayMs: 60,
        workerConcurrency: 1,
        publishTimeoutMs: 2000,
        heartbeatSeconds: 5,
        reconnectSeconds: 1,
      },
    });
    messaging = new MessagingService(config);
    consumer = new AuditEventsConsumer(
      { persist } as unknown as AuditWriterService,
      config,
      messaging,
    );
    audit = new AuditService(messaging);
  });
  afterEach(async () => {
    await consumer.onModuleDestroy();
    await messaging.onApplicationShutdown();
    await channel.deleteQueue(queue);
    await channel.deleteQueue(`${queue}.dlq`);
  });
  afterAll(async () => {
    await channel?.close();
    await connection?.close();
  });

  async function deadLetter(): Promise<GetMessage> {
    let message: GetMessage | false = false;
    await eventually(async () => {
      message = await channel.get(`${queue}.dlq`, { noAck: true });
      expect(message).not.toBe(false);
    });
    return message as unknown as GetMessage;
  }

  it('confirms durable admission before any MongoDB write', async () => {
    await audit.record(entry);
    expect(persist).not.toHaveBeenCalled();
    expect((await channel.checkQueue(queue)).messageCount).toBe(1);
    await consumer.onApplicationBootstrap();
    await eventually(() => {
      expect(persist).toHaveBeenCalledTimes(1);
    });
  });

  it('rejects a confirmed publication when RabbitMQ returns it as unroutable', async () => {
    await audit.record(entry);
    await channel.deleteQueue(queue);
    await expect(
      audit.record({ ...entry, eventId: 'unroutable' }),
    ).rejects.toThrow('Audit message was not routed');
  });

  it('redelivers a message when a consumer disconnects before acknowledgement', async () => {
    await audit.record(entry);
    const interrupted = await connection.createChannel();
    await new Promise<void>((resolve, reject) => {
      void interrupted
        .consume(
          queue,
          (message) => {
            if (message) resolve();
          },
          { noAck: false },
        )
        .catch(reject);
    });
    await interrupted.close();
    await consumer.onApplicationBootstrap();
    await eventually(() => {
      expect(persist).toHaveBeenCalledTimes(1);
    });
    expect(persist).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: entry.eventId }),
      expect.objectContaining({ sourceQueue: queue }),
    );
  });

  it('retries transient failures and acknowledges successful persistence', async () => {
    persist
      .mockRejectedValueOnce(unavailableMongo())
      .mockRejectedValueOnce(unavailableMongo());
    await consumer.onApplicationBootstrap();
    await audit.record(entry);
    await eventually(() => {
      expect(persist).toHaveBeenCalledTimes(3);
    });
    expect((await channel.checkQueue(`${queue}.dlq`)).messageCount).toBe(0);
  });

  it('moves exhausted messages to the DLQ after exactly the configured attempts', async () => {
    persist.mockRejectedValue(unavailableMongo());
    await consumer.onApplicationBootstrap();
    await audit.record(entry);
    const message = await deadLetter();
    expect(JSON.parse(message.content.toString())).toMatchObject({
      eventId: entry.eventId,
    });
    expect(persist).toHaveBeenCalledTimes(3);
  });

  it('dead-letters permanent failures without retry', async () => {
    persist.mockRejectedValue(new Error('Permanent failure'));
    await consumer.onApplicationBootstrap();
    await audit.record(entry);
    await deadLetter();
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it.each(['{', JSON.stringify({ action: 'invalid' })])(
    'dead-letters malformed input without persistence: %s',
    async (payload) => {
      await consumer.onApplicationBootstrap();
      channel.sendToQueue(queue, Buffer.from(payload), { persistent: true });
      await deadLetter();
      expect(persist).not.toHaveBeenCalled();
    },
  );

  it('waits for an in-flight persistence before stopping the worker', async () => {
    let complete!: () => void;
    persist.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        complete = resolve;
      }),
    );
    await consumer.onApplicationBootstrap();
    await audit.record(entry);
    await eventually(() => {
      expect(persist).toHaveBeenCalledTimes(1);
    });
    let stopped = false;
    const stopping = consumer.onModuleDestroy().then(() => {
      stopped = true;
    });
    await delay(30);
    expect(stopped).toBe(false);
    complete();
    await stopping;
    expect(stopped).toBe(true);
  });
});
