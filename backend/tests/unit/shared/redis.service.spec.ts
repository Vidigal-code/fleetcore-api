import { ConfigService } from '@nestjs/config';

import { RedisService } from '../../../src/shared/cache/redis.service';

describe('Redis connection availability', () => {
  it('rejects an offline command without waiting for connection retries', async () => {
    const service = new RedisService(
      new ConfigService({ redis: { host: '127.0.0.1', port: 0 } }),
    );
    service.getClient().on('error', jest.fn());
    let deadline: NodeJS.Timeout | undefined;
    const unavailable = new Promise<string>((resolve) => {
      deadline = setTimeout(() => resolve('command remained queued'), 500);
    });

    try {
      await expect(
        Promise.race([service.get('unavailable-cache-key'), unavailable]),
      ).rejects.toBeInstanceOf(Error);
    } finally {
      clearTimeout(deadline);
      await service.onModuleDestroy();
    }
  });
});
