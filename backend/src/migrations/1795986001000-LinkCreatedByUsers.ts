import { MigrationInterface, QueryRunner, TableForeignKey } from 'typeorm';

const TABLES = ['users', 'brands', 'models', 'vehicles'] as const;
const LEGACY_ACTOR = 'system';
const LEGACY_ADMINISTRATOR = 'aivacol';
const CREATOR_MATCH = `
  (LEN(target.created_by) = 36 AND creator.id = TRY_CONVERT(uniqueidentifier, target.created_by))
  OR (target.created_by <> @0 AND creator.nickname = target.created_by)
  OR (target.created_by = @0 AND creator.nickname = @1)
`;

export class LinkCreatedByUsers1795986001000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      const unresolved = (await queryRunner.query(
        `SELECT TOP (1) 1 FROM [${table}] target
         WHERE NOT EXISTS (SELECT 1 FROM users creator WHERE ${CREATOR_MATCH})`,
        [LEGACY_ACTOR, LEGACY_ADMINISTRATOR],
      )) as unknown[];
      if (unresolved.length > 0) {
        throw new Error(
          `Cannot link ${table}.created_by: map unknown legacy authors to existing user IDs before migrating. Legacy system requires the aivacol user.`,
        );
      }
    }

    for (const table of TABLES) {
      await queryRunner.query(
        `UPDATE target SET created_by = CONVERT(nvarchar(36), resolved.id)
         FROM [${table}] target
         CROSS APPLY (
           SELECT TOP (1) creator.id FROM users creator WHERE ${CREATOR_MATCH}
           ORDER BY CASE WHEN creator.id = TRY_CONVERT(uniqueidentifier, target.created_by) THEN 0 ELSE 1 END
         ) resolved`,
        [LEGACY_ACTOR, LEGACY_ADMINISTRATOR],
      );
      await queryRunner.query(
        `ALTER TABLE [${table}] ALTER COLUMN [created_by] uniqueidentifier NOT NULL`,
      );
      await queryRunner.createForeignKey(
        table,
        new TableForeignKey({
          name: `FK_${table}_created_by`,
          columnNames: ['created_by'],
          referencedTableName: 'users',
          referencedColumnNames: ['id'],
          onDelete: 'NO ACTION',
        }),
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      await queryRunner.dropForeignKey(table, `FK_${table}_created_by`);
      await queryRunner.query(
        `ALTER TABLE [${table}] ALTER COLUMN [created_by] nvarchar(150) NOT NULL`,
      );
    }
  }
}
