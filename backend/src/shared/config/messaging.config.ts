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

export default registerAs(
  'messaging',
  (): MessagingConfig => ({
    auditQueue: process.env.AUDIT_QUEUE_NAME ?? 'fleetcore.audit',
    maxAttempts: positiveInteger('AUDIT_MAX_ATTEMPTS', 5),
    retryDelayMs: positiveInteger('AUDIT_RETRY_DELAY_MS', 1000),
    workerConcurrency: positiveInteger('WORKER_CONCURRENCY', 2),
    completedRetention: positiveInteger('AUDIT_COMPLETED_RETENTION', 1000),
  }),
);
