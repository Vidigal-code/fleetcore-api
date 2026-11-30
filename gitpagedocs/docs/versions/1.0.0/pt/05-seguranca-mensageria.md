# Segurança, Auditoria e Mensageria

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. SQL Server mantém os dados relacionais; Redis atende cache, sessões e rate limiting; RabbitMQ 4.4.1 transporta auditoria para um worker independente, que persiste no MongoDB. O frontend administra os registros conforme as permissões do usuário.

## Contratos de dados

JWT, permissões, sessões e RateLimitGuard Redis protegem as rotas de negócio. Configure rate limiting por `RATE_LIMIT_*`. A API não implementa replay/idempotência HTTP; a deduplicação por `eventId` pertence à auditoria. Senhas preservam seus caracteres e espaços; texto comum é normalizado sem codificação HTML na entrada. React escapa texto na saída. A troca de senha revoga a sessão atual. Contratos e validações canônicos ficam no backend; regenere os schemas do frontend com `npm run export:schemas`.

## Fluxo e casos de falha

/api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, RabbitMQ, MongoDB, API, audit-worker e frontend. Configure as credenciais antes de iniciar e execute ambos os processos backend. Use generate:openapi/export:schemas/generate:client com a infraestrutura disponível; generate:client referencia localhost:3000/docs-json. Para lista antiga, confira a geração SQL e o TTL; auditoria pendente, RabbitMQ/worker/DLQ/Mongo; 401, sessão Redis e segredo JWT; 503 antes da operação, confirmação do broker. O proxy em infra/nginx é um exemplo separado e exige adaptação ao ambiente.

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)

## Operação da auditoria e DLQ

`AUDIT_MAX_ATTEMPTS` limita as tentativas totais, incluindo a primeira. RabbitMQ 4.4.1 usa retry nativo de filas quorum com atraso linear entre `AUDIT_RETRY_DELAY_MS` e `AUDIT_RETRY_MAX_DELAY_MS`; apenas falhas transitórias são reenfileiradas com reject. Mensagens inválidas, erros permanentes e tentativas esgotadas seguem para a fila quorum `${AUDIT_QUEUE_NAME}.dlq`, via dead-lettering com confirmação. Corrija a causa e republique a mensagem para a fila original com publisher confirm antes de removê-la da DLQ. Não repita a gravação HTTP para recuperar auditoria. Monitore profundidade, idade, redeliveries e espaço em disco.

A confirmação do recibo permite rastrear toda requisição admitida, incluindo 400, 401, 403 e 404. Se o processo cair ou a publicação final falhar depois da admissão, o recibo permanece `received`: o resultado é desconhecido e precisa de investigação, sem inventar sucesso. Falha antes da confirmação impede a operação e pode deixar apenas logs locais; não existe transação distribuída ou outbox. A entrega é pelo menos uma vez, com deduplicação e ordenação por `eventId`/`revision`. O Compose usa um nó RabbitMQ; quorum em um único nó não oferece alta disponibilidade. Volumes, backups e um cluster replicado são decisões operacionais distintas.

Copie `envexample.txt` para `.env` e configure `SQLSERVER_PASSWORD`, `JWT_SECRET`, `ADMIN_PASSWORD` e `RABBITMQ_PASSWORD`. O Compose monta `RABBITMQ_URL`; fora dele, configure a URL com as credenciais do broker e use localhost nos serviços SQL/Redis/RabbitMQ/Mongo. Seed: `aivacol`, com a senha configurada. `NEXT_PUBLIC_API_URL` deve ser acessível pelo navegador; variáveis públicas são definidas no build e não contêm segredos.

Execute testes, lint, typecheck e build conforme README. SonarQube usa `sonar-project.properties` e LCOV. Análise de snippets não equivale à aprovação do Quality Gate completo.
