---
id: DEV-ST-32
title: Agregar el favicon y la descripción de la página
assignee: Isabel
status: DONE
---

## Descripción

`index.html` solo tiene el título. Falta el ícono de la pestaña (favicon), así que el navegador muestra uno genérico, y falta la `meta description`, que es el texto que aparece al compartir el enlace o en un buscador. Agregar el icono de un carrito.

Depende de: SETUP-01.

## Tareas

- [x] Dibujar el favicon como SVG, con el ícono del auto de la app (`src/shared/ui/CarIcon.tsx`) en `primary` sobre un cuadrado redondeado `primary-soft`, y guardarlo en `public/favicon.svg`.
- [x] En `index.html`, agregar `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` y una `meta description` en español, por ejemplo: "Lleva el mantenimiento de tus vehículos: qué te toca, cuánto falta y qué ya se hizo."
- [x] Agregar `<meta name="theme-color">` con el color `surface`, para la barra del navegador en celular.
- [x] `docs/design.md` → Íconos: mencionar el favicon.

## Criterios de aceptación

- La pestaña del navegador muestra el ícono del auto, y se distingue en fondo claro y oscuro.
- `index.html` tiene la descripción en español.
- No se agregan librerías ni archivos de imagen pesados.
- `pnpm build` genera el sitio con el favicon incluido.
