---
id: DEV-ST-29
title: Agregar un enlace "Saltar al contenido" para el teclado
assignee: Isabel
status: DONE
---

## Descripción

Al navegar con `Tab`, en cada pantalla hay que pasar por todo el encabezado (nombre de la app, "Vehículos", "Notificaciones", el botón de tema) antes de llegar al contenido. Un enlace "Saltar al contenido", que solo se ve al recibir el foco, lo resuelve. Es una pauta básica de accesibilidad (WCAG 2.4.1) y suma al criterio de UX/UI y accesibilidad del proyecto.

Depende de: SETUP-06 (layout). Se relaciona con DEV-ST-27: con el encabezado fijo, el contenido al que salta no tiene que quedar debajo de él.

## Tareas

- [x] `docs/design.md` → Layout: describir el enlace (primer elemento enfocable, oculto hasta recibir el foco, con el foco visible en `primary`).
- [x] En `src/app/Layout.tsx`, agregar como primer elemento un enlace a `#main-content`, con `sr-only` y `focus:not-sr-only` (o equivalente), con fondo `surface`, texto `primary` y al menos 44 px de alto.
- [x] Darle a `<main>` el `id="main-content"` y `tabIndex={-1}`, para que reciba el foco al saltar.
- [x] Agregar un test: el enlace existe, apunta a `#main-content` y es lo primero en el orden de `Tab`.

## Criterios de aceptación

- Al pulsar `Tab` por primera vez en cualquier vista aparece "Saltar al contenido", y con `Enter` el foco pasa al contenido principal.
- El enlace no se ve hasta que recibe el foco, y se ve bien en tema claro y oscuro.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
