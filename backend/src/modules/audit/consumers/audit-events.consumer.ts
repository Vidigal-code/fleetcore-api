import { mongo } from 'mongoose';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job, UnrecoverableError, Worker } from 'bullmq';
import { z } from 'zod';
import { AuditWriterService } from '../audit-writer.service';
import type {
  MessagingConfig,
  RedisConfig,
} from '../../../shared/config/app-config.types';

const auditMessageSchema = z.object({
  action: z.string().min(1),
  entity: z.string().min(1),
  entityId: z.string().min(1),
  actor: z.string().min(1),
  eventId: z.string().min(1),
  occurredAt: z.iso.datetime(),
  eventType: z.string().optional(),
  correlationId: z.string().optional(),
  requestId: z.string().optional(),
  userId: z.string().optional(),
  sessionId: z.string().optional(),
  method: z.string().optional(),
  route: z.string().optional(),
  statusCode: z.number().int().optional(),
  success: z.boolean().optional(),
  payload: z.record(z.string(), z.unknown()).nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});

const TRANSIENT_MONGO_ERRORS = new Set([
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoServerSelectionError',
  'MongooseServerSelectionError',
  'MongoOperationTimeoutError',
]);

@Injectable()
export class AuditEventsConsumer
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(AuditEventsConsumer.name);
  private worker?: Worker;

  constructor(
    private readonly writer: AuditWriterService,
    private readonly config: ConfigService,
  ) {}

  onApplicationBootstrap(): void {
    const redis = this.config.getOrThrow<RedisConfig>('redis');
    const messaging = this.config.getOrThrow<MessagingConfig>('messaging');
    this.worker = new Worker(
      messaging.auditQueue,
      (job: Job<unknown>) => this.process(job),
      {
        connection: {
          host: redis.host,
          port: redis.port,
          maxRetriesPerRequest: null,
        },
        concurrency: messaging.workerConcurrency,
      },
    );
    this.worker.on('error', () =>
      this.logger.error('Audit worker Redis connection failed'),
    );
    this.worker.on('failed', (job) =>
      this.logger.warn(
        `Audit job ${job?.id ?? 'unknown'} failed; retained for retry or DLQ inspection`,
      ),
    );
  }

  async process(
    job: Pick<Job<unknown>, 'data' | 'attemptsMade'>,
  ): Promise<void> {
    const parsed = auditMessageSchema.safeParse(job.data);
    if (!parsed.success) {
      throw new UnrecoverableError('Invalid audit message');
    }
    try {
      await this.writer.persist(
        { ...parsed.data, occurredAt: new Date(parsed.data.occurredAt) },
        {
          sourceQueue:
            this.config.get<MessagingConfig>('messaging')?.auditQueue,
          retries: job.attemptsMade,
        },
      );
    } catch (error) {
      if (
        (error instanceof Error && TRANSIENT_MONGO_ERRORS.has(error.name)) ||
        (error instanceof mongo.MongoError &&
          error.hasErrorLabel('RetryableWriteError'))
      ) {
        throw error;
      }
      throw new UnrecoverableError('Permanent audit persistence failure');
    }
  }
  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
  }
}
