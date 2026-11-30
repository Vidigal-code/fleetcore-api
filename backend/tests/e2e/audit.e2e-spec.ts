import type { Server } from 'node:http';
import {
  CanActivate,
  Controller,
  Get,
  INestApplication,
  Injectable,
  Module,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import request from 'supertest';
import { applySecurity } from '../../src/apps/api/security/security-setup';
import securityConfig from '../../src/shared/config/security.config';
import { AuditMiddleware } from '../../src/modules/audit/audit.middleware';
import {
  AuditService,
  type AuditRecordInput,
} from '../../src/modules/audit/audit.service';

@Injectable()
class RejectGuard implements CanActivate {
  canActivate(): boolean {
    throw new UnauthorizedException();
  }
}

@Controller()
class AuditTestController {
  @Get('success')
  success(): object {
    return { accessToken: 'secret-response' };
  }

  @Get('guarded')
  @UseGuards(RejectGuard)
  guarded(): void {}

  @Get('failure')
  failure(): never {
    throw new Error('Internal failure');
  }
}

@Module({
  controllers: [AuditTestController],
  providers: [AuditMiddleware, { provide: AuditService, useValue: {} }],
})
class AuditTestModule {}

describe('HTTP audit', () => {
  let app: INestApplication<Server>;
  const record = jest
    .fn<Promise<void>, [AuditRecordInput]>()
    .mockResolvedValue(undefined);
  beforeAll(async () => {
    const config = new ConfigService({ security: securityConfig() });
    config.set('security.cors.allowedOrigins', ['http://trusted.test']);
    const module = await Test.createTestingModule({
      imports: [AuditTestModule],
      providers: [{ provide: ConfigService, useValue: config }],
    })
      .overrideProvider(AuditService)
      .useValue({ record })
      .compile();
    app = module.createNestApplication({ logger: false });
    const middleware = app.get(AuditMiddleware);
    app.use(middleware.use.bind(middleware));
    applySecurity(app);
    await app.init();
  });
  beforeEach(() => record.mockClear());
  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['success', 200],
    ['guarded', 401],
    ['failure', 500],
    ['missing', 404],
  ] as const)(
    'admits and completes the same audit for %s',
    async (path, status) => {
      await request(app.getHttpServer())
        .get(`/${path}`)
        .set('authorization', 'secret-authorization')
        .expect(status);
      expect(record).toHaveBeenCalledTimes(2);
      const receipt = record.mock.calls[0][0] as {
        eventId: string;
        phase: string;
        revision: number;
      };
      expect(receipt).toMatchObject({ phase: 'received', revision: 0 });
      expect(record.mock.calls[1][0]).toMatchObject({
        eventId: receipt.eventId,
        phase: 'completed',
        revision: 1,
      });
      expect(record).toHaveBeenCalledWith(
        expect.objectContaining({ statusCode: status }),
      );
      expect(JSON.stringify(record.mock.calls)).not.toContain('secret-');
    },
  );

  it('rejects the request before executing business logic when audit admission fails', async () => {
    record.mockRejectedValueOnce(new Error('RabbitMQ unavailable'));
    await request(app.getHttpServer()).get('/success').expect(503);
    expect(record).toHaveBeenCalledTimes(1);
  });

  it('waits for the admission confirmation before invoking the route', async () => {
    let confirm!: () => void;
    let admitted!: () => void;
    const admissionStarted = new Promise<void>((resolve) => {
      admitted = resolve;
    });
    const confirmation = new Promise<void>((resolve) => {
      confirm = resolve;
    });
    record.mockImplementationOnce(() => {
      admitted();
      return confirmation;
    });
    let responded = false;
    const response = request(app.getHttpServer())
      .get('/success')
      .then((result) => {
        responded = true;
        return result;
      });
    await admissionStarted;
    expect(responded).toBe(false);
    expect(record).toHaveBeenCalledTimes(1);
    confirm();
    expect((await response).status).toBe(200);
    expect(record).toHaveBeenCalledTimes(2);
  });

  it('keeps the committed response when outcome publication fails after admission', async () => {
    record
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Broker disconnected'));
    await request(app.getHttpServer()).get('/success').expect(200);
    expect(record).toHaveBeenCalledTimes(2);
    expect(record.mock.calls[0][0]).toMatchObject({ phase: 'received' });
  });

  it('records admission and outcome for malformed JSON', async () => {
    await request(app.getHttpServer())
      .post('/success')
      .set('Content-Type', 'application/json')
      .send('{"invalid"')
      .expect(400);
    expect(record).toHaveBeenCalledTimes(2);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 400, success: false }),
    );
  });

  it('records admission and forbidden outcome for denied CORS', async () => {
    await request(app.getHttpServer())
      .get('/success')
      .set('Origin', 'http://blocked.test')
      .expect(403);
    expect(record).toHaveBeenCalledTimes(2);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, success: false }),
    );
  });
});
