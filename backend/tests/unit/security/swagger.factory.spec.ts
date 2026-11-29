import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { collectSwaggerDocuments } from '../../../src/apps/api/swagger/swagger.factory';
import type { SwaggerDocumentConfig } from '../../../src/shared/config/swagger.config';

const documentConfig: SwaggerDocumentConfig = {
  title: 'Fleet API',
  description: 'Fleet management',
  version: '1.0.0',
  path: 'docs',
  locale: 'en-US',
  contactName: 'Fleet team',
  contactEmail: 'fleet@example.test',
};

describe('Swagger documents', () => {
  let app: INestApplication;
  let config: ConfigService;

  beforeAll(async () => {
    config = new ConfigService({ swagger: { documents: [documentConfig] } });
    const module = await Test.createTestingModule({
      providers: [{ provide: ConfigService, useValue: config }],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['api', '/api'],
    ['api///', '/api'],
    ['', '/'],
    ['///', '/'],
    [`api/${'/'.repeat(5_000)}v1///`, `/api/${'/'.repeat(5_000)}v1`],
  ])('normalizes the configured server prefix', (prefix, expectedUrl) => {
    config.set('app.globalPrefix', prefix);

    const [{ document }] = collectSwaggerDocuments(app);

    expect(document.servers).toEqual([{ url: expectedUrl }]);
  });
});
