---
id: DEV-ST-04
title: Calcular el estado de cada tarea y su orden
assignee: -
status: DONE
---

## Descripción

Clasificar cada tarea en vencido, urgente, próximo, realizado o sin estado, y ordenarlas para el detalle del vehículo y las notificaciones (`docs/requirements.md` → Estados de las notificaciones y RF-09).

Depende de: DEV-ST-03.

## Tareas

- [x] Escribir primero los tests con los umbrales exactos y los ejemplos de `docs/requirements.md`.
- [x] Crear `domain/status.ts` con una función que devuelva el estado de una tarea a partir de su vencimiento, usando los umbrales de `domain/config.ts`, evaluados en orden: vencido, urgente, próximo, realizado.
- [x] Si la tarea vence por km y por tiempo, tomar el estado más urgente de los dos.
- [x] Una tarea sin registros y a la que le faltan más de 2.000 km y más de 45 días queda en `none`.
- [x] Crear una función que calcule todas las tareas de un vehículo (vencimiento y estado) y las ordene por estado y, dentro de cada estado, por consumo de mayor a menor, con las `none` al final.

## Criterios de aceptación

- Con 0 km o 0 días restantes la tarea es urgente; es vencida solo con valores negativos.
- Con 500 km restantes es urgente y con 501 km es próxima; con 2.000 km es próxima y con 2.001 km queda realizada o sin estado (en una tarea que vence solo por km).
- Con 15 días restantes es urgente y con 16 es próxima; con 45 días es próxima y con 46 queda realizada o sin estado (en una tarea que vence solo por tiempo).
- El ejemplo de `docs/requirements.md` (faltan 400 km y 128 días) da urgente.
- Un cambio de aceite registrado hoy, pero hecho hace 7 meses, queda vencido (`docs/requirements.md` → Recalcular).
- Una tarea con registro y lejos de vencer queda realizada.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
