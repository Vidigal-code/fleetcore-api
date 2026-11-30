# Requisitos y Criterios

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Trazabilidad del desafío

| Requisito                       | Comportamiento y evidencia                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CRUD modelos/vehículos y marcas | Crear, consultar, editar, eliminar; modelo en uso devuelve 409, eliminar marca desvincula modelos. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                                                                                            |
| Validación y errores            | UUID, nombres, año entero y null coherentes en DTO/schema; conflictos SQL devuelven 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts)                                                                                                   |
| JWT y usuario aivacol           | Rutas de negocio protegidas, registro solo administrador, contraseñas sin alterar. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Modelado y metadatos            | SQL Server/TypeORM; created_at, updated_at y created_by. Nuevas peticiones usan sub del JWT como autor; seed usa el ID del administrador y created_by tiene FK hacia users.                                                                                                                                                                                                                                                    |
| Caché Redis                     | TTL por REDIS_TTL_SECONDS; create/update/delete y cambios de marca invalidan consultas; lecturas concurrentes no reponen caché antigua. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                             |
| Auditoría y mensajería (bonus)  | MongoDB asíncrono, cola RabbitMQ, retry limitado, DLQ y deduplicación. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts)                                                                                                        |
| Frontend                        | Errores conservan campos, desvinculación explícita, fallos de consulta visibles y paginación corregida. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx)                                                                                                                                                                                                              |
| Entrega                         | Dockerfiles multistage, Compose, scripts, README y [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) incluidos; workflows verifican backend/frontend y publican documentación.                                                                                                                                                                                    |

### Actualizar la base de datos

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) añade unicidad al nombre de modelo y bloquea eliminación en cascada de vehículos. Antes de actualizar una base existente, revise nombres duplicados con `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resuelva conflictos preservando registros y relaciones; la migración no elimina ni fusiona datos automáticamente.

### Límites explícitos

El bonus de mensajería utiliza RabbitMQ, junto con MongoDB, relaciones de marcas/usuarios y Docker multistage. El middleware registra recibos y resultados HTTP, incluidos errores de parsing, CORS, autenticación y desconexiones, con los límites de entrega aquí documentados. Las pruebas cubren escenarios especificados, no todos los estados posibles. Ejecute las suites y el Quality Gate completo según README.

## Flujo y casos de fallo

1. Antes de ejecutar el handler, el middleware publica `phase: received`, `revision: 0` en una cola quorum duradera y espera la confirmación de RabbitMQ. Un fallo de confirmación devuelve 503 antes de la operación de negocio. Al completar HTTP o interrumpir la conexión, publica el resultado `completed` o `aborted`, revisión 1, con el mismo `eventId`. La API no conecta a MongoDB. El worker espera los índices y persiste mediante upsert ordenado antes de confirmar el mensaje; una revisión anterior nunca sobrescribe la finalización.

2. /api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

3. Marcas y modelos son registros independientes; la marca del modelo es opcional y cada vehículo necesita modelo. Nombres, matrícula, chasis y renavam tienen reglas de unicidad protegidas por restricciones de base de datos ante escrituras concurrentes. Eliminar un modelo con vehículos devuelve 409 y conserva la flota. Eliminar marca solo desvincula modelos. PATCH con `brandId: null` quita la marca; omitir el campo conserva el vínculo. UUID inválido, nombre superior a 120 caracteres y año fraccionario devuelven 400. Años enteros de 1900 a 2100.

4. RepositoryCacheService consulta la generación en `fleet_cache_state` de SQL Server y la incorpora a las claves Redis de lista y detalle. Crear, actualizar o eliminar vehículos y cambiar relaciones de marcas renueva la generación en la misma transacción SQL de la modificación. Si falla la actualización de generación, se revierte toda la operación. Redis no disponible genera warning y la consulta devuelve datos SQL; al reconectar no reaparecen entradas antiguas. `REDIS_TTL_SECONDS` controla la expiración. Se añade una consulta SQL pequeña por lectura, sin SCAN, locks ni invalidación Redis después del commit. El fallback de caché no elimina la dependencia Redis de sesiones y rate limiting; esos controles pueden rechazar peticiones cuando Redis no está disponible.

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

[backend/src/migrations/1795986001000-LinkCreatedByUsers.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986001000-LinkCreatedByUsers.ts) · [backend/src/migrations/1795986003000-AddFleetCacheState.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986003000-AddFleetCacheState.ts)
