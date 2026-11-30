import appConfig from '../../../src/shared/config/app.config';
import databaseConfig from '../../../src/shared/config/database.config';
import messagingConfig from '../../../src/shared/config/messaging.config';
import redisConfig from '../../../src/shared/config/redis.config';

describe('Runtime configuration', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', { ...process.env });
    delete process.env.HTTP_PORT;
    delete process.env.DATABASE_TYPE;
    delete process.env.REDIS_PORT;
    delete process.env.REDIS_TTL_SECONDS;
    delete process.env.REDIS_LOCK_TTL;
    delete process.env.AUDIT_QUEUE_NAME;
    delete process.env.AUDIT_MAX_ATTEMPTS;
    delete process.env.AUDIT_RETRY_DELAY_MS;
    delete process.env.WORKER_CONCURRENCY;
    process.env.RABBITMQ_URL = 'amqp://broker.test';
    delete process.env.AUDIT_RETRY_MAX_DELAY_MS;
    delete process.env.RABBITMQ_PUBLISH_TIMEOUT_MS;
    delete process.env.RABBITMQ_HEARTBEAT_SECONDS;
    delete process.env.RABBITMQ_RECONNECT_SECONDS;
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

  it.each(['sqlite', 'better-sqlite3', 'postgres', ''])(
    'rejects an unsupported runtime database type: %s',
    (type) => {
      process.env.DATABASE_TYPE = type;

      expect(() => databaseConfig()).toThrow(
        'DATABASE_TYPE must be mssql; SQLite is supported only by test fixtures',
      );
    },
  );

  it.each([undefined, 'mssql', 'MSSQL'])(
    'uses SQL Server with migrations for runtime setting %s',
    (type) => {
      if (type !== undefined) process.env.DATABASE_TYPE = type;

      expect(databaseConfig()).toMatchObject({
        type: 'mssql',
        synchronize: false,
        migrationsRun: true,
      });
    },
  );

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
      url: 'amqp://broker.test',
      auditQueue: 'fleetcore.audit',
      maxAttempts: 5,
      retryDelayMs: 1000,
      workerConcurrency: 2,
      retryMaxDelayMs: 30000,
      publishTimeoutMs: 5000,
      heartbeatSeconds: 5,
      reconnectSeconds: 2,
    });
  });

  it('reads queue, retry, concurrency and connection settings from the environment', () => {
    process.env.AUDIT_QUEUE_NAME = 'fleetcore.audit.test';
    process.env.AUDIT_MAX_ATTEMPTS = '3';
    process.env.AUDIT_RETRY_DELAY_MS = '250';
    process.env.WORKER_CONCURRENCY = '4';
    process.env.AUDIT_RETRY_MAX_DELAY_MS = '2000';
    process.env.RABBITMQ_PUBLISH_TIMEOUT_MS = '800';
    process.env.RABBITMQ_HEARTBEAT_SECONDS = '10';
    process.env.RABBITMQ_RECONNECT_SECONDS = '4';

    expect(messagingConfig()).toEqual({
      url: 'amqp://broker.test',
      auditQueue: 'fleetcore.audit.test',
      maxAttempts: 3,
      retryDelayMs: 250,
      workerConcurrency: 4,
      retryMaxDelayMs: 2000,
      publishTimeoutMs: 800,
      heartbeatSeconds: 10,
      reconnectSeconds: 4,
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

  it.each(['', 'invalid', 'https://broker.test'])(
    'rejects an invalid broker URL without exposing it',
    (url) => {
      process.env.RABBITMQ_URL = url;
      expect(() => messagingConfig()).toThrow(
        'RABBITMQ_URL must use amqp or amqps',
      );
    },
  );

  it('rejects a maximum retry delay smaller than the initial delay', () => {
    process.env.AUDIT_RETRY_MAX_DELAY_MS = '10';
    expect(() => messagingConfig()).toThrow(
      'AUDIT_RETRY_MAX_DELAY_MS must be at least AUDIT_RETRY_DELAY_MS',
    );
  });
});
