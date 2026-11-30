import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import type { EntityManager } from 'typeorm';

import { UsersService } from '../../../src/modules/users/application/users.service';
import type { User } from '../../../src/modules/users/domain/user.aggregate';
import type { UserOrmEntity } from '../../../src/modules/users/infrastructure/entities/user.orm-entity';
import { USER_REPOSITORY } from '../../../src/modules/users/users.constants';
import { UnitOfWork } from '../../../src/shared/unit-of-work/unit-of-work';

describe('Administrator seed credentials', () => {
  it('attributes the bootstrap administrator to its own stable identifier', async () => {
    const manager = {
      getRepository: () => ({
        save: (entity: UserOrmEntity) => Promise.resolve(entity),
      }),
    } as unknown as EntityManager;
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: ConfigService,
          useValue: new ConfigService({
            auth: { adminPassword: 'test-only-bootstrap-password' },
          }),
        },
        {
          provide: USER_REPOSITORY,
          useValue: { findByNickname: jest.fn().mockResolvedValue(null) },
        },
        {
          provide: UnitOfWork,
          useValue: {
            execute: (work: (value: EntityManager) => Promise<User>) =>
              work(manager),
          },
        },
      ],
    }).compile();

    const administrator = await moduleRef.get(UsersService).ensureAdminSeed();

    expect(administrator.nickname).toBe('aivacol');
    expect(administrator.createdBy).toBe(administrator.id);
    await moduleRef.close();
  });

  it('refuses to create an administrator without a configured password', async () => {
    const execute = jest.fn();
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: ConfigService, useValue: new ConfigService({ auth: {} }) },
        {
          provide: USER_REPOSITORY,
          useValue: { findByNickname: jest.fn().mockResolvedValue(null) },
        },
        { provide: UnitOfWork, useValue: { execute } },
      ],
    }).compile();

    await expect(moduleRef.get(UsersService).ensureAdminSeed()).rejects.toThrow(
      'auth.adminPassword',
    );
    expect(execute).not.toHaveBeenCalled();
    await moduleRef.close();
  });
});
