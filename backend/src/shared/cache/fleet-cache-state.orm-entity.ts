import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

export const FLEET_CACHE_STATE_ID = 1;

@Entity({ name: 'fleet_cache_state' })
export class FleetCacheState {
  @PrimaryColumn({ type: 'int' })
  id!: number;

  @Column({ length: 36 })
  generation!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ name: 'created_by', length: 150, default: 'system' })
  createdBy!: string;
}
