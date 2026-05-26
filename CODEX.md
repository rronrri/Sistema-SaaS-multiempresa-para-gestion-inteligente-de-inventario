# CODEX.md

Este archivo es el contexto de arranque para Codex o cualquier agente AI que trabaje en este SaaS de inventario.

## Proyecto

Construir un SaaS B2B multi-tenant de gestion de inventario. El sistema soporta multiples empresas con datos aislados, usuarios con roles diferenciados y una API consumida por un frontend web.

## Stack implementado

- Frontend: React + Vite.
- Backend: API Node.js modular.
- Base de datos: PostgreSQL.
- Multi-tenancy: schema por tenant y schema `public` como control plane.
- Cache/eventos: Redis.
- Infraestructura local: Docker Compose.
- Herramientas de inspeccion: pgAdmin y RedisInsight.

## Stack recomendado para produccion

- Frontend: Next.js, TypeScript, TanStack Query, shadcn/ui.
- Backend: NestJS, TypeScript, arquitectura modular.
- ORM/migraciones: Prisma, Drizzle o migraciones SQL formales.
- Auth: Auth0, Clerk, Cognito u otro proveedor externo.
- Storage: S3 o compatible.
- Observabilidad: Sentry, logs estructurados y OpenTelemetry.

## Reglas de arquitectura

1. Nunca acceder a datos de negocio de un tenant sin contexto explicito de tenant.
2. No confiar en `tenant_id` recibido desde frontend sin validar membership real en una version productiva.
3. Los datos de negocio viven en schemas de tenant, no en `public`.
4. El schema `public` es solo para tenants, usuarios, memberships, mapeo de schemas y auditoria.
5. El stock se modifica por movimientos, no por edicion directa arbitraria.
6. La autorizacion debe aplicarse en backend, no solo en UI.
7. Toda escritura sensible debe crear evento de auditoria.
8. La API debe validar inputs antes de tocar servicios o base.
9. Reportes cross-tenant requieren aprobacion explicita y anonimización.

## Glosario del dominio

- Tenant: empresa cliente dentro del SaaS.
- Membership: relacion entre usuario, tenant y rol.
- Producto: item controlado en inventario.
- SKU: codigo unico de producto dentro de un tenant.
- Bodega: ubicacion fisica o logica donde hay stock.
- Item de inventario: cantidad actual de un producto en una bodega.
- Movimiento de stock: evento inmutable que aumenta, reduce o transfiere stock.
- Orden de compra: solicitud de compra a proveedor.
- Auditoria: registro de accion sensible o cambio de estado.

## Roles

- OWNER: administra empresa, usuarios y operaciones.
- ADMIN: administra catalogo, bodegas, proveedores, compras e inventario.
- MANAGER: gestiona inventario, compras y reportes.
- OPERATOR: registra movimientos autorizados.
- VIEWER: solo lectura.

## Convenciones

- Codigo frontend/backend: mantener convenciones tecnicas del ecosistema JS.
- Documentacion visible: escribir en español.
- Tablas de base: `snake_case`.
- Componentes React: `PascalCase`.
- Funciones/variables JS: `camelCase`.
- Endpoints API: rutas claras bajo `/api`.

## Estructura del proyecto

```text
apps/
  web/
  api/
packages/
  shared/
docs/
  decisions/
  api/
  domain/
infra/
  postgres/
  docker/
```

## Definicion de terminado

- El codigo compila o pasa verificacion de sintaxis.
- La funcionalidad respeta aislamiento por tenant.
- Los permisos por rol se aplican en backend.
- Las escrituras de inventario son transaccionales.
- Las acciones sensibles generan auditoria.
- Redis se invalida o actualiza cuando corresponde.
- La documentacion queda alineada con los cambios.

## Lo que Codex no debe hacer sin aprobacion humana

1. Cambiar la estrategia de multi-tenancy.
2. Debilitar autenticacion, autorizacion o validacion de tenant.
3. Crear migraciones destructivas.
4. Borrar auditoria.
5. Crear consultas cross-tenant sin aprobacion.
6. Cambiar reglas de calculo de stock.
7. Agregar dependencias estructurales sin justificar.
8. Commitear secretos, credenciales o datos reales de clientes.
9. Reescribir historia Git compartida o mergear sin revision.

## Secretos y datos sensibles

- Se commitea `.env.example` con placeholders.
- No se commitea `.env.local`, `.env.production`, credenciales reales, dumps ni datos de clientes.
- En produccion, los secretos deben venir de un secret manager o del proveedor de deploy.
- Si una tarea requiere un secreto nuevo, documentar la variable en `.env.example` y pedir a una persona que provision el valor real.

## Checklist de arranque por sesion

1. Leer este archivo.
2. Leer `TAREAS.md`.
3. Leer `docs/ESTADO_PROYECTO.md`.
4. Leer decisiones relevantes en `docs/decisions/`.
5. Revisar rama actual y archivos modificados.
6. Repetir el objetivo, modulos afectados y riesgos.
7. Pedir aprobacion antes de tocar tenancy, auth, migraciones o acciones destructivas.
