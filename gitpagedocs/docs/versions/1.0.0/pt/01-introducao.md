# Introdução ao Desafio

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Comportamento implementado


```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[Redis BullMQ]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Fluxo e casos de falha

1. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

2. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

3. Leituras usam RepositoryCacheService com TTL configurável. Após commit SQL, gravações de veículos trocam as gerações dos caches de lista e detalhe; uma leitura iniciada antes da invalidação não repovoa a geração atual. Entradas antigas expiram pelo TTL, sem SCAN ou locks. Alterar/remover marca também invalida buscas afetadas. SQL e Redis não compartilham transação: falha na invalidação pode ocorrer após o commit; confira o estado antes de repetir uma gravação.

4. Ao finalizar a resposta HTTP, o middleware enfileira auditoria no Redis/BullMQ sem bloquear a resposta. A API não conecta ao MongoDB. O worker inicia o consumo após preparar o índice único e aguarda o upsert por `eventId` antes de concluir o job. Erros transitórios recebem retry exponencial limitado; payload inválido ou erro permanente vai para `failed`, a DLQ retida. Falha antes do enqueue pode perder o evento e gera log; não há transação distribuída nem retry automático da gravação HTTP.

## Configuração e implantação

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, Mongo, API, audit-worker e frontend. Suba ambos os processos backend para o fluxo assíncrono. Use scripts generate:openapi/export:schemas/generate:client com API disponível; generate:client referencia docs-json em localhost:3000. Rode backend test/test:e2e/build e frontend test/test:e2e/lint/build conforme dependências do harness. Para lista antiga, confira invalidação/TTL; auditoria ausente, worker/Redis/DLQ/Mongo; 401 após login, sessão/Redis/segredo. O exemplo de proxy em infra/nginx é separado do Compose e precisa ser adaptado ao ambiente.

## Comandos de execução

```sh
docker compose up --build
# Validation in a separately configured test environment
npm --prefix backend ci
npm --prefix backend run test
npm --prefix backend run build
npm --prefix frontend ci
npm --prefix frontend run build
```

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)
