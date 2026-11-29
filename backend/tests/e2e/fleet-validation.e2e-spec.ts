import type { Server } from 'node:http';

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { QueryFailedError } from 'typeorm';

import { AllExceptionsFilter } from '../../src/apps/api/filters/all-exceptions.filter';

import { BrandsService } from '../../src/modules/fleet/application/brands.service';
import { ModelsService } from '../../src/modules/fleet/application/models.service';
import { VehiclesService } from '../../src/modules/fleet/application/vehicles.service';
import { BrandsController } from '../../src/modules/fleet/interfaces/http/brands.controller';
import { ModelsController } from '../../src/modules/fleet/interfaces/http/models.controller';
import { VehiclesController } from '../../src/modules/fleet/interfaces/http/vehicles.controller';

describe('Fleet HTTP validation', () => {
  let app: INestApplication;
  const service = {
    findById: jest.fn().mockResolvedValue(null),
    listByBrand: jest.fn().mockResolvedValue([]),
    update: jest.fn().mockResolvedValue(null),
    remove: jest.fn().mockResolvedValue(undefined),
    create: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [BrandsController, ModelsController, VehiclesController],
      providers: [BrandsService, ModelsService, VehiclesService].map(
        (provide) => ({
          provide,
          useValue: service,
        }),
      ),
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => app.close());
  beforeEach(() => jest.clearAllMocks());

  it.each(['brands', 'models', 'vehicles'])(
    'rejects malformed %s identifiers before persistence',
    async (resource) => {
      const server = app.getHttpServer() as Server;
      const path = `/${resource}/invalid-id`;
      expect((await request(server).get(path)).status).toBe(400);
      expect((await request(server).patch(path).send({})).status).toBe(400);
      expect((await request(server).delete(path)).status).toBe(400);
      expect(service.findById).not.toHaveBeenCalled();
      expect(service.update).not.toHaveBeenCalled();
      expect(service.remove).not.toHaveBeenCalled();
    },
  );

  it('rejects malformed model brand filters before persistence', async () => {
    const response = await request(app.getHttpServer() as Server)
      .get('/models')
      .query({ brandId: 'invalid-id' });
    expect(response.status).toBe(400);
    expect(service.listByBrand).not.toHaveBeenCalled();
  });

  it.each([2601, 2627, 547])(
    'returns a conflict when SQL Server rejects a concurrent write with code %s',
    async (number) => {
      const driverError = Object.assign(
        new Error('Database constraint failed'),
        { number },
      );
      service.create.mockRejectedValueOnce(
        new QueryFailedError('INSERT', [], driverError),
      );
      const response = await request(app.getHttpServer() as Server)
        .post('/brands')
        .send({ name: 'Aivacol' });
      expect(response.status).toBe(409);
      expect(response.body).not.toHaveProperty('query');
    },
  );
});
