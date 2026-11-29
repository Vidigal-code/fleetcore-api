# Referência do código — fleetcore-api

Inventário extraído dos manifests e das declarações do código. Versões com `^` ou `~` são intervalos declarados; o lockfile determina a versão resolvida.

Commit: `a0b587d48f6701f76facddd40828cd47c0c6fbb2`. GitPageDocs: `0.0.33`.

## Dependências e ferramentas

| Pacote | Versão declarada | Origem |
| --- | --- | --- |
| `@nestjs/common` | `^11.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/config` | `^4.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/core` | `^11.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/jwt` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/mapped-types` | `^2.0.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/mongoose` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/passport` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/platform-express` | `^11.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/swagger` | `^11.4.4` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/terminus` | `^11.1.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/throttler` | `^6.5.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@nestjs/typeorm` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `bcryptjs` | `^2.4.3` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `class-transformer` | `^0.5.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `class-validator` | `^0.14.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `dotenv` | `^16.4.5` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `helmet` | `^8.2.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `ioredis` | `^5.4.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `mongoose` | `^8.8.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `mssql` | `^10.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `passport` | `^0.7.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `passport-jwt` | `^4.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `passport-local` | `^1.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `reflect-metadata` | `^0.2.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `rxjs` | `^7.8.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `swagger-ui-express` | `^5.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `typeorm` | `^0.3.20` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `uuid` | `^11.0.3` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `zod` | `^4.4.3` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / dependencies |
| `@eslint/eslintrc` | `^3.2.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@eslint/js` | `^9.18.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@nestjs/cli` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@nestjs/schematics` | `^11.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@nestjs/testing` | `^11.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/bcryptjs` | `^2.4.6` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/express` | `^5.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/jest` | `^30.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/node` | `^22.10.7` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/passport-jwt` | `^4.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/passport-local` | `^1.0.38` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@types/supertest` | `^6.0.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `eslint` | `^9.18.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `eslint-config-prettier` | `^10.0.1` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `eslint-plugin-prettier` | `^5.2.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `globals` | `^16.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `jest` | `^30.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `openapi-typescript` | `^7.13.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `prettier` | `^3.4.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `source-map-support` | `^0.5.21` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `supertest` | `^7.0.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `ts-jest` | `^29.2.5` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `ts-loader` | `^9.5.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `ts-node` | `^10.9.2` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `tsconfig-paths` | `^4.2.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `typescript` | `^5.7.3` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `typescript-eslint` | `^8.20.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `zod-to-ts` | `^2.1.0` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `sqlite3` | `^5.1.7` | [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) / devDependencies |
| `@hookform/resolvers` | `^5.4.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `@reduxjs/toolkit` | `^2.12.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `@tanstack/react-query` | `^5.101.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `@tanstack/react-query-devtools` | `^5.101.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `axios` | `^1.17.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `clsx` | `^2.1.1` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `lucide-react` | `^0.469.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `next` | `16.4.6` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `react` | `19.2.4` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `react-dom` | `19.2.4` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `react-hook-form` | `^7.78.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `react-redux` | `^9.3.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `zod` | `^4.4.3` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / dependencies |
| `@playwright/test` | `^1.50.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@storybook/addon-docs` | `^10.4.3` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@storybook/nextjs` | `^10.4.3` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@storybook/react` | `^10.4.3` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `storybook` | `^10.4.3` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@testing-library/jest-dom` | `^6.9.1` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@testing-library/react` | `^16.1.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@testing-library/user-event` | `^14.6.1` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@types/jest` | `^29.5.12` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@types/node` | `^20` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@types/react` | `^19` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `@types/react-dom` | `^19` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `autoprefixer` | `^10.4.20` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `eslint` | `^9` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `eslint-config-next` | `16.4.6` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `identity-obj-proxy` | `^3.0.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `jest` | `^29.7.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `jest-environment-jsdom` | `^29.7.0` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `postcss` | `^8.4.38` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `tailwindcss` | `^3.4.13` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `ts-jest` | `^29.3.4` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |
| `typescript` | `^5` | [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) / devDependencies |

## Comandos disponíveis

| Arquivo | Script | Comando |
| --- | --- | --- |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `build` | `nest build` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `format` | `prettier --write "src/**/*.ts" "tests/**/*.ts"` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `start` | `nest start` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `start:dev` | `nest start --watch` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `start:debug` | `nest start --debug --watch` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `start:prod` | `node dist/src/main.js` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `start:audit-worker` | `nest start --entry-file apps/audit-worker/main` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `seed:vehicles` | `ts-node -r tsconfig-paths/register --transpile-only src/database/seed-vehicles.ts` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `lint` | `eslint "{src,apps,libs,tests}/**/*.ts" --fix` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `generate:openapi` | `ts-node -r tsconfig-paths/register --transpile-only scripts/generate-openapi.ts` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `export:schemas` | `ts-node -r tsconfig-paths/register --transpile-only scripts/export-schemas.ts` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `generate:client` | `npm run export:schemas && node -e "const { mkdirSync } = require('fs'); const { resolve } = require('path'); mkdirSync(resolve(process.cwd(), '../frontend/src/shared/api'), { recursive: true });" && openapi-typescript http://localhost:3000/docs-json --output ../frontend/src/shared/api/client.ts --export-type --immutable` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `test` | `jest` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `test:watch` | `jest --watch` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `test:cov` | `jest --coverage` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `test:debug` | `node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand` |
| [backend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/package.json) | `test:e2e` | `jest --config ./tests/jest-e2e.json` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `dev` | `next dev` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `build` | `next build` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `start` | `next start` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `lint` | `eslint . --max-warnings=0` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `test` | `jest` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `test:watch` | `jest --watch` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `test:e2e` | `playwright test` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `test:e2e:headed` | `playwright test --headed` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `storybook` | `storybook dev -p 6006` |
| [frontend/package.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/package.json) | `build-storybook` | `storybook build` |

## Rotas HTTP

O prefixo global está incluído quando definido no bootstrap. Autorização, DTOs, respostas e códigos de erro estão nos controllers vinculados; confira também o guia de fluxos.

| Método e caminho | Declaração |
| --- | --- |
| `DELETE /api/brands/:id` | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts) |
| `DELETE /api/models/:id` | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts) |
| `DELETE /api/vehicles/:id` | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/auth/me` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `GET /api/brands/:id` | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts) |
| `GET /api/brands` | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts) |
| `GET /api/models/:id` | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts) |
| `GET /api/models` | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts) |
| `GET /api/vehicles/:id` | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/vehicles` | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `PATCH /api/brands/:id` | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts) |
| `PATCH /api/models/:id` | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts) |
| `PATCH /api/vehicles/:id` | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `POST /api/auth/login` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `POST /api/auth/logout` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `POST /api/auth/register` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `POST /api/auth/update/password` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `POST /api/auth/update/profile` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts) |
| `POST /api/brands` | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts) |
| `POST /api/models` | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts) |
| `POST /api/vehicles` | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |

## Rotas da interface

- [frontend/src/app/page.tsx](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/app/page.tsx)
- [frontend/src/shared/constants/routes.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/constants/routes.ts)

## Configuração de ambiente

Nomes extraídos apenas dos arquivos de exemplo e das referências a variáveis no código. Configure os valores localmente; credenciais privadas não fazem parte desta referência. Variáveis NEXT_PUBLIC_ são públicas no navegador.

| Variable | Origem |
| --- | --- |
| `ADMIN_EMAIL` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/auth.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/auth.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `ADMIN_NAME` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/auth.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/auth.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `ADMIN_NICKNAME` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/auth.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/auth.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `ADMIN_PASSWORD` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/auth.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/auth.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `AUTH_SESSION_TTL_SECONDS` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/auth.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/auth.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `CI` | [frontend/playwright.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/playwright.config.ts) |
| `DATABASE_SQLITE_PATH` | [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts) |
| `DATABASE_TYPE` | [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts) |
| `E2E_BASE_URL` | [frontend/playwright.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/playwright.config.ts) |
| `E2E_WEB_SERVER` | [frontend/playwright.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/playwright.config.ts) |
| `FRONTEND_PORT` | [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `HTTP_PORT` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/app.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/app.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `JWT_EXPIRES_IN` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/jwt.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/jwt.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `JWT_SECRET` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/jwt.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/jwt.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `MONGO_URI` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/audit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/audit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `NEXT_PUBLIC_API_URL` | [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt), [frontend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/envexample.txt), [frontend/src/shared/config/env.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/config/env.ts) |
| `NEXT_PUBLIC_APP_NAME` | [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt), [frontend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/envexample.txt), [frontend/src/shared/config/env.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/config/env.ts) |
| `NEXT_PUBLIC_CACHE_TTL_SECONDS` | [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt), [frontend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/envexample.txt), [frontend/src/shared/config/env.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/config/env.ts) |
| `NEXT_PUBLIC_START_THEME` | [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt), [frontend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/envexample.txt), [frontend/src/shared/config/env.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/config/env.ts), [frontend/src/shared/config/theme.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/config/theme.ts) |
| `NODE_ENV` | [backend/src/shared/config/app-config.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/app-config.service.ts), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts) |
| `PORT` | [backend/src/main.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/main.ts) |
| `RATE_LIMIT_AUTH_MAX_REQUESTS` | [backend/src/shared/config/rate-limit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/rate-limit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `RATE_LIMIT_AUTH_WINDOW_SECONDS` | [backend/src/shared/config/rate-limit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/rate-limit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `RATE_LIMIT_ENABLED` | [backend/src/shared/config/rate-limit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/rate-limit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `RATE_LIMIT_MAX_REQUESTS` | [backend/src/shared/config/rate-limit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/rate-limit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `RATE_LIMIT_WINDOW_SECONDS` | [backend/src/shared/config/rate-limit.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/rate-limit.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `REDIS_HOST` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/redis.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/redis.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `REDIS_LOCK_TTL` | [backend/src/shared/config/redis.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/redis.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `REDIS_PORT` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/redis.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/redis.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `REDIS_TTL_SECONDS` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/redis.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/redis.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_CONTENT_TYPE_OPTIONS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_ALLOWED_HEADERS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_ALLOWED_METHODS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_ALLOWED_ORIGINS` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_CORS_ALLOW_CREDENTIALS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_ENABLED` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_EXPOSED_HEADERS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CORS_MAX_AGE` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_CONNECT_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_DEFAULT_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_FONT_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_FRAME_ANCESTORS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_IMG_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_SCRIPT_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_CSP_STYLE_SRC` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_EXPECT_CT_ENABLED` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_EXPECT_CT_ENFORCE` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_EXPECT_CT_MAX_AGE` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_EXPECT_CT_REPORT_URI` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_FRAME_GUARD` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_HSTS_ENABLED` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_HSTS_INCLUDE_SUBDOMAINS` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_HSTS_MAX_AGE` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_HSTS_PRELOAD` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_ORIGIN_AGENT_CLUSTER` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_PERMISSIONS_POLICY` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_RATE_LIMIT_MAX` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_RATE_LIMIT_TTL` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SECURITY_REFERRER_POLICY` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SECURITY_XSS_PROTECTION` | [backend/src/shared/config/security.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/security.config.ts) |
| `SEED_VEHICLES_FILE` | [backend/src/database/seed-vehicles.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/database/seed-vehicles.ts) |
| `SQLSERVER_DB` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SQLSERVER_HOST` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SQLSERVER_PASSWORD` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SQLSERVER_PORT` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `SQLSERVER_USER` | [backend/envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/envexample.txt), [backend/src/shared/config/database.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/database.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |
| `WORKER_CONCURRENCY` | [backend/src/shared/config/messaging.config.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/config/messaging.config.ts), [envexample.txt](https://github.com/Vidigal-code/fleetcore-api/blob/main/envexample.txt) |

## Persistência e contratos

- [backend/src/modules/audit/schemas/audit-event.schema.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/schemas/audit-event.schema.ts)
- [backend/src/modules/auth/domain/jwt-payload.interface.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/domain/jwt-payload.interface.ts)
- [backend/src/modules/auth/dto/login.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/dto/login.dto.ts)
- [backend/src/modules/auth/dto/register.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/dto/register.dto.ts)
- [backend/src/modules/auth/dto/update-password.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/dto/update-password.dto.ts)
- [backend/src/modules/auth/dto/update-profile.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/dto/update-profile.dto.ts)
- [backend/src/modules/fleet/domain/brand.aggregate.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/brand.aggregate.ts)
- [backend/src/modules/fleet/domain/brand.repository.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/brand.repository.ts)
- [backend/src/modules/fleet/domain/model.aggregate.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/model.aggregate.ts)
- [backend/src/modules/fleet/domain/model.repository.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/model.repository.ts)
- [backend/src/modules/fleet/domain/vehicle.aggregate.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/vehicle.aggregate.ts)
- [backend/src/modules/fleet/domain/vehicle.repository.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/domain/vehicle.repository.ts)
- [backend/src/modules/fleet/dto/create-brand.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/create-brand.dto.ts)
- [backend/src/modules/fleet/dto/create-model.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/create-model.dto.ts)
- [backend/src/modules/fleet/dto/create-vehicle.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/create-vehicle.dto.ts)
- [backend/src/modules/fleet/dto/query-vehicles.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/query-vehicles.dto.ts)
- [backend/src/modules/fleet/dto/update-brand.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/update-brand.dto.ts)
- [backend/src/modules/fleet/dto/update-model.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/update-model.dto.ts)
- [backend/src/modules/fleet/dto/update-vehicle.dto.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/dto/update-vehicle.dto.ts)
- [backend/src/modules/users/domain/user-role.enum.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/domain/user-role.enum.ts)
- [backend/src/modules/users/domain/user.aggregate.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/domain/user.aggregate.ts)
- [backend/src/modules/users/domain/user.repository.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/domain/user.repository.ts)
- [backend/src/shared/domain/base.entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/shared/domain/base.entity.ts)
- [frontend/src/shared/schemas/fleet.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/schemas/fleet.ts)
- [frontend/src/shared/schemas/index.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/src/shared/schemas/index.ts)

## Testes existentes

- [backend/tests/unit/audit/audit-events.consumer.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-events.consumer.spec.ts)
- [backend/tests/unit/audit/audit.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit.service.spec.ts)
- [backend/tests/unit/auth/auth-session.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/auth-session.service.spec.ts)
- [backend/tests/unit/auth/auth.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/auth.service.spec.ts)
- [backend/tests/unit/fleet/brands.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/fleet/brands.service.spec.ts)
- [backend/tests/unit/fleet/models.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/fleet/models.service.spec.ts)
- [backend/tests/unit/security/sanitize.pipe.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/security/sanitize.pipe.spec.ts)
- [backend/tests/unit/shared/idempotency.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/idempotency.service.spec.ts)
- [backend/tests/unit/shared/rate-limit.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/rate-limit.service.spec.ts)
- [backend/tests/unit/shared/redis-lock.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/redis-lock.service.spec.ts)
- [backend/tests/unit/shared/unit-of-work.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/unit-of-work.spec.ts)
- [backend/tests/unit/validation/dto-validation.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts)
- [backend/tests/unit/vehicles/vehicles.service.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/vehicles/vehicles.service.spec.ts)
- [frontend/tests/e2e/fleet.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/e2e/fleet.spec.ts)
- [frontend/tests/e2e/login.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/e2e/login.spec.ts)
- [frontend/tests/unit/auth-slice.spec.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/auth-slice.spec.ts)
- [frontend/tests/unit/confirm-dialog.spec.tsx](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/confirm-dialog.spec.tsx)
- [frontend/tests/unit/select-field.spec.tsx](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/select-field.spec.tsx)

## Manutenção da documentação e MCP local

O conteúdo funcional acima descreve este projeto. A configuração do visualizador acompanha o GitPageDocs **0.0.33**; ela não altera a versão da aplicação nem o diretório documental `1.0.0`.

Com `@gitpagedocs/cli` 0.0.33 instalado, execute na raiz deste repositório:

```sh
gitpagedocs mcp start
```

O cliente MCP inicia um processo stdio; não há porta HTTP nem opção `--cwd`. Configure o diretório de trabalho do processo como a raiz do projeto. `list_files`, `read_file` e os recursos `project://readme` e `project://structure` permitem inspecionar o conteúdo sem provedor externo. `write_file` grava o conteúdo completo do arquivo indicado, após revisão.

`update_documentation` chama um provedor e só substitui a região entre `gitpagedocs:start` e `gitpagedocs:end`; sem os marcadores, acrescenta uma região. Não use esse fluxo para substituir automaticamente estas páginas completas. `validate_docs` é uma revisão por provedor, não uma verificação determinística de todos os links. O comando `gitpagedocs docs` atualiza regiões de README/CONTRIBUTING/SECURITY com conteúdo padrão do GitPageDocs; não atualiza estas páginas específicas.

Antes de publicar, valide o JSON, os caminhos de todos os idiomas, o índice e os links no visualizador. A publicação usa o workflow do repositório; o pin do runtime precisa ser atualizado separadamente para uma release disponível. Preserve os menus, temas, ícones, caminhos públicos e a versão documental existentes.

## Redis / BullMQ

Ao concluir a resposta HTTP, o middleware publica um job no Redis (BullMQ), sem bloquear a resposta. A API não conecta ao MongoDB e não grava outbox. O audit-worker processa fora da requisição HTTP e aguarda o upsert idempotente por eventId no MongoDB antes de concluir o job. Falhas transitórias recebem retry exponencial limitado; payload inválido e erros permanentes seguem para o conjunto failed, usado como DLQ persistente. Não há retry automático da operação de negócio.

| Variable | Default |
|---|---|
| `AUDIT_QUEUE_NAME` | `fleetcore.audit` |
| `AUDIT_MAX_ATTEMPTS` | `5` |
| `AUDIT_RETRY_DELAY_MS` | `1000` |
| `AUDIT_COMPLETED_RETENTION` | `1000` |
| `WORKER_CONCURRENCY` | `2` |
