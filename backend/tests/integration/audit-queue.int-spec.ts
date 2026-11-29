import { mongo } from 'mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { Queue, QueueEvents } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { MessagingModule } from '../../src/modules/messaging/messaging.module';
import { MessagingService } from '../../src/modules/messaging/messaging.service';
import { AuditService } from '../../src/modules/audit/audit.service';
import { AuditEventsConsumer } from '../../src/modules/audit/consumers/audit-events.consumer';
import { AuditWriterService } from '../../src/modules/audit/audit-writer.service';
import { AUDIT_QUEUE } from '../../src/modules/audit/audit.constants';

const TEST_TIMEOUT_MS = 10000;
const connection = {
  host: process.env.REDIS_HOST ?? '127.0.0.1',
  port: Number(process.env.REDIS_PORT ?? 6379),
};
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

describe('Redis audit queue integration', () => {
  let module: TestingModule;
  let queue: Queue;
  let events: QueueEvents;
  let consumer: AuditEventsConsumer;
  let audit: AuditService;
  const persist = jest.fn<Promise<void>, [unknown, unknown]>();

  beforeEach(async () => {
    persist.mockReset().mockResolvedValue(undefined);
    const queueName = `fleetcore.audit.test.${randomUUID()}`;
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              redis: connection,
              messaging: {
                auditQueue: queueName,
                maxAttempts: 3,
                retryDelayMs: 20,
                workerConcurrency: 1,
                completedRetention: 10,
              },
            }),
          ],
        }),
        MessagingModule,
      ],
    }).compile();
    queue = module.get<Queue>(AUDIT_QUEUE);
    await queue.waitUntilReady();
    events = new QueueEvents(queueName, { connection });
    await events.waitUntilReady();
    consumer = new AuditEventsConsumer(
      { persist } as unknown as AuditWriterService,
      module.get(ConfigService),
    );
    audit = new AuditService(module.get(MessagingService));
  });

  afterEach(async () => {
    await consumer.onModuleDestroy();
    await events.close();
    await queue.obliterate({ force: true });
    await module.close();
  });

  it('enqueues without a database write and deduplicates the same event', async () => {
    await audit.record(entry);
    await audit.record(entry);
    expect(persist).not.toHaveBeenCalled();
    expect(await queue.getWaitingCount()).toBe(1);
    const job = await queue.getJob(entry.eventId);
    consumer.onApplicationBootstrap();
    await job!.waitUntilFinished(events, TEST_TIMEOUT_MS);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('retries transient failures then acknowledges successful persistence', async () => {
    persist
      .mockRejectedValueOnce(unavailableMongo())
      .mockRejectedValueOnce(unavailableMongo());
    consumer.onApplicationBootstrap();
    await audit.record(entry);
    const job = await queue.getJob(entry.eventId);
    await job!.waitUntilFinished(events, TEST_TIMEOUT_MS);
    expect(persist).toHaveBeenCalledTimes(3);
    expect(await queue.getFailedCount()).toBe(0);
  });

  it('retains exhausted jobs in the DLQ with exactly the configured attempts', async () => {
    persist.mockRejectedValue(unavailableMongo());
    consumer.onApplicationBootstrap();
    await audit.record(entry);
    const job = await queue.getJob(entry.eventId);
    await expect(
      job!.waitUntilFinished(events, TEST_TIMEOUT_MS),
    ).rejects.toThrow('Database unavailable');
    expect(persist).toHaveBeenCalledTimes(3);
    const failed = await queue.getFailed();
    expect(failed).toHaveLength(1);
    expect(failed[0].attemptsMade).toBe(3);
    expect(failed[0].data).toMatchObject({ eventId: entry.eventId });
  });

  it('sends permanent failures directly to the DLQ', async () => {
    persist.mockRejectedValue(new Error('Permanent failure'));
    consumer.onApplicationBootstrap();
    await audit.record(entry);
    const job = await queue.getJob(entry.eventId);
    await expect(
      job!.waitUntilFinished(events, TEST_TIMEOUT_MS),
    ).rejects.toThrow('Permanent audit persistence failure');
    expect(persist).toHaveBeenCalledTimes(1);
    expect(await queue.getFailedCount()).toBe(1);
  });

  it('rejects malformed messages without database writes or retries', async () => {
    consumer.onApplicationBootstrap();
    const job = await queue.add('audit.event', { action: 'invalid' });
    await expect(
      job.waitUntilFinished(events, TEST_TIMEOUT_MS),
    ).rejects.toThrow('Invalid audit message');
    expect(persist).not.toHaveBeenCalled();
    const failed = await queue.getFailed();
    expect(failed[0].attemptsMade).toBe(1);
  });
  it('retries server errors labelled RetryableWriteError by MongoDB', async () => {
    const error = new mongo.MongoServerError({
      message: 'Primary stepped down',
      code: 10107,
    });
    error.addErrorLabel('RetryableWriteError');
    persist.mockRejectedValueOnce(error);
    consumer.onApplicationBootstrap();
    await audit.record(entry);
    const job = await queue.getJob(entry.eventId);
    await job!.waitUntilFinished(events, TEST_TIMEOUT_MS);
    expect(persist).toHaveBeenCalledTimes(2);
    expect(await queue.getFailedCount()).toBe(0);
  });
});
