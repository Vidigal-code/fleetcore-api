import appConfig from '../../../src/shared/config/app.config';
import messagingConfig from '../../../src/shared/config/messaging.config';
import redisConfig from '../../../src/shared/config/redis.config';

describe('Runtime configuration', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', { ...process.env });
    delete process.env.HTTP_PORT;
    delete process.env.REDIS_PORT;
    delete process.env.REDIS_TTL_SECONDS;
    delete process.env.REDIS_LOCK_TTL;
    delete process.env.AUDIT_QUEUE_NAME;
    delete process.env.AUDIT_MAX_ATTEMPTS;
    delete process.env.AUDIT_RETRY_DELAY_MS;
    delete process.env.WORKER_CONCURRENCY;
    delete process.env.AUDIT_COMPLETED_RETENTION;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses the documented application and cache defaults', () => {
    expect(appConfig()).toEqual({
      name: 'fleetcore-api',
      port: 3000,
      globalPrefix: 'api',
    });
    expect(redisConfig()).toMatchObject({
      port: 6379,
      ttlSeconds: 60,
      lockTtlSeconds: 30,
    });
  });

  it('reads numeric ports and cache durations from the environment', () => {
    process.env.HTTP_PORT = '3100';
    process.env.REDIS_HOST = 'cache.internal';
    process.env.REDIS_PORT = '6380';
    process.env.REDIS_TTL_SECONDS = '120';
    process.env.REDIS_LOCK_TTL = '45';

    expect(appConfig().port).toBe(3100);
    expect(redisConfig()).toEqual({
      host: 'cache.internal',
      port: 6380,
      ttlSeconds: 120,
      lockTtlSeconds: 45,
    });
  });

  it('uses bounded retry and worker defaults when queue settings are absent', () => {
    expect(messagingConfig()).toEqual({
      auditQueue: 'fleetcore.audit',
      maxAttempts: 5,
      retryDelayMs: 1000,
      workerConcurrency: 2,
      completedRetention: 1000,
    });
  });

  it('reads queue, retry, concurrency and retention settings from the environment', () => {
    process.env.AUDIT_QUEUE_NAME = 'fleetcore.audit.test';
    process.env.AUDIT_MAX_ATTEMPTS = '3';
    process.env.AUDIT_RETRY_DELAY_MS = '250';
    process.env.WORKER_CONCURRENCY = '4';
    process.env.AUDIT_COMPLETED_RETENTION = '200';

    expect(messagingConfig()).toEqual({
      auditQueue: 'fleetcore.audit.test',
      maxAttempts: 3,
      retryDelayMs: 250,
      workerConcurrency: 4,
      completedRetention: 200,
    });
  });

  it.each(['0', '1.5', '9007199254740992'])(
    'rejects invalid attempt limit %s at startup',
    (maxAttempts) => {
      process.env.AUDIT_MAX_ATTEMPTS = maxAttempts;

      expect(() => messagingConfig()).toThrow(
        'AUDIT_MAX_ATTEMPTS must be a positive integer',
      );
    },
  );
});
