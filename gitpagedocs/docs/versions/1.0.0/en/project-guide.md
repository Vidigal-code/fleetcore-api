# fleetcore-api: Project context and workflows

Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 and MongoDB. Frontend: Next.js 16/React 19, TanStack Query and Redux. Modules separate domain, application, persistence and HTTP; the audit worker runs in a separate process. Local persistence tests use better-sqlite3; real integration also requires SQL Server.

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

[Challenge traceability](02-requirements.md)

## Context

Fleet management for brands, models, vehicles, users, sessions and audit. SQL Server stores relational data; Redis provides caching, sessions and rate limiting; RabbitMQ 4.4.1 transports audit events to an independent worker that persists them in MongoDB. The frontend manages records according to user permissions.

## Stack and architecture

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[RabbitMQ 4.4.1]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## End-to-end workflows

1. Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

2. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

3. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

4. RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

## Data, security and limitations

JWT, permissions, sessions and the Redis RateLimitGuard protect business routes. Configure rate limiting with `RATE_LIMIT_*`. The API does not implement HTTP replay/idempotency; deduplication by `eventId` belongs to audit processing. Passwords preserve their characters and spaces; ordinary text is normalized without HTML encoding on input. React escapes text on output. Password changes revoke the current session. Canonical contracts and validation live in the backend; regenerate frontend schemas with `npm run export:schemas`.

## Setup, testing and operations

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, RabbitMQ, MongoDB, the API, audit-worker and frontend. Configure credentials before starting and run both backend processes. Use generate:openapi/export:schemas/generate:client with infrastructure available; generate:client references localhost:3000/docs-json. For stale lists check SQL generation and TTL; pending audit, RabbitMQ/worker/DLQ/Mongo; 401, Redis sessions and JWT secret; 503 before operations, broker confirmation. The infra/nginx proxy is a separate example requiring environment-specific changes.

## Complete reference

Dependencies, commands, endpoints, variables, contracts and tests are in the [source reference](?menu=en&lang=en&id=19).

## Verifiable sources

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)

- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)

- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)

- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Documentation navigation with GitPageDocs 0.0.33

This guide describes the GitPageDocs **0.0.33** runtime. This project's documentation version remains **1.0.0**. Updating text and configuration does not itself update the runtime deployed by the workflow.

### Tag-based contents

In `gitpagedocs/docs/versions/1.0.0/config.json`, each `routes-md` item uses `RouteguideBrand: true` and `RouteGuideTags: ["h1", "h2", "h3"]`. The contents list includes the first three heading levels; other headings remain in the document. Property names are case-sensitive.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitting `RouteGuideTags` preserves the legacy behavior, from `h1` through `h6`. An empty list (`[]`) removes automatic tag entries; explicit markers configured in `markdownMarkers.items` can still populate the contents list.

To include other elements, add tag names allowed by the sanitizer, such as `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` or `"summary"`. There is no wildcard: `"*"`, dangerous tags and invalid entries are ignored with a diagnostic. Including `p`, `li`, `div` or `span` may produce many entries; select only tags useful for reading.

Labels use a title, alternative text or element text. Empty elements such as `br`, `hr`, `img` and `input` can use the tag name. Automatic IDs are stable, unique and scoped to each block. Use `markdownMarkers.items` to select an occurrence, supply a custom label or apply a specific highlight.

### Scrolling, small screens and foldables

With contents scrolling unlocked, the active entry is centered, including navigation through Previous/Next. The lock preserves the position selected manually in the contents list. This lets readers inspect another part of the list without automatic tracking repositioning it.

When validating on a phone, check the collapsed menu, touch targets, keyboard focus, tables and horizontally scrollable code blocks. On foldable devices, repeat navigation folded and unfolded, in both orientations, and confirm the active entry remains accessible after the width changes. Use the pause control when animated effects are present and respect reduced-motion preferences.

GitPageDocs 0.0.30 uses `performance.mode: "auto"` for theme effects: it moderately reduces density on desktop and uses a smaller budget below 768px while retaining the theme's layers. Hidden particles pause and resume the same phase when the width changes. To keep full density, merge `site.backgroundEffects.overrides.performance: { "mode": "full" }` into `gitpagedocs/config.json`; the same option is available in `site.backgroundEffects.themes[themeId].performance`. An explicit `layers` override keeps the complete count when no mode is set in the overrides. Select `"auto"` explicitly to apply the budget to custom layers too.

## Fixed theme family and light/dark mode

`HideThemeSelector: true` hides the full theme picker and keeps the family selected by `ThemeDefault`. It still allows light/dark switching when that family has a valid pair. A different theme from the URL or browser storage cannot replace the fixed family.

`ThemeModeDefault` is the initial fallback. A valid mode from `modetheme=light` or `modetheme=dark` in the URL, a saved mode, or the reader’s toggle can select light/dark within that family. The selected mode survives reloads and document navigation. On narrow screens, open Menu to reach the standard control. Without a valid pair, the control is omitted.

Both entries in the layout catalog must enable `supportsLightAndDarkModes`, share the same nonempty `supportsLightAndDarkModesReference`, and declare opposite `mode` values (`light` and `dark`). This project uses the official paired catalog; keep its family and preferences when updating runtime or layout pins.

## Desktop side-guide height

On desktop screens wider than 1024 CSS pixels, the side guide ends after its last entry instead of stretching to the article height. Since 0.0.25, it can grow to the available viewport height below the header before its entries need internal scrolling. This side layout takes precedence over `TocScrollMaxHeightDesktop`; centered guides above the content and layouts at 1024 pixels and below retain their previous sizing rules. A small bar in the active entry's theme color follows the section marked while scrolling. The indicator uses the existing section tracking without continuous animation. In GitPageDocs 0.0.26, side guides have an extra 0.5rem of space below the header (8px at the default root font size) and retain 1rem below the card at the viewport limit. This adjustment applies only above 1024 CSS pixels; smaller layouts are unchanged.

## Reading and controls in GitPageDocs 0.0.29

- **0.0.27 — source code:** when a Source code container is configured, long file lists and previews scroll inside it, bounded by the available viewport height. Updating the runtime does not add that route automatically.
- **0.0.28 — document guide:** the space between entries and the scrollbar is 1.5rem (24 CSS pixels at the default root font size). Supporting Chromium/WebKit browsers use a 4px side-guide scrollbar with a transparent track and a subtle theme-colored thumb; other browsers use their native thin scrollbar according to support and accessibility preferences.
- **0.0.29 — Markdown navigation:** Previous, Next and Back to top sit inside the container after its content, with an 8px gap in normal flow. Text, tables and other elements remain unobstructed. Controls match the copy/download styling: 36 × 36px on desktop, 6px between buttons and a minimum height of 44px on devices with a coarse touch pointer. Back to top still follows `site.backToTop` settings and the page-height threshold.

Alignment remains configurable in `gitpagedocs/config.json` through `site.documentNavigation.position`: `left`, `center` or `right`. This project keeps `center`. Focus mode uses the framed eye `LuScanEye`, distinct from fullscreen; its accessible label remains available and custom icons are still supported through `site.icons.FocusMode`.

When validating, open long and short documents, navigate to the first and last, check disabled boundaries and use Tab/Enter to return to the top. Repeat on desktop and touch screens with all three alignments. The application documentation version remains `1.0.0`.

## Source files and tree navigation in GitPageDocs 0.0.30

Since 0.0.30, Source code recognizes UTF-16LE and UTF-16BE files by their byte-order mark (BOM). The viewer removes the initial mark and preserves accents, non-Latin text and emoji. Files without a UTF-16 BOM continue through UTF-8 decoding, including UTF-8 files with a BOM. This fixes displays such as a UTF-16 `.gitignore` without changing the repository file.

The Files tree supports horizontal and vertical scrolling and displays complete file and folder names. Clicking a folder row expands or collapses its children without replacing the open file or changing the current URL. The central directory listing, breadcrumbs and filtered folder results continue to navigate directories. Check long names and deeply nested folders in both scroll directions; repeatedly opening and closing a folder must preserve the selected file and URL.

The viewer does not guess the encoding of UTF-16 files without a BOM or add Source code routes automatically. Where this view is configured, open a valid UTF-16 `.gitignore` through the directory list and check that `node_modules/` is readable. Also check an accented filename or file content, emoji and navigation back to the directory on desktop and mobile. The documentation version remains `1.0.0`.

## Audit and DLQ operations

`AUDIT_MAX_ATTEMPTS` limits total attempts, including the first. RabbitMQ 4.4.1 uses native quorum queue retries with linear delay between `AUDIT_RETRY_DELAY_MS` and `AUDIT_RETRY_MAX_DELAY_MS`; only transient failures are rejected for requeue. Invalid messages, permanent errors and exhausted attempts reach the `${AUDIT_QUEUE_NAME}.dlq` quorum queue through confirmed dead-lettering. Fix the cause and republish the message to the original queue with publisher confirmation before removing it from the DLQ. Do not replay HTTP writes to recover audit events. Monitor depth, age, redeliveries and disk capacity.

A confirmed receipt makes every admitted request traceable, including 400, 401, 403 and 404 responses. If the process stops or final publication fails after admission, the receipt remains `received`: the outcome is unknown and needs investigation, without inventing success. Failure before confirmation prevents the operation and may leave only local logs; there is no distributed transaction or outbox. Delivery is at least once, with deduplication and ordering by `eventId`/`revision`. Compose uses one RabbitMQ node; a single-node quorum queue does not provide high availability. Volumes, backups and a replicated cluster are separate operational decisions.

Copy `envexample.txt` to `.env` and configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` and `RABBITMQ_PASSWORD`. Compose builds `RABBITMQ_URL`; outside Compose, set the URL with broker credentials and use localhost for SQL/Redis/RabbitMQ/Mongo. Seed user: `aivacol`, with the configured password. `NEXT_PUBLIC_API_URL` must be browser reachable; public variables are set at build time and contain no secrets.

Run tests, lint, typecheck and builds from the README. SonarQube uses `sonar-project.properties` and LCOV; snippet analysis does not establish a full Quality Gate pass.

## SQL Server test integration

To enable the six real migration scenarios in `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` and `SQL_TEST_PASSWORD_FILE`. The last value is the absolute path to a private file containing only the test SQL Server instance’s `sa` password; restrict file access and keep it outside the repository. Without `SQL_TEST_PASSWORD_FILE`, this suite is skipped, not passed. Test Redis, RabbitMQ and MongoDB remain required through the other integration variables.

Use an instance dedicated to testing, never production. The suite creates its exclusive `fleetcore_bonus_model` database, recreates its tables between scenarios and drops the database on completion. It does not reuse an existing database with that name. Workflows already configure these variables and the private file; locally, export the values in your terminal before running from the repository root:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```
