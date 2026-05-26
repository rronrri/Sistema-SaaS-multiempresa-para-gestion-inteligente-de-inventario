# ESTADO DEL PROYECTO

## Fase actual

Prueba tecnica funcional con frontend React, API HTTP, PostgreSQL y Redis.

## Arquitectura implementada

- Frontend React + Vite en `apps/web`.
- API Node.js en `apps/api`.
- PostgreSQL con schema `public` y schemas por tenant.
- Redis para cache, eventos y metricas simples.
- Docker Compose para levantar todo.
- pgAdmin para inspeccionar PostgreSQL.
- RedisInsight para inspeccionar Redis.

## Decisiones actuales

- Multi-tenancy por schema.
- `public` almacena control plane: tenants, users, memberships, tenant_schemas, audit_events.
- Cada tenant tiene schema propio con products, warehouses, inventory_items y stock_movements.
- El stock cambia solo por movimientos.
- Redis no reemplaza PostgreSQL; solo acelera lecturas y registra eventos.
- El frontend no toca la base directamente; siempre consume la API.

## Preguntas abiertas

- Que proveedor real de autenticacion se usara.
- Si billing entra en MVP o fase posterior.
- Si se necesita OpenAPI formal para contrato frontend/API.
- Como se manejaran migraciones productivas.

## Proximo paso sugerido

Agregar autenticacion real con JWT, memberships y tests automatizados de aislamiento por tenant.

## Riesgos a vigilar

- Acceso cruzado entre tenants.
- Cambios de stock sin movimiento.
- Permisos incorrectos por rol.
- Migraciones sin rollback.
- Cache Redis sirviendo datos viejos si no se invalida bien.
