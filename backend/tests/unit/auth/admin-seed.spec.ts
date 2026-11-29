import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { UsersService } from '../../../src/modules/users/application/users.service';
import { USER_REPOSITORY } from '../../../src/modules/users/users.constants';
import { UnitOfWork } from '../../../src/shared/unit-of-work/unit-of-work';

describe('Administrator seed credentials', () => {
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
