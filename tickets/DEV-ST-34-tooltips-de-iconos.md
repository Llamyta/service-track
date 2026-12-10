---
id: DEV-ST-34
title: Mostrar un tooltip con la descripción de los botones que son solo ícono
assignee: BernardaSerranoL
status: DONE
---

## Descripción

Algunos botones son solo un ícono, sin texto visible. Los lectores de pantalla leen su descripción (un texto oculto con `sr-only`), pero quien usa el mouse o el dedo tiene que adivinar qué hacen. Se quiere mostrar esa descripción en un **tooltip**: una etiqueta pequeña que aparece junto al ícono.

**Solo para estos casos**, no para todos los botones: los que ya tienen texto visible no llevan tooltip.

| Control | Dónde | Texto del tooltip |
| --- | --- | --- |
| Botón de tema | Encabezado de escritorio (`app/ThemeToggle.tsx`) | El mismo que su nombre: "Modo oscuro" o "Modo claro" (DEV-ST-33) |
| Botón de menú (☰) | Encabezado del celular (`app/MobileNav.tsx`) | "Abrir menú" |
| Cerrar menú (✕) | Menú del celular (`app/MobileNav.tsx`) | "Cerrar menú" |
| Cerrar aviso (✕) | Aviso de confirmación (`app/NoticeBanner.tsx`) | "Cerrar aviso" |
| Cerrar aviso (✕) | Aviso de error al guardar (`app/SaveErrorBanner.tsx`) | "Cerrar aviso" |
| Flecha (→) | Sticker de próximo servicio (`features/vehicles/NextServiceSticker.tsx`) | "Registrar <tarea>", por ejemplo "Registrar Cambio de aceite" |

Si después aparece otro botón que sea solo ícono, también lleva tooltip.

**Cuándo aparece:**

- **Computadora:** al pasar el mouse por encima, con una pequeña espera para que no aparezca al cruzar la pantalla, y al recibir el foco con el teclado.
- **Celular:** al mantener el dedo presionado sobre el ícono. Un toque normal sigue haciendo la acción, y mantener presionado **no** la ejecuta.
- Se oculta al quitar el mouse, al perder el foco, al levantar el dedo o con `Esc` (WCAG 1.4.13: el contenido que aparece tiene que poder cerrarse sin mover el foco).

Depende de: DEV-ST-10 (UI compartida), DEV-ST-33 (texto del botón de tema).

## Tareas

- [x] `docs/design.md`: agregar una sección "Tooltips": cuándo se usan (solo botones que son solo ícono), cómo se ven (fondo `ink`, texto `surface`, 14 px, radio de 8 px, sombra de tarjeta, debajo del ícono y sin salirse de la pantalla), cuándo aparecen y desaparecen, y el movimiento (un fundido breve, sin animación con `prefers-reduced-motion`).
- [x] `docs/architecture.md`: agregar el componente `Tooltip` en `shared/ui/`.
- [x] Crear `src/shared/ui/Tooltip.tsx`, sin librerías nuevas. Envuelve al botón y recibe el texto. Las esperas (antes de mostrarse con el mouse y la del toque largo) van como constantes con nombre, no como números sueltos.
- [x] El tooltip repite el nombre accesible que el botón ya tiene, así que va con `aria-hidden="true"`: los lectores de pantalla no lo leen dos veces.
- [x] En celular, si el toque largo mostró el tooltip, evitar el `click` que llega al levantar el dedo, para que no se ejecute la acción. Evitar también el menú contextual del navegador sobre el ícono.
- [x] Usarlo en los 6 controles de la tabla.
- [x] Tests de `Tooltip`:
  - aparece al pasar el mouse después de la espera;
  - aparece con el foco;
  - se oculta con `Esc`;
  - el toque largo lo muestra sin ejecutar la acción;
  - un toque corto ejecuta la acción sin mostrarlo.

## Criterios de aceptación

- Los 6 controles de la tabla muestran su descripción al pasar el mouse y al recibir el foco con el teclado.
- En celular, mantener presionado muestra la descripción y no ejecuta la acción. Un toque normal funciona igual que antes.
- Los botones con texto visible no tienen tooltip.
- El tooltip no se sale de la pantalla, ni en los botones pegados al borde derecho del encabezado.
- Se puede cerrar con `Esc`, y los lectores de pantalla no anuncian el texto dos veces.
- Se ve bien en tema claro y oscuro.
- No se agregan librerías nuevas.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
