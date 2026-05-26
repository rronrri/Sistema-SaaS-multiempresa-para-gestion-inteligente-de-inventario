# Terminos y alcance de la aplicacion

## Que es un tenant

Un tenant es una empresa cliente dentro de una aplicacion SaaS. Si la plataforma la usan "Distribuidora Norte" y "Clinica Sur", cada una es un tenant.

La idea importante es que ambas empresas usan la misma aplicacion, pero sus datos deben estar separados. Un usuario de "Distribuidora Norte" no debe ver productos, bodegas, movimientos ni reportes de "Clinica Sur".

## Que significa multi-tenant

Multi-tenant significa que una sola plataforma atiende a multiples empresas. Esto reduce costos porque no se instala una aplicacion separada por cliente, pero obliga a disenar muy bien el aislamiento de datos.

## Que es SaaS B2B

SaaS es software ofrecido como servicio. B2B significa business to business: la aplicacion se vende a empresas, no a usuarios individuales.

## Que es RBAC

RBAC significa role-based access control, o control de acceso por roles. En esta aplicacion, cada usuario tiene un rol dentro de un tenant:

- `OWNER`: duenio de cuenta; puede crear nuevas empresas y operar el tenant, pero no administra usuarios.
- `ADMIN`: administra usuarios, roles y operaciones principales dentro del tenant activo.
- `MANAGER`: gestiona inventario y reportes.
- `OPERATOR`: registra movimientos autorizados.
- `VIEWER`: solo consulta.

## Que deberia hacer la aplicacion real

La aplicacion real deberia permitir:

1. Crear y administrar empresas cliente.
2. Invitar usuarios a una empresa.
3. Asignar roles y permisos.
4. Crear productos con SKU unico por tenant.
5. Crear bodegas o ubicaciones.
6. Consultar stock por producto y bodega.
7. Registrar entradas, salidas, ajustes y transferencias.
8. Gestionar proveedores y ordenes de compra.
9. Recibir compras y actualizar inventario.
10. Ver reportes de stock, bajo inventario e historial.
11. Auditar acciones sensibles.

## Crear otra empresa

La aplicacion ya permite crear otra empresa desde el frontend. Al hacerlo, la API crea un nuevo tenant y un nuevo schema en PostgreSQL. Por ejemplo, si creas "Mi Empresa", se genera un schema similar a:

```text
tenant_mi_empresa
```

Dentro de ese schema se crean sus tablas de negocio, separadas de `tenant_norte` y `tenant_sur`.

## Que demuestra la aplicacion actual

La aplicacion actual tiene frontend React y API HTTP funcional. Sirve para probar y explicar:

- Cambio entre tenants.
- Datos separados por tenant.
- Cambio de rol y permisos.
- Creacion de productos.
- Registro de movimientos de inventario.
- Actualizacion de stock.
- Auditoria simulada.

Los datos se guardan en PostgreSQL. Si reinicias la API, los datos permanecen porque viven en la base de datos.

## Que faltaria para una version real

- Autenticacion real.
- Persistencia real en PostgreSQL.
- Aislamiento por schema de tenant.
- Migraciones.
- Tests.
- Auditoria inmutable.
- Deploy.
- Observabilidad.
