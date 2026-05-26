# Evaluation checklist

## Calidad de arquitectura - 20 pts

- Stack justified.
- Multi-tenancy strategy explained.
- Database structure included.
- API endpoints included.
- Service responsibilities separated.
- Trade-offs discussed.

## CODEX.md / archivo de contexto - 20 pts

- Stack included.
- Naming conventions included.
- Folder structure included.
- Business rules included.
- Agent limits included.
- Domain glossary included.

## Estrategia de contexto entre sesiones - 20 pts

- State files defined.
- Startup prompt defined.
- Session closing process defined.
- Parallel-session contradiction prevention defined.

## Trabajo en equipo con AI - 20 pts

- Two-developer split included.
- Git workflow included.
- Review process included.
- Shared contract strategy included.

## Limites del agente - 20 pts

- At least five limits included.
- Each limit has justification.
- High-risk areas covered: tenancy, auth, migrations, stock, secrets and Git.

## Demo en vivo

- Open agent in project root.
- Cargar `CODEX.md` y `TAREAS.md`.
- Ask agent to summarize constraints.
- Define first task.
- Show human approval boundaries.
