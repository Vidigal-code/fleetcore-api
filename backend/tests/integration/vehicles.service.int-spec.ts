import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { VehiclesService } from '../../src/modules/fleet/application/vehicles.service';
import { UnitOfWork } from '../../src/shared/unit-of-work/unit-of-work';
import { VehicleOrmEntity } from '../../src/modules/fleet/infrastructure/entities/vehicle.orm-entity';
import { ModelOrmEntity } from '../../src/modules/fleet/infrastructure/entities/model.orm-entity';
import { BrandOrmEntity } from '../../src/modules/fleet/infrastructure/entities/brand.orm-entity';
import {
  VEHICLE_REPOSITORY,
  MODEL_REPOSITORY,
  BRAND_REPOSITORY,
} from '../../src/modules/fleet/fleet.constants';
import { VehicleTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/vehicle.typeorm.repository';
import { ModelTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/model.typeorm.repository';
import { BrandTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/brand.typeorm.repository';
import { AuditService } from '../../src/modules/audit/audit.service';
import { RedisService } from '../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../src/shared/cache/repository-cache.service';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';
import { seedTestActor, TEST_ACTOR_ID } from '../support/test-actor';

describe('VehiclesService (integration)', () => {
  let dataSource: DataSource;
  let vehiclesService: VehiclesService;
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          dropSchema: true,
          entities: [
            UserOrmEntity,
            VehicleOrmEntity,
            ModelOrmEntity,
            BrandOrmEntity,
          ],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([
          VehicleOrmEntity,
          ModelOrmEntity,
          BrandOrmEntity,
        ]),
      ],
      providers: [
        VehiclesService,
        UnitOfWork,
        {
          provide: VEHICLE_REPOSITORY,
          useFactory: (ds: DataSource) =>
            VehicleTypeOrmRepository.create(ds.getRepository(VehicleOrmEntity)),
          inject: [DataSource],
        },
        {
          provide: MODEL_REPOSITORY,
          useFactory: (ds: DataSource) =>
            ModelTypeOrmRepository.create(ds.getRepository(ModelOrmEntity)),
          inject: [DataSource],
        },
        {
          provide: BRAND_REPOSITORY,
          useFactory: (ds: DataSource) =>
            BrandTypeOrmRepository.create(ds.getRepository(BrandOrmEntity)),
          inject: [DataSource],
        },
        { provide: AuditService, useValue: { record: jest.fn() } },
        {
          provide: RedisService,
          useValue: {
            get: jest.fn().mockResolvedValue(null),
            set: jest.fn(),
          },
        },
        {
          // Stub que delega direto ao loader (sem Redis), garantindo que a busca
          // real do repositorio (incluindo o orderBy) seja exercitada.
          provide: RepositoryCacheService,
          useValue: {
            fetch: ({ loader }: { loader: () => Promise<unknown> }) => loader(),
            invalidate: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: { getOrThrow: jest.fn().mockReturnValue(60) },
        },
      ],
    }).compile();

    dataSource = moduleRef.get(DataSource);
    await seedTestActor(dataSource);
    vehiclesService = moduleRef.get(VehiclesService);
  });

  afterEach(async () => {
    await moduleRef?.close();
  });

  it('persists vehicles via TypeORM repositories', async () => {
    const modelRepo = dataSource.getRepository(ModelOrmEntity);
    const model = await modelRepo.save({
      id: 'model-1',
      name: 'Model S',
      brandId: null,
      createdBy: TEST_ACTOR_ID,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const vehicle = await vehiclesService.create(
      {
        licensePlate: 'ABC1D23',
        chassis: 'CHASSIS123',
        renavam: 'RENAVAM123',
        year: 2024,
        modelId: model.id,
      },
      TEST_ACTOR_ID,
    );

    const vehicleRecord = await dataSource
      .getRepository(VehicleOrmEntity)
      .findOne({ where: { id: vehicle.id } });

    expect(vehicleRecord).toBeTruthy();
    expect(vehicleRecord?.licensePlate).toBe('ABC1D23');
  });

  it('searches vehicles ordered by license plate ascending', async () => {
    const modelRepo = dataSource.getRepository(ModelOrmEntity);
    const model = await modelRepo.save({
      id: 'model-1',
      name: 'Model S',
      brandId: null,
      createdBy: TEST_ACTOR_ID,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await vehiclesService.create(
      {
        licensePlate: 'ZZZ9Z99',
        chassis: 'CHASSIS-Z',
        renavam: 'RENAVAM-Z',
        year: 2024,
        modelId: model.id,
      },
      TEST_ACTOR_ID,
    );
    await vehiclesService.create(
      {
        licensePlate: 'AAA1A11',
        chassis: 'CHASSIS-A',
        renavam: 'RENAVAM-A',
        year: 2023,
        modelId: model.id,
      },
      TEST_ACTOR_ID,
    );

    const result = await vehiclesService.search({ page: 1, limit: 20 });

    expect(result.total).toBe(2);
    expect(result.items.map((vehicle) => vehicle.licensePlate)).toEqual([
      'AAA1A11',
      'ZZZ9Z99',
    ]);
  });
});
