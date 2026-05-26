# Guion para demo en vivo

Objetivo: demostrar como arrancaria la primera sesion real de trabajo con el agente AI usando el contexto del proyecto.

## Minuto 0: abrir el agente

Abrir terminal en la raiz del proyecto y mostrar que existen `CODEX.md` y `TAREAS.md`.

Comando sugerido:

```bash
ls
```

Explicacion:

> Este archivo es el contexto base. No espero que el agente adivine arquitectura ni reglas criticas desde la conversacion.

## Minuto 1: cargar contexto

Prompt sugerido:

```text
Lee CODEX.md, TAREAS.md y docs/01-arquitectura.md.
Resume la arquitectura, la estrategia multi-tenant y las reglas que no puedes cambiar sin aprobacion humana.
No edites archivos todavia.
```

Que se busca mostrar:

- El agente entiende stack.
- El agente identifica schema por tenant.
- El agente reconoce limites de seguridad.

## Minuto 2: definir primer task

Antes de pedir codigo, mostrar el frontend React abriendo `http://localhost:3000` con la API corriendo en `http://localhost:4000`. Cambiar tenant y rol para demostrar aislamiento y permisos.

Primer task recomendado:

```text
Vamos a preparar la base del backend NestJS.
Antes de crear codigo, propone la estructura de modulos para auth, tenants, catalog, inventory y audit.
Indica que archivos crearias y que riesgos ves en tenancy/auth.
```

Por que este task:

- Es pequeno.
- No toca datos reales.
- Valida que el agente respeta arquitectura.
- Permite evaluar si pide o no autorizacion en zonas sensibles.

## Minuto 3: ejecutar primeros pasos

Si ya hay repo inicial, pedir:

```text
Revisa la API actual en `apps/api`, identifica que endpoints existen y propone el siguiente modulo backend a endurecer.
No implementes migraciones todavia.
```

Si no hay repo inicial, pedir:

```text
Genera un plan de scaffolding para un proyecto con apps/web, apps/api e infra/postgres.
No ejecutes instalaciones ni agregues dependencias sin confirmacion.
```

## Minuto 4: mostrar control humano

Explicar:

> La AI no tiene autoridad total. La uso para proponer, generar estructura y acelerar trabajo repetible. En tenancy, auth, migraciones, stock y Git, primero reviso y apruebo.

## Cierre

Mensaje final:

> Mi objetivo no es que el agente escriba todo solo. Es que el repo tenga suficiente contexto versionado para que cualquier sesion nueva pueda continuar con coherencia y sin romper aislamiento de tenants.
