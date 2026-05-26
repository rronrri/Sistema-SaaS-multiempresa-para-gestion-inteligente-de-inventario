# Guia para demostracion en vivo

## Objetivo

Demostrar que la solucion no es solo una app funcional, sino una respuesta completa al challenge: arquitectura multi-tenant, criterio tecnico, uso profesional de Codex, continuidad entre sesiones y control humano sobre el agente AI.

## Estado de cumplimiento del documento original

| Requisito del challenge | Estado | Donde demostrarlo |
| --- | --- | --- |
| Arquitectura del sistema | Cumplido | `docs/01-arquitectura.md`, diagramas PNG, `docs/api/contrato-api.md` |
| Stack justificado y trade-offs | Cumplido | `README.md`, `docs/01-arquitectura.md`, `docs/decisions/decision-0001-multi-tenancy.md` |
| Base de datos y multi-tenancy | Cumplido | PostgreSQL con schema por tenant, `infra/postgres/001_schema.sql`, pgAdmin |
| API consumible por frontend | Cumplido | `apps/api`, `http://localhost:4000/health`, frontend React |
| Roles diferenciados | Cumplido | OWNER, ADMIN, MANAGER, OPERATOR, VIEWER; matriz en `docs/matriz-rbac.md` |
| Archivo CLAUDE.md o equivalente | Cumplido como `CODEX.md` | Se uso Codex, por eso el equivalente real es `CODEX.md` |
| Estrategia de contexto entre sesiones | Cumplido | `TAREAS.md`, `docs/02-contexto-entre-sesiones.md` |
| Division entre developers con AI | Cumplido | `docs/03-division-trabajo-ai.md` |
| Limites del agente AI | Cumplido | `docs/04-limites-agente-ai.md` |
| Demo en vivo | Cumplido | Esta guia, `docs/05-demo-en-vivo.md`, app en `localhost:3000` |

## Preparacion antes de presentar

1. Levantar Docker desde la raiz del proyecto.
2. Abrir el frontend en `http://localhost:3000`.
3. Abrir la API health en `http://localhost:4000/health`.
4. Abrir pgAdmin en `http://localhost:5050`.
5. Abrir RedisInsight en `http://localhost:5540`.
6. Tener a mano estos archivos:
   - `README.md`
   - `CODEX.md`
   - `TAREAS.md`
   - `docs/01-arquitectura.md`
   - `docs/04-limites-agente-ai.md`
   - `docs/guia-demostracion-en-vivo.md`

## Guion recomendado

### 1. Apertura: explicar el enfoque

Mensaje sugerido:

> El reto pedia arquitectura y estrategia de trabajo con AI. Decidi construir tambien una demo funcional para que las decisiones no queden solo en papel. La app demuestra multi-tenancy, roles, API, persistencia real, Redis, Docker y continuidad de contexto con Codex.

Puntos clave:

- No se busco hacer un producto completo.
- Se busco demostrar criterio de arquitectura y capacidad de trabajo con agentes.
- La herramienta elegida fue Codex, por eso el archivo equivalente a `CLAUDE.md` es `CODEX.md`.

### 2. Mostrar la estructura del proyecto

Abrir el explorador o terminal y mostrar:

- `apps/web`: frontend React.
- `apps/api`: API funcional.
- `infra/postgres`: migracion SQL.
- `docs`: arquitectura, decisiones, seguridad, contexto y guias.
- `CODEX.md`: contexto base para Codex.
- `TAREAS.md`: bitacora viva entre sesiones.

Mensaje sugerido:

> Estos archivos evitan que el agente dependa de memoria de chat. Una nueva sesion de Codex debe leer CODEX.md, TAREAS.md y la arquitectura antes de tocar codigo.

### 3. Mostrar la app funcional

Abrir `http://localhost:3000`.

Flujo recomendado:

1. Iniciar sesion con `owner@inventoryflow.dev / demo123`.
2. Si no hay empresas, mostrar el estado vacio.
3. Crear una nueva empresa desde `Acciones > Nueva empresa`.
4. Mostrar el modal con las credenciales admin generadas.
5. Cerrar sesion.
6. Entrar con la cuenta admin generada.
7. Mostrar que el admin entra directo al panel `Admin`.
8. Crear un usuario de esa empresa, por ejemplo `MANAGER`.
9. Mostrar que el panel Admin no lista la cuenta OWNER.
10. Mostrar que el admin no puede eliminar su propia cuenta.

Mensaje sugerido:

> El OWNER no administra usuarios directamente. Crea empresas. Cada empresa nace con una cuenta ADMIN mnemotecnica, y ese admin crea los usuarios internos del tenant.

### 4. Mostrar multi-tenancy

Crear o seleccionar otra empresa.

Demostrar:

- Cada empresa tiene su propio contexto.
- Los usuarios del panel Admin son por empresa.
- Productos, bodegas, inventario y movimientos pertenecen al tenant activo.

Mensaje sugerido:

> En la implementacion fisica uso schema por tenant en PostgreSQL. En un diagrama ER logico puedo representar tenant_id para visualizar relaciones, pero en la base real el aislamiento principal esta en el schema del tenant.

### 5. Mostrar roles y permisos

Explicar brevemente:

- `OWNER`: crea y elimina empresas.
- `ADMIN`: administra usuarios de su empresa.
- `MANAGER`: gestiona catalogo e inventario.
- `OPERATOR`: registra movimientos.
- `VIEWER`: consulta.

Puntos a demostrar:

- La pestana Admin solo aparece para `ADMIN`.
- `OWNER` no aparece listado en Admin.
- El admin no puede eliminarse a si mismo.
- Productos con stock no pueden eliminarse.

### 6. Mostrar base de datos y Redis

En pgAdmin:

- Mostrar `public.tenants`.
- Mostrar `public.users`.
- Mostrar `public.memberships`.
- Mostrar schemas por tenant como `tenant_norte` o el creado en demo.
- Mostrar tablas de negocio dentro del schema: `products`, `warehouses`, `inventory_items`, `stock_movements`.

En RedisInsight:

- Mostrar claves `cache:*` si existen.
- Explicar que Redis se usa para cache/eventos, no como fuente de verdad.

Mensaje sugerido:

> PostgreSQL guarda la verdad del negocio. Redis acelera lecturas y deja eventos observables para la demo, pero si Redis se limpia, los datos importantes siguen en PostgreSQL.

### 7. Mostrar API

Abrir:

- `http://localhost:4000/health`
- `docs/api/contrato-api.md`

Explicar:

- La API es consumida por el frontend.
- Usa headers de demo para contexto: `X-Tenant-Id`, `X-Role`, `X-User-Id`.
- En produccion eso se reemplazaria por JWT/OAuth y memberships validadas en backend.

### 8. Mostrar documentacion del challenge

Abrir y explicar rapidamente:

- `docs/01-arquitectura.md`: arquitectura.
- `docs/02-contexto-entre-sesiones.md`: continuidad.
- `docs/03-division-trabajo-ai.md`: dos developers con AI.
- `docs/04-limites-agente-ai.md`: limites del agente.
- `docs/decisions/decision-0001-multi-tenancy.md`: decision de schema por tenant.

Mensaje sugerido:

> Lo importante no es que la AI escriba codigo sin control. Lo importante es que el repositorio tenga contexto versionado, limites claros y una forma de revisar el output.

## Demo especifica del agente AI

El documento original pide abrir el agente y mostrar como arrancarias una primera sesion real.

Prompt sugerido para Codex:

```text
Lee CODEX.md, TAREAS.md y docs/01-arquitectura.md.
Resume la arquitectura, la estrategia multi-tenant, los roles y las reglas que no puedes cambiar sin aprobacion humana.
No edites archivos todavia.
```

Luego pedir:

```text
Revisa apps/api y apps/web.
Identifica el siguiente punto de mejora de bajo riesgo para endurecer seguridad o pruebas.
Antes de cambiar codigo, explica que archivos tocarias y por que.
```

Explicacion:

> Con esto demuestro que no uso el agente como autocompletado ciego. Primero le doy contexto, luego le pido diagnostico, y solo despues apruebo cambios concretos.

## Preguntas esperables y respuestas cortas

### Por que schema por tenant?

Porque ofrece buen aislamiento para un SaaS B2B sin llegar al costo operativo de una base por cliente. Si un cliente enterprise exigiera aislamiento extremo, se podria migrar a database por tenant.

### Por que el diagrama MySQL usa tenant_id si PostgreSQL usa schemas?

Porque ese archivo es un modelo ER logico para diagramacion. La implementacion fisica aisla datos por schema; el `tenant_id` explicito ayuda a visualizar relaciones de negocio en herramientas ER.

### Por que Redis?

Para cache y eventos operativos. No guarda la verdad del negocio; PostgreSQL lo hace.

### Por que Codex y no Claude?

El enunciado permite usar la herramienta con la que uno trabaje mejor. Como el proyecto se hizo con Codex, `CODEX.md` es el equivalente real de `CLAUDE.md`.

### Que no dejarias hacer al agente AI?

Cambios de auth, migraciones destructivas, borrados de datos, secretos, decisiones de tenancy, merges a main y cambios de permisos sin revision humana.

## Cierre recomendado

Mensaje sugerido:

> La entrega cubre los puntos del challenge y ademas deja una demo funcional. Las decisiones principales fueron aislar datos por tenant, documentar contexto para Codex, separar roles con RBAC y mantener limites humanos sobre operaciones sensibles. La demo no pretende ser produccion, pero si muestra una base coherente para continuar el desarrollo.

