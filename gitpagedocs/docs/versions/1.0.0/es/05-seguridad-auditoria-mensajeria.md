# Seguridad, Auditoría y Mensajería

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Contratos de datos

JWT, permisos, sesiones y RateLimitGuard Redis protegen rutas de negocio. Configure límites con `RATE_LIMIT_*`. La API no implementa replay/idempotencia HTTP; deduplicación por `eventId` pertenece a auditoría. Las contraseñas conservan caracteres y espacios; texto normal se normaliza sin codificación HTML de entrada. React escapa texto de salida. Cambiar contraseña revoca la sesión actual. Contratos canónicos viven en backend; regenere schemas frontend con `npm run export:schemas`.

## Flujo y casos de fallo

/api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

Copie envexample.txt a .env; Compose inicia SQL Server/bootstrap, Redis, RabbitMQ, MongoDB, API, audit-worker y frontend. Configure credenciales antes de iniciar y ejecute ambos procesos backend. Use generate:openapi/export:schemas/generate:client con infraestructura disponible; generate:client apunta a localhost:3000/docs-json. Lista obsoleta: generación SQL y TTL; auditoría pendiente: RabbitMQ/worker/DLQ/Mongo; 401: sesión Redis y secreto JWT; 503 antes de operar: confirmación del broker. El proxy de infra/nginx es un ejemplo separado que requiere adaptación al entorno.

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)

## Operación de auditoría y DLQ

`AUDIT_MAX_ATTEMPTS` limita los intentos totales, incluido el primero. RabbitMQ 4.4.1 utiliza reintentos nativos de colas quorum con retraso lineal entre `AUDIT_RETRY_DELAY_MS` y `AUDIT_RETRY_MAX_DELAY_MS`; solo los errores transitorios se rechazan para reencolar. Mensajes inválidos, errores permanentes e intentos agotados llegan a la cola quorum `${AUDIT_QUEUE_NAME}.dlq` mediante dead-lettering confirmado. Corrija la causa y republique el mensaje en la cola original con publisher confirm antes de eliminarlo de la DLQ. No repita escrituras HTTP para recuperar auditoría. Monitoree profundidad, antigüedad, redeliveries y espacio en disco.

El recibo confirmado permite rastrear cada petición admitida, incluidas respuestas 400, 401, 403 y 404. Si el proceso cae o falla la publicación final después de la admisión, el recibo permanece `received`: el resultado es desconocido y requiere investigación, sin inventar éxito. Un fallo antes de la confirmación impide la operación y puede dejar solo logs locales; no hay transacción distribuida ni outbox. La entrega es al menos una vez, con deduplicación y orden por `eventId`/`revision`. Compose utiliza un nodo RabbitMQ; quorum en un solo nodo no proporciona alta disponibilidad. Volúmenes, backups y un clúster replicado son decisiones operativas distintas.

Copie `envexample.txt` a `.env` y configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` y `RABBITMQ_PASSWORD`. Compose construye `RABBITMQ_URL`; fuera de Compose, configure la URL con credenciales del broker y use localhost para SQL/Redis/RabbitMQ/Mongo. Usuario seed: `aivacol`, con la contraseña configurada. `NEXT_PUBLIC_API_URL` debe ser accesible por el navegador; las variables públicas se fijan al construir y no contienen secretos.

Ejecute pruebas, lint, typecheck y builds del README. SonarQube usa `sonar-project.properties` y LCOV; analizar snippets no implica aprobar el Quality Gate completo.
