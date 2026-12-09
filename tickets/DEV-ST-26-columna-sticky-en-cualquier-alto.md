---
id: DEV-ST-26
title: Fijar la columna izquierda del detalle del vehículo en cualquier alto de pantalla
assignee: Isabel
status: TODO
---

## Descripción

En computadora, el detalle del vehículo tiene dos columnas: a la izquierda el vehículo, el sticker de próximo servicio, el km actual y los botones; a la derecha, la lista de mantenimientos. La izquierda debería quedar fija mientras se baja por la lista (`docs/design.md` → En computadora).

Hoy solo se fija si la ventana mide al menos 768 px de alto (`md:[@media(min-height:48rem)]:sticky` en `src/features/vehicles/VehicleDetailPage.tsx`). En una laptop con una ventana de unos 720 px no se activa, y toda la página se desplaza junta. Esa condición evitaba que una columna más alta que la pantalla escondiera sus botones.

Lo que se quiere: **solo en computadora**, la columna izquierda queda siempre fija y la de la derecha es la que avanza. Si en una pantalla muy baja la columna no entra entera, se desplaza por dentro en lugar de esconder el km o los botones. En celular no cambia nada.

Depende de: DEV-ST-14 (detalle del vehículo). Se relaciona con DEV-ST-27 (header sticky): si se hace después, el `top` de esta columna tiene que tener en cuenta el alto del header.

## Tareas

- [ ] `docs/design.md` → En computadora: cambiar "Solo se fija si entra entera en la pantalla; en pantallas bajas se desplaza con el resto" por la regla nueva (siempre fija; si no entra, se desplaza por dentro).
- [ ] En `VehicleDetailPage.tsx`, quitar la condición de alto y usar `md:sticky md:top-6 md:self-start`.
- [ ] Limitar su alto al de la pantalla (por ejemplo, `md:max-h-[calc(100dvh-3rem)]`) con `md:overflow-y-auto`, para que nunca quede contenido oculto.
- [ ] Dejar un pequeño margen interno (por ejemplo, `md:p-1 md:-m-1`), porque el desplazamiento interno recorta los contornos de foco de los botones que tocan el borde.
- [ ] Actualizar el comentario del código que explica la condición anterior.

## Criterios de aceptación

- En computadora, con una ventana de 720 px de alto, la columna izquierda queda fija al bajar por la lista de mantenimientos.
- En una ventana más baja que la columna, el km y los botones se pueden alcanzar desplazando la columna, y con `Tab`.
- El foco visible de los botones de la columna no queda recortado.
- En celular, el detalle sigue en una sola columna y se desplaza junto.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.

## Referencia

Hay un borrador de este cambio guardado con `git stash` ("sticky vehicle column (referencia para DEV-ST-26)"). Se puede ver con `git stash show -p stash@{0}`; solo existe en la computadora donde se creó.
