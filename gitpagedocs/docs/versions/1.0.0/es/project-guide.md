# fleetcore-api: Contexto y flujos del proyecto

Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, driver mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 y MongoDB. Frontend Next.js 16/React 19, TanStack Query y Redux. Los módulos separan dominio, aplicación, persistencia y HTTP; el worker de auditoría ejecuta en otro proceso. Las pruebas locales de persistencia usan better-sqlite3; la integración real también requiere SQL Server.

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

[Trazabilidad del desafío](02-requisitos.md)

## Contexto

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Stack y arquitectura

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[RabbitMQ 4.4.1]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Flujos completos

1. Antes de ejecutar el handler, el middleware publica `phase: received`, `revision: 0` en una cola quorum duradera y espera la confirmación de RabbitMQ. Un fallo de confirmación devuelve 503 antes de la operación de negocio. Al completar HTTP o interrumpir la conexión, publica el resultado `completed` o `aborted`, revisión 1, con el mismo `eventId`. La API no conecta a MongoDB. El worker espera los índices y persiste mediante upsert ordenado antes de confirmar el mensaje; una revisión anterior nunca sobrescribe la finalización.

2. /api/auth/register exige JWT de administrador para crear usuarios; /api/auth/login valida credenciales y emite JWT con sesión. /api/auth/me consulta perfil; update/profile y update/password modifican; logout invalida sessionId. La firma JWT no es la única comprobación: también se verifica sesión. La referencia enlaza rutas y permisos.

3. Marcas y modelos son registros independientes; la marca del modelo es opcional y cada vehículo necesita modelo. Nombres, matrícula, chasis y renavam tienen reglas de unicidad protegidas por restricciones de base de datos ante escrituras concurrentes. Eliminar un modelo con vehículos devuelve 409 y conserva la flota. Eliminar marca solo desvincula modelos. PATCH con `brandId: null` quita la marca; omitir el campo conserva el vínculo. UUID inválido, nombre superior a 120 caracteres y año fraccionario devuelven 400. Años enteros de 1900 a 2100.

4. RepositoryCacheService consulta la generación en `fleet_cache_state` de SQL Server y la incorpora a las claves Redis de lista y detalle. Crear, actualizar o eliminar vehículos y cambiar relaciones de marcas renueva la generación en la misma transacción SQL de la modificación. Si falla la actualización de generación, se revierte toda la operación. Redis no disponible genera warning y la consulta devuelve datos SQL; al reconectar no reaparecen entradas antiguas. `REDIS_TTL_SECONDS` controla la expiración. Se añade una consulta SQL pequeña por lectura, sin SCAN, locks ni invalidación Redis después del commit. El fallback de caché no elimina la dependencia Redis de sesiones y rate limiting; esos controles pueden rechazar peticiones cuando Redis no está disponible.

## Datos, seguridad y límites

JWT, permisos, sesiones y RateLimitGuard Redis protegen rutas de negocio. Configure límites con `RATE_LIMIT_*`. La API no implementa replay/idempotencia HTTP; deduplicación por `eventId` pertenece a auditoría. Las contraseñas conservan caracteres y espacios; texto normal se normaliza sin codificación HTML de entrada. React escapa texto de salida. Cambiar contraseña revoca la sesión actual. Contratos canónicos viven en backend; regenere schemas frontend con `npm run export:schemas`.

## Ejecución, pruebas y operación

Copie envexample.txt a .env; Compose inicia SQL Server/bootstrap, Redis, RabbitMQ, MongoDB, API, audit-worker y frontend. Configure credenciales antes de iniciar y ejecute ambos procesos backend. Use generate:openapi/export:schemas/generate:client con infraestructura disponible; generate:client apunta a localhost:3000/docs-json. Lista obsoleta: generación SQL y TTL; auditoría pendiente: RabbitMQ/worker/DLQ/Mongo; 401: sesión Redis y secreto JWT; 503 antes de operar: confirmación del broker. El proxy de infra/nginx es un ejemplo separado que requiere adaptación al entorno.

## Referencia completa

Dependencias, comandos, endpoints, variables, contratos y pruebas están en la [referencia del código](?menu=es&lang=es&id=19).

## Fuentes verificables

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)

- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)

- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)

- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación de la documentación con GitPageDocs 0.0.33

Esta guía describe el runtime GitPageDocs **0.0.33**. La versión documental de este proyecto sigue siendo **1.0.0**. Actualizar texto y configuración no actualiza por sí solo el runtime publicado por el workflow.

### Índice por etiquetas

En `gitpagedocs/docs/versions/1.0.0/config.json`, cada elemento de `routes-md` utiliza `RouteguideBrand: true` y `RouteGuideTags: ["h1", "h2", "h3"]`. El índice incluye los tres primeros niveles de encabezados; los demás permanecen en el documento. Los nombres de propiedades distinguen mayúsculas y minúsculas.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitir `RouteGuideTags` conserva el comportamiento anterior, de `h1` a `h6`. Una lista vacía (`[]`) elimina las entradas automáticas por etiqueta; los marcadores explícitos configurados en `markdownMarkers.items` todavía pueden formar parte del índice.

Para incluir otros elementos, añada nombres de etiquetas permitidas por el sanitizador, como `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` o `"summary"`. No hay comodines: `"*"`, las etiquetas peligrosas y las entradas inválidas se ignoran con un diagnóstico. Incluir `p`, `li`, `div` o `span` puede generar muchas entradas; seleccione solo las etiquetas útiles para la lectura.

Los rótulos usan título, texto alternativo o texto del elemento. Los elementos vacíos como `br`, `hr`, `img` e `input` pueden usar el nombre de la etiqueta. Los IDs automáticos son estables, únicos y separados por bloque. Utilice `markdownMarkers.items` para elegir una ocurrencia, definir un rótulo propio o aplicar un resaltado específico.

### Desplazamiento, pantallas pequeñas y plegables

Con el desplazamiento del índice desbloqueado, la entrada activa queda centrada, incluso al navegar con Anterior/Siguiente. El candado conserva la posición elegida manualmente en el índice. Esto permite consultar otra parte del índice sin que el seguimiento automático desplace la lista.

Al validar en un móvil, revise el menú contraído, las áreas táctiles, el foco del teclado, las tablas y los bloques de código con desplazamiento horizontal. En dispositivos plegables, repita la navegación con la pantalla plegada y abierta, en ambas orientaciones, y compruebe que la entrada activa siga accesible tras cambiar el ancho. Utilice el control de pausa cuando haya efectos animados y respete la preferencia de movimiento reducido.

GitPageDocs 0.0.30 utiliza `performance.mode: "auto"` para los efectos de los temas: reduce moderadamente la densidad en escritorio y utiliza un presupuesto menor por debajo de 768px, conservando las capas del tema. Las partículas ocultas se pausan y retoman la misma fase al cambiar el ancho. Para mantener la densidad completa, combine `site.backgroundEffects.overrides.performance: { "mode": "full" }` con `gitpagedocs/config.json`; la misma opción está disponible en `site.backgroundEffects.themes[themeId].performance`. Un override explícito de `layers` conserva la cantidad completa cuando no se define mode en los overrides. Seleccione `"auto"` explícitamente para aplicar el presupuesto también a las capas personalizadas.

## Familia de tema fija y modo claro/oscuro

`HideThemeSelector: true` oculta el selector completo de temas y mantiene la familia elegida por `ThemeDefault`. La alternancia claro/oscuro sigue disponible cuando esa familia tiene un par válido. Un tema diferente procedente de la URL o del almacenamiento del navegador no sustituye la familia fija.

`ThemeModeDefault` es el valor inicial de respaldo. Un modo válido en `modetheme=light` o `modetheme=dark` de la URL, un modo guardado o el botón del lector puede seleccionar claro/oscuro dentro de esa familia. El modo elegido se conserva al recargar y navegar entre documentos. En pantallas estrechas, abra Menu para acceder al control estándar. Sin un par válido, el control no aparece.

Las dos entradas del catálogo de layouts deben habilitar `supportsLightAndDarkModes`, compartir el mismo `supportsLightAndDarkModesReference` no vacío y declarar valores opuestos de `mode` (`light` y `dark`). Este proyecto utiliza el catálogo oficial con pares; conserve su familia y preferencias al actualizar los pins del runtime o de los layouts.

## Altura de la guía lateral de escritorio

En pantallas de escritorio con más de 1024 píxeles CSS, la guía lateral termina después de su última entrada, sin extenderse hasta el final del artículo. Desde 0.0.25, puede crecer hasta la altura disponible de la ventana debajo de la cabecera antes de necesitar desplazamiento interno. Este diseño lateral tiene prioridad sobre `TocScrollMaxHeightDesktop`; la guía centrada encima del contenido y los diseños de hasta 1024 píxeles mantienen sus reglas de tamaño anteriores. Una pequeña barra con el color de la entrada activa sigue la sección marcada al desplazarse. El indicador utiliza el seguimiento de secciones existente, sin animación continua. En GitPageDocs 0.0.26, las guías laterales ganan 0.5rem adicionales de espacio debajo de la cabecera (8px con la fuente raíz predeterminada) y conservan 1rem debajo de la tarjeta en el límite de la ventana. Este ajuste se aplica solo por encima de 1024 píxeles CSS; los diseños menores se mantienen.

## Lectura y controles en GitPageDocs 0.0.29

- **0.0.27 — código fuente:** cuando se configura un contenedor Source code, las listas largas de archivos y las vistas previas se desplazan dentro de él, limitadas por la altura disponible de la ventana. Actualizar el runtime no agrega esa ruta automáticamente.
- **0.0.28 — guía del documento:** el espacio entre las entradas y la barra de desplazamiento es de 1.5rem (24 píxeles CSS con la fuente raíz predeterminada). Chromium/WebKit compatibles utilizan una barra lateral de 4px, con pista transparente e indicador discreto del color del tema; otros navegadores usan su barra fina nativa según el soporte y las preferencias de accesibilidad.
- **0.0.29 — navegación de Markdown:** Anterior, Siguiente y Volver arriba quedan dentro del contenedor, después del contenido, con 8px de separación en el flujo normal. El texto, las tablas y los demás elementos no quedan cubiertos. Los controles siguen el estilo de copiar/descargar: 36 × 36px en escritorio, 6px entre botones y altura mínima de 44px en dispositivos con puntero táctil. Volver arriba sigue respetando `site.backToTop` y el umbral de altura de la página.

La alineación sigue siendo configurable en `gitpagedocs/config.json` mediante `site.documentNavigation.position`: `left`, `center` o `right`. Este proyecto mantiene `center`. El modo foco utiliza el ojo enmarcado `LuScanEye`, distinto de pantalla completa; conserva su etiqueta accesible y admite iconos personalizados mediante `site.icons.FocusMode`.

Al validar, abra documentos largos y cortos, navegue al primero y al último, compruebe los límites deshabilitados y use Tab/Enter para volver arriba. Repita en escritorio y pantallas táctiles con las tres alineaciones. La versión documental de la aplicación sigue siendo `1.0.0`.

## Archivos de código fuente y navegación del árbol en GitPageDocs 0.0.30

Desde 0.0.30, Código fuente reconoce archivos UTF-16LE y UTF-16BE por su marca de orden de bytes (BOM). El visor elimina la marca inicial y conserva acentos, texto de alfabetos no latinos y emoji. Los archivos sin BOM de UTF-16 siguen decodificándose como UTF-8, incluidos los archivos UTF-8 con BOM. Esto corrige la visualización de archivos como un `.gitignore` en UTF-16 sin modificar el archivo del repositorio.

El árbol de archivos permite desplazarse horizontal y verticalmente y muestra los nombres completos de archivos y carpetas. Al hacer clic en la fila de una carpeta se expanden o contraen sus elementos sin sustituir el archivo abierto ni cambiar la dirección actual. La lista central, las rutas de navegación y los resultados filtrados de carpetas siguen permitiendo navegar por los directorios. Comprueba nombres largos y carpetas con varios niveles en ambas direcciones de desplazamiento; abrir y cerrar una carpeta repetidamente debe conservar el archivo seleccionado y la dirección.

El visor no intenta adivinar la codificación de archivos UTF-16 sin BOM ni añade rutas de Código fuente automáticamente. Donde esté configurada esta vista, abre un `.gitignore` UTF-16 válido desde la lista de directorios y comprueba que `node_modules/` sea legible. Comprueba también nombres o contenidos de archivo con acentos, emoji y la vuelta al directorio en escritorio y móvil. La versión documental sigue siendo `1.0.0`.

## Operación de auditoría y DLQ

`AUDIT_MAX_ATTEMPTS` limita los intentos totales, incluido el primero. RabbitMQ 4.4.1 utiliza reintentos nativos de colas quorum con retraso lineal entre `AUDIT_RETRY_DELAY_MS` y `AUDIT_RETRY_MAX_DELAY_MS`; solo los errores transitorios se rechazan para reencolar. Mensajes inválidos, errores permanentes e intentos agotados llegan a la cola quorum `${AUDIT_QUEUE_NAME}.dlq` mediante dead-lettering confirmado. Corrija la causa y republique el mensaje en la cola original con publisher confirm antes de eliminarlo de la DLQ. No repita escrituras HTTP para recuperar auditoría. Monitoree profundidad, antigüedad, redeliveries y espacio en disco.

El recibo confirmado permite rastrear cada petición admitida, incluidas respuestas 400, 401, 403 y 404. Si el proceso cae o falla la publicación final después de la admisión, el recibo permanece `received`: el resultado es desconocido y requiere investigación, sin inventar éxito. Un fallo antes de la confirmación impide la operación y puede dejar solo logs locales; no hay transacción distribuida ni outbox. La entrega es al menos una vez, con deduplicación y orden por `eventId`/`revision`. Compose utiliza un nodo RabbitMQ; quorum en un solo nodo no proporciona alta disponibilidad. Volúmenes, backups y un clúster replicado son decisiones operativas distintas.

Copie `envexample.txt` a `.env` y configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` y `RABBITMQ_PASSWORD`. Compose construye `RABBITMQ_URL`; fuera de Compose, configure la URL con credenciales del broker y use localhost para SQL/Redis/RabbitMQ/Mongo. Usuario seed: `aivacol`, con la contraseña configurada. `NEXT_PUBLIC_API_URL` debe ser accesible por el navegador; las variables públicas se fijan al construir y no contienen secretos.

Ejecute pruebas, lint, typecheck y builds del README. SonarQube usa `sonar-project.properties` y LCOV; analizar snippets no implica aprobar el Quality Gate completo.

## Integración SQL Server de pruebas

Para habilitar los seis escenarios reales de migración en `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` y `SQL_TEST_PASSWORD_FILE`. El último valor es la ruta absoluta de un archivo privado que contiene únicamente la contraseña `sa` de la instancia SQL Server de pruebas; restrinja su lectura y manténgalo fuera del repositorio. Sin `SQL_TEST_PASSWORD_FILE`, la suite se omite, no se aprueba. Redis, RabbitMQ y MongoDB de pruebas siguen siendo necesarios mediante las demás variables de integración.

Use una instancia dedicada a pruebas, nunca producción. La suite crea su base exclusiva `fleetcore_bonus_model`, recrea las tablas entre escenarios y elimina la base al terminar. No reutiliza una base existente con ese nombre. Los workflows ya configuran estas variables y el archivo privado; localmente, exporte los valores en el terminal antes de ejecutar desde la raíz del repositorio:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```
