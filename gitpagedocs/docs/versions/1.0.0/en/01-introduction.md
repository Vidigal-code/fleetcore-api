# Challenge Overview

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Implemented behavior

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[RabbitMQ 4.4.1]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Workflow and failure cases

1. Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

2. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

3. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

4. RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

## Configuration and deployment

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, RabbitMQ, MongoDB, the API, audit-worker and frontend. Configure credentials before starting and run both backend processes. Use generate:openapi/export:schemas/generate:client with infrastructure available; generate:client references localhost:3000/docs-json. For stale lists check SQL generation and TTL; pending audit, RabbitMQ/worker/DLQ/Mongo; 401, Redis sessions and JWT secret; 503 before operations, broker confirmation. The infra/nginx proxy is a separate example requiring environment-specific changes.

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
