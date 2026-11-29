import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { exportSchemas } from '../../../scripts/export-schemas';

describe('Shared schema export', () => {
  let directory: string;

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'fleetcore-schemas-'));
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('copies the canonical fleet schema and writes its public export', () => {
    const target = join(directory, 'schemas');

    exportSchemas(target);

    expect(readFileSync(join(target, 'fleet.ts'), 'utf8')).toBe(
      readFileSync(
        resolve(__dirname, '../../../src/shared/validation/fleet.schema.ts'),
        'utf8',
      ),
    );
    expect(readFileSync(join(target, 'index.ts'), 'utf8')).toBe(
      "export * from './fleet';\n",
    );
  });
});
