# 006 — Lógica de negocio en un dominio puro

**Estado:** aceptada

## Contexto

La parte crítica de ServiceTrack es el cálculo de vencimientos y estados: es la que más reglas tiene y la que, si falla, muestra información equivocada al usuario.

## Decisión

Toda la lógica de negocio vive en `src/domain/` como TypeScript puro:

- No importa React, ni `storage/`, ni `state/`, ni accede a `localStorage`.
- Sus únicas dependencias externas son el JSON estático del catálogo (`data/maintenance.json`), que se importa solo desde `domain/catalog.ts`, y las librerías puras Zod (validación) y date-fns (fechas). Ninguna tiene efectos secundarios, así que no rompen el determinismo. Las funciones de cálculo reciben el catálogo o el plan como parámetro, así que los tests pueden usar uno propio.
- No llama a `Date.now()` ni a `new Date()` sin argumentos: la fecha actual entra como parámetro.
- Recibe datos y devuelve datos, sin efectos secundarios.

## Consecuencias

- Se puede testear con tests unitarios simples y deterministas.
- Si en el futuro se agrega un backend o una app móvil, la misma lógica se reutiliza.
- Los componentes quedan livianos: piden el cálculo a `domain/` y muestran el resultado.
