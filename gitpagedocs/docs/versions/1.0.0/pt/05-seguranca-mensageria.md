# Segurança, Auditoria e Mensageria

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Contratos de dados

JWT, permissões, sessões e RateLimitGuard Redis protegem as rotas de negócio. Configure rate limiting por `RATE_LIMIT_*`. A API não implementa replay/idempotência HTTP; a deduplicação por `eventId` pertence à auditoria. Senhas preservam seus caracteres e espaços; texto comum é normalizado sem codificação HTML na entrada. React escapa texto na saída. A troca de senha revoga a sessão atual. Contratos e validações canônicos ficam no backend; regenere os schemas do frontend com `npm run export:schemas`.

## Fluxo e casos de falha

/api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, Mongo, API, audit-worker e frontend. Suba ambos os processos backend para o fluxo assíncrono. Use scripts generate:openapi/export:schemas/generate:client com API disponível; generate:client referencia docs-json em localhost:3000. Rode backend test/test:e2e/build e frontend test/test:e2e/lint/build conforme dependências do harness. Para lista antiga, confira invalidação/TTL; auditoria ausente, worker/Redis/DLQ/Mongo; 401 após login, sessão/Redis/segredo. O exemplo de proxy em infra/nginx é separado do Compose e precisa ser adaptado ao ambiente.

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)

## Operação da auditoria e DLQ

`AUDIT_MAX_ATTEMPTS` inclui a primeira tentativa; `AUDIT_RETRY_DELAY_MS` é a base do backoff exponencial. Jobs definitivos permanecem em `failed` com `removeOnFail: false`: a DLQ é o estado nativo do BullMQ, sem transferência para outra fila. Após corrigir a causa, consulte o job e execute `job.retry()` pela API BullMQ. Não repita o cadastro HTTP para recuperar auditoria. Monitore profundidade, idade dos jobs e capacidade Redis.

Entrega é pelo menos uma vez: índice único e upsert por `eventId` evitam duplicação. Redis usa AOF e `noeviction`; planeje backups e capacidade. AOF padrão não garante perda zero em falha de máquina. SQL e Redis não compartilham transação: eventos não recebidos pela fila não têm entrega garantida. Falhas de publicação precisam permanecer observáveis nos logs.

Copie `envexample.txt` para `.env` e configure `SQLSERVER_PASSWORD`, `JWT_SECRET` e `ADMIN_PASSWORD`. Seed: `aivacol`, com a senha configurada. Fora do Compose use localhost para SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` precisa ser acessível pelo navegador; as variáveis públicas são definidas no build.

Execute testes, lint, typecheck e build conforme README. SonarQube usa `sonar-project.properties` e LCOV. Análise de snippets não equivale à aprovação do Quality Gate completo.
