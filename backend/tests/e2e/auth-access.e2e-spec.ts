import { randomBytes } from 'node:crypto';
import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AuthService } from '../../src/modules/auth/application/auth.service';
import { AuthSessionService } from '../../src/modules/auth/application/auth-session.service';
import { JwtAuthGuard } from '../../src/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../src/modules/auth/guards/roles.guard';
import { AuthController } from '../../src/modules/auth/interfaces/http/auth.controller';
import { JwtStrategy } from '../../src/modules/auth/strategies/jwt.strategy';
import { UsersService } from '../../src/modules/users/application/users.service';
import { UserRole } from '../../src/modules/users/domain/user-role.enum';

describe('Authentication access (HTTP)', () => {
  let app: INestApplication;
  let server: Server;
  let jwt: JwtService;
  const register = jest.fn().mockResolvedValue({ id: 'new-user' });
  const secret = randomBytes(32).toString('hex');
  const currentUser = {
    id: 'admin-id',
    nickname: 'aivacol',
    name: 'Administrator',
    email: 'updated@example.com',
    roles: [UserRole.Admin],
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [JwtModule.register({ secret })],
      controllers: [AuthController],
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: new ConfigService({ jwt: { secret } }),
        },
        { provide: AuthService, useValue: { register } },
        {
          provide: UsersService,
          useValue: {
            findById: (id: string) =>
              Promise.resolve(id === currentUser.id ? currentUser : null),
            findByEmail: () => Promise.resolve(null),
          },
        },
        {
          provide: AuthSessionService,
          useValue: {
            isActive: () => Promise.resolve(true),
            isLocked: () => Promise.resolve(false),
            refresh: () => Promise.resolve(),
          },
        },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    server = app.getHttpServer() as Server;
    jwt = moduleRef.get(JwtService);
  });

  afterAll(async () => app.close());
  afterEach(() => jest.clearAllMocks());

  it('requires authentication to register an administrator', async () => {
    await request(server).post('/auth/register').send({}).expect(401);
    expect(register).not.toHaveBeenCalled();
  });

  it('forbids operators from creating administrators', async () => {
    const token = jwt.sign({
      sub: 'operator',
      sessionId: 'session',
      roles: [UserRole.Operator],
    });
    await request(server)
      .post('/auth/register')
      .set('Authorization', `Bearer ${token}`)
      .send({})
      .expect(403);
    expect(register).not.toHaveBeenCalled();
  });

  it('records the authenticated administrator as creator', async () => {
    const token = jwt.sign({
      sub: 'admin-id',
      nickname: 'aivacol',
      sessionId: 'session',
      roles: [UserRole.Admin],
    });
    const input = { nickname: 'new-user' };
    await request(server)
      .post('/auth/register')
      .set('Authorization', `Bearer ${token}`)
      .send(input)
      .expect(201);
    expect(register).toHaveBeenCalledWith(input, 'admin-id');
  });

  it('loads the current profile after the email in the token becomes outdated', async () => {
    const token = jwt.sign({
      sub: currentUser.id,
      email: 'old@example.com',
      sessionId: 'session',
      roles: currentUser.roles,
    });
    const response = await request(server)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(response.body).toEqual(currentUser);
  });
});
