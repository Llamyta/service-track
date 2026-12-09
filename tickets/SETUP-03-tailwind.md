---
id: SETUP-03
title: Configurar Tailwind CSS
assignee: Llamyta
status: DONE
---

## Descripción

Instalar y configurar Tailwind CSS como sistema de estilos (`docs/architecture.md` → Stack). Definir desde el inicio los colores de estado de las notificaciones para usarlos igual en toda la app (`docs/requirements.md` → Estados de las notificaciones).

Depende de: SETUP-01.

## Tareas

- [x] Instalar Tailwind CSS con su integración para Vite.
- [x] Importar Tailwind en el CSS principal.
- [x] Definir como tokens del tema los colores de `docs/design.md` → Color, con sus nombres y valores hex: la base (`ink`, `muted`, `background`, `surface`, `line`, `primary`, `primary-soft`) y, por cada estado, su color y su fondo suave (`status-overdue` y `status-overdue-soft`, y así con `urgent`, `upcoming`, `done` y `none`), más `status-upcoming-accent`.
- [x] Definir los radios de `docs/design.md` → Formas y espacios (16 px para tarjetas y 12 px para botones y campos) y la sombra suave de las tarjetas.
- [x] Usar la fuente del sistema (`font-sans`), sin cargar fuentes web (`docs/design.md` → Tipografía).

## Criterios de aceptación

- Una clase de Tailwind aplicada en la página de prueba se ve en `pnpm dev` y en `pnpm build`.
- Todos los colores de `docs/design.md` se pueden usar como clases (por ejemplo, `bg-background`, `bg-primary-soft`, `text-status-overdue`, `bg-status-overdue-soft`), con sus valores exactos.
- Los tokens se definen solo aquí. Más adelante, los componentes no usan estas clases directamente: las toman del mapeo único de estados de `shared/ui` (`CLAUDE.md` → Estilos).
