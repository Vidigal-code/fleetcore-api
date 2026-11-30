# fleetcore-full-stack

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

Gestão de frota do desafio Aivacol. Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, driver mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 e MongoDB. Frontend Next.js 16/React 19, TanStack Query e Redux. Módulos separam domínio, aplicação, persistência e HTTP; o worker de auditoria executa em processo separado. Testes de persistência locais usam better-sqlite3; a integração real também exige SQL Server.

### Executar

1. Copie `envexample.txt` para `.env` e configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` e `RABBITMQ_PASSWORD`. O Compose monta `RABBITMQ_URL`; fora dele, configure a URL com as credenciais do broker e use localhost nos serviços SQL/Redis/RabbitMQ/Mongo. Seed: `aivacol`, com a senha configurada. `NEXT_PUBLIC_API_URL` deve ser acessível pelo navegador; variáveis públicas são definidas no build e não contêm segredos.
2. Execute `docker compose up --build -d`. Migrations executam no startup; synchronize fica desativado no SQL Server.
3. Frontend: http://localhost:3001. API: http://localhost:3000/api. Swagger: `/docs` e `/docs-pt`. RabbitMQ Management: http://localhost:15672, com as credenciais configuradas.
4. Entre com `aivacol` e sua `ADMIN_PASSWORD`. Alterar a variável não troca uma senha já persistida.

O Compose inclui SQL Server, inicialização do banco, Redis, RabbitMQ, MongoDB, API, worker e frontend. O banco inicial é `fleetcore`; ao mudar `SQLSERVER_DB`, ajuste `docker/sqlserver/init.sql`. Carregue o mock [seed_vehicles.json](backend/seeds/seed_vehicles.json) após o administrador existir:

```sh
docker compose exec backend node dist/src/database/seed-vehicles.js
```

Para desenvolvimento, copie o template configurado para `backend/.env`, ajuste hosts e `RABBITMQ_URL` para os serviços locais, mantenha a infraestrutura ativa e execute:

```sh
cd backend
npm ci
npm run build
npm run start:dev
# separate terminal
npm run start:audit-worker

cd ../frontend
npm ci
npm run dev -- --port 3001
```

### Fluxo e regras

CRUD de marcas, modelos e veículos; usuários com autoria e relacionamentos. Rotas de negócio exigem JWT, sessão Redis e permissões. Login é público; cadastro exige administrador. Excluir modelo com veículos retorna 409. `brandId: null` desvincula a marca; omitir o campo mantém a associação.

Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

`AUDIT_MAX_ATTEMPTS` limita as tentativas totais, incluindo a primeira. RabbitMQ 4.4.1 usa retry nativo de filas quorum com atraso linear entre `AUDIT_RETRY_DELAY_MS` e `AUDIT_RETRY_MAX_DELAY_MS`; apenas falhas transitórias são reenfileiradas com reject. Mensagens inválidas, erros permanentes e tentativas esgotadas seguem para a fila quorum `${AUDIT_QUEUE_NAME}.dlq`, via dead-lettering com confirmação. Corrija a causa e republique a mensagem para a fila original com publisher confirm antes de removê-la da DLQ. Não repita a gravação HTTP para recuperar auditoria. Monitore profundidade, idade, redeliveries e espaço em disco.

A confirmação do recibo permite rastrear toda requisição admitida, incluindo 400, 401, 403 e 404. Se o processo cair ou a publicação final falhar depois da admissão, o recibo permanece `received`: o resultado é desconhecido e precisa de investigação, sem inventar sucesso. Falha antes da confirmação impede a operação e pode deixar apenas logs locais; não existe transação distribuída ou outbox. A entrega é pelo menos uma vez, com deduplicação e ordenação por `eventId`/`revision`. O Compose usa um nó RabbitMQ; quorum em um único nó não oferece alta disponibilidade. Volumes, backups e um cluster replicado são decisões operacionais distintas.

RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

`created_by` em users, brands, models e vehicles é uma FK para users.id, com exclusão restrita. Requisições usam o identificador JWT `sub`; o administrador inicial referencia seu próprio ID. A migração converte IDs e nicknames legados conhecidos; `system` exige o usuário `aivacol`. Autores desconhecidos interrompem a migração sem apagar dados e precisam de mapeamento explícito. A importação valida todo o JSON antes de escrever, usa o administrador configurado, aplica uma transação única e muda a geração do cache no mesmo commit. Placas já existentes são contabilizadas como ignoradas.

Senhas preservam espaços e símbolos; a troca revoga a sessão atual. `RATE_LIMIT_*` configura o limite compartilhado por usuário/IP e rota. A API não deduplica requisições por `Idempotency-Key`. O frontend não repete mutations automaticamente; consultas repetem apenas falhas transitórias.

### Testes e SonarQube

`test:cov:all` reúne testes unitários, HTTP e integrações em um LCOV do backend. Exige Redis (`REDIS_HOST`/`REDIS_PORT`), RabbitMQ (`RABBITMQ_URL`) e MongoDB (`AUDIT_MONGO_URI`) de teste. Os testes locais de persistência usam better-sqlite3; valide migrations e transações também no SQL Server. Comandos individuais continuam úteis para diagnóstico; execuções sem cobertura não acrescentam resultados ao LCOV.

Com `SONAR_HOST_URL` e `SONAR_TOKEN` no ambiente, execute na raiz:

```sh
npm --prefix backend run test:cov:all
npm --prefix backend run lint
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix frontend test -- --runInBand --coverage
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix frontend run test:e2e
npx --yes --package=@sonar/scan@5.1.0 sonar-scanner-npm "-Dsonar.qualitygate.wait=true"
```

O [sonar-project.properties](sonar-project.properties) inclui backend, frontend, scripts, Docker e configuração, separa testes e importa os dois LCOV. Dependências, builds, arquivos privados e clientes gerados ficam excluídos. Snippets individuais não equivalem ao Quality Gate completo. Um servidor localhost não é acessível por runners hospedados no GitHub. Não reduza regras para aprovar a análise.

### Documentação

GitPageDocs [PT](gitpagedocs/docs/versions/1.0.0/pt/project-guide.md), [EN](gitpagedocs/docs/versions/1.0.0/en/project-guide.md) e [ES](gitpagedocs/docs/versions/1.0.0/es/project-guide.md), runtime 0.0.33 e conteúdo 1.0.0. O workflow Pages publica após push. [TLS e segredos](backend/docs/security/tls-and-secrets.md) descreve limites operacionais; `infra/` contém exemplos separados do Compose.

### Integração SQL Server de teste

Para habilitar os seis cenários reais de migração em `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` e `SQL_TEST_PASSWORD_FILE`. O último valor é o caminho absoluto de um arquivo privado contendo somente a senha do usuário `sa` da instância SQL Server de teste; restrinja a leitura desse arquivo e mantenha-o fora do repositório. Sem `SQL_TEST_PASSWORD_FILE`, essa suíte é ignorada, não aprovada. Redis, RabbitMQ e MongoDB de teste continuam necessários conforme as demais variáveis de integração.

Use uma instância dedicada a testes, nunca produção. A suíte cria o banco exclusivo `fleetcore_bonus_model`, recria suas tabelas entre cenários e exclui o banco ao terminar. Ela não reutiliza um banco existente com esse nome. Os workflows já configuram as variáveis e o arquivo privado; localmente, exporte os valores no terminal antes de executar, a partir da raiz do repositório:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```

</details>

## 🇺🇸 English Description

<details>
<summary><strong>View details</strong></summary>

Fleet management for the Aivacol challenge. Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 and MongoDB. Frontend: Next.js 16/React 19, TanStack Query and Redux. Modules separate domain, application, persistence and HTTP; the audit worker runs in a separate process. Local persistence tests use better-sqlite3; real integration also requires SQL Server.

### Run

1. Copy `envexample.txt` to `.env` and configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` and `RABBITMQ_PASSWORD`. Compose builds `RABBITMQ_URL`; outside Compose, set the URL with broker credentials and use localhost for SQL/Redis/RabbitMQ/Mongo. Seed user: `aivacol`, with the configured password. `NEXT_PUBLIC_API_URL` must be browser reachable; public variables are set at build time and contain no secrets.
2. Run `docker compose up --build -d`. Migrations run at startup; synchronize is disabled for SQL Server.
3. Frontend: http://localhost:3001. API: http://localhost:3000/api. Swagger: `/docs` and `/docs-pt`. RabbitMQ Management: http://localhost:15672, using the configured credentials.
4. Sign in as `aivacol` with `ADMIN_PASSWORD`. Changing the variable does not change an existing password.

Compose includes SQL Server, database initialization, Redis, RabbitMQ, MongoDB, the API, worker and frontend. The initial database is `fleetcore`; update `docker/sqlserver/init.sql` when changing `SQLSERVER_DB`. Load [seed_vehicles.json](backend/seeds/seed_vehicles.json) after creating the administrator:

```sh
docker compose exec backend node dist/src/database/seed-vehicles.js
```

For development, copy the configured template to `backend/.env`, set hosts and `RABBITMQ_URL` for local services, keep infrastructure running, and execute:

```sh
cd backend
npm ci
npm run build
npm run start:dev
# separate terminal
npm run start:audit-worker

cd ../frontend
npm ci
npm run dev -- --port 3001
```

### Flow and rules

CRUD for brands, models and vehicles; users with authorship and relationships. Business routes require JWT, Redis sessions and permissions. Login is public; registration requires an administrator. Deleting a model with vehicles returns 409. `brandId: null` unlinks its brand; omitting the field preserves the association.

Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

`AUDIT_MAX_ATTEMPTS` limits total attempts, including the first. RabbitMQ 4.4.1 uses native quorum queue retries with linear delay between `AUDIT_RETRY_DELAY_MS` and `AUDIT_RETRY_MAX_DELAY_MS`; only transient failures are rejected for requeue. Invalid messages, permanent errors and exhausted attempts reach the `${AUDIT_QUEUE_NAME}.dlq` quorum queue through confirmed dead-lettering. Fix the cause and republish the message to the original queue with publisher confirmation before removing it from the DLQ. Do not replay HTTP writes to recover audit events. Monitor depth, age, redeliveries and disk capacity.

A confirmed receipt makes every admitted request traceable, including 400, 401, 403 and 404 responses. If the process stops or final publication fails after admission, the receipt remains `received`: the outcome is unknown and needs investigation, without inventing success. Failure before confirmation prevents the operation and may leave only local logs; there is no distributed transaction or outbox. Delivery is at least once, with deduplication and ordering by `eventId`/`revision`. Compose uses one RabbitMQ node; a single-node quorum queue does not provide high availability. Volumes, backups and a replicated cluster are separate operational decisions.

RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

`created_by` on users, brands, models and vehicles is a foreign key to users.id with restricted deletion. Requests use the JWT `sub` identifier; the initial administrator references its own ID. The migration resolves known legacy IDs and nicknames; `system` requires the `aivacol` user. Unknown authors stop migration without deleting data and require explicit mapping. Import validates the whole JSON before writes, uses the configured administrator, runs in one transaction and rotates cache generation in the same commit. Existing license plates count as skipped.

Passwords preserve spaces and symbols; password changes revoke the current session. `RATE_LIMIT_*` sets the shared budget per user/IP and route. The API does not deduplicate requests by `Idempotency-Key`. The frontend never retries mutations automatically; queries only retry transient failures.

### Tests and SonarQube

`test:cov:all` combines unit, HTTP and integration tests in one backend LCOV report. It requires test Redis (`REDIS_HOST`/`REDIS_PORT`), RabbitMQ (`RABBITMQ_URL`) and MongoDB (`AUDIT_MONGO_URI`). Local persistence tests use better-sqlite3; also validate migrations and transactions against SQL Server. Individual commands remain useful for diagnostics; runs without coverage do not add results to LCOV.

With `SONAR_HOST_URL` and `SONAR_TOKEN` in the environment, run from the repository root:

```sh
npm --prefix backend run test:cov:all
npm --prefix backend run lint
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix frontend test -- --runInBand --coverage
npm --prefix frontend run lint
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix frontend run test:e2e
npx --yes --package=@sonar/scan@5.1.0 sonar-scanner-npm "-Dsonar.qualitygate.wait=true"
```

[sonar-project.properties](sonar-project.properties) covers backend, frontend, scripts, Docker and configuration, separates tests and imports both LCOV reports. Dependencies, build artifacts, private files and generated clients are excluded. Individual snippets do not establish a full Quality Gate result. GitHub-hosted runners cannot reach a localhost server. Do not weaken rules to pass analysis.

### Documentation

GitPageDocs [PT](gitpagedocs/docs/versions/1.0.0/pt/project-guide.md), [EN](gitpagedocs/docs/versions/1.0.0/en/project-guide.md) and [ES](gitpagedocs/docs/versions/1.0.0/es/project-guide.md), runtime 0.0.33 and content 1.0.0. Pages publishes on push. [TLS and secrets](backend/docs/security/tls-and-secrets.md) describes operational limits; `infra/` contains examples separate from Compose.

### SQL Server test integration

To enable the six real migration scenarios in `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` and `SQL_TEST_PASSWORD_FILE`. The last value is the absolute path to a private file containing only the test SQL Server instance’s `sa` password; restrict file access and keep it outside the repository. Without `SQL_TEST_PASSWORD_FILE`, this suite is skipped, not passed. Test Redis, RabbitMQ and MongoDB remain required through the other integration variables.

Use an instance dedicated to testing, never production. The suite creates its exclusive `fleetcore_bonus_model` database, recreates its tables between scenarios and drops the database on completion. It does not reuse an existing database with that name. Workflows already configure these variables and the private file; locally, export the values in your terminal before running from the repository root:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```

</details>
