# Limites del agente AI

## 1. Multi-tenancy

No le dejaria cambiar la estrategia de multi-tenancy sin revision humana. Un pequeno cambio en como se resuelve `TenantContext` puede mezclar datos entre empresas, que es el riesgo mas grave del sistema.

## 2. Autenticacion y autorizacion

No le dejaria modificar guards, policies o validacion de membership sin aprobacion. El agente puede generar codigo que "funciona", pero una omision en permisos abre acceso indebido a inventario o configuracion de otro tenant.

## 3. Migraciones destructivas

No le dejaria ejecutar ni crear migraciones que borren columnas, tablas o datos sin plan humano de rollback. En un SaaS de inventario, perder historico de movimientos o auditoria puede ser irreversible.

## 4. Reglas de calculo de stock

No le dejaria cambiar como se calcula el stock sin revision de negocio. El inventario debe depender de movimientos inmutables y transacciones; una simplificacion generada por AI podria causar cantidades incorrectas.

## 5. Consultas cross-tenant y reportes globales

No le dejaria crear reportes cross-tenant sin aprobacion. Aunque parezcan utiles para analytics, pueden exponer informacion sensible si no estan anonimizados y autorizados.

## 6. Manejo de secretos y configuracion productiva

No le dejaria editar secretos, credenciales, variables productivas o permisos cloud. El agente puede copiar valores, dejarlos en logs o commitearlos por accidente.

## 7. Dependencias nuevas

No le dejaria agregar librerias estructurales sin justificar trade-offs. Una dependencia de auth, ORM, colas o tenancy afecta mantenimiento, seguridad y arquitectura futura.

## 8. Operaciones Git peligrosas

No le dejaria hacer force-push, reescribir historia compartida o mergear a `main` sin control humano. El agente puede resolver conflictos sintacticamente pero no necesariamente preservar decisiones de producto.

## Criterio general

El agente puede acelerar implementacion, refactors locales, tests y documentacion. Las decisiones que afectan seguridad, datos, tenancy, auditoria, infraestructura o historia compartida requieren revision humana explicita.
