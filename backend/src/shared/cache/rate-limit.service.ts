import { Injectable } from '@nestjs/common';

import { RedisService } from './redis.service';

const RATE_LIMIT_NAMESPACE = 'ratelimit';
const MINIMUM_RETRY_AFTER_SECONDS = 1;
const CONSUME_RATE_LIMIT = `
local count = redis.call('INCR', KEYS[1])
local ttl = redis.call('TTL', KEYS[1])
if ttl < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {count, ttl}
`;

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  readonly retryAfter: number;
}

@Injectable()
export class RateLimitService {
  constructor(private readonly redisService: RedisService) {}

  async consume(
    scope: string,
    maxRequests: number,
    windowSeconds: number,
  ): Promise<RateLimitResult> {
    const client = this.redisService.getClient();
    const key = `${RATE_LIMIT_NAMESPACE}:${scope}`;

    const [count, ttl] = (await client.eval(
      CONSUME_RATE_LIMIT,
      1,
      key,
      windowSeconds,
    )) as [number, number];

    return {
      allowed: count <= maxRequests,
      limit: maxRequests,
      remaining: Math.max(0, maxRequests - count),
      retryAfter: Math.max(MINIMUM_RETRY_AFTER_SECONDS, ttl),
    };
  }
}
