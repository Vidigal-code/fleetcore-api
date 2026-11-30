import {
  Inject,
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';

import { UnitOfWork } from '../../../shared/unit-of-work/unit-of-work';
import { RepositoryCacheService } from '../../../shared/cache/repository-cache.service';
import type { BrandRepository } from '../domain/brand.repository';
import { Model } from '../domain/model.aggregate';
import type { ModelRepository } from '../domain/model.repository';
import { CreateModelDto } from '../dto/create-model.dto';
import { UpdateModelDto } from '../dto/update-model.dto';
import { ModelOrmEntity } from '../infrastructure/entities/model.orm-entity';
import { VehicleOrmEntity } from '../infrastructure/entities/vehicle.orm-entity';
import { ModelTypeOrmRepository } from '../infrastructure/repositories/model.typeorm.repository';
import { BRAND_REPOSITORY, MODEL_REPOSITORY } from '../fleet.constants';

@Injectable()
export class ModelsService {
  @Inject(RepositoryCacheService)
  private readonly repositoryCache!: RepositoryCacheService;

  constructor(
    @Inject(MODEL_REPOSITORY) private readonly repository: ModelRepository,
    @Inject(BRAND_REPOSITORY) private readonly brandRepository: BrandRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  list(): Promise<Model[]> {
    return this.repository.list();
  }

  listByBrand(brandId: string): Promise<Model[]> {
    return this.repository.listByBrand(brandId);
  }

  findById(id: string): Promise<Model | null> {
    return this.repository.findById(id);
  }

  async create(input: CreateModelDto, actor: string): Promise<Model> {
    if (input.brandId) {
      const brand = await this.brandRepository.findById(input.brandId);
      if (!brand) {
        throw new NotFoundException('Brand not found');
      }
    }

    const existing = await this.repository.findByName(input.name);
    if (existing) {
      throw new ConflictException('Model already exists');
    }

    const model = Model.create({
      name: input.name,
      brandId: input.brandId ?? null,
      createdBy: actor,
    });

    const created = await this.unitOfWork.execute((manager) =>
      this.scopedRepository(manager).save(model),
    );

    return created;
  }

  async update(id: string, input: UpdateModelDto): Promise<Model> {
    const model = await this.repository.findById(id);
    if (!model) {
      throw new NotFoundException('Model not found');
    }

    if (input.brandId) {
      const brand = await this.brandRepository.findById(input.brandId);
      if (!brand) {
        throw new NotFoundException('Brand not found');
      }
      model.assignBrand(input.brandId);
    }

    if (input.name && input.name !== model.name) {
      const duplicate = await this.repository.findByName(input.name);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException('Model name already in use');
      }
      model.rename(input.name);
    }

    if (input.brandId === null) {
      model.assignBrand(null);
    }

    const updated = await this.unitOfWork.execute(async (manager) => {
      const saved = await this.scopedRepository(manager).save(model);
      await this.repositoryCache.invalidate(manager);
      return saved;
    });

    return updated;
  }

  async remove(id: string): Promise<void> {
    const model = await this.repository.findById(id);
    if (!model) {
      throw new NotFoundException('Model not found');
    }

    await this.unitOfWork.execute(async (manager) => {
      const hasVehicles = await manager
        .getRepository(VehicleOrmEntity)
        .existsBy({ model: { id } });
      if (hasVehicles) {
        throw new ConflictException('Model is in use by vehicles');
      }
      await this.scopedRepository(manager).remove(model);
    });
  }

  private scopedRepository(manager: EntityManager): ModelRepository {
    return ModelTypeOrmRepository.create(manager.getRepository(ModelOrmEntity));
  }
}
