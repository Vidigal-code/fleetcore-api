# Runbook and Troubleshooting

Fleet management for brands, models, vehicles, users, sessions and audit. The frontend browses/manages records according to permissions. SQL Server stores relational domain data, MongoDB stores audit, while Redis/BullMQ provide caching, operational controls and messaging.

## Configuration and deployment

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, Mongo, API, audit-worker and frontend. Both backend processes are needed for async audit. Use generate:openapi/export:schemas/generate:client with a running API; generate:client references localhost:3000/docs-json. Run backend test/test:e2e/build and frontend test/test:e2e/lint/build with harness dependencies. For stale lists check invalidation/TTL; missing audit, worker/Redis/DLQ/Mongo; post-login 401, session/Redis/secret. The proxy example in infra/nginx is separate from Compose and must be adapted to the deployment environment.

## Execution commands

```sh
docker compose up --build
# Validation in a separately configured test environment
npm --prefix backend ci
npm --prefix backend run test
npm --prefix backend run build
npm --prefix frontend ci
npm --prefix frontend run build
```

Names are extracted only from example files and environment references in source. Configure values locally; private credentials are excluded. NEXT_PUBLIC_ variables are public in the browser.

| Variable | Source |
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

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)

## Audit and DLQ operations

`AUDIT_MAX_ATTEMPTS` includes the first attempt; `AUDIT_RETRY_DELAY_MS` is the exponential backoff base. Terminal jobs remain in `failed` with `removeOnFail: false`: the DLQ uses BullMQ's native state without an extra transfer. Fix the cause, inspect the job and call `job.retry()` through BullMQ. Do not replay HTTP creation to recover audit. Monitor queue depth, age and Redis capacity.

Delivery is at least once: unique `eventId` and upsert prevent duplicates. Redis uses AOF and `noeviction`; plan backups and capacity. Default AOF cannot guarantee zero loss on machine failure. SQL and Redis do not share a transaction: events not received by the queue are not guaranteed. Publication failures must remain observable in logs.

Copy `envexample.txt` to `.env` and set `SQLSERVER_PASSWORD`, `JWT_SECRET` and `ADMIN_PASSWORD`. Seed user: `aivacol`, with the configured password. Outside Compose use localhost for SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` must be browser reachable; public variables are supplied at build time.

Run tests, lint, typecheck and builds from the README. SonarQube uses `sonar-project.properties` and LCOV; snippet analysis does not establish a full Quality Gate pass.
