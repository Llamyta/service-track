---
id: DEV-ST-19
title: Sugerir los talleres ya ingresados (opcional)
assignee: -
status: DONE
---

## Descripción

Requerimiento opcional: al llenar el campo taller, sugerir los nombres que el usuario ya ingresó antes (`docs/requirements.md` → RF-13).

Depende de: DEV-ST-15.

## Tareas

- [x] Calcular en `domain/` la lista de talleres ya usados, sin repetir y sin distinguir mayúsculas.
- [x] Mostrar las sugerencias en el campo taller del formulario de registro (por ejemplo, con `datalist`), sin librerías nuevas.
- [x] Escribir los tests de la función de `domain/`.

## Criterios de aceptación

- Al escribir en el campo taller aparecen los talleres ya ingresados.
- "Taller Rodríguez" y "taller rodríguez" aparecen una sola vez.
- El campo se sigue pudiendo llenar con un taller nuevo.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
