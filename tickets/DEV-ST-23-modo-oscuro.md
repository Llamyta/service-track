---
id: DEV-ST-23
title: Agregar el modo oscuro con un botón de tema
assignee: BernardaSerranoL
status: DONE
---

## Descripción

El usuario puede cambiar entre el tema claro y el oscuro desde el encabezado (`docs/requirements.md` → RF-24). Por defecto, la app usa el tema claro, aunque el sistema esté en oscuro; cuando el usuario elige el oscuro, la app lo recuerda en ese navegador.

Los colores ya son tokens en `src/index.css`, así que el tema oscuro es el mismo sistema con otros valores (`docs/design.md` → Tema oscuro): los componentes no cambian sus clases.

Depende de: DEV-ST-08 (storage), DEV-ST-10 (UI compartida).

## Tareas

- [x] Dar a cada token de `src/index.css` su valor claro y oscuro con `light-dark()`, y elegir el tema con `color-scheme`: claro por defecto, oscuro solo con `data-theme="dark"`.
- [x] Crear `storage/theme.ts` con `loadTheme` y `saveTheme`, en la clave `service-track:theme`, validando el valor con Zod. Ninguna de las dos lanza errores.
- [x] Crear en `state/` el hook `useTheme`: aplicar el tema al documento y guardarlo al cambiarlo; sin elección, el claro. Sin contexto, para que los dos botones lean el mismo tema.
- [x] Crear `app/ThemeToggle.tsx` y los íconos de luna y sol en `shared/ui`, y ponerlo en el encabezado de escritorio y en el menú del celular.
- [x] Escribir los tests de `storage/theme.ts` (incluido un valor inválido y un `localStorage` que falla) y del botón.
- [x] Actualizar `docs/requirements.md` (RF-24), `docs/design.md`, `docs/architecture.md`, `docs/data-model.md` y el README.

## Criterios de aceptación

- El botón del encabezado cambia entre el tema claro y el oscuro, y al recargar la página se mantiene el tema elegido.
- Sin un tema guardado, la app usa el tema claro, aunque el sistema operativo esté en oscuro.
- El botón se puede usar con teclado, tiene foco visible, mide al menos 44×44 px y se llama "Modo oscuro" y anuncia si está activado (`aria-pressed`).
- En celular, el botón está dentro del menú, con su texto visible.
- En el tema oscuro, todas las combinaciones de texto y fondo cumplen el contraste AA, y los estados mantienen su texto.
- Un valor inválido en `service-track:theme` se ignora sin romper la app.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
