import { ConfigService } from '@nestjs/config';
import type { ConsumeMessage } from 'amqplib';
import { mongo } from 'mongoose';
import { AuditEventsConsumer } from '../../../src/modules/audit/consumers/audit-events.consumer';
import { AuditWriterService } from '../../../src/modules/audit/audit-writer.service';
import { MessagingService } from '../../../src/modules/messaging/messaging.service';

const entry = {
  action: 'vehicle.created',
  entity: 'vehicle',
  entityId: 'v-1',
  actor: 'aivacol',
  eventId: 'event-1',
  occurredAt: '2026-01-01T00:00:00.000Z',
};

function delivery(content: string): ConsumeMessage {
  return {
    content: Buffer.from(content),
    properties: { headers: { 'x-delivery-count': 2 } },
  } as unknown as ConsumeMessage;
}

describe('AuditEventsConsumer', () => {
  const persist = jest.fn<Promise<void>, [unknown, unknown]>();
  const channel = { ack: jest.fn(), reject: jest.fn() };
  let consumer: AuditEventsConsumer;
  beforeEach(() => {
    persist.mockReset().mockResolvedValue(undefined);
    channel.ack.mockClear();
    channel.reject.mockClear();
    consumer = new AuditEventsConsumer(
      { persist } as unknown as AuditWriterService,
      new ConfigService({ messaging: { auditQueue: 'audit' } }),
      {} as MessagingService,
    );
  });

  it.each(['{', JSON.stringify({ action: 'invalid' })])(
    'rejects malformed payloads without persistence: %s',
    async (content) => {
      const message = delivery(content);
      await consumer.process(message, channel);
      expect(channel.reject).toHaveBeenCalledWith(message, false);
      expect(persist).not.toHaveBeenCalled();
    },
  );

  it('acknowledges only after persistence completes', async () => {
    let complete!: () => void;
    persist.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        complete = resolve;
      }),
    );
    const message = delivery(JSON.stringify(entry));
    const processing = consumer.process(message, channel);
    expect(channel.ack).not.toHaveBeenCalled();
    complete();
    await processing;
    expect(channel.ack).toHaveBeenCalledWith(message);
    expect(persist).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: entry.eventId }),
      { sourceQueue: 'audit', retries: 2 },
    );
  });

  it.each([
    { phase: 'received', revision: 1 },
    { phase: 'completed', revision: 0 },
    { phase: 'aborted', revision: 0 },
  ])(
    'dead-letters a phase with an incompatible revision: %j',
    async (state) => {
      const message = delivery(JSON.stringify({ ...entry, ...state }));

      await consumer.process(message, channel);

      expect(persist).not.toHaveBeenCalled();
      expect(channel.reject).toHaveBeenCalledWith(message, false);
      expect(channel.ack).not.toHaveBeenCalled();
    },
  );

  it.each([
    { phase: 'received', revision: 0 },
    { phase: 'completed', revision: 1 },
    { phase: 'aborted', revision: 1 },
  ])('persists a phase with its matching revision: %j', async (state) => {
    const message = delivery(JSON.stringify({ ...entry, ...state }));

    await consumer.process(message, channel);

    expect(persist).toHaveBeenCalledWith(
      expect.objectContaining(state),
      expect.anything(),
    );
    expect(channel.ack).toHaveBeenCalledWith(message);
    expect(channel.reject).not.toHaveBeenCalled();
  });

  it('rejects permanent persistence errors directly to the dead-letter queue', async () => {
    persist.mockRejectedValueOnce(new Error('Invalid database operation'));
    const message = delivery(JSON.stringify(entry));
    await consumer.process(message, channel);
    expect(channel.reject).toHaveBeenCalledWith(message, false);
  });

  it.each(['MongoNetworkError', 'MongoServerSelectionError'])(
    'retries a transient %s using broker delivery accounting',
    async (name) => {
      const error = new Error('Unavailable');
      error.name = name;
      persist.mockRejectedValueOnce(error);
      const message = delivery(JSON.stringify(entry));
      await consumer.process(message, channel);
      expect(channel.reject).toHaveBeenCalledWith(message, true);
      expect(channel.ack).not.toHaveBeenCalled();
    },
  );

  it('retries a server error carrying RetryableWriteError', async () => {
    const error = new mongo.MongoServerError({
      message: 'Primary stepped down',
      code: 10107,
    });
    error.addErrorLabel('RetryableWriteError');
    persist.mockRejectedValueOnce(error);
    const message = delivery(JSON.stringify(entry));
    await consumer.process(message, channel);
    expect(channel.reject).toHaveBeenCalledWith(message, true);
  });
});
