# Modelagem de Dados e Domínio

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. SQL Server mantém os dados relacionais; Redis atende cache, sessões e rate limiting; RabbitMQ 4.4.1 transporta auditoria para um worker independente, que persiste no MongoDB. O frontend administra os registros conforme as permissões do usuário.

## Contratos de dados

JWT, permissões, sessões e RateLimitGuard Redis protegem as rotas de negócio. Configure rate limiting por `RATE_LIMIT_*`. A API não implementa replay/idempotência HTTP; a deduplicação por `eventId` pertence à auditoria. Senhas preservam seus caracteres e espaços; texto comum é normalizado sem codificação HTML na entrada. React escapa texto na saída. A troca de senha revoga a sessão atual. Contratos e validações canônicos ficam no backend; regenere os schemas do frontend com `npm run export:schemas`.

### brand.orm-entity

[backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts)

| Field    | Type               |
| -------- | ------------------ |
| `name`   | `string`           |
| `models` | `ModelOrmEntity[]` |

### model.orm-entity

[backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts)

| Field      | Type                     |
| ---------- | ------------------------ |
| `name`     | `string`                 |
| `brand`    | `BrandOrmEntity \| null` |
| `brandId`  | `string \| null`         |
| `vehicles` | `VehicleOrmEntity[]`     |

### vehicle.orm-entity

[backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts)

| Field          | Type             |
| -------------- | ---------------- |
| `licensePlate` | `string`         |
| `chassis`      | `string`         |
| `renavam`      | `string`         |
| `year`         | `number`         |
| `model`        | `ModelOrmEntity` |
| `modelId`      | `string`         |

### user.orm-entity

[backend/src/modules/users/infrastructure/entities/user.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/infrastructure/entities/user.orm-entity.ts)

| Field          | Type         |
| -------------- | ------------ |
| `nickname`     | `string`     |
| `name`         | `string`     |
| `email`        | `string`     |
| `passwordHash` | `string`     |
| `roles`        | `UserRole[]` |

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

RepositoryCacheService consulta a geração em `fleet_cache_state` no SQL Server e usa esse valor nas chaves Redis de lista e detalhe. Criar, alterar ou remover veículos e modificar associações de marcas troca a geração na mesma transação SQL da alteração. Se a geração não puder ser atualizada, toda a operação sofre rollback. Redis indisponível gera warning e a leitura retorna do SQL; sua recuperação não restaura entradas antigas. TTL vem de `REDIS_TTL_SECONDS`. A implementação acrescenta uma leitura SQL pequena por consulta e dispensa SCAN, locks e invalidação Redis após commit. O fallback do cache não elimina a dependência Redis das sessões e do rate limit; esses controles continuam podendo recusar a requisição quando Redis não está disponível.
