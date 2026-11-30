import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  connect,
  type AmqpConnectionManager,
  type ChannelWrapper,
} from 'amqp-connection-manager';
import type { Channel, ConsumeMessage, Message } from 'amqplib';
import { randomUUID } from 'node:crypto';
import type { MessagingConfig } from '../../shared/config/app-config.types';
import { declareAuditQueues } from './rabbit-topology';

export type AuditMessageHandler = (
  message: ConsumeMessage,
  channel: Channel,
) => Promise<void>;

@Injectable()
export class MessagingService implements OnApplicationShutdown {
  private readonly logger = new Logger(MessagingService.name);
  private readonly pending = new Set<Promise<void>>();
  private readonly returned = new Map<string, (error: Error) => void>();
  private readonly connection: AmqpConnectionManager;
  private readonly publisher: ChannelWrapper;
  private readonly config: MessagingConfig;

  constructor(config: ConfigService) {
    this.config = config.getOrThrow<MessagingConfig>('messaging');
    if (!this.config.url) throw new Error('RABBITMQ_URL is required');
    this.connection = connect([this.config.url], {
      heartbeatIntervalInSeconds: this.config.heartbeatSeconds,
      reconnectTimeInSeconds: this.config.reconnectSeconds,
      connectionOptions: { timeout: this.config.publishTimeoutMs },
    });
    this.connection.on('disconnect', () =>
      this.logger.warn('RabbitMQ disconnected'),
    );
    this.connection.on('connectFailed', () =>
      this.logger.warn('RabbitMQ connection unavailable'),
    );
    this.publisher = this.connection.createChannel({
      json: true,
      confirm: true,
      publishTimeout: this.config.publishTimeoutMs,
      setup: async (channel: Channel) => {
        channel.on('return', (message: Message) => {
          const id: unknown = message.properties.correlationId;
          if (typeof id === 'string')
            this.returned.get(id)?.(new Error('Audit message was not routed'));
        });
        await declareAuditQueues(channel, this.config);
      },
    });
    this.publisher.on('error', () =>
      this.logger.error('Audit publisher channel unavailable'),
    );
  }

  async publish(
    event: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const eventId = payload.eventId;
    if (typeof eventId !== 'string' || eventId.length === 0) {
      throw new Error('Audit eventId is required');
    }
    const publicationId = randomUUID();
    const unrouted = new Promise<void>((_resolve, reject) =>
      this.returned.set(publicationId, reject),
    );
    const confirmed = this.publisher
      .sendToQueue(this.config.auditQueue, payload, {
        persistent: true,
        mandatory: true,
        messageId: eventId,
        correlationId: publicationId,
        type: event,
        contentType: 'application/json',
      })
      .then(() => undefined);
    const operation = Promise.race([confirmed, unrouted]);
    this.pending.add(operation);
    try {
      await operation;
    } finally {
      this.pending.delete(operation);
      this.returned.delete(publicationId);
    }
  }

  async consume(handler: AuditMessageHandler): Promise<() => Promise<void>> {
    const processing = new Set<Promise<void>>();
    let cancel = (): Promise<unknown> => Promise.resolve();
    let stopping = false;
    const consumer = this.connection.createChannel({
      setup: async (channel: Channel) => {
        await declareAuditQueues(channel, this.config);
        await channel.prefetch(this.config.workerConcurrency);
        if (stopping) return;
        const { consumerTag } = await channel.consume(
          this.config.auditQueue,
          (message) => {
            if (!message) return;
            const operation = handler(message, channel);
            processing.add(operation);
            void operation
              .catch(() =>
                this.logger.error(
                  'Audit acknowledgement failed; unacknowledged delivery will be recovered',
                ),
              )
              .finally(() => processing.delete(operation));
          },
          { noAck: false },
        );
        cancel = () => channel.cancel(consumerTag);
      },
    });
    consumer.on('error', () =>
      this.logger.error('Audit consumer channel unavailable'),
    );
    await consumer.waitForConnect();
    return async () => {
      stopping = true;
      try {
        await cancel();
      } catch {
        this.logger.warn('Audit consumer disconnected during shutdown');
      }
      await Promise.allSettled(processing);
      await consumer.close();
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await Promise.allSettled(this.pending);
    await this.publisher.close();
    await this.connection.close();
  }
}
