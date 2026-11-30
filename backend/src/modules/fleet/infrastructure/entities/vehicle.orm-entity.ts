import {
  Column,
  Entity,
  ForeignKey,
  Index,
  JoinColumn,
  ManyToOne,
  RelationId,
} from 'typeorm';

import { AuditableEntity } from '../../../../shared/domain/base.entity';
import { UserOrmEntity } from '../../../users/infrastructure/entities/user.orm-entity';
import { VEHICLE_IDENTIFIER_MAX_LENGTH } from '../../../../shared/validation/fleet.schema';
import { ModelOrmEntity } from './model.orm-entity';

const LICENSE_PLATE_STORAGE_LENGTH = 20;

@Entity({ name: 'vehicles' })
@ForeignKey(() => UserOrmEntity, ['createdBy'], ['id'], {
  name: 'FK_vehicles_created_by',
  onDelete: 'NO ACTION',
})
export class VehicleOrmEntity extends AuditableEntity {
  @Column({
    name: 'license_plate',
    length: LICENSE_PLATE_STORAGE_LENGTH,
    unique: true,
  })
  @Index({ unique: true })
  licensePlate!: string;

  @Column({ length: VEHICLE_IDENTIFIER_MAX_LENGTH, unique: true })
  @Index({ unique: true })
  chassis!: string;

  @Column({ length: VEHICLE_IDENTIFIER_MAX_LENGTH, unique: true })
  @Index({ unique: true })
  renavam!: string;

  @Column()
  year!: number;

  @ManyToOne(() => ModelOrmEntity, (model) => model.vehicles, {
    nullable: false,
    onDelete: 'NO ACTION',
  })
  @JoinColumn({ name: 'model_id' })
  model!: ModelOrmEntity;

  @RelationId((vehicle: VehicleOrmEntity) => vehicle.model)
  modelId!: string;
}
