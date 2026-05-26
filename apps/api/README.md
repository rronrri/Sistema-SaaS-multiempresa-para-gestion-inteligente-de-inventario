# API funcional

API HTTP funcional para la demo de InventoryFlow.

Esta API cumple el requisito del documento de tener endpoints consumibles por un frontend web. Esta implementada con Node.js, PostgreSQL y Redis.

## Responsabilidades implementadas

- Listar tenants.
- Resolver tenant activo usando `X-Tenant-Id`.
- Simular rol activo usando `X-Role`.
- Aplicar RBAC en productos, movimientos y auditoria.
- Listar y crear productos.
- Consultar inventario.
- Listar y crear movimientos de stock.
- Registrar audit events.
- Persistir datos en PostgreSQL.
- Usar Redis para cache y eventos observables.

## Endpoints principales

- `GET /health`
- `GET /api/tenants`
- `GET /api/products`
- `POST /api/products`
- `GET /api/inventory`
- `GET /api/stock-movements`
- `POST /api/stock-movements`
- `GET /api/audit-events`
- `GET /api/redis/status`
- `POST /api/demo/reset`

## Nota tecnica

La version productiva podria migrar esta API a NestJS manteniendo PostgreSQL y Redis, siguiendo `docs/01-arquitectura.md`. Para la prueba, esta API demuestra comportamiento funcional y persistente.

## Docker

La API tiene su propio `Dockerfile` y tambien se levanta desde el `compose.yaml` de la raiz.
