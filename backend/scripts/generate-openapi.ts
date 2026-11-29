import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { NestFactory } from '@nestjs/core';

import { ApiModule } from '../src/apps/api/api.module';
import { collectSwaggerDocuments } from '../src/apps/api/swagger/swagger.factory';

export async function generateOpenApi(
  outputDir = resolve(__dirname, '../openapi'),
): Promise<void> {
  const app = await NestFactory.create(ApiModule, { logger: false });
  try {
    const documents = collectSwaggerDocuments(app);

    mkdirSync(outputDir, { recursive: true });

    documents.forEach(({ config, document }) => {
      const fileName = `${config.locale}-${config.path.replaceAll('/', '') || 'openapi'}.json`;
      const filePath = resolve(outputDir, fileName);
      writeFileSync(filePath, JSON.stringify(document, null, 2));
    });

    if (documents.length === 0) {
      console.warn(
        'No Swagger documents generated. Check swagger configuration.',
      );
    }
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  void generateOpenApi().catch((error: unknown) => {
    console.error('Failed to generate OpenAPI document', error);
    process.exitCode = 1;
  });
}
