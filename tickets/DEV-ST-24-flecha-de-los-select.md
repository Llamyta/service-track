---
id: DEV-ST-24
title: Alinear la flecha de los campos desplegables con el padding del campo
assignee: Isabel
status: TODO
---

## Descripción

En los campos desplegables (`select`) la flecha queda pegada al borde derecho, mientras que el texto empieza con margen a la izquierda. Se nota sobre todo en pantallas anchas, donde los campos son largos: "Marca", "Modelo" y "Año" en "Agregar vehículo" y "Editar vehículo", y el filtro "Vehículo" en "Notificaciones".

La flecha es la nativa del navegador, que cada navegador dibuja a su manera y que no respeta el `padding` del campo. La solución es ocultarla y dibujar una propia, alineada con el mismo margen que el texto (`docs/design.md` → Campos de formulario e Íconos).

Todos los desplegables usan `SelectField` (`src/shared/ui/SelectField.tsx`), así que el cambio se hace en un solo lugar.

Depende de: DEV-ST-10 (UI compartida).

## Tareas

- [ ] Ocultar la flecha nativa del `select` con `appearance-none` y dejar espacio a la derecha para la nueva (por ejemplo, `pr-10`).
- [ ] Crear `ChevronDownIcon` en `src/shared/ui/`, en SVG y con el mismo trazo que los demás íconos (ver `MenuIcon.tsx`), y exportarlo desde `src/shared/ui/index.ts`.
- [ ] Mostrar el ícono dentro de `SelectField`, a la derecha y centrado en vertical, con el mismo margen que el texto (unos 12 px, como `px-3`). Tiene que ser `pointer-events-none` y `aria-hidden`, para que al hacer clic se abra el `select` y los lectores de pantalla no lo anuncien.
- [ ] Usar el color `muted` en la flecha. Cuando el campo está desactivado ("Primero elige la marca"), se tiene que ver igual de apagada que el texto.
- [ ] Revisar que se vea bien en el tema claro y en el oscuro (DEV-ST-23) y en celular.

## Criterios de aceptación

- La flecha queda a la misma distancia del borde derecho que el texto del borde izquierdo, en todos los desplegables.
- El texto largo de una opción no queda debajo de la flecha.
- Hacer clic en la flecha abre el desplegable, y con teclado se sigue usando igual (`Tab`, flechas, `Enter`), con el foco visible.
- Se ve igual en Chrome, Safari y Firefox.
- No se agregan librerías nuevas.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
