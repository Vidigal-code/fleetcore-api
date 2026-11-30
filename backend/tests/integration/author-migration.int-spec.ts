import { readFile } from 'node:fs/promises';
import { DataSource, QueryRunner } from 'typeorm';

import { InitSchema1717845600000 } from '../../src/migrations/1717845600000-InitSchema';
import { LinkCreatedByUsers1795986001000 } from '../../src/migrations/1795986001000-LinkCreatedByUsers';
import { TEST_ACTOR_ID } from '../support/test-actor';

const TEST_DATABASE = 'fleetcore_bonus_model';
const integration = process.env.SQL_TEST_PASSWORD_FILE
  ? describe
  : describe.skip;

integration('SQL Server author migration', () => {
  let master: DataSource;
  let database: DataSource;
  let runner: QueryRunner;
  const migration = new LinkCreatedByUsers1795986001000();

  beforeAll(async () => {
    const password = (
      await readFile(process.env.SQL_TEST_PASSWORD_FILE!, 'utf8')
    ).trim();
    const connection = {
      type: 'mssql' as const,
      host: process.env.SQL_TEST_HOST ?? '127.0.0.1',
      port: Number(process.env.SQL_TEST_PORT ?? 11433),
      username: 'sa',
      password,
      options: { encrypt: false, trustServerCertificate: true },
    };
    master = await new DataSource({
      ...connection,
      database: 'master',
    }).initialize();
    await master.query(`CREATE DATABASE [${TEST_DATABASE}]`);
    database = await new DataSource({
      ...connection,
      database: TEST_DATABASE,
    }).initialize();
  }, 30000);

  beforeEach(async () => {
    runner = database.createQueryRunner();
    await new InitSchema1717845600000().up(runner);
  });

  afterEach(async () => {
    await runner?.release();
    if (database?.isInitialized) await database.dropDatabase();
  });

  afterAll(async () => {
    if (database?.isInitialized) {
      await database.destroy();
      await master.query(`DROP DATABASE [${TEST_DATABASE}]`);
    }
    if (master?.isInitialized) await master.destroy();
  });

  async function addAdministrator(nickname: string): Promise<void> {
    await runner.query(
      'INSERT INTO users (id, nickname, name, email, password_hash, roles, created_by) VALUES (@0, @1, @2, @3, @4, @5, @6)',
      [
        TEST_ACTOR_ID,
        nickname,
        'Migration administrator',
        'migration@example.test',
        'unused-test-hash',
        'admin',
        'system',
      ],
    );
  }

  it('normalizes legacy authors and enforces the user reference without losing records', async () => {
    await addAdministrator('aivacol');
    await runner.query(
      'INSERT INTO brands (name, created_by) VALUES (@0, @1)',
      ['Legacy brand', 'system'],
    );
    await runner.query(
      'INSERT INTO models (name, brand_id, created_by) SELECT @0, id, @1 FROM brands',
      ['Legacy model', 'aivacol'],
    );
    await runner.query(
      'INSERT INTO vehicles (license_plate, chassis, renavam, year, model_id, created_by) SELECT @0, @1, @2, @3, id, @4 FROM models',
      ['ABC1D23', 'legacy-chassis', 'legacy-renavam', 2024, TEST_ACTOR_ID],
    );

    await migration.up(runner);

    const records: unknown = await runner.query(
      'SELECT name, created_by FROM brands',
    );
    expect(records).toEqual([
      { name: 'Legacy brand', created_by: TEST_ACTOR_ID },
    ]);
    expect(
      (await runner.getTable('brands'))?.findColumnByName('created_by')?.type,
    ).toBe('uniqueidentifier');
    for (const table of ['users', 'models', 'vehicles']) {
      const authors: unknown = await runner.query(
        `SELECT created_by FROM [${table}]`,
      );
      expect(authors).toEqual([{ created_by: TEST_ACTOR_ID }]);
      expect(
        (await runner.getTable(table))?.foreignKeys.some(
          (key) => key.name === `FK_${table}_created_by`,
        ),
      ).toBe(true);
    }
    await expect(
      runner.query('INSERT INTO brands (name, created_by) VALUES (@0, @1)', [
        'Unknown author',
        '30000000-0000-4000-8000-000000000001',
      ]),
    ).rejects.toThrow();
    await expect(
      runner.query('DELETE FROM users WHERE id = @0', [TEST_ACTOR_ID]),
    ).rejects.toThrow();

    await migration.down(runner);
    expect(
      (await runner.getTable('brands'))?.findColumnByName('created_by')?.type,
    ).toBe('nvarchar');
    const preserved: unknown = await runner.query(
      'SELECT name, created_by FROM brands',
    );
    expect(preserved).toEqual(records);
  });

  it('rejects unknown authors before modifying any legacy records', async () => {
    await addAdministrator('aivacol');
    await runner.query(
      'INSERT INTO brands (name, created_by) VALUES (@0, @1)',
      ['Unresolved brand', 'unknown-operator'],
    );

    await expect(migration.up(runner)).rejects.toThrow(
      'map unknown legacy authors',
    );

    const users: unknown = await runner.query('SELECT created_by FROM users');
    expect(users).toEqual([{ created_by: 'system' }]);
    expect(
      (await runner.getTable('users'))?.findColumnByName('created_by')?.type,
    ).toBe('nvarchar');
  });

  it('requires manual mapping when system has no known legacy aivacol administrator', async () => {
    await addAdministrator('custom-administrator');

    await expect(migration.up(runner)).rejects.toThrow(
      'Legacy system requires the aivacol user',
    );

    const users: unknown = await runner.query('SELECT created_by FROM users');
    expect(users).toEqual([{ created_by: 'system' }]);
  });

  it('supports an empty database and a new self-authored bootstrap administrator', async () => {
    await migration.up(runner);

    await runner.query(
      'INSERT INTO users (id, nickname, name, email, password_hash, roles, created_by) VALUES (@0, @1, @2, @3, @4, @5, @0)',
      [
        TEST_ACTOR_ID,
        'aivacol',
        'New administrator',
        'new@example.test',
        'unused-test-hash',
        'admin',
      ],
    );

    const users: unknown = await runner.query('SELECT created_by FROM users');
    expect(users).toEqual([{ created_by: TEST_ACTOR_ID }]);
  });

  it('does not mistake a user named system for the known legacy administrator', async () => {
    await addAdministrator('system');

    await expect(migration.up(runner)).rejects.toThrow(
      'Legacy system requires the aivacol user',
    );
  });

  it('maps system only to aivacol even when another user has the reserved nickname', async () => {
    await addAdministrator('aivacol');
    await runner.query(
      'INSERT INTO users (id, nickname, name, email, password_hash, roles, created_by) VALUES (@0, @1, @2, @3, @4, @5, @6)',
      [
        '10000000-0000-4000-8000-000000000001',
        'system',
        'Other user',
        'other@example.test',
        'unused-test-hash',
        'operator',
        'system',
      ],
    );
    await runner.query(
      'INSERT INTO brands (name, created_by) VALUES (@0, @1)',
      ['Legacy brand', 'system'],
    );

    await migration.up(runner);

    const brands: unknown = await runner.query('SELECT created_by FROM brands');
    expect(brands).toEqual([{ created_by: TEST_ACTOR_ID }]);
    const users: unknown = await runner.query('SELECT created_by FROM users');
    expect(users).toEqual([
      { created_by: TEST_ACTOR_ID },
      { created_by: TEST_ACTOR_ID },
    ]);
  });
});
