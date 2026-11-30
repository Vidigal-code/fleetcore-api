import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

import { ConfigService } from '@nestjs/config';

import { RateLimitService } from '../../src/shared/cache/rate-limit.service';
import { RedisService } from '../../src/shared/cache/redis.service';

describe('Rate limit Redis integration', () => {
  let redis: RedisService;
  let service: RateLimitService;
  let scope: string;

  beforeAll(async () => {
    redis = new RedisService(
      new ConfigService({
        redis: {
          host: process.env.REDIS_HOST ?? '127.0.0.1',
          port: Number(process.env.REDIS_PORT ?? 6379),
        },
      }),
    );
    await once(redis.getClient(), 'ready');
    service = new RateLimitService(redis);
  });

  beforeEach(() => {
    scope = `test:${randomUUID()}`;
  });
  afterEach(async () => redis.delete(`ratelimit:${scope}`));
  afterAll(async () => redis.onModuleDestroy());

  it('reopens the window after repairing a legacy counter without expiry', async () => {
    await redis.set(`ratelimit:${scope}`, '1');
    expect((await service.consume(scope, 1, 1)).allowed).toBe(false);

    await new Promise<void>((resolve) => setTimeout(resolve, 1100));

    expect((await service.consume(scope, 1, 1)).allowed).toBe(true);
  });

  it('allows only the configured budget under concurrent traffic', async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, () => service.consume(scope, 5, 60)),
    );
    expect(results.filter((result) => result.allowed)).toHaveLength(5);
    expect(results.every((result) => result.remaining >= 0)).toBe(true);
    expect(results.every((result) => result.retryAfter > 0)).toBe(true);
  });
});
