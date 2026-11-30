# Requirements and Criteria

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Challenge traceability

| Requirement                     | Behavior and evidence                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Models/vehicles and brands CRUD | Create, read, update, delete; models in use return 409, deleting brands unlinks models. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                                                                                                       |
| Validation and errors           | Consistent UUID, names, integer years and null handling across DTO/schema; SQL conflicts return 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts)                                                                                       |
| JWT and aivacol seed            | Protected business routes, admin-only registration, unchanged password characters. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Data model and metadata         | SQL Server/TypeORM; created_at, updated_at and created_by. New requests use JWT sub for authorship; seeds use the administrator ID and created_by has a users foreign key.                                                                                                                                                                                                                                                     |
| Redis cache                     | REDIS_TTL_SECONDS expiry; create/update/delete and brand changes invalidate queries; concurrent reads cannot restore old cache. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                                     |
| Audit and messaging (bonus)     | Asynchronous MongoDB writes, RabbitMQ queue, bounded retry, DLQ and deduplication. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts)                                                                                            |
| Frontend                        | Failed writes preserve fields, explicit brand unlinking, visible query errors and corrected pagination. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx)                                                                                                                                                                                                              |
| Delivery                        | Multistage Dockerfiles, Compose, scripts, README and [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) are included; workflows check backend/frontend and publish these docs.                                                                                                                                                                                     |

### Database upgrade

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) adds model-name uniqueness and prevents cascading vehicle deletion. Before upgrading an existing database, check duplicate names with `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resolve conflicts while preserving records and relationships; the migration does not delete or merge data automatically.

### Explicit limits

The messaging bonus uses RabbitMQ, alongside MongoDB, related brands/users and multistage Docker builds. Middleware tracks HTTP receipts and outcomes, including parsing, CORS, authentication failures and disconnects, within the delivery limits documented here. Tests cover specified scenarios and do not prove every possible state. Run tests, lint, typecheck and builds as described in README.

## Workflow and failure cases

1. Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

2. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

3. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

4. RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)

## Transactional cache and authorship

`created_by` on users, brands, models and vehicles is a foreign key to users.id with restricted deletion. Requests use the JWT `sub` identifier; the initial administrator references its own ID. The migration resolves known legacy IDs and nicknames; `system` requires the `aivacol` user. Unknown authors stop migration without deleting data and require explicit mapping. Import validates the whole JSON before writes, uses the configured administrator, runs in one transaction and rotates cache generation in the same commit. Existing license plates count as skipped.

[backend/src/migrations/1795986001000-LinkCreatedByUsers.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986001000-LinkCreatedByUsers.ts) · [backend/src/migrations/1795986003000-AddFleetCacheState.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986003000-AddFleetCacheState.ts)
