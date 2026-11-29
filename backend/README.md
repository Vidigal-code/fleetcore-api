# fleetcore-api — backend

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

NestJS 11, TypeORM/SQL Server, JWT e Redis. Módulos organizam application, domain, infrastructure e interfaces. A API publica auditoria em Redis/BullMQ; somente apps/audit-worker conecta ao MongoDB.

Consulte o [README principal](../README.md) para execução, configuração, seeds, validação e SonarQube.

```sh
npm ci
npm run build
npm run start:prod
# Outro processo:
npm run start:audit-worker
```

AUDIT_MAX_ATTEMPTS limita tentativas totais; AUDIT_RETRY_DELAY_MS configura backoff exponencial. Falhas definitivas ficam em failed, a DLQ nativa. O worker conclui o job após upsert Mongo por eventId. Não há persistência síncrona Mongo ou relay de outbox na API.

Rotas de negócio exigem JWT e sessão ativa no Redis. Cadastro exige administrador. Seed aivacol com ADMIN_PASSWORD configurada. Senhas mantêm espaços e símbolos originais; a troca revoga a sessão atual, sem revogar outras sessões já emitidas. O SQL Server usa apenas a senha configurada, sem tentar senhas alternativas.

O worker começa a consumir somente após os índices Mongo estarem prontos. O único rate limit usa Redis e variáveis `RATE_LIMIT_*`. A API não implementa deduplicação por `Idempotency-Key`; a idempotência por `eventId` pertence à auditoria.

Excluir um modelo com veículos retorna 409; desvincular sua marca usa `brandId: null`. Mutações invalidam o cache por geração, evitando que consultas em andamento preencham a geração atual com resultados antigos. Novos registros HTTP usam o identificador JWT `sub` em `created_by`, sem reescrever a autoria histórica.

[Arquitetura](../gitpagedocs/docs/versions/1.0.0/pt/project-guide.md) · [Operação](../gitpagedocs/docs/versions/1.0.0/pt/09-guia-execucao.md)

</details>

## 🇺🇸 English Description

<details>
<summary><strong>View details</strong></summary>

NestJS 11, TypeORM/SQL Server, JWT, and Redis. Modules organize application, domain, infrastructure, and interfaces. The API publishes audit events to Redis/BullMQ; only apps/audit-worker connects to MongoDB.

See the [main README](../README.md) for execution, configuration, seeds, validation, and SonarQube.

```sh
npm ci
npm run build
npm run start:prod
# Another process:
npm run start:audit-worker
```

AUDIT_MAX_ATTEMPTS limits total attempts; AUDIT_RETRY_DELAY_MS configures exponential backoff. Permanent failures remain in failed, the native DLQ. The worker completes the job after a Mongo upsert by eventId. There is no synchronous Mongo persistence or outbox relay in the API.

Business routes require JWT and an active Redis session. Registration requires an administrator. The aivacol seed user requires ADMIN_PASSWORD to be configured. Passwords retain their original spaces and symbols; changing a password revokes the current session, without revoking other previously issued sessions. SQL Server uses only the configured password, without trying alternative passwords.

The worker starts consuming only after Mongo indexes are ready. The single rate limiter uses Redis and `RATE_LIMIT_*` variables. The API does not implement request deduplication through `Idempotency-Key`; idempotency by `eventId` belongs to auditing.

Deleting a model with vehicles returns 409; removing its brand uses `brandId: null`. Mutations invalidate the cache by generation, preventing in-flight queries from populating the current generation with stale results. New HTTP records use the JWT `sub` identifier in `created_by`, without rewriting historical authorship.

[Architecture](../gitpagedocs/docs/versions/1.0.0/en/project-guide.md) · [Operations](../gitpagedocs/docs/versions/1.0.0/en/09-runbook.md)

</details>
