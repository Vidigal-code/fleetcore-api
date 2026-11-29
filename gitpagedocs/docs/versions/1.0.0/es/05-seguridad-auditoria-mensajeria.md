# Seguridad, Auditoría y Mensajería

Gestión de flota con marcas, modelos, vehículos, usuarios, sesión y auditoría. El frontend consulta/administra según permisos. SQL Server conserva dominio relacional, MongoDB auditoría y Redis/BullMQ caché, controles operativos y mensajería.

## Contratos de datos

JWT, permisos, sesiones y RateLimitGuard Redis protegen rutas de negocio. Configure límites con `RATE_LIMIT_*`. La API no implementa replay/idempotencia HTTP; deduplicación por `eventId` pertenece a auditoría. Las contraseñas conservan caracteres y espacios; texto normal se normaliza sin codificación HTML de entrada. React escapa texto de salida. Cambiar contraseña revoca la sesión actual. Contratos canónicos viven en backend; regenere schemas frontend con `npm run export:schemas`.

## Flujo y casos de fallo

/api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

Copie envexample.txt a .env; Compose inicia SQL Server/bootstrap, Redis, Mongo, API, audit-worker y frontend. Ambos procesos backend son necesarios para auditoría asíncrona. Use generate:openapi/export:schemas/generate:client con API activa; generate:client apunta a localhost:3000/docs-json. Ejecute pruebas/build backend y test/test:e2e/lint/build frontend con dependencias del harness. Lista obsoleta: invalidación/TTL; auditoría ausente: worker/Redis/DLQ/Mongo; 401: sesión/Redis/secreto. El ejemplo de proxy en infra/nginx está separado de Compose y requiere adaptación al entorno.

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)

## Operación de auditoría y DLQ

`AUDIT_MAX_ATTEMPTS` incluye el primer intento; `AUDIT_RETRY_DELAY_MS` es la base exponencial. Los fallos definitivos permanecen en `failed` con `removeOnFail: false`: la DLQ usa el estado nativo de BullMQ sin transferencia adicional. Corrija la causa, inspeccione el job y ejecute `job.retry()` mediante BullMQ. No repita el registro HTTP para recuperar auditoría. Monitoree profundidad, antigüedad y capacidad Redis.

Entrega al menos una vez: índice único y upsert por `eventId` evitan duplicados. Redis usa AOF y `noeviction`; planifique backups y capacidad. AOF por defecto no garantiza pérdida cero. SQL y Redis no comparten transacción: no se garantiza un evento que la cola no recibió. Los errores de publicación deben permanecer observables.

Copie `envexample.txt` a `.env` y configure `SQLSERVER_PASSWORD`, `JWT_SECRET` y `ADMIN_PASSWORD`. Usuario seed: `aivacol`, contraseña configurada. Fuera de Compose use localhost para SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` debe ser accesible por el navegador; variables públicas se pasan al construir la imagen.

Ejecute pruebas, lint, typecheck y builds del README. SonarQube usa `sonar-project.properties` y LCOV; analizar snippets no implica aprobar el Quality Gate completo.
