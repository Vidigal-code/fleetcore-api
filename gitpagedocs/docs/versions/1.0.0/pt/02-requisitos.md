# Requisitos e Critérios

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. SQL Server mantém os dados relacionais; Redis atende cache, sessões e rate limiting; RabbitMQ 4.4.1 transporta auditoria para um worker independente, que persiste no MongoDB. O frontend administra os registros conforme as permissões do usuário.

## Rastreabilidade do desafio

| Requisito                      | Comportamento e evidência                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CRUD models/vehicles e brands  | Criar, consultar, editar, excluir; modelo em uso retorna 409, marca removida desvincula modelos. [CRUD](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/vehicles.e2e-spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                                                                                            |
| Validação e erros              | UUID, nomes, ano inteiro e null coerentes entre DTO/schema; conflitos SQL retornam 409. [DTO](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/validation/dto-validation.spec.ts); [HTTP](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/fleet-validation.e2e-spec.ts)                                                                                                  |
| JWT e usuário aivacol          | Rotas de negócio protegidas, cadastro somente administrador, senhas preservadas. [JWT](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-access.e2e-spec.ts); [Credentials](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/e2e/auth-credentials.e2e-spec.ts); [Seed](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/auth/admin-seed.spec.ts) |
| Modelagem e metadados          | SQL Server/TypeORM; created_at, updated_at e created_by. Novas requisições usam sub do JWT na autoria; seed usa o ID do administrador e created_by tem FK para users.                                                                                                                                                                                                                                                        |
| Cache Redis                    | TTL por REDIS_TTL_SECONDS; invalidação em create/update/delete e mudança de marca; leitura concorrente não repõe cache antigo. [Cache race](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/shared/repository-cache.service.spec.ts); [Relations/cache](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/fleet-cache.spec.ts)                                    |
| Auditoria e mensageria (bônus) | MongoDB assíncrono, fila RabbitMQ, retry limitado, DLQ e deduplicação. [Queue](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/integration/audit-queue.int-spec.ts); [Lifecycle](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/tests/unit/audit/audit-worker-lifecycle.spec.ts)                                                                                                      |
| Frontend                       | Formulários preservam dados após erro, desassociação explícita, erro de consulta visível e paginação corrigida. [Forms](https://github.com/Vidigal-code/fleetcore-api/blob/main/frontend/tests/unit/fleet-flows.spec.tsx)                                                                                                                                                                                                    |
| Entrega                        | Dockerfiles multistage, Compose, scripts, README e [seed_vehicles.json](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/seeds/seed_vehicles.json) presentes; workflows verificam backend/frontend e publicam esta documentação.                                                                                                                                                                              |

### Atualização do banco

[Migration](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986000000-EnforceFleetIntegrity.ts) adiciona unicidade ao nome do modelo e bloqueia exclusão em cascata de veículos. Antes de atualizar banco existente, verifique nomes duplicados com `SELECT name, COUNT(*) AS total FROM models GROUP BY name HAVING COUNT(*) > 1`. Resolva os conflitos preservando os registros e seus vínculos; a migration não apaga ou mescla dados automaticamente.

### Limites explícitos

O bônus de mensageria usa RabbitMQ, além de MongoDB, marcas/usuários relacionados e Docker multistage. O middleware cobre recibos e resultados HTTP, incluindo falhas de parsing, CORS, autenticação e desconexões, com os limites de entrega descritos nesta documentação. Testes cobrem os cenários especificados; não representam prova de todos os estados possíveis. Execute as suítes e o Quality Gate completo conforme README.

## Fluxo e casos de falha

1. Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

2. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

3. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

4. RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)

## Cache transacional e autoria

`created_by` em users, brands, models e vehicles é uma FK para users.id, com exclusão restrita. Requisições usam o identificador JWT `sub`; o administrador inicial referencia seu próprio ID. A migração converte IDs e nicknames legados conhecidos; `system` exige o usuário `aivacol`. Autores desconhecidos interrompem a migração sem apagar dados e precisam de mapeamento explícito. A importação valida todo o JSON antes de escrever, usa o administrador configurado, aplica uma transação única e muda a geração do cache no mesmo commit. Placas já existentes são contabilizadas como ignoradas.

[backend/src/migrations/1795986001000-LinkCreatedByUsers.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986001000-LinkCreatedByUsers.ts) · [backend/src/migrations/1795986003000-AddFleetCacheState.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/migrations/1795986003000-AddFleetCacheState.ts)
