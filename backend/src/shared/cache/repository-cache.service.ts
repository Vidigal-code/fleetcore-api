import { createHash, randomUUID } from 'node:crypto';

import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

import { RedisService } from './redis.service';
import {
  FLEET_CACHE_STATE_ID,
  FleetCacheState,
} from './fleet-cache-state.orm-entity';

const repositoryCacheReplacer = (_: string, value: unknown) => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value;
};

interface CacheFetchOptions<T> {
  readonly namespace: string;
  readonly key: unknown;
  readonly ttlSeconds: number;
  readonly loader: () => Promise<T>;
  readonly serializer?: (value: T) => string;
  readonly deserializer?: (raw: string) => T;
}

@Injectable()
export class RepositoryCacheService {
  private readonly logger = new Logger(RepositoryCacheService.name);

  constructor(
    private readonly redis: RedisService,
    private readonly dataSource: DataSource,
  ) {}

  async fetch<T>({
    namespace,
    key,
    ttlSeconds,
    loader,
    serializer = JSON.stringify,
    deserializer = (raw) => JSON.parse(raw) as T,
  }: CacheFetchOptions<T>): Promise<T> {
    const { generation } = await this.dataSource
      .getRepository(FleetCacheState)
      .findOneByOrFail({ id: FLEET_CACHE_STATE_ID });
    const cacheKey = this.buildKey(`${namespace}:${generation}`, key);
    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) return deserializer(cached);
    } catch {
      this.logger.warn('Vehicle cache read unavailable; loading from SQL');
      return loader();
    }

    const value = await loader();
    try {
      await this.redis.set(cacheKey, serializer(value), ttlSeconds);
    } catch {
      this.logger.warn('Vehicle cache write unavailable; returning SQL result');
    }
    return value;
  }

  async invalidate(manager: EntityManager): Promise<void> {
    const result = await manager
      .getRepository(FleetCacheState)
      .update(FLEET_CACHE_STATE_ID, { generation: randomUUID() });
    if (result.affected !== 1) {
      throw new Error(
        'Fleet cache state is missing; apply database migrations',
      );
    }
  }

  private buildKey(namespace: string, key: unknown): string {
    if (typeof key === 'string') {
      return `${namespace}:${key}`;
    }

    const hash = createHash('sha256')
      .update(JSON.stringify(key, repositoryCacheReplacer, 2))
      .digest('hex');
    return `${namespace}:${hash}`;
  }
}
