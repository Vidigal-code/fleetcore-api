# Challenge Overview

Fleet management for brands, models, vehicles, users, sessions and audit. The frontend browses/manages records according to permissions. SQL Server stores relational domain data, MongoDB stores audit, while Redis/BullMQ provide caching, operational controls and messaging.

## Implemented behavior


```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[Redis BullMQ]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Workflow and failure cases

1. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

2. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

3. RepositoryCacheService reads use configurable TTL. After SQL commit, vehicle writes change the list and detail cache generations, so an earlier in-flight read cannot repopulate the current generation. Old entries expire by TTL without SCAN or locks. Brand relationship changes also invalidate affected searches. SQL and Redis do not share a transaction: invalidation can fail after commit; check current state before repeating a write.

4. On HTTP response finish, middleware enqueues audit through Redis/BullMQ without blocking the response. The API does not connect to MongoDB. The worker starts consumption after preparing the unique index and awaits an upsert by `eventId` before completing the job. Transient errors receive bounded exponential retries; invalid payloads and permanent errors enter the retained `failed` DLQ. Failure before enqueue may lose the event and is logged; there is no distributed transaction or automatic retry of HTTP writes.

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

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)
