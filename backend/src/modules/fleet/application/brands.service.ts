import {
  Inject,
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';

import { UnitOfWork } from '../../../shared/unit-of-work/unit-of-work';
import { RepositoryCacheService } from '../../../shared/cache/repository-cache.service';
import { Brand } from '../domain/brand.aggregate';
import type { BrandRepository } from '../domain/brand.repository';
import { CreateBrandDto } from '../dto/create-brand.dto';
import { UpdateBrandDto } from '../dto/update-brand.dto';
import { BrandOrmEntity } from '../infrastructure/entities/brand.orm-entity';
import { BrandTypeOrmRepository } from '../infrastructure/repositories/brand.typeorm.repository';
import { BRAND_REPOSITORY } from '../fleet.constants';

@Injectable()
export class BrandsService {
  @Inject(RepositoryCacheService)
  private readonly repositoryCache!: RepositoryCacheService;

  constructor(
    @Inject(BRAND_REPOSITORY) private readonly repository: BrandRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  list(): Promise<Brand[]> {
    return this.repository.list();
  }

  findById(id: string): Promise<Brand | null> {
    return this.repository.findById(id);
  }

  async create(input: CreateBrandDto, createdBy: string): Promise<Brand> {
    const existing = await this.repository.findByName(input.name);
    if (existing) {
      throw new ConflictException('Brand already exists');
    }

    const brand = Brand.create({ name: input.name, createdBy });

    const created = await this.unitOfWork.execute((manager) =>
      this.scopedRepository(manager).save(brand),
    );

    return created;
  }

  async update(id: string, input: UpdateBrandDto): Promise<Brand> {
    const brand = await this.repository.findById(id);
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    if (input.name && input.name !== brand.name) {
      const duplicated = await this.repository.findByName(input.name);
      if (duplicated && duplicated.id !== id) {
        throw new ConflictException('Brand name already in use');
      }
      brand.rename(input.name);
    }

    const updated = await this.unitOfWork.execute((manager) =>
      this.scopedRepository(manager).save(brand),
    );

    return updated;
  }

  async remove(id: string): Promise<void> {
    const brand = await this.repository.findById(id);
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    await this.unitOfWork.execute(async (manager) => {
      await this.scopedRepository(manager).remove(brand);
      await this.repositoryCache.invalidate(manager);
    });
  }

  private scopedRepository(manager: EntityManager): BrandRepository {
    return BrandTypeOrmRepository.create(manager.getRepository(BrandOrmEntity));
  }
}
