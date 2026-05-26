# Division de trabajo entre developers usando AI

## Escenario

Dos developers trabajan en paralelo, cada uno con su propia sesion de agente AI.

## Organizacion recomendada

Developer A: plataforma y seguridad.

- Auth.
- Tenant context.
- RBAC.
- Database schema.
- Migraciones.
- Auditoria.

Developer B: dominio de inventario y API.

- Catalogo de productos.
- Bodegas.
- Movimientos de stock.
- Ordenes de compra.
- Reportes de inventario.

Esta separacion reduce conflictos porque un developer controla las bases transversales y el otro implementa dominio sobre contratos ya definidos.

## Rol de Git

- Una rama por feature: `feature/tenant-context`, `feature/inventory-movements`.
- PR pequeno por cambio coherente.
- Commits con mensajes explicitos.
- No merge directo a `main`.
- Rebase o merge desde `main` antes de pedir review si hubo cambios de contratos.

## Contratos compartidos

Antes de avanzar en paralelo, el equipo acuerda:

- Modelo de `TenantContext`.
- Matriz RBAC.
- OpenAPI inicial.
- Convenciones de errores.
- Estructura de modulos.
- Reglas de stock.

Los agentes AI pueden implementar contra esos contratos, pero no reinventarlos en cada sesion.

## Code review del output AI

El reviewer no revisa solo estilo. Debe validar:

- No hay filtracion cross-tenant.
- Los guards correctos protegen endpoints.
- Las escrituras criticas son transaccionales.
- Las migraciones son reversibles o tienen plan de rollback.
- Las reglas de stock se mantienen.
- Los tests cubren casos de permiso y tenant.
- El codigo generado no introdujo dependencias innecesarias.

## Flujo de trabajo

1. Crear ticket con objetivo, alcance y archivos esperados.
2. Iniciar sesion del agente con `CODEX.md`, `TAREAS.md` y contexto del modulo.
3. Pedir al agente plan corto antes de editar.
4. Implementar en rama aislada.
5. Ejecutar tests y linters.
6. Actualizar docs si cambio una convencion o decision.
7. Abrir PR con resumen de riesgos.
8. Review humano antes de merge.

## Uso de TAREAS.md

`TAREAS.md` funciona como handoff entre sesiones. Cada developer debe actualizarlo al terminar una tarea con archivos cambiados, decisiones, pruebas, riesgos y siguiente paso. Asi una nueva sesion de Codex no depende de memoria conversacional ni de explicaciones informales.

## Manejo de conflictos

Si ambos developers necesitan tocar el mismo modulo, se pausa el trabajo paralelo y se define un contrato primero. El agente no debe resolver conflictos semanticos solo; puede ayudar a explicar diferencias, pero la decision final es humana.
