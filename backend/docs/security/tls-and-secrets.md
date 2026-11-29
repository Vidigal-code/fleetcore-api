# TLS e segredos / TLS and secrets

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

### Configuração e credenciais

O template de configuração é [envexample.txt](../../../envexample.txt), na raiz. [backend/envexample.txt](../../envexample.txt) apenas referencia esse arquivo.

- Para Docker Compose, copie o template para `.env` na raiz e preencha `SQLSERVER_PASSWORD`, `JWT_SECRET` e `ADMIN_PASSWORD` antes de executar `docker compose up --build`.
- Para executar a API e o worker localmente, copie o mesmo template para `backend/.env` e ajuste `SQLSERVER_HOST`, `REDIS_HOST` e o host de `MONGO_URI` para `localhost`. Os comandos ficam no [README do backend](../../README.md).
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

O fluxo é API → fila Redis/BullMQ → audit-worker → MongoDB. A API não conecta ao MongoDB. A auditoria HTTP é enfileirada após o encerramento da resposta; uma falha de publicação é registrada em log, sem reabrir a resposta nem garantir entrega desse evento.

O middleware é registrado antes do parser JSON e do CORS, cobrindo também respostas 400 por JSON malformado, 403 por origem recusada, 401 e 404. Cada resposta concluída gera um evento; conexões interrompidas antes do encerramento e falhas antes do enqueue não têm garantia de entrega.

O worker aguarda os índices Mongo estarem prontos antes de consumir, valida a mensagem e faz um upsert por `eventId` antes de concluir o job. Falhas transitórias do MongoDB recebem retry com backoff exponencial; mensagens inválidas e falhas permanentes encerram as tentativas imediatamente. Os jobs que terminam em `failed` permanecem na própria fila como DLQ.

- `AUDIT_QUEUE_NAME`: nome compartilhado entre produtor e worker.
- `AUDIT_MAX_ATTEMPTS`: total máximo de tentativas, incluindo a primeira.
- `AUDIT_RETRY_DELAY_MS`: atraso inicial do backoff em milissegundos.
- `WORKER_CONCURRENCY`: quantidade de jobs processados simultaneamente.
- `AUDIT_COMPLETED_RETENTION`: limite de jobs concluídos mantidos para inspeção.

O [Compose](../../../docker-compose.yml) habilita AOF e `noeviction` no Redis e mantém volumes para Redis, MongoDB e SQL Server. Isso não substitui backups e monitoramento. Inspecione a causa dos jobs falhos antes de reprocessá-los; não há uma API administrativa de DLQ implementada. O [consumer](../../src/modules/audit/consumers/audit-events.consumer.ts) define quais falhas são recuperáveis.

### TLS e implantação

O Compose fornecido atende à execução local e expõe portas de banco e cache; ele não inclui proxy TLS. Antes de usar em outro ambiente, restrinja essas portas à rede necessária e ajuste as credenciais e os controles de acesso dos serviços.

[infra/nginx/fleetcore.conf](../../../infra/nginx/fleetcore.conf) é um exemplo de proxy, não uma configuração pronta para o Compose. Antes de aplicá-lo:

1. Substitua o domínio e os caminhos dos certificados pelos valores do ambiente. Emissão e renovação dos certificados ficam sob responsabilidade da infraestrutura.
2. Ajuste o upstream: o serviço do Compose se chama `backend`, enquanto o exemplo usa `api`. O proxy precisa alcançar a mesma rede do serviço.
3. Preserve o prefixo `/api` exigido pelo NestJS. A barra final de `proxy_pass http://api:3000/;` no exemplo remove esse prefixo; adapte a diretiva ao roteamento real, por exemplo `proxy_pass http://backend:3000;` para um proxy na rede do Compose.
4. Revise a política HSTS, incluindo subdomínios e preload, antes de habilitá-la para o domínio.
5. Valide a configuração com `nginx -t` e teste login e uma rota protegida pelo endereço HTTPS. Revise os cabeçalhos encaminhados e a identificação do cliente no proxy e na aplicação.

Não há recursos AWS, WAF, Vault ou pipeline de rotação provisionados por este repositório.

</details>

## 🇺🇸 English Description

<details>
<summary><strong>View details</strong></summary>

### Configuration and credentials

The configuration template is [envexample.txt](../../../envexample.txt) at the repository root. [backend/envexample.txt](../../envexample.txt) only points to that file.

- For Docker Compose, copy the template to `.env` at the root and set `SQLSERVER_PASSWORD`, `JWT_SECRET`, and `ADMIN_PASSWORD` before running `docker compose up --build`.
- To run the API and worker locally, copy the same template to `backend/.env` and change `SQLSERVER_HOST`, `REDIS_HOST`, and the host in `MONGO_URI` to `localhost`. Commands are listed in the [backend README](../../README.md).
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

The flow is API → Redis/BullMQ queue → audit-worker → MongoDB. The API does not connect to MongoDB. HTTP audit events are queued after the response finishes; publishing failures are logged without reopening the response or guaranteeing delivery of that event.

The middleware is registered before the JSON parser and CORS, also covering malformed JSON responses (400), rejected origins (403), 401, and 404. Each completed response produces one event; connections interrupted before completion and failures before enqueueing have no delivery guarantee.

The worker waits until Mongo indexes are ready before consuming, validates the message, and upserts by `eventId` before completing the job. Transient MongoDB failures receive retries with exponential backoff; invalid messages and permanent failures stop attempts immediately. Jobs ending in `failed` remain in the same queue as the DLQ.

- `AUDIT_QUEUE_NAME`: queue name shared by producer and worker.
- `AUDIT_MAX_ATTEMPTS`: maximum total attempts, including the first.
- `AUDIT_RETRY_DELAY_MS`: initial backoff delay in milliseconds.
- `WORKER_CONCURRENCY`: number of jobs processed concurrently.
- `AUDIT_COMPLETED_RETENTION`: number of completed jobs retained for inspection.

[Compose](../../../docker-compose.yml) enables Redis AOF and `noeviction` and retains volumes for Redis, MongoDB, and SQL Server. This does not replace backups and monitoring. Inspect failed jobs before replaying them; no administrative DLQ API is implemented. The [consumer](../../src/modules/audit/consumers/audit-events.consumer.ts) defines recoverable failures.

### TLS and deployment

The supplied Compose supports local execution and exposes database and cache ports; it does not include a TLS proxy. Before using it in another environment, restrict those ports to the required network and adjust service credentials and access controls.

[infra/nginx/fleetcore.conf](../../../infra/nginx/fleetcore.conf) is a proxy example, not a ready-to-use Compose configuration. Before applying it:

1. Replace the domain and certificate paths with environment-specific values. Infrastructure operators are responsible for certificate issuance and renewal.
2. Adjust the upstream: the Compose service is named `backend`, while the example uses `api`. The proxy must reach the service network.
3. Preserve the `/api` prefix required by NestJS. The trailing slash in the example's `proxy_pass http://api:3000/;` removes that prefix; adapt the directive to actual routing, for example `proxy_pass http://backend:3000;` for a proxy on the Compose network.
4. Review HSTS policy, including subdomains and preload, before enabling it for the domain.
5. Validate with `nginx -t` and test login and a protected route through HTTPS. Review forwarded headers and client identification in the proxy and application.

This repository does not provision AWS resources, WAF, Vault, or a rotation pipeline.

</details>
