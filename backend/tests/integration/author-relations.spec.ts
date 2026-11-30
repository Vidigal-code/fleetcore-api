import { DataSource } from 'typeorm';

import { BrandOrmEntity } from '../../src/modules/fleet/infrastructure/entities/brand.orm-entity';
import { ModelOrmEntity } from '../../src/modules/fleet/infrastructure/entities/model.orm-entity';
import { VehicleOrmEntity } from '../../src/modules/fleet/infrastructure/entities/vehicle.orm-entity';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';
import { UserRole } from '../../src/modules/users/domain/user-role.enum';
import { seedTestActor, TEST_ACTOR_ID } from '../support/test-actor';

describe('Fleet authorship persistence', () => {
  let dataSource: DataSource;

  beforeEach(async () => {
    dataSource = await new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      synchronize: true,
      entities: [
        UserOrmEntity,
        BrandOrmEntity,
        ModelOrmEntity,
        VehicleOrmEntity,
      ],
    }).initialize();
    await seedTestActor(dataSource);
  });

  afterEach(async () => {
    if (dataSource?.isInitialized) await dataSource.destroy();
  });

  it('rejects an author that is not a persisted user', async () => {
    await expect(
      dataSource.getRepository(BrandOrmEntity).save({
        name: 'Unknown author',
        createdBy: '20000000-0000-4000-8000-000000000099',
      }),
    ).rejects.toThrow();
  });

  it('enforces existing authors for models, vehicles and users', async () => {
    const createdBy = '20000000-0000-4000-8000-000000000099';
    await expect(
      dataSource
        .getRepository(ModelOrmEntity)
        .save({ name: 'Unknown model author', createdBy }),
    ).rejects.toThrow();
    const model = await dataSource
      .getRepository(ModelOrmEntity)
      .save({ name: 'Known author', createdBy: TEST_ACTOR_ID });
    await expect(
      dataSource.getRepository(VehicleOrmEntity).save({
        licensePlate: 'ABC1D23',
        chassis: '9BWZZZ377VT004251',
        renavam: '12345678901',
        year: 2024,
        model,
        createdBy,
      }),
    ).rejects.toThrow();
    await expect(
      dataSource.getRepository(UserOrmEntity).save({
        nickname: 'operator',
        name: 'Operator',
        email: 'operator@example.test',
        passwordHash: 'unused-in-persistence-tests',
        roles: [UserRole.Operator],
        createdBy,
      }),
    ).rejects.toThrow();
  });
});
