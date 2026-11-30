import { randomUUID } from 'node:crypto';
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class AddFleetCacheState1795986003000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'fleet_cache_state',
        columns: [
          { name: 'id', type: 'int', isPrimary: true },
          { name: 'generation', type: 'nvarchar', length: '36' },
          { name: 'created_at', type: 'datetime2', default: 'SYSDATETIME()' },
          { name: 'updated_at', type: 'datetime2', default: 'SYSDATETIME()' },
          {
            name: 'created_by',
            type: 'nvarchar',
            length: '150',
            default: "'system'",
          },
        ],
      }),
    );
    await queryRunner.manager
      .createQueryBuilder()
      .insert()
      .into('fleet_cache_state')
      .values({
        id: 1,
        generation: randomUUID(),
      })
      .execute();
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('fleet_cache_state');
  }
}
