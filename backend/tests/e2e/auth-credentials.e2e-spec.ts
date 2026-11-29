import { randomBytes, randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';

import { SanitizeInputPipe } from '../../src/apps/api/security/sanitize.pipe';
import { AuthService } from '../../src/modules/auth/application/auth.service';
import { AuthSessionService } from '../../src/modules/auth/application/auth-session.service';
import { JwtAuthGuard } from '../../src/modules/auth/guards/jwt-auth.guard';
import { AuthController } from '../../src/modules/auth/interfaces/http/auth.controller';
import { JwtStrategy } from '../../src/modules/auth/strategies/jwt.strategy';
import { UsersService } from '../../src/modules/users/application/users.service';
import { User } from '../../src/modules/users/domain/user.aggregate';
import { UserRole } from '../../src/modules/users/domain/user-role.enum';

const SEED_PASSWORD = '  Fleet&<123!  ';

describe('Authentication credentials (HTTP)', () => {
  let app: INestApplication;
  let server: Server;
  let user: User;
  const sessions = new Set<string>();

  beforeAll(async () => {
    const secret = randomBytes(32).toString('hex');
    const moduleRef = await Test.createTestingModule({
      imports: [JwtModule.register({ secret })],
      controllers: [AuthController],
      providers: [
        AuthService,
        JwtStrategy,
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        {
          provide: ConfigService,
          useValue: new ConfigService({ jwt: { secret } }),
        },
        {
          provide: UsersService,
          useValue: {
            findById: (id: string) =>
              Promise.resolve(user.id === id ? user : null),
            findByEmail: (email: string) =>
              Promise.resolve(user.email === email ? user : null),
            findByNickname: (nickname: string) =>
              Promise.resolve(user.nickname === nickname ? user : null),
            updatePassword: ({ passwordHash }: { passwordHash: string }) => {
              user.updatePassword(passwordHash);
              return Promise.resolve(user);
            },
          },
        },
        {
          provide: AuthSessionService,
          useValue: {
            generateSessionId: () => randomUUID(),
            store: (id: string) => Promise.resolve(sessions.add(id)),
            revoke: (id: string) => Promise.resolve(sessions.delete(id)),
            isActive: (id: string) => Promise.resolve(sessions.has(id)),
            isLocked: () => Promise.resolve(false),
            refresh: () => Promise.resolve(true),
          },
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new SanitizeInputPipe(),
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
    server = app.getHttpServer() as Server;
  });

  beforeEach(async () => {
    sessions.clear();
    user = User.create({
      nickname: 'aivacol',
      name: 'Administrator',
      email: 'aivacol@example.com',
      passwordHash: await bcrypt.hash(SEED_PASSWORD, 4),
      roles: [UserRole.Admin],
      createdBy: 'system',
    });
  });

  afterAll(async () => app.close());

  it('accepts the exact configured seed password including spaces and symbols', async () => {
    const response = await request(server)
      .post('/auth/login')
      .send({ identifier: 'aivacol', password: SEED_PASSWORD })
      .expect(201);
    const body = response.body as { accessToken: string };
    const profile = await request(server)
      .get('/auth/me')
      .set('Authorization', `Bearer ${body.accessToken}`)
      .expect(200);
    expect(profile.body).toMatchObject({ id: user.id, nickname: 'aivacol' });

    await request(server)
      .post('/auth/login')
      .send({ identifier: 'aivacol', password: SEED_PASSWORD.trim() })
      .expect(401);
  });

  it('changes the exact password and revokes the session used for the change', async () => {
    const login = await request(server)
      .post('/auth/login')
      .send({ identifier: 'aivacol', password: SEED_PASSWORD })
      .expect(201);
    const { accessToken } = login.body as { accessToken: string };
    const newPassword = '  Updated&<456!  ';

    const changed = await request(server)
      .post('/auth/update/password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ oldPassword: SEED_PASSWORD, newPassword })
      .expect(201);
    expect(changed.body).toEqual({ success: true });
    await request(server)
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(401);
    await request(server)
      .post('/auth/login')
      .send({ identifier: 'aivacol', password: newPassword })
      .expect(201);
    await request(server)
      .post('/auth/login')
      .send({ identifier: 'aivacol', password: SEED_PASSWORD })
      .expect(401);
  });
});
