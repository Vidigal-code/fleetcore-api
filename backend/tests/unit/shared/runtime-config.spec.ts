import appConfig from '../../../src/shared/config/app.config';
import redisConfig from '../../../src/shared/config/redis.config';

describe('Runtime configuration', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', { ...process.env });
    delete process.env.HTTP_PORT;
    delete process.env.REDIS_PORT;
    delete process.env.REDIS_TTL_SECONDS;
    delete process.env.REDIS_LOCK_TTL;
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
});
