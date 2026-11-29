/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/unbound-method */
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { RepositoryCacheService } from '../../../src/shared/cache/repository-cache.service';

import { BrandsService } from '../../../src/modules/fleet/application/brands.service';
import { Brand } from '../../../src/modules/fleet/domain/brand.aggregate';
import type { BrandRepository } from '../../../src/modules/fleet/domain/brand.repository';
import { UnitOfWork } from '../../../src/shared/unit-of-work/unit-of-work';
import { BrandTypeOrmRepository } from '../../../src/modules/fleet/infrastructure/repositories/brand.typeorm.repository';
import { BRAND_REPOSITORY } from '../../../src/modules/fleet/fleet.constants';

describe('BrandsService', () => {
  let service: BrandsService;
  let repository: jest.Mocked<BrandRepository>;
  let unitOfWork: jest.Mocked<UnitOfWork>;

  beforeEach(async () => {
    repository = {
      findById: jest.fn(),
      findByName: jest.fn(),
      list: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };

    unitOfWork = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<UnitOfWork>;

    const moduleRef = await Test.createTestingModule({
      providers: [
        BrandsService,
        { provide: BRAND_REPOSITORY, useValue: repository },
        { provide: UnitOfWork, useValue: unitOfWork },
        {
          provide: RepositoryCacheService,
          useValue: { invalidate: jest.fn() },
        },
      ],
    }).compile();
    service = moduleRef.get(BrandsService);
  });

  afterEach(() => jest.restoreAllMocks());

  it('throws on duplicated brand name', async () => {
    repository.findByName.mockResolvedValue(
      Brand.create({ name: 'Ford', createdBy: 'tester' }),
    );

    await expect(
      service.create({ name: 'Ford' }, 'tester'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('removes a brand', async () => {
    const brand = Brand.create({ name: 'Ford', createdBy: 'tester' });
    repository.findById.mockResolvedValue(brand);

    const scopedRepository = {
      save: jest.fn(),
      remove: jest.fn().mockResolvedValue(undefined),
    } as unknown as BrandRepository;

    jest
      .spyOn(BrandTypeOrmRepository, 'create')
      .mockReturnValue(scopedRepository);
    unitOfWork.execute.mockImplementation(async (work) => {
      const manager = { getRepository: jest.fn() } as any;
      return work(manager);
    });

    await service.remove(brand.id);

    expect(scopedRepository.remove).toHaveBeenCalledWith(brand);
  });

  it('throws when updating a missing brand', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.update('missing', { name: 'New' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
