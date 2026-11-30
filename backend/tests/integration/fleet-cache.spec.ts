import { ConfigService } from '@nestjs/config';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, QueryFailedError } from 'typeorm';

import { BrandsService } from '../../src/modules/fleet/application/brands.service';
import { ModelsService } from '../../src/modules/fleet/application/models.service';
import { Model } from '../../src/modules/fleet/domain/model.aggregate';
import { VehiclesService } from '../../src/modules/fleet/application/vehicles.service';
import {
  BRAND_REPOSITORY,
  MODEL_REPOSITORY,
  VEHICLE_REPOSITORY,
} from '../../src/modules/fleet/fleet.constants';
import { BrandOrmEntity } from '../../src/modules/fleet/infrastructure/entities/brand.orm-entity';
import { ModelOrmEntity } from '../../src/modules/fleet/infrastructure/entities/model.orm-entity';
import { VehicleOrmEntity } from '../../src/modules/fleet/infrastructure/entities/vehicle.orm-entity';
import { BrandTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/brand.typeorm.repository';
import { ModelTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/model.typeorm.repository';
import { VehicleTypeOrmRepository } from '../../src/modules/fleet/infrastructure/repositories/vehicle.typeorm.repository';
import { RedisService } from '../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../src/shared/cache/repository-cache.service';
import {
  FleetCacheState,
  FLEET_CACHE_STATE_ID,
} from '../../src/shared/cache/fleet-cache-state.orm-entity';
import { UnitOfWork } from '../../src/shared/unit-of-work/unit-of-work';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';
import { seedTestActor, TEST_ACTOR_ID } from '../support/test-actor';

describe('Fleet vehicle cache integration', () => {
  let moduleRef: TestingModule;
  let dataSource: DataSource;
  let brands: BrandsService;
  let models: ModelsService;
  let vehicles: VehiclesService;
  let redisAvailable: boolean;
  const actor = TEST_ACTOR_ID;
  const pagination = { page: 1, limit: 20 };

  beforeEach(async () => {
    redisAvailable = true;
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
    const cache = new Map<string, string>();
    moduleRef = await Test.createTestingModule({
      providers: [
        BrandsService,
        ModelsService,
        VehiclesService,
        UnitOfWork,
        RepositoryCacheService,
        { provide: DataSource, useValue: dataSource },
        {
          provide: ConfigService,
          useValue: new ConfigService({ redis: { ttlSeconds: 60 } }),
        },
        {
          provide: BRAND_REPOSITORY,
          useValue: BrandTypeOrmRepository.create(
            dataSource.getRepository(BrandOrmEntity),
          ),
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
        {
          provide: RedisService,
          useValue: {
            get: (key: string) => {
              if (!redisAvailable) throw new Error('Redis unavailable');
              return cache.get(key) ?? null;
            },
            set: (key: string, value: string) => {
              if (!redisAvailable) throw new Error('Redis unavailable');
              return cache.set(key, value);
            },
            delete: (key: string) => cache.delete(key),
          },
        },
      ],
    }).compile();
    brands = moduleRef.get(BrandsService);
    models = moduleRef.get(ModelsService);
    vehicles = moduleRef.get(VehiclesService);
  });

  afterEach(async () => {
    await moduleRef.close();
    if (dataSource.isInitialized) await dataSource.destroy();
  });

  it('refreshes brand-filtered vehicle searches after a model changes brand', async () => {
    const oldBrand = await brands.create({ name: 'Old brand' }, actor);
    const newBrand = await brands.create({ name: 'New brand' }, actor);
    const model = await models.create(
      { name: 'Model', brandId: oldBrand.id },
      actor,
    );
    await vehicles.create(
      {
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        modelId: model.id,
      },
      actor,
    );
    expect(
      (await vehicles.search({ ...pagination, brandId: oldBrand.id })).total,
    ).toBe(1);

    await models.update(model.id, { brandId: newBrand.id });

    expect(
      (await vehicles.search({ ...pagination, brandId: oldBrand.id })).total,
    ).toBe(0);
    expect(
      (await vehicles.search({ ...pagination, brandId: newBrand.id })).total,
    ).toBe(1);
  });

  it('refreshes brand-filtered vehicle searches after deleting the brand', async () => {
    const brand = await brands.create({ name: 'Brand' }, actor);
    const model = await models.create(
      { name: 'Model', brandId: brand.id },
      actor,
    );
    await vehicles.create(
      {
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        modelId: model.id,
      },
      actor,
    );
    expect(
      (await vehicles.search({ ...pagination, brandId: brand.id })).total,
    ).toBe(1);

    await brands.remove(brand.id);

    expect(
      (await vehicles.search({ ...pagination, brandId: brand.id })).total,
    ).toBe(0);
    expect((await vehicles.search(pagination)).total).toBe(1);
  });

  it('preserves vehicles and their model when the model is still in use', async () => {
    const model = await models.create({ name: 'Active model' }, actor);
    const vehicle = await vehicles.create(
      {
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        modelId: model.id,
      },
      actor,
    );

    await expect(models.remove(model.id)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect((await models.findById(model.id))?.id).toBe(model.id);
    expect((await vehicles.findById(vehicle.id)).modelId).toBe(model.id);

    await vehicles.remove(vehicle.id);
    await models.remove(model.id);
    expect(await models.findById(model.id)).toBeNull();
  });

  it('enforces model name uniqueness even when a write bypasses preflight checks', async () => {
    await models.create({ name: 'Unique model' }, actor);
    const repository = moduleRef.get<ModelTypeOrmRepository>(MODEL_REPOSITORY);

    await expect(
      repository.save(
        Model.create({ name: 'Unique model', brandId: null, createdBy: actor }),
      ),
    ).rejects.toBeInstanceOf(QueryFailedError);
    expect((await models.list()).map((model) => model.name)).toEqual([
      'Unique model',
    ]);
  });

  it('commits mutations while Redis is unavailable and never restores the old cache', async () => {
    const model = await models.create({ name: 'Offline cache model' }, actor);
    const vehicle = await vehicles.create(
      {
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        modelId: model.id,
      },
      actor,
    );
    expect((await vehicles.findById(vehicle.id)).year).toBe(2024);
    expect((await vehicles.search(pagination)).items[0].year).toBe(2024);

    redisAvailable = false;
    await expect(
      vehicles.update(vehicle.id, { year: 2025 }),
    ).resolves.toMatchObject({ year: 2025 });
    expect((await vehicles.findById(vehicle.id)).year).toBe(2025);
    redisAvailable = true;

    expect((await vehicles.findById(vehicle.id)).year).toBe(2025);
    expect((await vehicles.search(pagination)).items[0].year).toBe(2025);
  });

  it('rolls back the mutation if its cache generation cannot be committed', async () => {
    const model = await models.create({ name: 'Atomic cache model' }, actor);
    const vehicle = await vehicles.create(
      {
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        modelId: model.id,
      },
      actor,
    );
    const cacheState = dataSource.getRepository(FleetCacheState);
    await cacheState.delete(FLEET_CACHE_STATE_ID);

    await expect(vehicles.update(vehicle.id, { year: 2025 })).rejects.toThrow(
      'Fleet cache state is missing',
    );

    await cacheState.save({ id: FLEET_CACHE_STATE_ID, generation: 'restored' });
    expect((await vehicles.findById(vehicle.id)).year).toBe(2024);
    expect((await vehicles.search(pagination)).items[0].year).toBe(2024);
  });
});
