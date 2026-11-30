# Arquitectura Backend

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Flujo y casos de fallo

1. Antes de ejecutar el handler, el middleware publica `phase: received`, `revision: 0` en una cola quorum duradera y espera la confirmación de RabbitMQ. Un fallo de confirmación devuelve 503 antes de la operación de negocio. Al completar HTTP o interrumpir la conexión, publica el resultado `completed` o `aborted`, revisión 1, con el mismo `eventId`. La API no conecta a MongoDB. El worker espera los índices y persiste mediante upsert ordenado antes de confirmar el mensaje; una revisión anterior nunca sobrescribe la finalización.

2. /api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

3. Marcas y modelos son registros independientes; la marca del modelo es opcional y cada vehículo necesita modelo. Nombres, matrícula, chasis y renavam tienen reglas de unicidad protegidas por restricciones de base de datos ante escrituras concurrentes. Eliminar un modelo con vehículos devuelve 409 y conserva la flota. Eliminar marca solo desvincula modelos. PATCH con `brandId: null` quita la marca; omitir el campo conserva el vínculo. UUID inválido, nombre superior a 120 caracteres y año fraccionario devuelven 400. Años enteros de 1900 a 2100.

4. RepositoryCacheService consulta la generación en `fleet_cache_state` de SQL Server y la incorpora a las claves Redis de lista y detalle. Crear, actualizar o eliminar vehículos y cambiar relaciones de marcas renueva la generación en la misma transacción SQL de la modificación. Si falla la actualización de generación, se revierte toda la operación. Redis no disponible genera warning y la consulta devuelve datos SQL; al reconectar no reaparecen entradas antiguas. `REDIS_TTL_SECONDS` controla la expiración. Se añade una consulta SQL pequeña por lectura, sin SCAN, locks ni invalidación Redis después del commit. El fallback de caché no elimina la dependencia Redis de sesiones y rate limiting; esos controles pueden rechazar peticiones cuando Redis no está disponible.

| Método y ruta                    | Declaración                                                                                                                                                                                  |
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

## Ejemplo de petición

```http
POST /api/vehicles HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json

{"licensePlate":"ABC1D23","chassis":"9BWZZZ377VT004251","renavam":"12345678901","year":2024,"modelId":"00000000-0000-4000-8000-000000000001"}
```

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)
