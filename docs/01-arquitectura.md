# Arquitectura del sistema

## Objetivo

Disenar un SaaS B2B de gestion de inventario para multiples empresas, con datos aislados por tenant, usuarios con roles diferenciados y una API consumible por un frontend web.

## Stack recomendado

**Frontend:** Next.js + TypeScript + TanStack Query + shadcn/ui.

**Backend:** NestJS + TypeScript, arquitectura modular por dominio.

**Base de datos:** PostgreSQL con schema por tenant y un schema `public` para control plane.

**ORM/migraciones:** Prisma o Drizzle. Recomendacion: Prisma si el equipo valora productividad y convenciones; Drizzle si quiere SQL mas explicito. Para esta prueba usaria Prisma por claridad y velocidad.

**Cache y jobs:** Redis + BullMQ para tareas asincronas como importacion CSV, alertas de stock y recalculo de inventario.

**Auth:** Auth0, Clerk o Cognito para identidad; RBAC propio en la aplicacion para permisos de negocio. Para una prueba tecnica, Auth0/Clerk reduce riesgo y acelera entrega.

**Infraestructura:** Docker para desarrollo, AWS ECS/Fargate o Render/Fly.io para despliegue inicial, S3 para archivos, CloudWatch/Sentry/OpenTelemetry para observabilidad.

## Por que este stack

TypeScript reduce cambios de contexto entre frontend, backend y agente AI. NestJS ayuda a separar responsabilidades de forma clara y explicable: modulos, servicios, guards, interceptors y DTOs. PostgreSQL cubre transacciones, consistencia y reporting operacional mejor que una base NoSQL para inventario.

La decision clave es multi-tenancy. Recomiendo **schema por tenant** porque da aislamiento fuerte a nivel logico, evita mezclar filas de empresas distintas en las mismas tablas de negocio y mantiene costos operativos razonables. No es tan aislado como una base por tenant, pero es mucho mas simple de operar para un SaaS en crecimiento.

## Estrategia de multi-tenancy

### Opcion recomendada: schema por tenant

Estructura:

- `public.tenants`: metadata del tenant.
- `public.users`: usuarios globales o identidad vinculada.
- `public.memberships`: usuario, tenant, rol y estado.
- `public.tenant_schemas`: mapea `tenant_id` a `schema_name`.
- `tenant_<id>.products`
- `tenant_<id>.warehouses`
- `tenant_<id>.inventory_items`
- `tenant_<id>.stock_movements`
- `tenant_<id>.suppliers`
- `tenant_<id>.purchase_orders`

Flujo:

1. El usuario inicia sesion.
2. El backend valida JWT.
3. El usuario selecciona o envia `X-Tenant-Id`.
4. Un `TenantGuard` valida membership activa.
5. Un `TenantContextInterceptor` resuelve el schema.
6. Las consultas de negocio se ejecutan contra el schema del tenant.
7. Se registra audit log con `tenant_id`, `user_id`, accion y recurso.

Regla obligatoria: ningun servicio de dominio consulta datos de negocio sin `TenantContext`.

### Trade-offs

| Estrategia | Ventajas | Riesgos | Cuando usarla |
| --- | --- | --- | --- |
| Tablas compartidas con `tenant_id` + RLS | Bajo costo, migraciones simples, reporting global facil | Mas riesgo de filtracion por query incorrecta; aislamiento menos fuerte | MVP pequeno o datos poco sensibles |
| Schema por tenant | Buen aislamiento logico, migraciones manejables, costos moderados | Migraciones mas complejas; reporting cross-tenant requiere cuidado | Recomendado para este reto |
| Database por tenant | Maximo aislamiento, backup/restore por cliente, compliance fuerte | Operacion y costo mayores, conexionado mas complejo | Enterprise, compliance, residencia de datos |

## Modelo de datos principal

Control plane (`public`):

- `tenants(id, name, slug, status, plan, created_at)`
- `users(id, email, external_auth_id, name, status, created_at)`
- `memberships(id, tenant_id, user_id, role, status, created_at)`
- `tenant_schemas(tenant_id, schema_name, migration_version)`
- `audit_events(id, tenant_id, user_id, action, entity_type, entity_id, metadata, created_at)`

Schema de cada tenant:

- `products(id, sku, name, description, unit, category_id, status)`
- `categories(id, name, parent_id)`
- `warehouses(id, name, address, status)`
- `inventory_items(id, product_id, warehouse_id, quantity_on_hand, reorder_point)`
- `stock_movements(id, product_id, warehouse_id, type, quantity, reason, reference_id, created_by, created_at)`
- `suppliers(id, name, tax_id, contact_email, status)`
- `purchase_orders(id, supplier_id, status, expected_at, created_by)`
- `purchase_order_lines(id, purchase_order_id, product_id, quantity, unit_cost)`

Reglas de consistencia:

- El stock actual no se edita directamente; se modifica por movimientos.
- Cada movimiento de stock debe ser inmutable.
- SKU unico por tenant.
- Inventario unico por combinacion `product_id + warehouse_id`.
- Toda operacion de escritura registra audit event.

## Roles y permisos

- `OWNER`: crea nuevas empresas y mantiene permisos operativos altos sin abrir el panel de usuarios.
- `ADMIN`: administra usuarios, roles, catalogo, bodegas, proveedores y ordenes dentro de una empresa.
- `MANAGER`: gestiona inventario, compras y reportes.
- `OPERATOR`: registra movimientos de stock autorizados.
- `VIEWER`: solo lectura.

La autorizacion se aplica en guards/policies del backend, no solo en UI.

## Servicios y responsabilidades

- **Auth/Identity Module:** valida JWT, normaliza usuario y expone `CurrentUser`.
- **Tenant Module:** resuelve tenant activo, membership, schema y limites del plan.
- **Catalog Module:** productos, categorias, SKU y estado.
- **Warehouse Module:** bodegas y ubicaciones.
- **Inventory Module:** existencias, movimientos, ajustes y transferencias.
- **Procurement Module:** proveedores y ordenes de compra.
- **Reporting Module:** reportes por tenant; agregados cross-tenant solo anonimizados.
- **Audit Module:** bitacora de cambios y acciones sensibles.
- **Jobs Module:** importaciones, alertas de stock bajo y procesos asincronos.

## Endpoints principales

Convencion: todas las rutas de negocio requieren `Authorization: Bearer <token>` y `X-Tenant-Id: <tenant_id>`.

### Auth y tenants

- `GET /me`
- `GET /tenants`
- `POST /tenants`
- `GET /tenants/:tenantId/members`
- `POST /tenants/:tenantId/invitations`
- `PATCH /tenants/:tenantId/members/:memberId/role`

### Catalogo

- `GET /products`
- `POST /products`
- `GET /products/:id`
- `PATCH /products/:id`
- `DELETE /products/:id`
- `POST /products/import`

### Bodegas e inventario

- `GET /warehouses`
- `POST /warehouses`
- `GET /inventory`
- `GET /inventory/:productId`
- `POST /stock-movements`
- `POST /stock-transfers`
- `GET /stock-movements`

### Compras y proveedores

- `GET /suppliers`
- `POST /suppliers`
- `GET /purchase-orders`
- `POST /purchase-orders`
- `PATCH /purchase-orders/:id/status`
- `POST /purchase-orders/:id/receive`

### Reportes

- `GET /reports/stock-levels`
- `GET /reports/low-stock`
- `GET /reports/movement-history`
- `GET /audit-events`

## Flujo de una operacion critica

Ejemplo: registrar entrada de stock.

1. `POST /stock-movements` recibe producto, bodega, cantidad y motivo.
2. `TenantGuard` valida que el usuario pertenece al tenant.
3. `PermissionGuard` valida permiso `inventory:write`.
4. `InventoryService` abre transaccion.
5. Se crea `stock_movements`.
6. Se actualiza `inventory_items.quantity_on_hand`.
7. Se crea `audit_event`.
8. Se confirma la transaccion.

## Separacion de responsabilidades

El frontend nunca decide permisos finales ni calcula stock autoritativo. Solo muestra estado y envia intenciones. El backend contiene reglas de negocio, autorizacion, transacciones y auditoria. La base de datos protege consistencia, unicidad y aislamiento. Jobs procesa tareas largas fuera del request principal.

## Riesgos y mitigaciones

- **Filtracion entre tenants:** resolver tenant en backend, no confiar en inputs del frontend; tests de aislamiento obligatorios.
- **Migraciones por schema:** versionar migraciones y correrlas tenant por tenant con rollback plan.
- **Stock inconsistente:** usar movimientos inmutables y transacciones.
- **Permisos ambiguos:** centralizar policies y testear matriz RBAC.
- **Agente AI generando cambios peligrosos:** limitar acceso a migraciones, auth, tenancy y deletes masivos sin revision humana.

## Decision final

Para esta prueba elegiria schema por tenant en PostgreSQL, NestJS y Next.js. Es la mejor relacion entre aislamiento, claridad arquitectonica, velocidad de desarrollo y capacidad de explicar trade-offs. Para clientes enterprise, agregaria soporte opcional de database por tenant sin cambiar el modelo de dominio.
