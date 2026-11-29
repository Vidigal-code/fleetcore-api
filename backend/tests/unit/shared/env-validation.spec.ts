import 'reflect-metadata';
import { randomBytes } from 'node:crypto';
import { validateEnvironment } from '../../../src/shared/config/env.validation';

describe('validateEnvironment', () => {
  it('converts numeric environment strings using their declared field types', () => {
    const environment = validateEnvironment({
      HTTP_PORT: '3105',
      SQLSERVER_PORT: '1433',
      REDIS_PORT: '16379',
      REDIS_TTL_SECONDS: '120',
      SQLSERVER_PASSWORD: randomBytes(24).toString('hex'),
      ADMIN_PASSWORD: randomBytes(24).toString('hex'),
      JWT_SECRET: randomBytes(32).toString('hex'),
    });

    expect(environment.HTTP_PORT).toBe(3105);
    expect(environment.SQLSERVER_PORT).toBe(1433);
    expect(environment.REDIS_PORT).toBe(16379);
    expect(environment.REDIS_TTL_SECONDS).toBe(120);
  });
});
