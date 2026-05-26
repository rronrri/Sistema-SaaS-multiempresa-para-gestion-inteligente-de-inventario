# Contrato de API

La API funcional del proyecto esta en `apps/api`. Esta implementada con Node.js nativo para evitar dependencias externas en la prueba tecnica.

## Como se conecta el frontend

El frontend React en `apps/web` consume la API usando `VITE_API_URL`.

Valor local esperado:

```env
VITE_API_URL=http://localhost:4000
```

## Headers de contexto

Como todavia no hay proveedor real de autenticacion, la API usa headers para simular contexto:

- `X-Tenant-Id`: tenant activo.
- `X-Role`: rol activo del usuario.

En una version productiva, estos valores vendrian de un JWT validado por backend y membership real en base de datos.

## Endpoints implementados

### Health

`GET /health`

Devuelve estado de la API.

### Auth

`POST /api/auth/login`

Autentica usuario de prueba y devuelve sus memberships.

Body:

```json
{
  "email": "owner@inventoryflow.dev",
  "password": "demo123"
}
```

### Tenants

`GET /api/tenants`

Lista empresas disponibles.

### Users

`GET /api/users`

Lista usuarios del tenant activo. Requiere `X-Tenant-Id` y rol `ADMIN`. No devuelve usuarios de otros tenants.

`POST /api/users`

Crea usuario y membership dentro del tenant activo. Requiere `X-Tenant-Id` y rol `ADMIN`. El usuario queda asociado solo a la empresa indicada por `X-Tenant-Id`.

Body:

```json
{
  "name": "Nuevo Usuario",
  "email": "nuevo@inventoryflow.dev",
  "password": "demo123",
  "role": "OPERATOR"
}
```

`DELETE /api/users/:id`

Quita la membership del usuario dentro del tenant activo. No borra la identidad global de `public.users`, porque el mismo usuario podria pertenecer a otra empresa. Requiere `X-Tenant-Id` y rol `ADMIN`. No permite quitar usuarios `OWNER` ni dejar una empresa sin ningun `ADMIN`.
Tampoco permite que el admin elimine su propia membership; para esa validacion el frontend envia `X-User-Id`.

`POST /api/tenants`

Crea una empresa nueva. Requiere rol `OWNER`. La API crea:

- registro en `public.tenants`;
- registro en `public.tenant_schemas`;
- schema propio de la empresa;
- tablas de negocio;
- bodega inicial.
- cuenta `ADMIN` mnemotecnica para esa empresa con formato `admin.<slug>@inventoryflow.dev`;
- membership `OWNER` para el owner demo y membership `ADMIN` para la cuenta generada.

Body:

```json
{
  "name": "Nueva Empresa"
}
```

Response incluye las credenciales de la cuenta admin inicial:

```json
{
  "tenant": {
    "id": "tenant-nueva-empresa",
    "name": "Nueva Empresa"
  },
  "admin": {
    "email": "admin.nueva-empresa@inventoryflow.dev",
    "password": "demo123"
  }
}
```

`DELETE /api/tenants/:id`

Elimina definitivamente la empresa seleccionada. Requiere rol `OWNER` y que `X-Tenant-Id` coincida con el tenant de la URL. La API borra el schema del tenant, memberships, auditoria y registros de control.

`POST /api/demo/reset`

Limpia cache/eventos operativos de demo en Redis y devuelve tenants disponibles.

### Products

`GET /api/products`

Requiere `X-Tenant-Id`. Devuelve productos del tenant activo.

`POST /api/products`

Requiere `X-Tenant-Id` y `X-Role`. Solo roles `OWNER`, `ADMIN` y `MANAGER`.

Body:

```json
{
  "sku": "SKU-001",
  "name": "Producto",
  "category": "Categoria",
  "unit": "unidad",
  "reorderPoint": 10
}
```

`DELETE /api/products/:id`

Elimina el producto del catalogo activo mediante baja logica (`status = deleted`). Requiere permiso de catalogo. Antes de eliminar valida que el stock total del producto sea `0`; si hay existencias devuelve `409 PRODUCT_HAS_STOCK`.

### Inventory

`GET /api/warehouses`

Requiere `X-Tenant-Id`. Devuelve bodegas del tenant activo.

`GET /api/inventory`

Requiere `X-Tenant-Id`. Devuelve stock por producto y bodega.

### Stock movements

`GET /api/stock-movements`

Requiere `X-Tenant-Id`. Devuelve movimientos del tenant.

`POST /api/stock-movements`

Requiere `X-Tenant-Id` y `X-Role`. Solo roles `OWNER`, `ADMIN`, `MANAGER` y `OPERATOR`.

Body:

```json
{
  "productId": "p-n-001",
  "warehouseId": "wh-norte-quito",
  "type": "RECEIPT",
  "quantity": 5,
  "reason": "Compra"
}
```

### Audit

`GET /api/audit-events`

Requiere `X-Tenant-Id` y `X-Role`. Solo roles `OWNER` y `ADMIN`.

## Que cubre respecto al documento

- API consumible por frontend web.
- Multi-tenancy simulado por `X-Tenant-Id`.
- Roles diferenciados con RBAC.
- Productos por tenant.
- Inventario por tenant.
- Bodegas por tenant.
- Movimientos de stock.
- Auditoria de acciones sensibles.

## Persistencia

La API guarda datos de negocio en PostgreSQL usando schema por tenant. Redis se usa para cache y eventos observables, no como fuente principal de datos.
