import {
  MigrationInterface,
  QueryRunner,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

const MODEL_NAME_INDEX = 'IDX_models_name';
const VEHICLE_MODEL_FOREIGN_KEY = {
  name: 'FK_vehicles_model',
  columnNames: ['model_id'],
  referencedTableName: 'models',
  referencedColumnNames: ['id'],
};

export class EnforceFleetIntegrity1795986000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('models', MODEL_NAME_INDEX);
    await queryRunner.createIndex(
      'models',
      new TableIndex({
        name: MODEL_NAME_INDEX,
        columnNames: ['name'],
        isUnique: true,
      }),
    );
    await queryRunner.dropForeignKey(
      'vehicles',
      VEHICLE_MODEL_FOREIGN_KEY.name,
    );
    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        ...VEHICLE_MODEL_FOREIGN_KEY,
        onDelete: 'NO ACTION',
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey(
      'vehicles',
      VEHICLE_MODEL_FOREIGN_KEY.name,
    );
    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        ...VEHICLE_MODEL_FOREIGN_KEY,
        onDelete: 'CASCADE',
      }),
    );
    await queryRunner.dropIndex('models', MODEL_NAME_INDEX);
    await queryRunner.createIndex(
      'models',
      new TableIndex({ name: MODEL_NAME_INDEX, columnNames: ['name'] }),
    );
  }
}
