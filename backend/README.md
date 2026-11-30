# fleetcore-api — backend

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, driver mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 e MongoDB. Frontend Next.js 16/React 19, TanStack Query e Redux. Módulos separam domínio, aplicação, persistência e HTTP; o worker de auditoria executa em processo separado. Testes de persistência locais usam better-sqlite3; a integração real também exige SQL Server.

Consulte o [README principal](../README.md) para execução, configuração, migrations, seeds, testes e SonarQube.

Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

`AUDIT_MAX_ATTEMPTS` limita as tentativas totais, incluindo a primeira. RabbitMQ 4.4.1 usa retry nativo de filas quorum com atraso linear entre `AUDIT_RETRY_DELAY_MS` e `AUDIT_RETRY_MAX_DELAY_MS`; apenas falhas transitórias são reenfileiradas com reject. Mensagens inválidas, erros permanentes e tentativas esgotadas seguem para a fila quorum `${AUDIT_QUEUE_NAME}.dlq`, via dead-lettering com confirmação. Corrija a causa e republique a mensagem para a fila original com publisher confirm antes de removê-la da DLQ. Não repita a gravação HTTP para recuperar auditoria. Monitore profundidade, idade, redeliveries e espaço em disco.

A confirmação do recibo permite rastrear toda requisição admitida, incluindo 400, 401, 403 e 404. Se o processo cair ou a publicação final falhar depois da admissão, o recibo permanece `received`: o resultado é desconhecido e precisa de investigação, sem inventar sucesso. Falha antes da confirmação impede a operação e pode deixar apenas logs locais; não existe transação distribuída ou outbox. A entrega é pelo menos uma vez, com deduplicação e ordenação por `eventId`/`revision`. O Compose usa um nó RabbitMQ; quorum em um único nó não oferece alta disponibilidade. Volumes, backups e um cluster replicado são decisões operacionais distintas.

RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

`created_by` em users, brands, models e vehicles é uma FK para users.id, com exclusão restrita. Requisições usam o identificador JWT `sub`; o administrador inicial referencia seu próprio ID. A migração converte IDs e nicknames legados conhecidos; `system` exige o usuário `aivacol`. Autores desconhecidos interrompem a migração sem apagar dados e precisam de mapeamento explícito. A importação valida todo o JSON antes de escrever, usa o administrador configurado, aplica uma transação única e muda a geração do cache no mesmo commit. Placas já existentes são contabilizadas como ignoradas.

[Operação](../gitpagedocs/docs/versions/1.0.0/pt/09-guia-execucao.md)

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

Node.js >=22.13.0, TypeScript, NestJS 11, TypeORM 1.1.3, mssql 12.8.3, SQL Server, Redis, RabbitMQ 4.4.1 and MongoDB. Frontend: Next.js 16/React 19, TanStack Query and Redux. Modules separate domain, application, persistence and HTTP; the audit worker runs in a separate process. Local persistence tests use better-sqlite3; real integration also requires SQL Server.

See the [main README](../README.md) for execution, configuration, migrations, seeds, tests and SonarQube.

Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

`AUDIT_MAX_ATTEMPTS` limits total attempts, including the first. RabbitMQ 4.4.1 uses native quorum queue retries with linear delay between `AUDIT_RETRY_DELAY_MS` and `AUDIT_RETRY_MAX_DELAY_MS`; only transient failures are rejected for requeue. Invalid messages, permanent errors and exhausted attempts reach the `${AUDIT_QUEUE_NAME}.dlq` quorum queue through confirmed dead-lettering. Fix the cause and republish the message to the original queue with publisher confirmation before removing it from the DLQ. Do not replay HTTP writes to recover audit events. Monitor depth, age, redeliveries and disk capacity.

A confirmed receipt makes every admitted request traceable, including 400, 401, 403 and 404 responses. If the process stops or final publication fails after admission, the receipt remains `received`: the outcome is unknown and needs investigation, without inventing success. Failure before confirmation prevents the operation and may leave only local logs; there is no distributed transaction or outbox. Delivery is at least once, with deduplication and ordering by `eventId`/`revision`. Compose uses one RabbitMQ node; a single-node quorum queue does not provide high availability. Volumes, backups and a replicated cluster are separate operational decisions.

RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

`created_by` on users, brands, models and vehicles is a foreign key to users.id with restricted deletion. Requests use the JWT `sub` identifier; the initial administrator references its own ID. The migration resolves known legacy IDs and nicknames; `system` requires the `aivacol` user. Unknown authors stop migration without deleting data and require explicit mapping. Import validates the whole JSON before writes, uses the configured administrator, runs in one transaction and rotates cache generation in the same commit. Existing license plates count as skipped.

[Operations](../gitpagedocs/docs/versions/1.0.0/en/09-runbook.md)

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
