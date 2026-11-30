import type { Channel } from 'amqplib';
import type { MessagingConfig } from '../../shared/config/app-config.types';

export async function declareAuditQueues(
  channel: Channel,
  config: MessagingConfig,
): Promise<void> {
  const deadLetterQueue = `${config.auditQueue}.dlq`;
  await channel.assertQueue(deadLetterQueue, {
    durable: true,
    arguments: { 'x-queue-type': 'quorum' },
  });
  await channel.assertQueue(config.auditQueue, {
    durable: true,
    arguments: {
      'x-queue-type': 'quorum',
      'x-delivery-limit': config.maxAttempts - 1,
      'x-delayed-retry-type': 'failed',
      'x-delayed-retry-min': config.retryDelayMs,
      'x-delayed-retry-max': config.retryMaxDelayMs,
      'x-dead-letter-exchange': '',
      'x-dead-letter-routing-key': deadLetterQueue,
      'x-dead-letter-strategy': 'at-least-once',
      'x-overflow': 'reject-publish',
    },
  });
}
