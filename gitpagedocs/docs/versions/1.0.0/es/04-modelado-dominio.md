# Modelado de Datos y Dominio

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Contratos de datos

JWT, permisos, sesiones y RateLimitGuard Redis protegen rutas de negocio. Configure límites con `RATE_LIMIT_*`. La API no implementa replay/idempotencia HTTP; deduplicación por `eventId` pertenece a auditoría. Las contraseñas conservan caracteres y espacios; texto normal se normaliza sin codificación HTML de entrada. React escapa texto de salida. Cambiar contraseña revoca la sesión actual. Contratos canónicos viven en backend; regenere schemas frontend con `npm run export:schemas`.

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

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)

## Caché transaccional y autoría

`created_by` en users, brands, models y vehicles es FK hacia users.id con eliminación restringida. Las peticiones utilizan JWT `sub`; el administrador inicial referencia su propio ID. La migración resuelve IDs y nicknames legados conocidos; `system` requiere el usuario `aivacol`. Autores desconocidos interrumpen la migración sin eliminar datos y requieren mapeo explícito. La importación valida todo el JSON antes de escribir, utiliza al administrador configurado, ejecuta una transacción única y renueva la generación de caché en el mismo commit. Las matrículas existentes se cuentan como omitidas.

RepositoryCacheService consulta la generación en `fleet_cache_state` de SQL Server y la incorpora a las claves Redis de lista y detalle. Crear, actualizar o eliminar vehículos y cambiar relaciones de marcas renueva la generación en la misma transacción SQL de la modificación. Si falla la actualización de generación, se revierte toda la operación. Redis no disponible genera warning y la consulta devuelve datos SQL; al reconectar no reaparecen entradas antiguas. `REDIS_TTL_SECONDS` controla la expiración. Se añade una consulta SQL pequeña por lectura, sin SCAN, locks ni invalidación Redis después del commit. El fallback de caché no elimina la dependencia Redis de sesiones y rate limiting; esos controles pueden rechazar peticiones cuando Redis no está disponible.
