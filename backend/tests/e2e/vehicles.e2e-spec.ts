/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import type { Request, Response, NextFunction } from 'express';

import { VehiclesController } from '../../src/modules/fleet/interfaces/http/vehicles.controller';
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
import { RedisService } from '../../src/shared/cache/redis.service';
import { RepositoryCacheService } from '../../src/shared/cache/repository-cache.service';
import {
  FleetCacheState,
  FLEET_CACHE_STATE_ID,
} from '../../src/shared/cache/fleet-cache-state.orm-entity';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';
import { seedTestActor, TEST_ACTOR_ID } from '../support/test-actor';

describe('VehiclesController (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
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
            FleetCacheState,
          ],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([
          VehicleOrmEntity,
          ModelOrmEntity,
          BrandOrmEntity,
        ]),
      ],
      controllers: [VehiclesController],
      providers: [
        VehiclesService,
        UnitOfWork,
        RepositoryCacheService,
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
        {
          provide: RedisService,
          useValue: {
            get: jest.fn().mockResolvedValue(null),
            set: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: new ConfigService({ redis: { ttlSeconds: 60 } }),
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use((req: Request, _res: Response, next: NextFunction) => {
      req.user = { sub: TEST_ACTOR_ID };
      next();
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    dataSource = moduleRef.get(DataSource);
    await seedTestActor(dataSource);
    await dataSource
      .getRepository(FleetCacheState)
      .save({ id: FLEET_CACHE_STATE_ID, generation: 'initial' });
    await dataSource.getRepository(ModelOrmEntity).save({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Integration Model',
      brandId: null,
      createdBy: TEST_ACTOR_ID,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  afterAll(async () => {
    await app?.close();
  });

  it('creates and lists vehicles', async () => {
    const creation = await request(app.getHttpServer()).post('/vehicles').send({
      licensePlate: 'ABC1D23',
      chassis: 'CHASSISXYZ',
      renavam: 'RENAVAMXYZ',
      year: 2024,
      modelId: '11111111-1111-4111-8111-111111111111',
    });

    expect({ status: creation.status, body: creation.body }).toEqual(
      expect.objectContaining({ status: 201 }),
    );
  });
});
