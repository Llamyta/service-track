# Tickets

Un archivo por ticket. El nombre del archivo empieza con el id del ticket.

## Formato

```markdown
---
id: SETUP-01
title: Título corto del ticket
assignee: Llamyta
status: TODO
---

## Descripción

Qué hay que hacer y por qué.

## Tareas

- [ ] ...

## Criterios de aceptación

- ...
```

| Campo | Descripción |
| --- | --- |
| `id` | Prefijo del grupo y número correlativo de dos dígitos (`SETUP-01`, `DEV-ST-01`, ...) |
| `title` | Título corto |
| `assignee` | Usuario de GitHub asignado, o `-` si no tiene |
| `status` | `TODO` (por defecto), `IN_PROGRESS` o `DONE` |

## Flujo de trabajo

- Cada ticket se hace en su propia rama, cuyo nombre es solo el id del ticket, tal como aparece en el campo `id` (por ejemplo, `SETUP-02`), según `CLAUDE.md` → Git y flujo de trabajo.
- Al empezar un ticket, su `status` pasa a `IN_PROGRESS`; al terminarlo, a `DONE`, en el mismo commit que el trabajo.
- La regla de que `typecheck`, `lint` y `test:run` deben pasar antes de cada commit aplica desde que existen esos comandos: `typecheck` y `lint` desde SETUP-02, y `test:run` desde SETUP-04.

## Grupos

| Prefijo | Grupo |
| --- | --- |
| `SETUP` | Configuración inicial del proyecto |
| `DEV-ST` | Desarrollo de la app: dominio, datos, estado y pantallas |
