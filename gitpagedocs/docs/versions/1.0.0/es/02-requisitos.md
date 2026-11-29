# Requisitos y Criterios

Gestión de flota con marcas, modelos, vehículos, usuarios, sesión y auditoría. El frontend consulta/administra según permisos. SQL Server conserva dominio relacional, MongoDB auditoría y Redis/BullMQ caché, controles operativos y mensajería.

## Trazabilidad del desafío

| Requisito | Comportamiento y evidencia |
| --- | --- |
| CRUD modelos/vehículos y marcas | Crear, consultar, editar, eliminar; modelo en uso devuelve 409, eliminar marca desvincula modelos. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Validación y errores | UUID, nombres, año entero y null coherentes en DTO/schema; conflictos SQL devuelven 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts) |
| JWT y usuario aivacol | Rutas de negocio protegidas, registro solo administrador, contraseñas sin alterar. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Modelado y metadatos | SQL Server/TypeORM; created_at, updated_at y created_by. Nuevas peticiones usan sub del JWT como autor; seed usa system y se conservan valores anteriores. |
| Caché Redis | TTL por REDIS_TTL_SECONDS; create/update/delete y cambios de marca invalidan consultas; lecturas concurrentes no reponen caché antigua. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Auditoría y mensajería (bonus) | MongoDB asíncrono, cola Redis/BullMQ, retry limitado, DLQ y deduplicación. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts) |
| Frontend | Errores conservan campos, desvinculación explícita, fallos de consulta visibles y paginación corregida. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx) |
| Entrega | Dockerfiles multistage, Compose, scripts, README y [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) incluidos; workflows verifican backend/frontend y publican documentación. |

### Actualizar la base de datos

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) añade unicidad al nombre de modelo y bloquea eliminación en cascada de vehículos. Antes de actualizar una base existente, revise nombres duplicados con `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resuelva conflictos preservando registros y relaciones; la migración no elimina ni fusiona datos automáticamente.

### Límites explícitos

Mensajería usa Redis/BullMQ por decisión del proyecto; no implementa RabbitMQ/Kafka/SQS del bonus original. Auditoría se registra antes del parser y CORS: JSON inválido (400), origen rechazado (403) y ruta inexistente (404) entran en el flujo. Desconexiones y fallos antes de encolar no tienen entrega garantizada. Las pruebas cubren escenarios documentados, no demuestran todos los estados posibles. Ejecute suites y Quality Gate según README; Sonar no sustituye pruebas de comportamiento.


## Flujo y casos de fallo

1. /api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

2. Marcas y modelos son registros independientes; la marca del modelo es opcional y cada vehículo necesita modelo. Nombres, matrícula, chasis y renavam tienen reglas de unicidad protegidas por restricciones de base de datos ante escrituras concurrentes. Eliminar un modelo con vehículos devuelve 409 y conserva la flota. Eliminar marca solo desvincula modelos. PATCH con `brandId: null` quita la marca; omitir el campo conserva el vínculo. UUID inválido, nombre superior a 120 caracteres y año fraccionario devuelven 400. Años enteros de 1900 a 2100.

3. RepositoryCacheService usa TTL configurable. Tras el commit SQL, escrituras de vehículos cambian las generaciones de caché de lista y detalle; una lectura previa no puede repoblar la generación actual. Entradas anteriores expiran por TTL, sin SCAN ni locks. Cambiar asociaciones de marca también invalida búsquedas afectadas. SQL y Redis no comparten transacción: puede fallar la invalidación después del commit; consulte el estado antes de repetir escrituras.

4. Al finalizar la respuesta HTTP, el middleware encola auditoría en Redis/BullMQ sin bloquear la respuesta. La API no conecta a MongoDB. El worker empieza a consumir tras preparar el índice único y espera el upsert por `eventId` antes de completar el job. Errores transitorios reciben reintentos exponenciales limitados; datos inválidos y errores permanentes quedan en `failed`, la DLQ retenida. Un fallo previo al enqueue puede perder el evento y genera log; no existe transacción distribuida ni reintento automático de escrituras HTTP.

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)
