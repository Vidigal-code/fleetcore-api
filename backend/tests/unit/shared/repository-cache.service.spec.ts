import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';

import { RedisService } from '../../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../../src/shared/cache/repository-cache.service';
import {
  FleetCacheState,
  FLEET_CACHE_STATE_ID,
} from '../../../src/shared/cache/fleet-cache-state.orm-entity';

describe('Repository cache concurrency', () => {
  let cache: RepositoryCacheService;
  let dataSource: DataSource;
  let redis: jest.Mocked<Pick<RedisService, 'get' | 'set'>>;
  const namespace = 'vehicles';

  beforeEach(async () => {
    dataSource = await new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true,
      entities: [FleetCacheState],
    }).initialize();
    await dataSource
      .getRepository(FleetCacheState)
      .save({ id: FLEET_CACHE_STATE_ID, generation: 'initial' });
    const values = new Map<string, string>();
    redis = {
      get: jest.fn((key: string) => Promise.resolve(values.get(key) ?? null)),
      set: jest.fn((key: string, value: string) => {
        values.set(key, value);
        return Promise.resolve();
      }),
    };
    const module = await Test.createTestingModule({
      providers: [
        RepositoryCacheService,
        { provide: DataSource, useValue: dataSource },
        {
          provide: RedisService,
          useValue: redis,
        },
      ],
    }).compile();
    cache = module.get(RepositoryCacheService);
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('does not restore stale data when an earlier read finishes after invalidation', async () => {
    let completeRead!: (value: string) => void;
    let notifyStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      notifyStarted = resolve;
    });
    const options = { namespace, key: { page: 1 }, ttlSeconds: 60 };
    const staleRead = cache.fetch({
      ...options,
      loader: () => {
        notifyStarted();
        return new Promise<string>((resolve) => {
          completeRead = resolve;
        });
      },
    });
    await started;
    await dataSource.transaction((manager) => cache.invalidate(manager));
    completeRead('before update');
    await staleRead;

    await expect(
      cache.fetch({
        ...options,
        loader: () => Promise.resolve('after update'),
      }),
    ).resolves.toBe('after update');
  });

  it('reuses cached details until their namespace is invalidated', async () => {
    const loader = jest.fn(() => Promise.resolve({ year: 2024 }));
    const options = { namespace, key: 'vehicle-1', ttlSeconds: 60, loader };
    await expect(cache.fetch(options)).resolves.toEqual({ year: 2024 });
    loader.mockResolvedValue({ year: 2025 });
    await expect(cache.fetch(options)).resolves.toEqual({ year: 2024 });
    expect(loader).toHaveBeenCalledTimes(1);

    await dataSource.transaction((manager) => cache.invalidate(manager));

    await expect(cache.fetch(options)).resolves.toEqual({ year: 2025 });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('propagates a failed load and allows the next read to recover', async () => {
    const options = { namespace, key: 'vehicle-1', ttlSeconds: 60 };
    await expect(
      cache.fetch({
        ...options,
        loader: () => Promise.reject(new Error('SQL unavailable')),
      }),
    ).rejects.toThrow('SQL unavailable');
    await expect(
      cache.fetch({ ...options, loader: () => Promise.resolve('recovered') }),
    ).resolves.toBe('recovered');
  });

  it('returns the SQL result even if storing the cache fails', async () => {
    redis.set.mockRejectedValueOnce(new Error('Redis write unavailable'));
    const options = { namespace, key: 'vehicle-1', ttlSeconds: 60 };

    await expect(
      cache.fetch({ ...options, loader: () => Promise.resolve('first') }),
    ).resolves.toBe('first');
    await expect(
      cache.fetch({ ...options, loader: () => Promise.resolve('second') }),
    ).resolves.toBe('second');
  });

  it('loads SQL when a cached value cannot be decoded', async () => {
    redis.get.mockResolvedValueOnce('invalid JSON');

    await expect(
      cache.fetch({
        namespace,
        key: 'vehicle-1',
        ttlSeconds: 60,
        loader: () => Promise.resolve('valid'),
      }),
    ).resolves.toBe('valid');
  });
});
