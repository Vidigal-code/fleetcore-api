# Arquitectura

Gestión de flota con marcas, modelos, vehículos, usuarios, sesiones y auditoría. SQL Server conserva los datos relacionales; Redis ofrece caché, sesiones y rate limiting; RabbitMQ 4.4.1 transporta eventos a un worker independiente que los persiste en MongoDB. El frontend administra los registros según los permisos del usuario.

## Comportamiento implementado

```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[RabbitMQ 4.4.1]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Archivos relacionados

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)
- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)
- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)
- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegación

- [Project guide](?menu=es&lang=es&id=18)
- [Source reference](?menu=es&lang=es&id=19)
