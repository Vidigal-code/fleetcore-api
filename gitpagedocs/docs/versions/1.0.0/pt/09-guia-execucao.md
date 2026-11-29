# Guia de Execução e Troubleshooting

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Configuração e implantação

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, Mongo, API, audit-worker e frontend. Suba ambos os processos backend para o fluxo assíncrono. Use scripts generate:openapi/export:schemas/generate:client com API disponível; generate:client referencia docs-json em localhost:3000. Rode backend test/test:e2e/build e frontend test/test:e2e/lint/build conforme dependências do harness. Para lista antiga, confira invalidação/TTL; auditoria ausente, worker/Redis/DLQ/Mongo; 401 após login, sessão/Redis/segredo. O exemplo de proxy em infra/nginx é separado do Compose e precisa ser adaptado ao ambiente.

## Comandos de execução

```sh
docker compose up --build
# Validation in a separately configured test environment
npm --prefix backend ci
npm --prefix backend run test
npm --prefix backend run build
npm --prefix frontend ci
npm --prefix frontend run build
```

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

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)

## Operação da auditoria e DLQ

`AUDIT_MAX_ATTEMPTS` inclui a primeira tentativa; `AUDIT_RETRY_DELAY_MS` é a base do backoff exponencial. Jobs definitivos permanecem em `failed` com `removeOnFail: false`: a DLQ é o estado nativo do BullMQ, sem transferência para outra fila. Após corrigir a causa, consulte o job e execute `job.retry()` pela API BullMQ. Não repita o cadastro HTTP para recuperar auditoria. Monitore profundidade, idade dos jobs e capacidade Redis.

Entrega é pelo menos uma vez: índice único e upsert por `eventId` evitam duplicação. Redis usa AOF e `noeviction`; planeje backups e capacidade. AOF padrão não garante perda zero em falha de máquina. SQL e Redis não compartilham transação: eventos não recebidos pela fila não têm entrega garantida. Falhas de publicação precisam permanecer observáveis nos logs.

Copie `envexample.txt` para `.env` e configure `SQLSERVER_PASSWORD`, `JWT_SECRET` e `ADMIN_PASSWORD`. Seed: `aivacol`, com a senha configurada. Fora do Compose use localhost para SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` precisa ser acessível pelo navegador; as variáveis públicas são definidas no build.

Execute testes, lint, typecheck e build conforme README. SonarQube usa `sonar-project.properties` e LCOV. Análise de snippets não equivale à aprovação do Quality Gate completo.
