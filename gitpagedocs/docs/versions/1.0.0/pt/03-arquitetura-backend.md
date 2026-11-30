# Arquitetura Backend

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. SQL Server mantém os dados relacionais; Redis atende cache, sessões e rate limiting; RabbitMQ 4.4.1 transporta auditoria para um worker independente, que persiste no MongoDB. O frontend administra os registros conforme as permissões do usuário.

## Fluxo e casos de falha

1. Antes de executar o handler, o middleware publica `phase: received`, `revision: 0` em uma fila quorum durável e aguarda a confirmação do RabbitMQ. Falha de confirmação retorna 503 antes da operação de negócio. Ao concluir ou interromper a conexão HTTP, publica o resultado `completed` ou `aborted`, revisão 1, com o mesmo `eventId`. A API não conecta ao MongoDB. O worker espera os índices e persiste por upsert ordenado antes de confirmar a mensagem; uma revisão antiga nunca sobrescreve a conclusão.

2. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

3. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

4. RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.

| Método e caminho                 | Declaração                                                                                                                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /api/brands/:id`         | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `DELETE /api/models/:id`         | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `DELETE /api/vehicles/:id`       | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/auth/me`               | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `GET /api/brands/:id`            | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `GET /api/brands`                | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `GET /api/models/:id`            | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `GET /api/models`                | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `GET /api/vehicles/:id`          | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `GET /api/vehicles`              | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `PATCH /api/brands/:id`          | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `PATCH /api/models/:id`          | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `PATCH /api/vehicles/:id`        | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |
| `POST /api/auth/login`           | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/logout`          | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/register`        | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/update/password` | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/auth/update/profile`  | [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)           |
| `POST /api/brands`               | [backend/src/modules/fleet/interfaces/http/brands.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/brands.controller.ts)     |
| `POST /api/models`               | [backend/src/modules/fleet/interfaces/http/models.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/models.controller.ts)     |
| `POST /api/vehicles`             | [backend/src/modules/fleet/interfaces/http/vehicles.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/interfaces/http/vehicles.controller.ts) |

## Exemplo de requisição

```http
POST /api/vehicles HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json

{"licensePlate":"ABC1D23","chassis":"9BWZZZ377VT004251","renavam":"12345678901","year":2024,"modelId":"00000000-0000-4000-8000-000000000001"}
```

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)
