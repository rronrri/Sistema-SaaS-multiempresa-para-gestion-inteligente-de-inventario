# Estrategia de contexto entre sesiones

## Problema

Los agentes AI no recuerdan nada entre sesiones. Si el proyecto depende de memoria conversacional, el equipo pierde continuidad y aumenta el riesgo de decisiones contradictorias.

## Principio

El contexto importante debe vivir en archivos versionados dentro del repositorio. La conversacion con el agente es temporal; el repositorio es la fuente de verdad.

## Archivos de estado

- `CODEX.md`: contexto inicial obligatorio para Codex.
- `TAREAS.md`: bitacora viva de la tarea actual, cambios hechos, riesgos y siguiente paso.
- `docs/ESTADO_PROYECTO.md`: estado actual del proyecto, prioridades, decisiones abiertas y riesgos.
- `docs/decisions/ADR-xxxx.md`: decisiones arquitectonicas con contexto y trade-offs.
- `docs/api/openapi.yaml`: contrato de API.
- `docs/domain/reglas-inventario.md`: reglas de negocio de inventario.
- `docs/matriz-rbac.md`: matriz de permisos por rol.
- `docs/runbooks/`: pasos operativos para migraciones, releases e incidentes.

## Prompt de arranque por sesion

```text
Lee CODEX.md, TAREAS.md y docs/ESTADO_PROYECTO.md.
Luego revisa los ADR relacionados con el modulo que vas a tocar.
Antes de editar, resume:
1. objetivo de la tarea,
2. archivos que esperas modificar,
3. riesgos de tenancy/auth/inventario,
4. pruebas que vas a correr.
No cambies multi-tenancy, auth, migraciones destructivas ni reglas de stock sin aprobacion humana.
```

## Actualizacion de contexto al cerrar una sesion

Cada sesion debe dejar:

- Cambios realizados.
- Archivos modificados.
- Decisiones tomadas.
- Tests ejecutados.
- Riesgos pendientes.
- Proximo paso sugerido.

Estos puntos se escriben en `TAREAS.md` antes de cerrar la sesion.

Si la tarea cambia una decision arquitectonica, se crea o actualiza un ADR.

## Evitar contradicciones entre sesiones paralelas

1. Cada developer trabaja en una rama distinta.
2. Cada rama declara su alcance en el issue o ticket.
3. El agente recibe solo el contexto relevante al modulo asignado.
4. Los contratos compartidos se modifican primero y se revisan antes de implementar features dependientes.
5. Toda decision que afecte mas de un modulo va a ADR.
6. Pull requests pequenos y revisables, no mega-cambios.

## Politica de memoria

El agente puede resumir una conversacion, pero ese resumen no se considera fuente de verdad hasta que se escriba en un archivo versionado. Si hay conflicto entre conversacion y repositorio, gana el repositorio.
