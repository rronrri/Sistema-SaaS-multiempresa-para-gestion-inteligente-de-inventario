# Decision 0001: Estrategia multi-tenant

## Estado

Aceptada para la propuesta y la implementacion funcional de la prueba.

## Contexto

El sistema debe soportar multiples empresas con datos aislados. El inventario es informacion critica de negocio, por lo que una empresa no debe poder ver ni modificar datos de otra.

## Decision

Usar PostgreSQL con un schema compartido `public` para datos de control y un schema por tenant para datos de negocio.

El schema `public` guarda empresas, usuarios, membresias, mapeo de schemas y auditoria. Cada schema de tenant guarda productos, bodegas, inventario y movimientos.

## Alternativas consideradas

### Tablas compartidas con `tenant_id`

Es mas simple y barato, pero aumenta el riesgo de filtracion si una consulta olvida filtrar por tenant.

### Base de datos por tenant

Da el mayor aislamiento, pero complica costos, conexiones, migraciones, monitoreo y operacion.

## Consecuencias

- La API debe resolver el tenant antes de consultar datos de negocio.
- Las migraciones deben aplicarse a cada schema de tenant.
- Los reportes globales requieren cuidado especial.
- Clientes enterprise podrian moverse luego a database por tenant.
