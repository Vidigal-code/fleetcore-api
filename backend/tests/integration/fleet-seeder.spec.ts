import { ConfigService } from '@nestjs/config';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { join } from 'node:path';
import { ZodError } from 'zod';

import { FleetSeederService } from '../../src/modules/fleet/application/fleet-seeder.service';
import { VehiclesService } from '../../src/modules/fleet/application/vehicles.service';
import {
  MODEL_REPOSITORY,
  VEHICLE_REPOSITORY,
} from '../../src/modules/fleet/fleet.constants';
import { BrandOrmEntity } from '../../src/modules/fleet/infrastructure/entities/brand.orm-entity';
import { ModelOrmEntity } from '../../src/modules/fleet/infrastructure/entities/model.orm-entity';
import { VehicleOrmEntity } from '../../src/modules/fleet/infrastructure/entities/vehicle.orm-entity';
import { ModelTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/model.typeorm.repository';
import { VehicleTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/vehicle.typeorm.repository';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';
import {
  FleetCacheState,
  FLEET_CACHE_STATE_ID,
} from '../../src/shared/cache/fleet-cache-state.orm-entity';
import { RedisService } from '../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../src/shared/cache/repository-cache.service';
import { UnitOfWork } from '../../src/shared/unit-of-work/unit-of-work';
import { seedTestActor, TEST_ACTOR_ID } from '../support/test-actor';

const entry = {
  licensePlate: 'ABC1D23',
  chassis: '9BWZZZ377VT004251',
  renavam: '12345678901',
  year: 2024,
  modelName: 'Seed model',
  brandName: 'Seed brand',
};

describe('Fleet seed workflow', () => {
  let dataSource: DataSource;
  let moduleRef: TestingModule;
  let seeder: FleetSeederService;
  let vehicles: VehiclesService;

  beforeEach(async () => {
    dataSource = await new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true,
      entities: [
        UserOrmEntity,
        BrandOrmEntity,
        ModelOrmEntity,
        VehicleOrmEntity,
        FleetCacheState,
      ],
    }).initialize();
    await seedTestActor(dataSource);
    await dataSource
      .getRepository(FleetCacheState)
      .save({ id: FLEET_CACHE_STATE_ID, generation: 'initial' });
    const values = new Map<string, string>();
    moduleRef = await Test.createTestingModule({
      providers: [
        FleetSeederService,
        VehiclesService,
        UnitOfWork,
        RepositoryCacheService,
        { provide: DataSource, useValue: dataSource },
        {
          provide: ConfigService,
          useValue: new ConfigService({
            auth: { adminNickname: 'aivacol' },
            redis: { ttlSeconds: 60 },
          }),
        },
        {
          provide: RedisService,
          useValue: {
            get: (key: string) => Promise.resolve(values.get(key) ?? null),
            set: (key: string, value: string) =>
              Promise.resolve(values.set(key, value)),
          },
        },
        {
          provide: MODEL_REPOSITORY,
          useValue: ModelTypeOrmRepository.create(
            dataSource.getRepository(ModelOrmEntity),
          ),
        },
        {
          provide: VEHICLE_REPOSITORY,
          useValue: VehicleTypeOrmRepository.create(
            dataSource.getRepository(VehicleOrmEntity),
          ),
        },
      ],
    }).compile();
    seeder = moduleRef.get(FleetSeederService);
    vehicles = moduleRef.get(VehiclesService);
  });

  afterEach(async () => {
    await moduleRef?.close();
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('imports with a real administrator and refreshes cached vehicle queries', async () => {
    expect((await vehicles.search({ page: 1, limit: 20 })).total).toBe(0);

    const summary = await seeder.seed([entry]);

    expect(summary).toEqual({
      brandsCreated: 1,
      modelsCreated: 1,
      vehiclesCreated: 1,
      vehiclesSkipped: 0,
    });
    const result = await vehicles.search({ page: 1, limit: 20 });
    expect(result.total).toBe(1);
    expect(result.items[0].createdBy).toBe(TEST_ACTOR_ID);
  });

  it('rejects the complete dataset before writing when a later entry is invalid', async () => {
    await expect(
      seeder.seed([
        entry,
        {
          ...entry,
          licensePlate: 'DEF2G34',
          chassis: 'different-chassis',
          renavam: 'different-renavam',
          year: 1800,
        },
      ]),
    ).rejects.toBeInstanceOf(ZodError);

    expect(await dataSource.getRepository(BrandOrmEntity).count()).toBe(0);
    expect(await dataSource.getRepository(ModelOrmEntity).count()).toBe(0);
    expect(await dataSource.getRepository(VehicleOrmEntity).count()).toBe(0);
    expect(
      (
        await dataSource
          .getRepository(FleetCacheState)
          .findOneByOrFail({ id: FLEET_CACHE_STATE_ID })
      ).generation,
    ).toBe('initial');
  });

  it('reuses existing records without creating orphan models or changing cache generation', async () => {
    await seeder.seed([entry]);
    const before = await dataSource
      .getRepository(FleetCacheState)
      .findOneByOrFail({ id: FLEET_CACHE_STATE_ID });

    const summary = await seeder.seed([
      { ...entry, brandName: 'Unused brand', modelName: 'Unused model' },
    ]);

    expect(summary).toEqual({
      brandsCreated: 0,
      modelsCreated: 0,
      vehiclesCreated: 0,
      vehiclesSkipped: 1,
    });
    expect(await dataSource.getRepository(BrandOrmEntity).count()).toBe(1);
    expect(await dataSource.getRepository(ModelOrmEntity).count()).toBe(1);
    expect(
      await dataSource
        .getRepository(FleetCacheState)
        .findOneByOrFail({ id: FLEET_CACHE_STATE_ID }),
    ).toEqual(before);
  });

  it('rolls back the complete import when another vehicle uses the same chassis', async () => {
    await expect(
      seeder.seed([
        entry,
        {
          ...entry,
          licensePlate: 'DEF2G34',
          renavam: 'other-renavam',
          brandName: 'Other brand',
          modelName: 'Other model',
        },
      ]),
    ).rejects.toThrow();

    expect(await dataSource.getRepository(BrandOrmEntity).count()).toBe(0);
    expect(await dataSource.getRepository(ModelOrmEntity).count()).toBe(0);
    expect(await dataSource.getRepository(VehicleOrmEntity).count()).toBe(0);
    expect((await vehicles.search({ page: 1, limit: 20 })).total).toBe(0);
  });

  it('rejects a model assigned to another brand and preserves the existing fleet', async () => {
    await seeder.seed([entry]);

    await expect(
      seeder.seed([
        {
          ...entry,
          licensePlate: 'DEF2G34',
          chassis: 'other-chassis',
          renavam: 'other-renavam',
          brandName: 'Other brand',
        },
      ]),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(await dataSource.getRepository(BrandOrmEntity).count()).toBe(1);
    expect(await dataSource.getRepository(VehicleOrmEntity).count()).toBe(1);
  });

  it('requires the configured administrator before importing the dataset', async () => {
    moduleRef
      .get(ConfigService)
      .set('auth.adminNickname', 'missing-administrator');

    await expect(seeder.seed([entry])).rejects.toThrow(
      'Create the configured administrator',
    );
    expect(await dataSource.getRepository(VehicleOrmEntity).count()).toBe(0);
  });

  it('uses the same nickname normalization as administrator bootstrap', async () => {
    moduleRef.get(ConfigService).set('auth.adminNickname', 'AIVACOL');

    const summary = await seeder.seed([entry]);

    expect(summary.vehiclesCreated).toBe(1);
  });

  it('imports the repository mock file and safely skips it on subsequent runs', async () => {
    const filePath = join(__dirname, '../../seeds/seed_vehicles.json');

    const first = await seeder.seedFromFile(filePath);
    const second = await seeder.seedFromFile(filePath);

    expect(first.vehiclesCreated).toBe(3);
    expect(second).toEqual({
      brandsCreated: 0,
      modelsCreated: 0,
      vehiclesCreated: 0,
      vehiclesSkipped: 3,
    });
    expect((await vehicles.search({ page: 1, limit: 20 })).total).toBe(3);
  });
});
