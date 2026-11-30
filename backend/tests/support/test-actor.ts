import type { DataSource } from 'typeorm';

import { UserRole } from '../../src/modules/users/domain/user-role.enum';
import { UserOrmEntity } from '../../src/modules/users/infrastructure/entities/user.orm-entity';

export const TEST_ACTOR_ID = '20000000-0000-4000-8000-000000000001';

export async function seedTestActor(dataSource: DataSource): Promise<void> {
  await dataSource.getRepository(UserOrmEntity).save({
    id: TEST_ACTOR_ID,
    nickname: 'aivacol',
    name: 'Test administrator',
    email: 'aivacol@example.test',
    passwordHash: 'unused-in-persistence-tests',
    roles: [UserRole.Admin],
    createdBy: TEST_ACTOR_ID,
  });
}
