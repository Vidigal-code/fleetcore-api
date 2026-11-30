# Data and Domain Modeling

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Data contracts

JWT, permissions, sessions and the Redis RateLimitGuard protect business routes. Configure rate limiting with `RATE_LIMIT_*`. The API does not implement HTTP replay/idempotency; deduplication by `eventId` belongs to audit processing. Passwords preserve their characters and spaces; ordinary text is normalized without HTML encoding on input. React escapes text on output. Password changes revoke the current session. Canonical contracts and validation live in the backend; regenerate frontend schemas with `npm run export:schemas`.

### brand.orm-entity

[backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts)

| Field    | Type               |
| -------- | ------------------ |
| `name`   | `string`           |
| `models` | `ModelOrmEntity[]` |

### model.orm-entity

[backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts)

| Field      | Type                     |
| ---------- | ------------------------ |
| `name`     | `string`                 |
| `brand`    | `BrandOrmEntity \| null` |
| `brandId`  | `string \| null`         |
| `vehicles` | `VehicleOrmEntity[]`     |

### vehicle.orm-entity

[backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts)

| Field          | Type             |
| -------------- | ---------------- |
| `licensePlate` | `string`         |
| `chassis`      | `string`         |
| `renavam`      | `string`         |
| `year`         | `number`         |
| `model`        | `ModelOrmEntity` |
| `modelId`      | `string`         |

### user.orm-entity

[backend/src/modules/users/infrastructure/entities/user.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/infrastructure/entities/user.orm-entity.ts)

| Field          | Type         |
| -------------- | ------------ |
| `nickname`     | `string`     |
| `name`         | `string`     |
| `email`        | `string`     |
| `passwordHash` | `string`     |
| `roles`        | `UserRole[]` |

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

RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.
