# Advancedflow AI Architecture Challenge

Paquete de entrega para la prueba tecnica final: arquitectura de un SaaS B2B multi-tenant de inventario y estrategia de trabajo con agentes AI.

## Entregables

1. [Arquitectura del sistema](docs/01-arquitectura.md)
2. [Diagrama Mermaid](docs/architecture.mmd)
3. [CODEX.md](CODEX.md)
4. [Estrategia de contexto entre sesiones](docs/02-contexto-entre-sesiones.md)
5. [Division de trabajo entre developers usando AI](docs/03-division-trabajo-ai.md)
6. [Limites del agente AI](docs/04-limites-agente-ai.md)
7. [Guion para demo en vivo](docs/05-demo-en-vivo.md)
8. Frontend funcional en `apps/web/src`
9. [TAREAS.md](TAREAS.md)

Material de soporte:

- [Estado del proyecto](docs/ESTADO_PROYECTO.md)
- [Terminos y alcance](docs/00-terminos-y-alcance.md)
- [Decision 0001 sobre multi-tenancy](docs/decisions/decision-0001-multi-tenancy.md)
- [Reglas del dominio de inventario](docs/domain/reglas-inventario.md)
- [Matriz RBAC](docs/matriz-rbac.md)
- [Manejo de secretos](docs/seguridad-secretos.md)
- [Entorno local funcional](docs/entorno-local.md)
- [Base de datos y Redis](docs/base-de-datos-y-redis.md)
- [DDL MySQL para diagrama ER](docs/db/mysql-er-schema.sql)
- [Guia para demostracion en vivo](docs/guia-demostracion-en-vivo.md)
- [Lista de evaluacion](docs/lista-evaluacion.md)

## Demo funcional

La demo esta compuesta por:

- API funcional en `apps/api`.
- Frontend React en `apps/web`.
- pgAdmin web para PostgreSQL.
- RedisInsight web para Redis.

Para ejecutarla manualmente:

1. Levanta el proyecto con Docker desde la raiz usando rebuild cuando cambie codigo.
2. Abre `http://localhost:3000`.
3. Verifica la API en `http://localhost:4000/health`.
4. Abre pgAdmin en `http://localhost:5050`.
5. Abre RedisInsight en `http://localhost:5540`.

La demo permite:

- Cambiar entre empresas o tenants asignados al usuario.
- Crear una empresa nueva.
- Iniciar sesion con usuarios de ejemplo.
- Crear usuarios desde panel admin solo para la empresa seleccionada.
- Probar permisos iniciando sesion con usuarios de distintos roles.
- Ver dashboard de stock.
- Crear productos si el rol lo permite.
- Registrar entradas y salidas de inventario.
- Ver auditoria simulada para roles autorizados.
- Reiniciar datos de prueba.

## Accesos locales

- Frontend React: `http://localhost:3000`
- API health: `http://localhost:4000/health`
- pgAdmin: `http://localhost:5050`
- RedisInsight: `http://localhost:5540`

pgAdmin:

- Email: `admin@inventoryflow.dev`
- Password: `admin`

Conexion PostgreSQL dentro de pgAdmin:

- Host: `postgres`
- Port: `5432`
- Database: `inventoryflow`
- User: `inventory_user`
- Password: `inventory_password_dev`

Conexion Redis dentro de RedisInsight:

- Host: `redis`
- Port: `6379`

## Usuarios de ejemplo

Todos usan password:

```text
demo123
```

Acceso inicial:

- `owner@inventoryflow.dev` -> `OWNER`

Las cuentas `ADMIN` se generan dinamicamente al crear cada empresa. Desde esa cuenta admin se crean los usuarios `ADMIN`, `MANAGER`, `OPERATOR` y `VIEWER` propios de la empresa.

Al iniciar sesion, la app abre una pantalla inicial segun el rol:

- `OWNER`: `Dashboard`
- `ADMIN`: panel `Admin`
- `OPERATOR`: `Movimientos`
- `MANAGER` y `VIEWER`: `Dashboard`

## Resumen ejecutivo

La opcion recomendada es un backend modular en TypeScript con NestJS, PostgreSQL con schema por tenant, Redis para cache/colas livianas, y un frontend web en Next.js. Esta combinacion maximiza explicabilidad, aislamiento de datos y velocidad de ejecucion, sin sobredimensionar el sistema.

La estrategia multi-tenant priorizada es:

1. **Schema por tenant en PostgreSQL** para el producto base.
2. **Database por tenant** para clientes enterprise con requisitos fuertes de compliance, backup o residencia de datos.
3. **Tablas compartidas con `tenant_id` + RLS** solo para etapas muy tempranas o modulos de baja sensibilidad.

## Terminos clave

- **SaaS:** software usado por varios clientes desde una misma plataforma.
- **B2B:** producto vendido a empresas, no a consumidores individuales.
- **Tenant:** cada empresa cliente dentro del SaaS. En esta demo, "Distribuidora Norte" y "Clinica Sur" son tenants distintos.
- **Multi-tenant:** una sola aplicacion atiende a multiples tenants, pero sus datos no deben mezclarse.
- **RBAC:** permisos por rol. Por ejemplo, `VIEWER` solo consulta, `OWNER` crea empresas y `ADMIN` administra usuarios dentro del tenant.
- **Stock movement:** movimiento inmutable que cambia el inventario. El stock no se edita directo.
- **Audit log:** registro de acciones importantes para trazabilidad.

## Que deberia hacer realmente la aplicacion

La aplicacion real deberia permitir que cada empresa gestione su catalogo, bodegas, inventario, movimientos de stock, proveedores, compras, usuarios, roles y reportes. Lo critico es que cada empresa vea solo sus datos y que las operaciones sensibles queden auditadas.

El flujo esperado es: `OWNER` crea empresas; cada empresa nace con una cuenta `ADMIN` mnemotecnica propia; luego se inicia sesion con esa cuenta admin para crear los demas usuarios de esa empresa.

Si no existe ninguna empresa, el `OWNER` puede iniciar sesion de todas formas. La app muestra un estado vacio y permite crear la primera empresa desde `Nueva empresa`; las credenciales del admin generado aparecen en una ventana dentro de la app.

## Como presentar

Empieza por `http://localhost:3000` para mostrar la app, luego abre `docs/01-arquitectura.md`, muestra el diagrama, abre `CODEX.md` y `TAREAS.md`, y termina con `docs/05-demo-en-vivo.md`. La prueba evalua razonamiento, trade-offs y control del agente AI.

## Estructura del proyecto

```text
.
+-- apps/
|   +-- web/        # demo frontend modular
|   +-- api/        # API funcional HTTP
+-- docs/           # arquitectura, contexto, seguridad y decisiones
+-- infra/
|   +-- postgres/   # migracion SQL inicial
+-- CODEX.md        # contexto base para Codex
+-- TAREAS.md       # bitacora viva entre sesiones
+-- .env.example    # contrato de variables de entorno
+-- compose.yaml     # web, API, Postgres y Redis
```
