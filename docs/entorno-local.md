# Entorno local funcional

## Objetivo

Para desarrollo local, el proyecto puede ejecutarse con Docker sin instalar dependencias de Node en la maquina. Por eso existen:

- `.env.example`: plantilla segura para Git.
- `.env.local`: valores locales reales, ignorados por Git.
- `compose.yaml`: app completa con web, API, Postgres y Redis.

## Servicios locales

PostgreSQL:

- Host: `localhost`
- Puerto: `5432`
- Database: `inventoryflow`
- User: `inventory_user`
- Password: `inventory_password_dev`
- URL: `postgresql://inventory_user:inventory_password_dev@localhost:5432/inventoryflow`

Redis:

- URL: `redis://localhost:6379`

pgAdmin:

- URL: `http://localhost:5050`
- Email: `admin@inventoryflow.dev`
- Password: `admin`

RedisInsight:

- URL: `http://localhost:5540`

## Como levantar todo con Docker

Desde la raiz del repo:

```bash
docker compose up --build
```

Luego abre:

```text
http://localhost:3000
```

API:

```text
http://localhost:4000/health
```

pgAdmin:

```text
http://localhost:5050
```

RedisInsight:

```text
http://localhost:5540
```

## Conectar pgAdmin a PostgreSQL

En pgAdmin crea un server con:

- Name: `InventoryFlow Local`
- Host: `postgres`
- Port: `5432`
- Maintenance database: `inventoryflow`
- Username: `inventory_user`
- Password: `inventory_password_dev`

Usa `postgres` como host porque pgAdmin corre dentro de Docker. Si conectas desde una app instalada en Windows, usa `localhost`.

## Conectar RedisInsight a Redis

En RedisInsight agrega una conexion con:

- Host: `redis`
- Port: `6379`

Usa `redis` como host porque RedisInsight corre dentro de Docker. Si conectas desde una app instalada en Windows, usa `localhost`.

La API actual lee `PORT`, `CORS_ORIGIN`, `DATABASE_URL` y `REDIS_URL`. Los datos de negocio se guardan en PostgreSQL y Redis se usa para cache/eventos.

En produccion no se usa `.env.local`. Los valores productivos deben venir de un secret manager o del sistema de secretos del proveedor de deploy.
