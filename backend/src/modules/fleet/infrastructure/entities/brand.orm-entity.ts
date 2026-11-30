import { Column, Entity, ForeignKey, Index, OneToMany } from 'typeorm';

import { AuditableEntity } from '../../../../shared/domain/base.entity';
import { UserOrmEntity } from '../../../users/infrastructure/entities/user.orm-entity';
import { ModelOrmEntity } from './model.orm-entity';

@Entity({ name: 'brands' })
@ForeignKey(() => UserOrmEntity, ['createdBy'], ['id'], {
  name: 'FK_brands_created_by',
  onDelete: 'NO ACTION',
})
export class BrandOrmEntity extends AuditableEntity {
  @Column({ unique: true })
  @Index({ unique: true })
  name!: string;

  @OneToMany(() => ModelOrmEntity, (model) => model.brand)
  models?: ModelOrmEntity[];
}
