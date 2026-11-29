# Requirements and Criteria

Fleet management for brands, models, vehicles, users, sessions and audit. The frontend browses/manages records according to permissions. SQL Server stores relational domain data, MongoDB stores audit, while Redis/BullMQ provide caching, operational controls and messaging.

## Challenge traceability

| Requirement | Behavior and evidence |
| --- | --- |
| Models/vehicles and brands CRUD | Create, read, update, delete; models in use return 409, deleting brands unlinks models. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Validation and errors | Consistent UUID, names, integer years and null handling across DTO/schema; SQL conflicts return 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts) |
| JWT and aivacol seed | Protected business routes, admin-only registration, unchanged password characters. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Data model and metadata | SQL Server/TypeORM; created_at, updated_at and created_by. New requests use JWT sub for authorship; seeds use system and legacy values remain unchanged. |
| Redis cache | REDIS_TTL_SECONDS expiry; create/update/delete and brand changes invalidate queries; concurrent reads cannot restore old cache. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Audit and messaging (bonus) | Asynchronous MongoDB writes, Redis/BullMQ queue, bounded retry, DLQ and deduplication. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts) |
| Frontend | Failed writes preserve fields, explicit brand unlinking, visible query errors and corrected pagination. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx) |
| Delivery | Multistage Dockerfiles, Compose, scripts, README and [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) are included; workflows check backend/frontend and publish these docs. |

### Database upgrade

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) adds model-name uniqueness and prevents cascading vehicle deletion. Before upgrading an existing database, check duplicate names with `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resolve conflicts while preserving records and relationships; the migration does not delete or merge data automatically.

### Explicit limits

Messaging uses Redis/BullMQ by project choice; RabbitMQ/Kafka/SQS from the original bonus are not implemented. Audit is registered before the parser and CORS: malformed JSON (400), rejected origins (403) and missing routes (404) enter the audit flow. Client disconnects and failure before enqueue do not have guaranteed delivery. Tests cover the documented scenarios and do not prove every possible state. Run suites and Quality Gate as described in README; Sonar approval does not replace behavioral tests.


## Workflow and failure cases

1. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

2. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

3. RepositoryCacheService reads use configurable TTL. After SQL commit, vehicle writes change the list and detail cache generations, so an earlier in-flight read cannot repopulate the current generation. Old entries expire by TTL without SCAN or locks. Brand relationship changes also invalidate affected searches. SQL and Redis do not share a transaction: invalidation can fail after commit; check current state before repeating a write.

4. On HTTP response finish, middleware enqueues audit through Redis/BullMQ without blocking the response. The API does not connect to MongoDB. The worker starts consumption after preparing the unique index and awaits an upsert by `eventId` before completing the job. Transient errors receive bounded exponential retries; invalid payloads and permanent errors enter the retained `failed` DLQ. Failure before enqueue may lose the event and is logged; there is no distributed transaction or automatic retry of HTTP writes.

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)
