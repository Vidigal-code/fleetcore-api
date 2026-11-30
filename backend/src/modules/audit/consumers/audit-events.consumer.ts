import { mongo } from 'mongoose';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Channel, ConsumeMessage } from 'amqplib';
import { z } from 'zod';
import { AuditWriterService } from '../audit-writer.service';
import type { MessagingConfig } from '../../../shared/config/app-config.types';
import { MessagingService } from '../../messaging/messaging.service';

const auditMessageSchema = z
  .object({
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
    phase: z.enum(['received', 'completed', 'aborted']).default('completed'),
    revision: z.number().int().min(0).max(1).default(1),
    payload: z.record(z.string(), z.unknown()).nullish(),
    metadata: z.record(z.string(), z.unknown()).nullish(),
  })
  .refine(
    ({ phase, revision }) => revision === (phase === 'received' ? 0 : 1),
    { error: 'Audit revision does not match its phase', path: ['revision'] },
  );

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
  private stop?: () => Promise<void>;

  constructor(
    private readonly writer: AuditWriterService,
    private readonly config: ConfigService,
    private readonly messaging: MessagingService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    this.stop = await this.messaging.consume((message, channel) =>
      this.process(message, channel),
    );
  }

  async process(
    message: ConsumeMessage,
    channel: Pick<Channel, 'ack' | 'reject'>,
  ): Promise<void> {
    let payload: unknown;
    try {
      payload = JSON.parse(message.content.toString('utf8')) as unknown;
    } catch {
      channel.reject(message, false);
      return;
    }
    const parsed = auditMessageSchema.safeParse(payload);
    if (!parsed.success) {
      channel.reject(message, false);
      return;
    }
    const deliveryCount: unknown =
      message.properties.headers?.['x-delivery-count'];
    try {
      await this.writer.persist(
        { ...parsed.data, occurredAt: new Date(parsed.data.occurredAt) },
        {
          sourceQueue:
            this.config.get<MessagingConfig>('messaging')?.auditQueue,
          retries: typeof deliveryCount === 'number' ? deliveryCount : 0,
        },
      );
    } catch (error) {
      if (
        (error instanceof Error && TRANSIENT_MONGO_ERRORS.has(error.name)) ||
        (error instanceof mongo.MongoError &&
          error.hasErrorLabel('RetryableWriteError'))
      ) {
        channel.reject(message, true);
        return;
      }
      this.logger.error(
        `Audit event ${parsed.data.eventId} has a permanent persistence failure`,
      );
      channel.reject(message, false);
      return;
    }
    channel.ack(message);
  }
  async onModuleDestroy(): Promise<void> {
    const stop = this.stop;
    this.stop = undefined;
    await stop?.();
  }
}
