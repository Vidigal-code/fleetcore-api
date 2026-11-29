# Preguntas

Gestión de flota con marcas, modelos, vehículos, usuarios, sesión y auditoría. El frontend consulta/administra según permisos. SQL Server conserva dominio relacional, MongoDB auditoría y Redis/BullMQ caché, controles operativos y mensajería.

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
