# TAREAS.md

Este archivo es la bitacora viva entre sesiones de Codex y developers.

## Objetivo actual

Construir un SaaS B2B multi-tenant de inventario con frontend React, API funcional, PostgreSQL con schemas por tenant y Redis para cache/eventos.

## Estado actual

- La arquitectura esta documentada.
- El contexto base para Codex esta en `CODEX.md`.
- El frontend React esta en `apps/web`.
- La API funcional esta en `apps/api`.
- PostgreSQL crea tablas reales desde `infra/postgres/001_schema.sql`.
- Redis guarda cache, eventos y metricas operativas.
- Docker levanta web, API, PostgreSQL, pgAdmin, Redis y RedisInsight.
- El proyecto quedo ubicado en la carpeta `Desktop\Trabajo\PruebaTecnicaInventario\SistemaInventario`.
- El repositorio Git local esta en rama `main`.
- El remoto configurado es `https://github.com/rronrri/Proyectos.git`.

## Completado

- Lectura del documento original de la prueba tecnica.
- Documentacion de arquitectura.
- Decision de multi-tenancy por schema.
- Matriz RBAC.
- Reglas de inventario.
- Guion de demo.
- Contexto de Codex en `CODEX.md`.
- Frontend React + Vite.
- API HTTP funcional.
- Persistencia en PostgreSQL.
- Integracion Redis para cache/eventos.
- Docker Compose completo.
- pgAdmin y RedisInsight.
- Diagramas PNG en `docs/diagrams`.
- Login local de prueba.
- Panel admin para crear usuarios y asignar roles.
- Segmentacion de usuarios por tenant activo en el panel admin.
- Boton de cierre de sesion movido al header superior derecho.
- Eliminacion de memberships de usuario desde panel admin.
- Pulido visual de header, tablas, metricas, botones y estados.
- Eliminacion de empresas desde menu de acciones para rol OWNER.
- Eliminacion logica de productos del catalogo validando stock cero.
- Creacion automatica de cuenta ADMIN mnemotecnica por cada empresa nueva.
- Limpieza de archivos obsoletos del prototipo en memoria y compose duplicado.
- Estado vacio para OWNER sin empresas y modal de credenciales admin al crear tenant.
- Frontend configurado con raiz Vite en `apps/web/src`; `index.html` movido fuera de la raiz del paquete.
- DDL MySQL para generar diagrama entidad-relacion desde `docs/db/mysql-er-schema.sql`.
- Documento ejecutivo de cierre generado en `docs/resumen-ejecutivo-implementacion.docx`.
- Panel Admin oculta memberships OWNER y login muestra solo acceso inicial del owner.
- Bloqueo de auto-eliminacion de cuenta admin en API y UI.
- Guia completa de demostracion en vivo y checklist de cumplimiento en `docs/guia-demostracion-en-vivo.md`.
- Documento corto de ejecucion creado en `docs/ejecucion-del-programa.md`.
- Correccion CORS para permitir `X-User-Id` en el API y habilitar creacion/eliminacion de usuarios desde el panel Admin.
- Validacion manual de creacion de usuario desde `POST /api/users`.
- Limpieza del usuario de prueba creado durante la validacion.
- Commit inicial creado: `c9b6e2f Implementacion inicial de InventoryFlow para prueba tecnica`.
- Commit de correccion Admin creado: `22d8cca Corrige creacion de usuarios desde el panel admin`.

## En progreso

- Revision manual del flujo completo por el usuario.
- Endurecimiento de autenticacion real y pruebas automatizadas.
- Push a GitHub pendiente por permisos de la cuenta autenticada localmente.

## Proximas tareas recomendadas

1. Subir el repositorio a GitHub con una cuenta que tenga permisos sobre `rronrri/Proyectos`.
2. Ejecutar una revision final de demo desde el frontend.
3. Agregar autenticacion real con JWT y memberships.
4. Agregar tests automatizados de aislamiento por tenant y RBAC.
5. Agregar contrato OpenAPI o cliente generado.
6. Agregar herramienta formal de migraciones para produccion.

## Plantilla de cierre de sesion

Al cerrar una sesion de Codex, actualizar:

- Fecha:
- Developer/sesion:
- Objetivo:
- Archivos modificados:
- Decisiones tomadas:
- Pruebas ejecutadas:
- Riesgos:
- Siguiente paso:

## Ultimo handoff

- Fecha: 2026-05-26.
- Developer/sesion: Codex.
- Objetivo: Dejar InventoryFlow AI listo para demostracion, ejecucion local con Docker y entrega por repositorio.
- Archivos modificados: `apps/`, `infra/`, `docs/`, `CODEX.md`, `README.md`, `TAREAS.md`, `compose.yaml`.
- Decisiones tomadas: usar React + Vite para frontend; API Node funcional respaldada por PostgreSQL y Redis; schema por tenant; Redis como cache/event stream; documentacion corta separada para ejecucion.
- Pruebas ejecutadas: verificacion HTTP de API; verificacion de tablas PostgreSQL; validacion CORS `OPTIONS /api/users`; creacion y eliminacion de usuario Admin por API; reconstruccion de contenedor API.
- Riesgos: falta autenticacion real; `X-Tenant-Id`, `X-Role` y `X-User-Id` son simulacion para la prueba; push a GitHub requiere permisos correctos.
- Siguiente paso: subir a GitHub con una cuenta que tenga permisos sobre `rronrri/Proyectos` y ejecutar una revision final de demo desde frontend.
- Usuarios de prueba: cuenta owner inicial `owner@inventoryflow.dev` con password `demo123`; cada empresa nueva genera su propio admin mnemotecnico.

## Reglas para futuras sesiones

- Leer `CODEX.md` y este archivo antes de editar.
- Actualizar este archivo cuando cambie el alcance.
- No usar memoria de chat como fuente de verdad.
- Si una decision cambia arquitectura, actualizar `docs/decisions/`.
- Si cambia inventario, actualizar `docs/domain/reglas-inventario.md`.
