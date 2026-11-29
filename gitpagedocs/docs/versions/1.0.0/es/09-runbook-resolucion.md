# Runbook y Resolución de Problemas

Gestión de flota con marcas, modelos, vehículos, usuarios, sesión y auditoría. El frontend consulta/administra según permisos. SQL Server conserva dominio relacional, MongoDB auditoría y Redis/BullMQ caché, controles operativos y mensajería.

## Configuración y despliegue

Copie envexample.txt a .env; Compose inicia SQL Server/bootstrap, Redis, Mongo, API, audit-worker y frontend. Ambos procesos backend son necesarios para auditoría asíncrona. Use generate:openapi/export:schemas/generate:client con API activa; generate:client apunta a localhost:3000/docs-json. Ejecute pruebas/build backend y test/test:e2e/lint/build frontend con dependencias del harness. Lista obsoleta: invalidación/TTL; auditoría ausente: worker/Redis/DLQ/Mongo; 401: sesión/Redis/secreto. El ejemplo de proxy en infra/nginx está separado de Compose y requiere adaptación al entorno.

## Comandos de ejecución

```sh
docker compose up --build
# Validation in a separately configured test environment
npm --prefix backend ci
npm --prefix backend run test
npm --prefix backend run build
npm --prefix frontend ci
npm --prefix frontend run build
```

Los nombres proceden solo de archivos de ejemplo y referencias del código. Configure los valores localmente; se excluyen credenciales privadas. NEXT_PUBLIC_ son variables públicas en el navegador.

| Variable | Origen |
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

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)

## Operación de auditoría y DLQ

`AUDIT_MAX_ATTEMPTS` incluye el primer intento; `AUDIT_RETRY_DELAY_MS` es la base exponencial. Los fallos definitivos permanecen en `failed` con `removeOnFail: false`: la DLQ usa el estado nativo de BullMQ sin transferencia adicional. Corrija la causa, inspeccione el job y ejecute `job.retry()` mediante BullMQ. No repita el registro HTTP para recuperar auditoría. Monitoree profundidad, antigüedad y capacidad Redis.

Entrega al menos una vez: índice único y upsert por `eventId` evitan duplicados. Redis usa AOF y `noeviction`; planifique backups y capacidad. AOF por defecto no garantiza pérdida cero. SQL y Redis no comparten transacción: no se garantiza un evento que la cola no recibió. Los errores de publicación deben permanecer observables.

Copie `envexample.txt` a `.env` y configure `SQLSERVER_PASSWORD`, `JWT_SECRET` y `ADMIN_PASSWORD`. Usuario seed: `aivacol`, contraseña configurada. Fuera de Compose use localhost para SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` debe ser accesible por el navegador; variables públicas se pasan al construir la imagen.

Ejecute pruebas, lint, typecheck y builds del README. SonarQube usa `sonar-project.properties` y LCOV; analizar snippets no implica aprobar el Quality Gate completo.
