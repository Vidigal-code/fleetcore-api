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

Rotas de negócio exigem JWT. Cadastro exige administrador. Seed aivacol com ADMIN_PASSWORD configurada. O SQL Server usa apenas a senha configurada, sem tentar senhas alternativas.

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

Business routes require JWT. Registration requires an administrator. The aivacol seed user requires ADMIN_PASSWORD to be configured. SQL Server uses only the configured password, without trying alternative passwords.

[Architecture](../gitpagedocs/docs/versions/1.0.0/en/project-guide.md) · [Operations](../gitpagedocs/docs/versions/1.0.0/en/09-runbook.md)

</details>
