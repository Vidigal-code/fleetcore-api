# Back-end

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Workflow and failure cases

1. Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

2. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

3. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

4. RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

| Method and path                  | Declaration                                                                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /api/brands/:id`         | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `DELETE /api/models/:id`         | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `DELETE /api/vehicles/:id`       | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/auth/me`               | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `GET /api/brands/:id`            | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `GET /api/brands`                | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `GET /api/models/:id`            | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `GET /api/models`                | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `GET /api/vehicles/:id`          | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/vehicles`              | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `PATCH /api/brands/:id`          | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `PATCH /api/models/:id`          | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `PATCH /api/vehicles/:id`        | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `POST /api/auth/login`           | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/logout`          | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/register`        | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/update/password` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/update/profile`  | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/brands`               | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `POST /api/models`               | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `POST /api/vehicles`             | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |

## Request example

```http
POST /api/vehicles HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json

{"licensePlate":"ABC1D23","chassis":"9BWZZZ377VT004251","renavam":"12345678901","year":2024,"modelId":"00000000-0000-4000-8000-000000000001"}
```

## Related files

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navigation

- [Project guide](?menu=en&lang=en&id=18)
- [Source reference](?menu=en&lang=en&id=19)
