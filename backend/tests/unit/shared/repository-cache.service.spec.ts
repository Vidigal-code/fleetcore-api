import { Test } from '@nestjs/testing';

import { RedisService } from '../../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../../src/shared/cache/repository-cache.service';

describe('Repository cache concurrency', () => {
  let cache: RepositoryCacheService;
  const namespace = 'vehicles';

  beforeEach(async () => {
    const values = new Map<string, string>();
    const module = await Test.createTestingModule({
      providers: [
        RepositoryCacheService,
        {
          provide: RedisService,
          useValue: {
            get: (key: string) => Promise.resolve(values.get(key) ?? null),
            set: (key: string, value: string) =>
              Promise.resolve(values.set(key, value)),
          },
        },
      ],
    }).compile();
    cache = module.get(RepositoryCacheService);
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
    await cache.invalidate(namespace);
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

    await cache.invalidate(namespace);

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
});
