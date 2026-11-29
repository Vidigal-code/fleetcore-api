# Requisitos e Critérios

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Rastreabilidade do desafio

| Requisito | Comportamento e evidência |
| --- | --- |
| CRUD models/vehicles e brands | Criar, consultar, editar, excluir; modelo em uso retorna 409, marca removida desvincula modelos. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Validação e erros | UUID, nomes, ano inteiro e null coerentes entre DTO/schema; conflitos SQL retornam 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts) |
| JWT e usuário aivacol | Rotas de negócio protegidas, cadastro somente administrador, senhas preservadas. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Modelagem e metadados | SQL Server/TypeORM; created_at, updated_at e created_by. Novas requisições usam sub do JWT na autoria; seed usa system e valores legados são preservados. |
| Cache Redis | TTL por REDIS_TTL_SECONDS; invalidação em create/update/delete e mudança de marca; leitura concorrente não repõe cache antigo. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts) |
| Auditoria e mensageria (bônus) | MongoDB assíncrono, fila Redis/BullMQ, retry limitado, DLQ e deduplicação. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts) |
| Frontend | Formulários preservam dados após erro, desassociação explícita, erro de consulta visível e paginação corrigida. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx) |
| Entrega | Dockerfiles multistage, Compose, scripts, README e [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) presentes; workflows verificam backend/frontend e publicam esta documentação. |

### Atualização do banco

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) adiciona unicidade ao nome do modelo e bloqueia exclusão em cascata de veículos. Antes de atualizar banco existente, verifique nomes duplicados com `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resolva os conflitos preservando os registros e seus vínculos; a migration não apaga ou mescla dados automaticamente.

### Limites explícitos

A mensageria usa Redis/BullMQ por decisão do projeto; não implementa RabbitMQ/Kafka/SQS citados no bônus original. Auditoria é registrada antes do parser e do CORS: respostas 400 por JSON malformado, 403 por origem recusada e 404 entram no fluxo. Desconexão do cliente e falha antes de enfileirar não têm entrega garantida. Os testes cobrem os cenários descritos, sem representar prova de todos os estados possíveis. Execute as suítes e o Quality Gate conforme README; aprovação Sonar não substitui os testes de comportamento.


## Fluxo e casos de falha

1. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

2. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

3. Leituras usam RepositoryCacheService com TTL configurável. Após commit SQL, gravações de veículos trocam as gerações dos caches de lista e detalhe; uma leitura iniciada antes da invalidação não repovoa a geração atual. Entradas antigas expiram pelo TTL, sem SCAN ou locks. Alterar/remover marca também invalida buscas afetadas. SQL e Redis não compartilham transação: falha na invalidação pode ocorrer após o commit; confira o estado antes de repetir uma gravação.

4. Ao finalizar a resposta HTTP, o middleware enfileira auditoria no Redis/BullMQ sem bloquear a resposta. A API não conecta ao MongoDB. O worker inicia o consumo após preparar o índice único e aguarda o upsert por `eventId` antes de concluir o job. Erros transitórios recebem retry exponencial limitado; payload inválido ou erro permanente vai para `failed`, a DLQ retida. Falha antes do enqueue pode perder o evento e gera log; não há transação distribuída nem retry automático da gravação HTTP.

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)
