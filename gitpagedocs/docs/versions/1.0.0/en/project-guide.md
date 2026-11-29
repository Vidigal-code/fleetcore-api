# fleetcore-api: Project context and workflows

Node.js 22+, TypeScript 5.9, NestJS 11, TypeORM 0.3, SQL Server, Redis/BullMQ and MongoDB. Frontend: Next.js 16/React 19, TanStack Query and Redux. Modules separate domain, application, persistence and HTTP. The audit worker is independent of the API. Vehicle caching is mandatory; unused internal events and generic resilience policies were removed.

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

[Challenge traceability](02-requirements.md)

## Context

Fleet management for brands, models, vehicles, users, sessions and audit. The frontend browses/manages records according to permissions. SQL Server stores relational domain data, MongoDB stores audit, while Redis/BullMQ provide caching, operational controls and messaging.

## Stack and architecture


```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[Redis BullMQ]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## End-to-end workflows

1. /api/auth/register requires an admin JWT to create users; /api/auth/login validates credentials and issues a JWT with session context. /api/auth/me reads the profile; update/profile and update/password mutate it; logout invalidates sessionId. JWT signature is not the only validity check: the session is also verified. The source reference links endpoints and permission decorators.

2. Brands and models are independent records; a model may have no brand, while every vehicle needs a model. Names, license plates, chassis and renavam have uniqueness rules backed by database constraints for concurrent writes. Deleting a model referenced by vehicles returns 409 and preserves the fleet. Deleting a brand only unlinks its models. PATCH a model with `brandId: null` to remove its brand; omitting the field preserves it. Invalid UUIDs, names longer than 120 characters and fractional years return 400. Years must be integers from 1900 to 2100.

3. RepositoryCacheService reads use configurable TTL. After SQL commit, vehicle writes change the list and detail cache generations, so an earlier in-flight read cannot repopulate the current generation. Old entries expire by TTL without SCAN or locks. Brand relationship changes also invalidate affected searches. SQL and Redis do not share a transaction: invalidation can fail after commit; check current state before repeating a write.

4. On HTTP response finish, middleware enqueues audit through Redis/BullMQ without blocking the response. The API does not connect to MongoDB. The worker starts consumption after preparing the unique index and awaits an upsert by `eventId` before completing the job. Transient errors receive bounded exponential retries; invalid payloads and permanent errors enter the retained `failed` DLQ. Failure before enqueue may lose the event and is logged; there is no distributed transaction or automatic retry of HTTP writes.

## Data, security and limitations

JWT, permissions, sessions and the Redis RateLimitGuard protect business routes. Configure rate limiting with `RATE_LIMIT_*`. The API does not implement HTTP replay/idempotency; deduplication by `eventId` belongs to audit processing. Passwords preserve their characters and spaces; ordinary text is normalized without HTML encoding on input. React escapes text on output. Password changes revoke the current session. Canonical contracts and validation live in the backend; regenerate frontend schemas with `npm run export:schemas`.

## Setup, testing and operations

Copy envexample.txt to .env; Compose starts SQL Server/bootstrap, Redis, Mongo, API, audit-worker and frontend. Both backend processes are needed for async audit. Use generate:openapi/export:schemas/generate:client with a running API; generate:client references localhost:3000/docs-json. Run backend test/test:e2e/build and frontend test/test:e2e/lint/build with harness dependencies. For stale lists check invalidation/TTL; missing audit, worker/Redis/DLQ/Mongo; post-login 401, session/Redis/secret. The proxy example in infra/nginx is separate from Compose and must be adapted to the deployment environment.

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

`AUDIT_MAX_ATTEMPTS` includes the first attempt; `AUDIT_RETRY_DELAY_MS` is the exponential backoff base. Terminal jobs remain in `failed` with `removeOnFail: false`: the DLQ uses BullMQ's native state without an extra transfer. Fix the cause, inspect the job and call `job.retry()` through BullMQ. Do not replay HTTP creation to recover audit. Monitor queue depth, age and Redis capacity.

Delivery is at least once: unique `eventId` and upsert prevent duplicates. Redis uses AOF and `noeviction`; plan backups and capacity. Default AOF cannot guarantee zero loss on machine failure. SQL and Redis do not share a transaction: events not received by the queue are not guaranteed. Publication failures must remain observable in logs.

Copy `envexample.txt` to `.env` and set `SQLSERVER_PASSWORD`, `JWT_SECRET` and `ADMIN_PASSWORD`. Seed user: `aivacol`, with the configured password. Outside Compose use localhost for SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` must be browser reachable; public variables are supplied at build time.

Run tests, lint, typecheck and builds from the README. SonarQube uses `sonar-project.properties` and LCOV; snippet analysis does not establish a full Quality Gate pass.
