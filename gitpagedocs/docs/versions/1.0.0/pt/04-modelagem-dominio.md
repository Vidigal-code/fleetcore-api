# Modelagem de Dados e Domínio

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Contratos de dados

JWT, permissões, sessões e RateLimitGuard Redis protegem as rotas de negócio. Configure rate limiting por `RATE_LIMIT_*`. A API não implementa replay/idempotência HTTP; a deduplicação por `eventId` pertence à auditoria. Senhas preservam seus caracteres e espaços; texto comum é normalizado sem codificação HTML na entrada. React escapa texto na saída. A troca de senha revoga a sessão atual. Contratos e validações canônicos ficam no backend; regenere os schemas do frontend com `npm run export:schemas`.

### brand.orm-entity

[backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/brand.orm-entity.ts)

| Field | Type |
| --- | --- |
| `name` | `string` |
| `models` | `ModelOrmEntity[]` |

### model.orm-entity

[backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/model.orm-entity.ts)

| Field | Type |
| --- | --- |
| `name` | `string` |
| `brand` | `BrandOrmEntity \| null` |
| `brandId` | `string \| null` |
| `vehicles` | `VehicleOrmEntity[]` |

### vehicle.orm-entity

[backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/infrastructure/entities/vehicle.orm-entity.ts)

| Field | Type |
| --- | --- |
| `licensePlate` | `string` |
| `chassis` | `string` |
| `renavam` | `string` |
| `year` | `number` |
| `model` | `ModelOrmEntity` |
| `modelId` | `string` |

### user.orm-entity

[backend/src/modules/users/infrastructure/entities/user.orm-entity.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/users/infrastructure/entities/user.orm-entity.ts)

| Field | Type |
| --- | --- |
| `nickname` | `string` |
| `name` | `string` |
| `email` | `string` |
| `passwordHash` | `string` |
| `roles` | `UserRole[]` |

## Arquivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação

- [Project guide](?menu=pt&lang=pt&id=18)
- [Source reference](?menu=pt&lang=pt&id=19)
