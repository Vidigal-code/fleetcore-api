import type { Server } from 'node:http';
import {
  CanActivate,
  Controller,
  Get,
  INestApplication,
  Injectable,
  MiddlewareConsumer,
  Module,
  NestModule,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuditMiddleware } from '../../src/modules/audit/audit.middleware';
import { AuditService } from '../../src/modules/audit/audit.service';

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
class AuditTestModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuditMiddleware).forRoutes('{*path}');
  }
}

describe('HTTP audit', () => {
  let app: INestApplication<Server>;
  const record = jest.fn().mockResolvedValue(undefined);
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AuditTestModule],
    })
      .overrideProvider(AuditService)
      .useValue({ record })
      .compile();
    app = module.createNestApplication({ logger: false });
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
  ] as const)('records exactly one audit for %s', async (path, status) => {
    await request(app.getHttpServer())
      .get(`/${path}`)
      .set('authorization', 'secret-authorization')
      .expect(status);
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: status }),
    );
    expect(JSON.stringify(record.mock.calls)).not.toContain('secret-');
  });

  it('preserves a successful response when Redis rejects the audit', async () => {
    record.mockRejectedValueOnce(new Error('Redis unavailable'));
    await request(app.getHttpServer()).get('/success').expect(200);
    expect(record).toHaveBeenCalledTimes(1);
  });
});
