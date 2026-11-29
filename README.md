# fleetcore-api

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

Gestão de frota do desafio Aivacol: NestJS 11, TypeORM/SQL Server, JWT, cache Redis e frontend Next.js 16/React 19. Requer Node.js 22+ e npm. Auditoria assíncrona com Redis/BullMQ e worker independente para MongoDB.

### Executar

1. Copie `envexample.txt` para `.env`.
2. Defina `SQLSERVER_PASSWORD`, `JWT_SECRET` (aleatório, pelo menos 32 caracteres) e `ADMIN_PASSWORD` (pelo menos 12 caracteres). Não versione esse arquivo.
3. Execute `docker compose up --build -d`.
4. Frontend: http://localhost:3001. API: http://localhost:3000/api. Swagger: `/docs` e `/docs-pt`.
5. Entre com o usuário seed `aivacol` e sua `ADMIN_PASSWORD`.

O Compose sobe SQL Server, inicialização do banco, Redis, MongoDB, API, worker e frontend. Migrations executam na inicialização, com synchronize desativado no SQL Server. Para carregar o mock [seed_vehicles.json](backend/seeds/seed_vehicles.json):

```sh
docker compose exec backend node dist/src/database/seed-vehicles.js
```

O banco inicializado é `fleetcore`; se mudar SQLSERVER_DB, ajuste `docker/sqlserver/init.sql`.

Para desenvolvimento, copie o `.env` configurado para `backend/.env`, use localhost nos hosts SQL/Redis/Mongo e instale com `npm ci` em cada pasta. No backend, execute `npm run build` antes da primeira inicialização para compilar as migrations. Execute `npm run start:dev` no backend, `npm run start:audit-worker` em outro terminal e `npm run dev -- --port 3001` no frontend. A infraestrutura deve estar disponível. NEXT_PUBLIC_API_URL precisa ser acessível pelo navegador; no Docker as variáveis públicas são passadas durante o build.

### Fluxo e segurança

- CRUD de marcas, modelos e veículos; usuários com autoria, datas e relacionamentos. Rotas de negócio exigem JWT/permissões. Login é público; cadastro exige administrador autenticado.
- Excluir um modelo que ainda possui veículos retorna HTTP 409. Para retirar a marca de um modelo, envie `brandId: null`; omitir o campo mantém a associação. Novos registros guardam o identificador estável do usuário em `created_by`; registros históricos e seeds são preservados.
- Alterações mudam a geração do cache de veículos. Uma consulta iniciada antes da alteração só pode preencher sua geração antiga, que expira por `REDIS_TTL_SECONDS`. Alterar a marca do modelo também invalida buscas por marca.
- Senhas mantêm os caracteres exatos, incluindo espaços e símbolos. Textos são normalizados sem gravar entidades HTML. Trocar a senha revoga a sessão usada na operação e exige novo login; outras sessões já abertas seguem válidas até sua expiração ou logout.
- `RATE_LIMIT_*` configura o único limitador, compartilhado no Redis por usuário/IP e rota. Não há deduplicação genérica de requisições por `Idempotency-Key`; a idempotência descrita abaixo se aplica aos eventos de auditoria.
- Ao concluir a resposta HTTP, a API publica auditoria no Redis, sem bloquear a resposta e sem conexão Mongo ou outbox. O worker inicia o consumo após a preparação dos índices Mongo e aguarda persistência idempotente por eventId antes de concluir o job.
- Retry exponencial limitado para erros transitórios. O estado failed retido do BullMQ é a DLQ. Corrija a causa e execute job.retry() pela API BullMQ; não repita o cadastro HTTP para recuperar auditoria.
- SQL e Redis não compartilham transação. Se a invalidação do cache falhar depois do commit, confira o estado antes de repetir a gravação. Falha antes do enqueue pode impedir entrega e deve ser investigada nos logs. AOF e noeviction exigem capacidade e backups; não garantem perda zero em falha de máquina.
- A auditoria também observa rejeições por JSON malformado (400), CORS (403), autenticação (401) e rota inexistente (404), com um evento por resposta. Como depende do encerramento da resposta, desconexões prematuras e falhas antes do enqueue continuam sem garantia de entrega.
- O frontend não repete mutations automaticamente; consultas só repetem erros transitórios.

Fila: AUDIT_QUEUE_NAME, AUDIT_MAX_ATTEMPTS (inclui primeira tentativa), AUDIT_RETRY_DELAY_MS, AUDIT_COMPLETED_RETENTION e WORKER_CONCURRENCY. Jobs falhos não expiram automaticamente.

### Validação

```sh
cd backend
npm ci
npm test -- --runInBand
npm run test:e2e -- --runInBand
# Redis de teste em localhost:6379 (ou REDIS_HOST/REDIS_PORT):
npm run test:queue
npm run test:cov -- --runInBand
npx eslint "{src,tests}/**/*.ts"
npx tsc --noEmit
npm run build

cd ../frontend
npm ci
npm test -- --runInBand --coverage
npm run lint
npx tsc --noEmit
npm run build
npm run test:e2e
```

Testes com infraestrutura real exigem serviços disponíveis. Consulte os scripts nos manifests e o runbook. Testes com adapters simulados não substituem validação real de SQL Server/Redis.

### SonarQube

`sonar-project.properties` define fleetcore-api e inclui fontes, scripts, Docker e configurações do repositório, com testes separados e LCOV dos dois aplicativos. Dependências, artefatos de build, arquivos privados de ambiente e clientes gerados ficam fora da análise. Na raiz do repositório, gere cobertura e execute o scanner com SONAR_HOST_URL e SONAR_TOKEN no ambiente:

`test:cov:all` reúne testes unitários, HTTP e integrações Redis/SQLite em um único LCOV do backend. Exige Redis de teste em localhost:6379, ou no endereço definido por `REDIS_HOST` e `REDIS_PORT`. Os comandos individuais continuam úteis para diagnóstico; executá-los separadamente sem cobertura não acrescenta seus resultados ao LCOV.

```sh
npm --prefix backend run test:cov:all
npm --prefix frontend test -- --runInBand --coverage
npx --yes --package=@sonar/scan@5.1.0 sonar-scanner-npm "-Dsonar.qualitygate.wait=true"
```

Snippets não equivalem à aprovação do Quality Gate completo. Um servidor localhost não é acessível por runners hospedados no GitHub. Não reduza regras para obter aprovação.

### Documentação

GitPageDocs [PT](gitpagedocs/docs/versions/1.0.0/pt/project-guide.md), [EN](gitpagedocs/docs/versions/1.0.0/en/project-guide.md) e [ES](gitpagedocs/docs/versions/1.0.0/es/project-guide.md). Runtime 0.0.33, conteúdo 1.0.0. O workflow existente publica após envio ao GitHub. `infra/` contém exemplos separados do Compose e não é aplicado automaticamente.

</details>

## 🇺🇸 English Description

<details>
<summary><strong>View details</strong></summary>

Fleet management for the Aivacol challenge: NestJS 11, TypeORM/SQL Server, JWT, Redis caching, and a Next.js 16/React 19 frontend. Requires Node.js 22+ and npm. Asynchronous auditing uses Redis/BullMQ and a separate MongoDB worker.

### Run

1. Copy `envexample.txt` to `.env`.
2. Set `SQLSERVER_PASSWORD`, `JWT_SECRET` (random, at least 32 characters), and `ADMIN_PASSWORD` (at least 12 characters). Keep this file out of version control.
3. Run `docker compose up --build -d`.
4. Frontend: http://localhost:3001. API: http://localhost:3000/api. Swagger: `/docs` and `/docs-pt`.
5. Sign in with the seeded user `aivacol` and your `ADMIN_PASSWORD`.

Compose starts SQL Server, database initialization, Redis, MongoDB, the API, the worker, and the frontend. Migrations run at startup, with synchronize disabled for SQL Server. To load the [seed_vehicles.json](backend/seeds/seed_vehicles.json) fixture:

```sh
docker compose exec backend node dist/src/database/seed-vehicles.js
```

The initialized database is `fleetcore`; if you change SQLSERVER_DB, update `docker/sqlserver/init.sql`.

For development, copy the configured `.env` to `backend/.env`, use localhost for the SQL/Redis/Mongo hosts, and run `npm ci` in each application folder. In the backend, run `npm run build` before the first startup to compile migrations. Run `npm run start:dev` in the backend, `npm run start:audit-worker` in another terminal, and `npm run dev -- --port 3001` in the frontend. Infrastructure services must be available. NEXT_PUBLIC_API_URL must be accessible from the browser; Docker receives public variables at build time.

### Flow and security

- CRUD for brands, models, and vehicles; users with authorship, timestamps, and relationships. Business routes require JWT authentication and permissions. Login is public; registration requires an authenticated administrator.
- Deleting a model that still has vehicles returns HTTP 409. To remove a model's brand, send `brandId: null`; omitting the field keeps the association. New records store the stable user identifier in `created_by`; historical records and seeds are preserved.
- Changes rotate the vehicle cache generation. A query started before a change can only populate its old generation, which expires through `REDIS_TTL_SECONDS`. Changing a model's brand also invalidates searches by brand.
- Passwords retain their exact characters, including spaces and symbols. Text is normalized without storing HTML entities. Changing a password revokes the session used for that operation and requires a new login; other existing sessions remain valid until expiration or logout.
- `RATE_LIMIT_*` configures the single rate limiter, shared through Redis per user/IP and route. There is no generic request deduplication through `Idempotency-Key`; the idempotency described below applies to audit events.
- When an HTTP response finishes, the API publishes an audit event to Redis without blocking the response and without a Mongo connection or outbox. The worker starts consuming after Mongo indexes are ready and waits for idempotent persistence by eventId before completing the job.
- Bounded exponential retries handle transient errors. BullMQ's retained failed state serves as the DLQ. Fix the underlying cause and call job.retry() through the BullMQ API; do not repeat an HTTP registration request to recover an audit event.
- SQL and Redis do not share a transaction. A failure before enqueueing can prevent delivery and must be investigated through logs. AOF and noeviction require capacity planning and backups; they do not guarantee zero data loss during machine failure.
- Auditing also observes malformed JSON (400), CORS (403), authentication (401), and missing-route (404) rejections, with one event per response. Because it depends on response completion, premature disconnects and failures before enqueueing still have no delivery guarantee.
- The frontend does not retry mutations automatically; queries retry transient errors only.

Queue settings: AUDIT_QUEUE_NAME, AUDIT_MAX_ATTEMPTS (includes the first attempt), AUDIT_RETRY_DELAY_MS, AUDIT_COMPLETED_RETENTION, and WORKER_CONCURRENCY. Failed jobs do not expire automatically.

### Validation

```sh
cd backend
npm ci
npm test -- --runInBand
npm run test:e2e -- --runInBand
# Test Redis at localhost:6379 (or REDIS_HOST/REDIS_PORT):
npm run test:queue
npm run test:cov -- --runInBand
npx eslint "{src,tests}/**/*.ts"
npx tsc --noEmit
npm run build

cd ../frontend
npm ci
npm test -- --runInBand --coverage
npm run lint
npx tsc --noEmit
npm run build
npm run test:e2e
```

Tests against real infrastructure require available services. See the manifest scripts and runbook. Tests with mocked adapters do not replace validation against real SQL Server/Redis instances.

### SonarQube

`sonar-project.properties` defines fleetcore-api and includes repository source files, scripts, Docker files, and configuration, with separate tests and LCOV reports for both applications. Dependencies, build artifacts, private environment files, and generated clients are excluded from analysis. From the repository root, generate coverage and run the scanner with SONAR_HOST_URL and SONAR_TOKEN in the environment:

`test:cov:all` combines unit tests, HTTP tests, and Redis/SQLite integration tests in one backend LCOV report. It requires a test Redis instance at localhost:6379, or at the address set by `REDIS_HOST` and `REDIS_PORT`. Individual commands remain useful for diagnostics; running them separately without coverage does not add their results to LCOV.

```sh
npm --prefix backend run test:cov:all
npm --prefix frontend test -- --runInBand --coverage
npx --yes --package=@sonar/scan@5.1.0 sonar-scanner-npm "-Dsonar.qualitygate.wait=true"
```

Snippet analysis does not establish a passing full Quality Gate. A localhost server is not accessible from GitHub-hosted runners. Do not weaken rules to obtain a passing result.

### Documentation

GitPageDocs: [PT](gitpagedocs/docs/versions/1.0.0/pt/project-guide.md), [EN](gitpagedocs/docs/versions/1.0.0/en/project-guide.md), and [ES](gitpagedocs/docs/versions/1.0.0/es/project-guide.md). Runtime 0.0.33, content 1.0.0. The existing workflow publishes after pushing to GitHub. `infra/` contains examples separate from Compose and is not applied automatically.

</details>
