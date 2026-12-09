---
id: DEV-ST-33
title: Rediseñar el control de tema y la paleta oscura
assignee: BernardaSerranoL
status: DONE
---

## Descripción

El botón de tema (DEV-ST-23) decía "Modo oscuro" en los dos temas y solo cambiaba el ícono, así que no se entendía qué tema estaba activo ni qué hacía el botón. Además, la paleta oscura índigo no tenía el aspecto que se buscaba.

Lo que se quiere:

- **Control de tema:** una píldora con una luna y un sol, como la de los paneles oscuros actuales. El tema actual va resaltado en violeta. El texto dice el tema al que cambia: "Modo oscuro" en el tema claro y "Modo claro" en el oscuro.
- **Paleta oscura:** un gris carbón neutro con el violeta como acento, en lugar del índigo, cumpliendo el contraste AA.

Depende de: DEV-ST-23 (modo oscuro).

## Tareas

- [x] `docs/requirements.md` → RF-24: describir el control con luna y sol, el tema actual resaltado y el texto del tema al que cambia.
- [x] `docs/design.md` → Tema oscuro: la paleta carbón y violeta, con su tabla de colores y los contrastes. Layout: el control en el encabezado y en el menú del celular. Qué evitar: el gris de base es la excepción del tema oscuro.
- [x] `src/index.css`: los valores oscuros nuevos de cada token.
- [x] `src/app/ThemeToggle.tsx`: la píldora con luna y sol (el tema actual en `primary`, el otro en `muted`), y el texto del tema al que cambia, visible en el menú y para lectores de pantalla en el encabezado.
- [x] Revisar que el área táctil mida al menos 44×44 px y que el foco se vea.
- [x] Actualizar `src/app/ThemeToggle.test.tsx`.
- [x] README y `docs/architecture.md`: la descripción del control.

## Criterios de aceptación

- La píldora resalta la luna en el tema oscuro y el sol en el claro.
- El texto dice "Modo oscuro" en el tema claro y "Modo claro" en el oscuro, en el menú del celular y para los lectores de pantalla.
- Se usa con teclado (`Tab` y `Enter` o `Espacio`) y tiene el foco visible.
- En el tema oscuro, todas las combinaciones de texto y fondo cumplen AA.
- El tema elegido se sigue guardando al recargar, y por defecto sigue siendo el claro.
- No se agregan librerías nuevas.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
