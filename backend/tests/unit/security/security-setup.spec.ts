import type { Server } from 'node:http';

import { Controller, Get, Logger, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { applySecurity } from '../../../src/apps/api/security/security-setup';
import securityConfig, {
  type SecurityConfig,
} from '../../../src/shared/config/security.config';

@Controller('health')
class HealthController {
  @Get()
  check(): { status: string } {
    return { status: 'ok' };
  }
}

const createApplication = async (
  security: SecurityConfig,
): Promise<INestApplication> => {
  const module = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [
      { provide: ConfigService, useValue: new ConfigService({ security }) },
    ],
  }).compile();
  const app = module.createNestApplication({ logger: false });
  applySecurity(app);
  await app.init();
  return app;
};

describe('HTTP security policy', () => {
  let app: INestApplication | undefined;
  let security: SecurityConfig;

  beforeEach(() => {
    const environment = { ...process.env };
    for (const name of Object.keys(environment)) {
      if (name.startsWith('SECURITY_')) {
        delete environment[name];
      }
    }
    jest.replaceProperty(process, 'env', environment);
    security = securityConfig();
    security.cors.allowedOrigins = ['https://trusted.test'];
  });

  afterEach(async () => {
    await app?.close();
    jest.restoreAllMocks();
  });

  it('applies security headers and generates request correlation identifiers', async () => {
    app = await createApplication(security);

    const response = await request(app.getHttpServer() as Server)
      .get('/health')
      .expect(200)
      .expect('X-Content-Type-Options', 'nosniff')
      .expect('X-Frame-Options', 'DENY')
      .expect('Referrer-Policy', 'no-referrer')
      .expect('Content-Security-Policy', /default-src 'self'/u)
      .expect('Strict-Transport-Security', /max-age=15552000/u)
      .expect('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
      .expect('Origin-Agent-Cluster', '?1');

    expect(response.headers['x-request-id']).toMatch(
      /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u,
    );
    expect(response.headers['x-correlation-id']).toBe(
      response.headers['x-request-id'],
    );
  });

  it('allows an approved browser origin and preserves supplied correlation', async () => {
    app = await createApplication(security);

    const response = await request(app.getHttpServer() as Server)
      .get('/health')
      .set('Origin', 'https://trusted.test')
      .set('X-Request-Id', 'request-123')
      .set('X-Correlation-Id', 'correlation-456')
      .expect(200);

    expect(response.headers).toMatchObject({
      'access-control-allow-origin': 'https://trusted.test',
      'x-request-id': 'request-123',
      'x-correlation-id': 'correlation-456',
    });
  });

  it('omits sensitive query parameters from request logs', async () => {
    const debug = jest
      .spyOn(Logger.prototype, 'debug')
      .mockImplementation(() => undefined);
    app = await createApplication(security);

    await request(app.getHttpServer() as Server)
      .get('/health?token=private-query-value')
      .expect(200);

    expect(debug).toHaveBeenCalledWith(
      expect.stringContaining('Processed request GET /health ::'),
    );
    expect(JSON.stringify(debug.mock.calls)).not.toContain(
      'private-query-value',
    );
  });

  it.each([
    { allowedOrigins: ['https://trusted.test'] },
    { allowedOrigins: [] },
  ])(
    'rejects origins that are absent from the allow list',
    async ({ allowedOrigins }) => {
      security.cors.allowedOrigins = allowedOrigins;
      app = await createApplication(security);

      const response = await request(app.getHttpServer() as Server)
        .get('/health')
        .set('Origin', 'https://blocked.test')
        .expect(403);

      expect(response.headers).not.toHaveProperty(
        'access-control-allow-origin',
      );
    },
  );

  it('supports an explicitly configured wildcard origin', async () => {
    security.cors.allowedOrigins = ['*'];
    app = await createApplication(security);

    const response = await request(app.getHttpServer() as Server)
      .get('/health')
      .set('Origin', 'https://another.test')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBe(
      'https://another.test',
    );
  });

  it('honors disabled CORS and optional response headers', async () => {
    security.cors.enabled = false;
    security.headers.hsts.enabled = false;
    security.headers.expectCt.enabled = false;
    security.headers.originAgentCluster = false;
    app = await createApplication(security);

    const response = await request(app.getHttpServer() as Server)
      .get('/health')
      .set('Origin', 'https://unrestricted.test')
      .expect(200);

    expect(response.headers).not.toHaveProperty('access-control-allow-origin');
    expect(response.headers).not.toHaveProperty('strict-transport-security');
    expect(response.headers).not.toHaveProperty('expect-ct');
  });
});
