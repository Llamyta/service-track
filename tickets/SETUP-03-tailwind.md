---
id: SETUP-03
title: Configurar Tailwind CSS
assignee: Llamyta
status: TODO
---

## Descripción

Instalar y configurar Tailwind CSS como sistema de estilos (`docs/architecture.md` → Stack). Definir desde el inicio los colores de estado de las notificaciones para usarlos igual en toda la app (`docs/requirements.md` → Estados de las notificaciones).

Depende de: SETUP-01.

## Tareas

- [ ] Instalar Tailwind CSS con su integración para Vite.
- [ ] Importar Tailwind en el CSS principal.
- [ ] Definir los colores de estado como tokens del tema, con los mismos nombres que los estados del dominio: `status-overdue` (rojo, vencido), `status-urgent` (naranja, urgente), `status-upcoming` (amarillo, próximo), `status-done` (verde, realizado) y `status-none` (gris, sin estado).

## Criterios de aceptación

- Una clase de Tailwind aplicada en la página de prueba se ve en `pnpm dev` y en `pnpm build`.
- Los cinco colores de estado se pueden usar como clases (por ejemplo, `bg-status-overdue`).
- Los tokens se definen solo aquí. Más adelante, los componentes no usan estas clases directamente: las toman del mapeo único de estados de `shared/ui` (`CLAUDE.md` → Estilos).
