import { registerAs } from '@nestjs/config';
import type { MessagingConfig } from './app-config.types';

function positiveInteger(name: string, fallback: number): number {
  const value = process.env[name];
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

export default registerAs('messaging', (): MessagingConfig => {
  const url = process.env.RABBITMQ_URL ?? '';
  const parsedUrl = URL.parse(url);
  if (
    !parsedUrl?.hostname ||
    !['amqp:', 'amqps:'].includes(parsedUrl.protocol)
  ) {
    throw new Error('RABBITMQ_URL must use amqp or amqps');
  }
  const retryDelayMs = positiveInteger('AUDIT_RETRY_DELAY_MS', 1000);
  const retryMaxDelayMs = positiveInteger('AUDIT_RETRY_MAX_DELAY_MS', 30000);
  if (retryMaxDelayMs < retryDelayMs) {
    throw new Error(
      'AUDIT_RETRY_MAX_DELAY_MS must be at least AUDIT_RETRY_DELAY_MS',
    );
  }
  return {
    url,
    auditQueue: process.env.AUDIT_QUEUE_NAME ?? 'fleetcore.audit',
    maxAttempts: positiveInteger('AUDIT_MAX_ATTEMPTS', 5),
    retryDelayMs,
    workerConcurrency: positiveInteger('WORKER_CONCURRENCY', 2),
    retryMaxDelayMs,
    publishTimeoutMs: positiveInteger('RABBITMQ_PUBLISH_TIMEOUT_MS', 5000),
    heartbeatSeconds: positiveInteger('RABBITMQ_HEARTBEAT_SECONDS', 5),
    reconnectSeconds: positiveInteger('RABBITMQ_RECONNECT_SECONDS', 2),
  };
});
