---
id: DEV-ST-27
title: Dejar el encabezado siempre fijo arriba, en computadora y en celular
assignee: Isabel
status: TODO
---

## Descripción

Hoy el encabezado (nombre de la app, "Vehículos", "Notificaciones" con su contador, el botón de tema y, en celular, el botón de menú) se va con el resto de la página al bajar. En listas largas, para cambiar de sección o ver el contador hay que volver arriba.

Lo que se quiere: el encabezado queda **siempre fijo arriba**, en computadora y en celular, y el contenido pasa por debajo.

Depende de: SETUP-06 (layout), DEV-ST-23 (botón de tema). Se relaciona con DEV-ST-26: la columna fija del detalle tiene que quedar debajo del encabezado, no detrás.

## Tareas

- [ ] `docs/design.md` → Layout: agregar que el encabezado queda fijo arriba en todas las vistas y tamaños, sobre el contenido.
- [ ] En `src/app/Layout.tsx`, hacer el `<header>` sticky (`sticky top-0`) con un `z-index` que lo deje sobre el contenido (por ejemplo, `z-10`). Mantener el fondo `surface` sólido para que el contenido no se vea a través, en tema claro y oscuro.
- [ ] Revisar el detalle del vehículo: el `top` de la columna fija (`top-6` hoy) tiene que sumar el alto del encabezado para no quedar tapada.
- [ ] Hacer que lo que la página enfoca o a lo que salta no quede debajo del encabezado. Por ejemplo, con `scroll-padding-top` en `<html>` igual al alto del encabezado. Revisar el salto al primer error de los formularios (`useScrollToFirstError`) y el foco de teclado al recorrer la página con `Tab`.
- [ ] Comprobar que el menú del celular (el drawer) y el diálogo de confirmación se siguen abriendo por encima de todo. Al ser `<dialog>` modales, van en la capa superior del navegador y no deberían cambiar.

## Criterios de aceptación

- Al bajar en cualquier vista, el encabezado queda visible arriba, en computadora y en celular.
- El contenido no queda tapado: ni la columna fija del detalle, ni el primer error de un formulario, ni el elemento que tiene el foco al usar `Tab`.
- El contador de notificaciones del encabezado se sigue actualizando y se ve siempre.
- El menú del celular y los diálogos de confirmación se abren por encima del encabezado.
- Se ve bien en tema claro y oscuro.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
