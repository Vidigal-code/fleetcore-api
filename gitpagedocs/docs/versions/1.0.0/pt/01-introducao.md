# Introdução ao Desafio

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. SQL Server mantém os dados relacionais; Redis atende cache, sessões e rate limiting; RabbitMQ 4.4.1 transporta auditoria para um worker independente, que persiste no MongoDB. O frontend administra os registros conforme as permissões do usuário.

## Comportamento implementado

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[RabbitMQ 4.4.1]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Fluxo e casos de falha

1. Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

2. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

3. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

4. RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

## Configuração e implantação

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, RabbitMQ, MongoDB, API, audit-worker e frontend. Configure as credenciais antes de iniciar e execute ambos os processos backend. Use generate:openapi/export:schemas/generate:client com a infraestrutura disponível; generate:client referencia localhost:3000/docs-json. Para lista antiga, confira a geração SQL e o TTL; auditoria pendente, RabbitMQ/worker/DLQ/Mongo; 401, sessão Redis e segredo JWT; 503 antes da operação, confirmação do broker. O proxy em infra/nginx é um exemplo separado e exige adaptação ao ambiente.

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
