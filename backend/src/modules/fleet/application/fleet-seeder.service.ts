import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFile } from 'node:fs/promises';
import { EntityManager } from 'typeorm';
import { z } from 'zod';

import { RepositoryCacheService } from '../../../shared/cache/repository-cache.service';
import { UnitOfWork } from '../../../shared/unit-of-work/unit-of-work';
import {
  createBrandSchema,
  createModelSchema,
  createVehicleSchema,
} from '../../../shared/validation/fleet.schema';
import { UserOrmEntity } from '../../users/infrastructure/entities/user.orm-entity';
import { BrandOrmEntity } from '../infrastructure/entities/brand.orm-entity';
import { ModelOrmEntity } from '../infrastructure/entities/model.orm-entity';
import { VehicleOrmEntity } from '../infrastructure/entities/vehicle.orm-entity';

const seedEntrySchema = createVehicleSchema
  .omit({ modelId: true })
  .extend({
    licensePlate: z
      .string()
      .trim()
      .pipe(createVehicleSchema.shape.licensePlate),
    chassis: z.string().trim().pipe(createVehicleSchema.shape.chassis),
    renavam: z.string().trim().pipe(createVehicleSchema.shape.renavam),
    modelName: z.string().trim().pipe(createModelSchema.shape.name),
    brandName: z.string().trim().pipe(createBrandSchema.shape.name),
  })
  .strict();

export type VehicleSeedEntry = z.infer<typeof seedEntrySchema>;

export interface FleetSeedSummary {
  brandsCreated: number;
  modelsCreated: number;
  vehiclesCreated: number;
  vehiclesSkipped: number;
}

const EMPTY_SUMMARY: Readonly<FleetSeedSummary> = {
  brandsCreated: 0,
  modelsCreated: 0,
  vehiclesCreated: 0,
  vehiclesSkipped: 0,
};

@Injectable()
export class FleetSeederService {
  private readonly logger = new Logger(FleetSeederService.name);

  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly config: ConfigService,
    private readonly cache: RepositoryCacheService,
  ) {}

  async seedFromFile(filePath: string): Promise<FleetSeedSummary> {
    const raw = await readFile(filePath, 'utf8');
    const entries: unknown = JSON.parse(raw);
    return this.seed(entries);
  }

  async seed(input: unknown): Promise<FleetSeedSummary> {
    const entries = z.array(seedEntrySchema).parse(input);
    const summary = await this.unitOfWork.execute(async (manager) => {
      const nickname = this.config
        .getOrThrow<string>('auth.adminNickname')
        .toLowerCase();
      const administrator = await manager
        .getRepository(UserOrmEntity)
        .findOneBy({ nickname });
      if (!administrator) {
        throw new Error(
          'Create the configured administrator before importing vehicles',
        );
      }

      const totals = { ...EMPTY_SUMMARY };
      for (const entry of entries) {
        const imported = await this.seedEntry(manager, entry, administrator.id);
        totals.brandsCreated += imported.brandsCreated;
        totals.modelsCreated += imported.modelsCreated;
        totals.vehiclesCreated += imported.vehiclesCreated;
        totals.vehiclesSkipped += imported.vehiclesSkipped;
      }
      if (totals.vehiclesCreated > 0) {
        await this.cache.invalidate(manager);
      }
      return totals;
    });

    this.logger.log(`Fleet seed finished: ${JSON.stringify(summary)}`);
    return summary;
  }

  private async seedEntry(
    manager: EntityManager,
    entry: VehicleSeedEntry,
    actor: string,
  ): Promise<FleetSeedSummary> {
    const vehicles = manager.getRepository(VehicleOrmEntity);
    const licensePlate = entry.licensePlate.toUpperCase();
    if (await vehicles.existsBy({ licensePlate })) {
      return { ...EMPTY_SUMMARY, vehiclesSkipped: 1 };
    }

    const brands = manager.getRepository(BrandOrmEntity);
    const existingBrand = await brands.findOneBy({ name: entry.brandName });
    const brand =
      existingBrand ??
      (await brands.save({ name: entry.brandName, createdBy: actor }));
    const models = manager.getRepository(ModelOrmEntity);
    const existingModel = await models.findOneBy({ name: entry.modelName });
    if (existingModel && existingModel.brandId !== brand.id) {
      throw new ConflictException(
        'The seed model belongs to a different brand',
      );
    }
    const model =
      existingModel ??
      (await models.save({ name: entry.modelName, brand, createdBy: actor }));
    await vehicles.save({
      licensePlate,
      chassis: entry.chassis,
      renavam: entry.renavam,
      year: entry.year,
      model,
      createdBy: actor,
    });
    return {
      brandsCreated: existingBrand ? 0 : 1,
      modelsCreated: existingModel ? 0 : 1,
      vehiclesCreated: 1,
      vehiclesSkipped: 0,
    };
  }
}
