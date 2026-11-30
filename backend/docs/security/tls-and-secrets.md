# TLS e segredos / TLS and secrets

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

### Configuração e credenciais

O template de configuração é [envexample.txt](../../../envexample.txt), na raiz. [backend/envexample.txt](../../envexample.txt) apenas referencia esse arquivo.

- Para Docker Compose, copie o template para `.env` na raiz e preencha `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` e `RABBITMQ_PASSWORD` antes de executar `docker compose up --build`.
- Para executar a API e o worker localmente, copie o mesmo template para `backend/.env` e ajuste `SQLSERVER_HOST`, `REDIS_HOST`, `RABBITMQ_URL` e o host de `MONGO_URI` para `localhost`. Os comandos ficam no [README do backend](../../README.md).
- A [validação de ambiente](../../src/shared/config/env.validation.ts) exige `JWT_SECRET` com pelo menos 32 caracteres e `ADMIN_PASSWORD` com pelo menos 12. Use valores aleatórios e exclusivos por ambiente; não versione arquivos `.env` nem exponha seus valores em logs.
- O seed cria o administrador `aivacol` quando ele ainda não existe. Alterar `ADMIN_PASSWORD` não troca a senha de um usuário já criado. A troca de senha autenticada usa `POST /api/auth/update/password`.
- As senhas informadas no cadastro e na troca de senha devem ter pelo menos 12 caracteres, incluindo maiúscula, minúscula, número e símbolo.
- `JWT_EXPIRES_IN` define a validade do token, com unidade explícita, como `3600s`; `AUTH_SESSION_TTL_SECONDS` define o TTL da sessão no Redis.

As configurações são carregadas do ambiente por `ConfigModule`. Este repositório não implementa um provedor de cofre, recuperação de segredos em nuvem ou rotação automática. A operação deve atualizar as credenciais no serviço correspondente e na configuração da aplicação, reiniciar os processos afetados e verificar a autenticação. Trocar `JWT_SECRET` invalida os tokens assinados com a chave anterior.

### Controles da API

As rotas de negócio exigem JWT e uma sessão ativa no Redis. `POST /api/auth/login` é público; `POST /api/auth/register` exige administrador. Logout e troca de senha revogam a sessão atual. A troca de senha não revoga outras sessões já abertas; elas continuam sujeitas à expiração do JWT e ao logout.

A aplicação usa validação de DTOs, rejeição de propriedades não declaradas e cabeçalhos de segurança via Helmet. A normalização remove espaços externos e controles dos campos textuais, preservando senhas byte a byte. Não codifica HTML na entrada: a apresentação deve escapar o texto no contexto de saída, como o React faz ao renderizar strings. Configure `SECURITY_CORS_ALLOWED_ORIGINS` para as origens autorizadas do frontend.

O único guard de rate limit usa Redis por usuário ou IP e endpoint. `RATE_LIMIT_WINDOW_SECONDS` e `RATE_LIMIT_MAX_REQUESTS` definem o limite geral; `RATE_LIMIT_AUTH_WINDOW_SECONDS` e `RATE_LIMIT_AUTH_MAX_REQUESTS` definem o limite de login. Exceder o orçamento retorna HTTP 429. Não há deduplicação genérica de requisições por `Idempotency-Key`. Consulte a [configuração](../../src/shared/config/rate-limit.config.ts) e o [guard](../../src/apps/api/security/rate-limit.guard.ts).

### Auditoria assíncrona

Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

`AUDIT_MAX_ATTEMPTS` limita as tentativas totais, incluindo a primeira. RabbitMQ 4.4.1 usa retry nativo de filas quorum com atraso linear entre `AUDIT_RETRY_DELAY_MS` e `AUDIT_RETRY_MAX_DELAY_MS`; apenas falhas transitórias são reenfileiradas com reject. Mensagens inválidas, erros permanentes e tentativas esgotadas seguem para a fila quorum `${AUDIT_QUEUE_NAME}.dlq`, via dead-lettering com confirmação. Corrija a causa e republique a mensagem para a fila original com publisher confirm antes de removê-la da DLQ. Não repita a gravação HTTP para recuperar auditoria. Monitore profundidade, idade, redeliveries e espaço em disco.

A confirmação do recibo permite rastrear toda requisição admitida, incluindo 400, 401, 403 e 404. Se o processo cair ou a publicação final falhar depois da admissão, o recibo permanece `received`: o resultado é desconhecido e precisa de investigação, sem inventar sucesso. Falha antes da confirmação impede a operação e pode deixar apenas logs locais; não existe transação distribuída ou outbox. A entrega é pelo menos uma vez, com deduplicação e ordenação por `eventId`/`revision`. O Compose usa um nó RabbitMQ; quorum em um único nó não oferece alta disponibilidade. Volumes, backups e um cluster replicado são decisões operacionais distintas.

RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

`created_by` em users, brands, models e vehicles é uma FK para users.id, com exclusão restrita. Requisições usam o identificador JWT `sub`; o administrador inicial referencia seu próprio ID. A migração converte IDs e nicknames legados conhecidos; `system` exige o usuário `aivacol`. Autores desconhecidos interrompem a migração sem apagar dados e precisam de mapeamento explícito. A importação valida todo o JSON antes de escrever, usa o administrador configurado, aplica uma transação única e muda a geração do cache no mesmo commit. Placas já existentes são contabilizadas como ignoradas.

### TLS e implantação

O Compose fornecido atende à execução local e expõe portas de banco e cache; ele não inclui proxy TLS. Antes de usar em outro ambiente, restrinja essas portas à rede necessária e ajuste as credenciais e os controles de acesso dos serviços.

[infra/nginx/fleetcore.conf](../../../infra/nginx/fleetcore.conf) é um exemplo de proxy, não uma configuração pronta para o Compose. Antes de aplicá-lo:

1. Substitua o domínio e os caminhos dos certificados pelos valores do ambiente. Emissão e renovação dos certificados ficam sob responsabilidade da infraestrutura.
2. Ajuste o upstream: o serviço do Compose se chama `backend`, enquanto o exemplo usa `api`. O proxy precisa alcançar a mesma rede do serviço.
3. Preserve o prefixo `/api` exigido pelo NestJS. A barra final de `proxy_pass http://api:3000/;` no exemplo remove esse prefixo; adapte a diretiva ao roteamento real, por exemplo `proxy_pass http://backend:3000;` para um proxy na rede do Compose.
4. Revise a política HSTS, incluindo subdomínios e preload, antes de habilitá-la para o domínio.
5. Valide a configuração com `nginx -t` e teste login e uma rota protegida pelo endereço HTTPS. Revise os cabeçalhos encaminhados e a identificação do cliente no proxy e na aplicação.

Não há recursos AWS, WAF, Vault ou pipeline de rotação provisionados por este repositório.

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

### Configuration and credentials

The configuration template is [envexample.txt](../../../envexample.txt) at the repository root. [backend/envexample.txt](../../envexample.txt) only points to that file.

- For Docker Compose, copy the template to `.env` at the root and set `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD`, and `RABBITMQ_PASSWORD` before running `docker compose up --build`.
- To run the API and worker locally, copy the same template to `backend/.env` and change `SQLSERVER_HOST`, `REDIS_HOST`, `RABBITMQ_URL`, and the host in `MONGO_URI` to `localhost`. Commands are listed in the [backend README](../../README.md).
- [Environment validation](../../src/shared/config/env.validation.ts) requires at least 32 characters for `JWT_SECRET` and 12 for `ADMIN_PASSWORD`. Use random, unique values for each environment; keep `.env` files out of version control and their values out of logs.
- The seed creates the `aivacol` administrator when it does not exist. Changing `ADMIN_PASSWORD` does not change an existing user's password. Authenticated password changes use `POST /api/auth/update/password`.
- Passwords submitted for registration and password changes require at least 12 characters, including uppercase, lowercase, a number, and a symbol.
- `JWT_EXPIRES_IN` sets token lifetime with an explicit unit, such as `3600s`; `AUTH_SESSION_TTL_SECONDS` sets the Redis session TTL.

`ConfigModule` loads configuration from the environment. This repository does not implement a vault provider, cloud secret retrieval, or automatic rotation. Operators must update credentials in the corresponding service and application configuration, restart affected processes, and verify authentication. Changing `JWT_SECRET` invalidates tokens signed with the previous key.

### API controls

Business routes require JWT and an active Redis session. `POST /api/auth/login` is public; `POST /api/auth/register` requires an administrator. Logout and password changes revoke the current session. A password change does not revoke other existing sessions; they remain subject to JWT expiration and logout.

The application uses DTO validation, rejection of undeclared properties, and security headers through Helmet. Normalization removes surrounding whitespace and controls from text fields while preserving passwords byte for byte. It does not encode HTML on input: presentation must escape text for its output context, as React does when rendering strings. Set `SECURITY_CORS_ALLOWED_ORIGINS` to the authorized frontend origins.

The single rate limit guard uses Redis per user or IP and endpoint. `RATE_LIMIT_WINDOW_SECONDS` and `RATE_LIMIT_MAX_REQUESTS` set the general budget; `RATE_LIMIT_AUTH_WINDOW_SECONDS` and `RATE_LIMIT_AUTH_MAX_REQUESTS` set the login budget. Exceeding the budget returns HTTP 429. There is no generic request deduplication through `Idempotency-Key`. See the [configuration](../../src/shared/config/rate-limit.config.ts) and [guard](../../src/apps/api/security/rate-limit.guard.ts).

### Asynchronous auditing

Before executing the handler, middleware publishes `phase: received`, `revision: 0` to a durable quorum queue and waits for RabbitMQ confirmation. A confirmation failure returns 503 before the business operation. HTTP completion or connection interruption publishes a `completed` or `aborted` result, revision 1, with the same `eventId`. The API does not connect to MongoDB. The worker waits for indexes and performs an ordered upsert before acknowledging the message; an older revision never overwrites completion.

`AUDIT_MAX_ATTEMPTS` limits total attempts, including the first. RabbitMQ 4.4.1 uses native quorum queue retries with linear delay between `AUDIT_RETRY_DELAY_MS` and `AUDIT_RETRY_MAX_DELAY_MS`; only transient failures are rejected for requeue. Invalid messages, permanent errors and exhausted attempts reach the `${AUDIT_QUEUE_NAME}.dlq` quorum queue through confirmed dead-lettering. Fix the cause and republish the message to the original queue with publisher confirmation before removing it from the DLQ. Do not replay HTTP writes to recover audit events. Monitor depth, age, redeliveries and disk capacity.

A confirmed receipt makes every admitted request traceable, including 400, 401, 403 and 404 responses. If the process stops or final publication fails after admission, the receipt remains `received`: the outcome is unknown and needs investigation, without inventing success. Failure before confirmation prevents the operation and may leave only local logs; there is no distributed transaction or outbox. Delivery is at least once, with deduplication and ordering by `eventId`/`revision`. Compose uses one RabbitMQ node; a single-node quorum queue does not provide high availability. Volumes, backups and a replicated cluster are separate operational decisions.

RepositoryCacheService reads the generation from SQL Server `fleet_cache_state` and includes it in Redis list/detail keys. Creating, updating or deleting vehicles and changing brand relationships rotates the generation in the same SQL transaction as the mutation. A generation update failure rolls back the entire operation. Unavailable Redis produces a warning and reads return SQL results; reconnecting cannot restore old entries. `REDIS_TTL_SECONDS` controls expiry. This adds one small SQL read per query and needs no SCAN, locks or Redis invalidation after commit. Cache fallback does not remove the Redis dependency of sessions and rate limiting; those controls may still reject requests while Redis is unavailable.

`created_by` on users, brands, models and vehicles is a foreign key to users.id with restricted deletion. Requests use the JWT `sub` identifier; the initial administrator references its own ID. The migration resolves known legacy IDs and nicknames; `system` requires the `aivacol` user. Unknown authors stop migration without deleting data and require explicit mapping. Import validates the whole JSON before writes, uses the configured administrator, runs in one transaction and rotates cache generation in the same commit. Existing license plates count as skipped.

### TLS and deployment

The supplied Compose supports local execution and exposes database and cache ports; it does not include a TLS proxy. Before using it in another environment, restrict those ports to the required network and adjust service credentials and access controls.

[infra/nginx/fleetcore.conf](../../../infra/nginx/fleetcore.conf) is a proxy example, not a ready-to-use Compose configuration. Before applying it:

1. Replace the domain and certificate paths with environment-specific values. Infrastructure operators are responsible for certificate issuance and renewal.
2. Adjust the upstream: the Compose service is named `backend`, while the example uses `api`. The proxy must reach the service network.
3. Preserve the `/api` prefix required by NestJS. The trailing slash in the example's `proxy_pass http://api:3000/;` removes that prefix; adapt the directive to actual routing, for example `proxy_pass http://backend:3000;` for a proxy on the Compose network.
4. Review HSTS policy, including subdomains and preload, before enabling it for the domain.
5. Validate with `nginx -t` and test login and a protected route through HTTPS. Review forwarded headers and client identification in the proxy and application.

This repository does not provision AWS resources, WAF, Vault, or a rotation pipeline.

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
