---
id: DEV-ST-30
title: Mostrar en la pestaña del navegador el título de cada vista
assignee: Isabel
status: DONE
---

## Descripción

La pestaña del navegador dice siempre "ServiceTrack", en cualquier vista. Cada página debería tener su propio título (WCAG 2.4.2), por ejemplo "Agregar vehículo · ServiceTrack": los lectores de pantalla lo anuncian al cambiar de vista, y sirve cuando hay varias pestañas abiertas o en el historial del navegador.

React 19 permite poner `<title>` dentro de un componente y lo lleva solo al `<head>`, así que no hace falta ninguna librería. Todas las vistas usan `PageTitle` (`src/shared/ui/PageTitle.tsx`) para su `<h1>`, así que el cambio puede ir en un solo lugar.

Depende de: DEV-ST-10 (UI compartida).

## Tareas

- [x] `docs/design.md` → Textos: el título de la pestaña es "<título de la vista> · ServiceTrack", y en "Mis vehículos" puede ser solo "ServiceTrack".
- [x] En `PageTitle`, renderizar también un `<title>` con ese formato. Si el título no es texto simple (por ejemplo, el detalle con el nombre del vehículo), recibir el texto para la pestaña en una prop aparte.
- [x] Revisar las vistas de "no encontrado" y la pantalla de error, que también necesitan su título.
- [x] Agregar un test: al entrar a una vista, `document.title` cambia al de esa vista.

## Criterios de aceptación

- Cada vista muestra su título en la pestaña: "Agregar vehículo · ServiceTrack", "Notificaciones · ServiceTrack", "Suzuki Swift 2018 · ServiceTrack", etc.
- No se agregan librerías nuevas.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
