import {
  Column,
  Entity,
  ForeignKey,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  RelationId,
} from 'typeorm';

import { AuditableEntity } from '../../../../shared/domain/base.entity';
import { UserOrmEntity } from '../../../users/infrastructure/entities/user.orm-entity';
import { BrandOrmEntity } from './brand.orm-entity';
import { VehicleOrmEntity } from './vehicle.orm-entity';

@Entity({ name: 'models' })
@ForeignKey(() => UserOrmEntity, ['createdBy'], ['id'], {
  name: 'FK_models_created_by',
  onDelete: 'NO ACTION',
})
export class ModelOrmEntity extends AuditableEntity {
  @Column()
  @Index('IDX_models_name', { unique: true })
  name!: string;

  @ManyToOne(() => BrandOrmEntity, (brand) => brand.models, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'brand_id' })
  brand?: BrandOrmEntity | null;

  @RelationId((model: ModelOrmEntity) => model.brand)
  brandId?: string | null;

  @OneToMany(() => VehicleOrmEntity, (vehicle) => vehicle.model)
  vehicles?: VehicleOrmEntity[];
}
