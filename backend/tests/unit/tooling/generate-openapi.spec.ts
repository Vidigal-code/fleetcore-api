import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { randomBytes } from 'node:crypto';
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { SwaggerDocumentConfig } from '../../../src/shared/config/swagger.config';

describe('OpenAPI export', () => {
  let app: INestApplication;
  let directory: string;
  let config: ConfigService;
  let generateOpenApi: typeof import('../../../scripts/generate-openapi').generateOpenApi;
  const originalExitCode = process.exitCode;

  beforeAll(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NODE_ENV: 'test',
      SQLSERVER_PASSWORD: randomBytes(24).toString('hex'),
      ADMIN_PASSWORD: randomBytes(24).toString('hex'),
      JWT_SECRET: randomBytes(32).toString('hex'),
    });
    ({ generateOpenApi } = jest.requireActual<
      typeof import('../../../scripts/generate-openapi')
    >('../../../scripts/generate-openapi'));
  });

  beforeEach(async () => {
    directory = mkdtempSync(join(tmpdir(), 'fleetcore-openapi-'));
    config = new ConfigService({ swagger: { documents: [] } });
    const module = await Test.createTestingModule({
      providers: [
        {
          provide: ConfigService,
          useValue: config,
        },
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
    jest.spyOn(NestFactory, 'create').mockResolvedValue(app);
  });

  afterEach(async () => {
    await app.close();
    jest.restoreAllMocks();
    process.exitCode = originalExitCode;
    rmSync(directory, { recursive: true, force: true });
  });

  it('propagates filesystem failure and closes the application', async () => {
    const outputPath = join(directory, 'not-a-directory');
    writeFileSync(outputPath, 'existing file');
    const close = jest.spyOn(app, 'close');

    await expect(generateOpenApi(outputPath)).rejects.toThrow();
    expect(close).toHaveBeenCalled();
  });

  it('writes a readable OpenAPI artifact for each configured locale', async () => {
    const documentConfig: SwaggerDocumentConfig = {
      title: 'Fleet API',
      description: 'Fleet management',
      version: '1.0.0',
      path: '/docs/pt',
      locale: 'pt-BR',
      contactName: 'Fleet team',
      contactEmail: 'fleet@example.test',
    };
    config.set('swagger.documents', [
      documentConfig,
      {
        ...documentConfig,
        title: 'English Fleet API',
        locale: 'en-US',
        path: '',
      },
    ]);
    config.set('app.globalPrefix', 'api');

    await generateOpenApi(directory);

    expect(readdirSync(directory).sort()).toEqual([
      'en-US-openapi.json',
      'pt-BR-docspt.json',
    ]);
    const portuguese: unknown = JSON.parse(
      readFileSync(join(directory, 'pt-BR-docspt.json'), 'utf8'),
    );
    const english: unknown = JSON.parse(
      readFileSync(join(directory, 'en-US-openapi.json'), 'utf8'),
    );
    expect(portuguese).toMatchObject({
      info: { title: 'Fleet API', version: '1.0.0' },
      servers: [{ url: '/api' }],
    });
    expect(english).toMatchObject({
      info: { title: 'English Fleet API', version: '1.0.0' },
      servers: [{ url: '/api' }],
    });
  });

  it('reports an empty document configuration without writing artifacts', async () => {
    const warning = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    await generateOpenApi(directory);

    expect(readdirSync(directory)).toEqual([]);
    expect(warning).toHaveBeenCalledWith(
      'No Swagger documents generated. Check swagger configuration.',
    );
  });
});
