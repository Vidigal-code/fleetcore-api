# Security, Audit and Messaging

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Data contracts

JWT, permissions, sessions and the Redis RateLimitGuard protect business routes. Configure rate limiting with `RATE_LIMIT_*`. The API does not implement HTTP replay/idempotency; deduplication by `eventId` belongs to audit processing. Passwords preserve their characters and spaces; ordinary text is normalized without HTML encoding on input. React escapes text on output. Password changes revoke the current session. Canonical contracts and validation live in the backend; regenerate frontend schemas with `npm run export:schemas`.

## Workflow and failure cases

/api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, RabbitMQ, MongoDB, the API, audit-worker and frontend. Configure credentials before starting and run both backend processes. Use generate:openapi/export:schemas/generate:client with infrastructure available; generate:client references localhost:3000/docs-json. For stale lists check SQL generation and TTL; pending audit, RabbitMQ/worker/DLQ/Mongo; 401, Redis sessions and JWT secret; 503 before operations, broker confirmation. The infra/nginx proxy is a separate example requiring environment-specific changes.

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)

## Audit and DLQ operations

`AUDIT_MAX_ATTEMPTS` limits total attempts, including the first. RabbitMQ 4.4.1 uses native quorum queue retries with linear delay between `AUDIT_RETRY_DELAY_MS` and `AUDIT_RETRY_MAX_DELAY_MS`; only transient failures are rejected for requeue. Invalid messages, permanent errors and exhausted attempts reach the `${AUDIT_QUEUE_NAME}.dlq` quorum queue through confirmed dead-lettering. Fix the cause and republish the message to the original queue with publisher confirmation before removing it from the DLQ. Do not replay HTTP writes to recover audit events. Monitor depth, age, redeliveries and disk capacity.

A confirmed receipt makes every admitted request traceable, including 400, 401, 403 and 404 responses. If the process stops or final publication fails after admission, the receipt remains `received`: the outcome is unknown and needs investigation, without inventing success. Failure before confirmation prevents the operation and may leave only local logs; there is no distributed transaction or outbox. Delivery is at least once, with deduplication and ordering by `eventId`/`revision`. Compose uses one RabbitMQ node; a single-node quorum queue does not provide high availability. Volumes, backups and a replicated cluster are separate operational decisions.

Copy `envexample.txt` to `.env` and configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` and `RABBITMQ_PASSWORD`. Compose builds `RABBITMQ_URL`; outside Compose, set the URL with broker credentials and use localhost for SQL/Redis/RabbitMQ/Mongo. Seed user: `aivacol`, with the configured password. `NEXT_PUBLIC_API_URL` must be browser reachable; public variables are set at build time and contain no secrets.

Run tests, lint, typecheck and builds from the README. SonarQube uses `sonar-project.properties` and LCOV; snippet analysis does not establish a full Quality Gate pass.
