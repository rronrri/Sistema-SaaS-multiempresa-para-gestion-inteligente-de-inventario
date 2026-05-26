# Frontend web

Frontend React funcional para el SaaS multi-tenant de inventario.

## Como ejecutar

Esta app esta desarrollada con React + Vite.

## Como ejecutar con Docker

Desde la raiz del repo, levanta `compose.yaml`. Docker construye la API y el frontend, instala dependencias dentro de la imagen y expone:

- Frontend React: `http://localhost:3000`
- API: `http://localhost:4000`

## Como ejecutar sin Docker

Si decides no usar Docker, necesitas una terminal para `apps/api` y otra para `apps/web`. En ese caso si debes instalar dependencias del frontend.

## Estructura

```text
apps/web/
+-- package.json
+-- vite.config.js
+-- Dockerfile
+-- src/
|   +-- index.html      # documento host de Vite
|   +-- components/     # layout y vistas React
|   +-- domain/         # reglas puras de negocio/permisos
|   +-- hooks/          # estado de la aplicacion
|   +-- services/       # cliente HTTP de API
|   +-- utils/          # utilidades
|   +-- App.jsx
|   +-- main.jsx
|   +-- styles/
|       +-- tokens.css
|       +-- base.css
|       +-- layout.css
|       +-- components.css
|       +-- responsive.css
|       +-- main.css
```

## Que demuestra

- Cambio entre tenants.
- Aislamiento de datos por tenant.
- Roles y permisos.
- Catalogo de productos.
- Movimientos de inventario.
- Auditoria simulada.

## API

El frontend consume `VITE_API_URL`, que localmente debe apuntar a `http://localhost:4000`.

## Documento host

La raiz de Vite esta configurada en `src`, por eso el documento host vive en `src/index.html` junto al entrypoint `main.jsx`.
