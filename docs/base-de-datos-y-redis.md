# Base de datos, arquitectura y Redis

## Arquitectura actual

El proyecto corre con Docker y tiene cuatro piezas principales:

- `web`: frontend React en `apps/web`.
- `api`: API Node.js en `apps/api`.
- `postgres`: base de datos PostgreSQL.
- `redis`: cache y registro de eventos operativos.

El frontend no habla directo con PostgreSQL ni Redis. El flujo correcto es:

```text
React -> API -> PostgreSQL
React -> API -> Redis
```

## Base de datos PostgreSQL

PostgreSQL es la fuente principal de datos persistentes. La API crea el esquema automáticamente al arrancar leyendo:

```text
infra/postgres/001_schema.sql
```

## Estructura multi-tenant

La base usa una estrategia de **schema por tenant**.

### Schema `public`

Contiene datos compartidos de control:

- `public.tenants`: empresas cliente.
- `public.users`: usuarios y password de prueba.
- `public.memberships`: relacion usuario-tenant-rol.
- `public.tenant_schemas`: mapea tenant a schema.
- `public.audit_events`: auditoria global por tenant.

### Schema `tenant_norte`

Datos de negocio de Distribuidora Norte:

- `tenant_norte.products`
- `tenant_norte.warehouses`
- `tenant_norte.inventory_items`
- `tenant_norte.stock_movements`

### Schema `tenant_sur`

Datos de negocio de Clinica Sur:

- `tenant_sur.products`
- `tenant_sur.warehouses`
- `tenant_sur.inventory_items`
- `tenant_sur.stock_movements`

## Que pasa si creo otra empresa

Cuando creas una empresa desde el frontend, la API ejecuta este flujo:

1. Crea un registro en `public.tenants`.
2. Crea el mapeo en `public.tenant_schemas`.
3. Genera un schema nuevo, por ejemplo `tenant_mi_empresa`.
4. Crea dentro de ese schema sus tablas:
   - `products`
   - `warehouses`
   - `inventory_items`
   - `stock_movements`
5. Crea una bodega inicial llamada `Bodega principal`.
6. Crea membership `OWNER` para el usuario demo.
7. Registra un evento en Redis: `tenant_created`.

Eso significa que una empresa nueva queda aislada desde el inicio. Sus productos, bodegas, inventario y movimientos viven en su propio schema, no mezclados con otras empresas.

## Usuarios y roles

Los usuarios viven en `public.users`. Su rol dentro de cada empresa vive en `public.memberships`.

Esto significa que el panel `Admin` no lista todos los usuarios globales: lista solo las memberships del tenant activo. Si el admin crea un usuario mientras esta seleccionada `Distribuidora Norte`, se crea una membership para `tenant-norte`; ese usuario no aparece en `Clinica Sur` salvo que tambien exista una membership para `tenant-sur`.

Cuando se elimina una empresa, la API borra el schema del tenant y los registros de control asociados. En produccion se podria preferir una baja logica por compliance, pero para esta demo el borrado real permite comprobar aislamiento de schemas.

Cuando el `OWNER` crea una empresa, el sistema genera una cuenta `ADMIN` inicial con email mnemotecnico basado en el nombre de la empresa, por ejemplo `admin.distribuidora-norte@inventoryflow.dev`. Esa cuenta es la que entra a la empresa para crear usuarios `ADMIN`, `MANAGER`, `OPERATOR` y `VIEWER` propios de ese tenant.

Usuarios de ejemplo:

- `owner@inventoryflow.dev` -> `OWNER`
- Las cuentas `ADMIN` se generan al crear cada empresa con formato `admin.<slug>@inventoryflow.dev`.
- Las cuentas `MANAGER`, `OPERATOR` y `VIEWER` se crean desde el panel `Admin` de cada empresa.

Todos tienen password de prueba `demo123`.

El panel `Admin` permite crear usuarios nuevos y asignarles rol dentro del tenant activo.

## Como ver tablas en pgAdmin

En pgAdmin:

1. Expande `Servers`.
2. Expande `InventoryFlow Local`.
3. Expande `Bases de Datos`.
4. Expande `inventoryflow`.
5. Expande `Schemas`.
6. Revisa:
   - `public`
   - `tenant_norte`
   - `tenant_sur`
7. Dentro de cada schema abre `Tables`.

## Que hace Redis

Redis se usa para dos cosas:

1. **Cache temporal** de consultas frecuentes:
   - `cache:tenant-norte:products`
   - `cache:tenant-norte:inventory`
   - `cache:tenant-sur:products`
   - `cache:tenant-sur:inventory`

2. **Eventos operativos en tiempo real**:
   - Stream: `events:inventory`
   - Ultimo evento: `events:last`
   - Metricas: `metrics:product_created`, `metrics:stock_movement_created`

Cuando creas un producto o registras un movimiento, la API:

1. Escribe en PostgreSQL.
2. Invalida cache del tenant en Redis.
3. Escribe un evento en Redis.
4. Incrementa una metrica.

## Como comprobar Redis en tiempo real

Abre RedisInsight:

```text
http://localhost:5540
```

Conecta a:

```text
Host: redis
Port: 6379
```

Luego:

1. Abre el frontend en `http://localhost:3000`.
2. Crea un producto o registra un movimiento.
3. En RedisInsight revisa:
   - `events:last`
   - `events:inventory`
   - `metrics:stock_movement_created`
   - `cache:<tenant>:products`
   - `cache:<tenant>:inventory`

Tambien puedes abrir:

```text
http://localhost:4000/api/redis/status
```

Ese endpoint devuelve:

- `pong`: confirma conexion.
- `dbSize`: cantidad de keys.
- `lastEvent`: ultimo evento registrado.

## Importante

Redis no reemplaza PostgreSQL. PostgreSQL guarda los datos permanentes. Redis acelera lecturas, registra eventos operativos y permite observar actividad casi en tiempo real.
