# Security, Audit and Messaging

Fleet management for brands, models, vehicles, users, sessions and audit. The frontend browses/manages records according to permissions. SQL Server stores relational domain data, MongoDB stores audit, while Redis/BullMQ provide caching, operational controls and messaging.

## Data contracts

JWT, permissions, sessions and the Redis RateLimitGuard protect business routes. Configure rate limiting with `RATE_LIMIT_*`. The API does not implement HTTP replay/idempotency; deduplication by `eventId` belongs to audit processing. Passwords preserve their characters and spaces; ordinary text is normalized without HTML encoding on input. React escapes text on output. Password changes revoke the current session. Canonical contracts and validation live in the backend; regenerate frontend schemas with `npm run export:schemas`.

## Workflow and failure cases

/api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, Mongo, API, audit-worker and frontend. Both backend processes are needed for async audit. Use generate:openapi/export:schemas/generate:client with a running API; generate:client references localhost:3000/docs-json. Run backend test/test:e2e/build and frontend test/test:e2e/lint/build with harness dependencies. For stale lists check invalidation/TTL; missing audit, worker/Redis/DLQ/Mongo; post-login 401, session/Redis/secret. The proxy example in infra/nginx is separate from Compose and must be adapted to the deployment environment.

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
