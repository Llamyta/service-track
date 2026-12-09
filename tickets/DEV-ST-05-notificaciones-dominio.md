---
id: DEV-ST-05
title: Calcular las notificaciones y los contadores
assignee: -
status: TODO
---

## Descripción

Reunir las tareas de todos los vehículos en la lista de notificaciones y calcular los contadores que muestran la lista de vehículos, la vista de notificaciones y el encabezado (`docs/requirements.md` → RF-03, RF-18 a RF-22).

Depende de: DEV-ST-04.

## Tareas

- [ ] Escribir primero los tests.
- [ ] Crear `domain/notifications.ts` con una función que devuelva las notificaciones de todos los vehículos: cada tarea con su vehículo y su estado, sin las tareas `none` ni las desactivadas, ordenadas por estado y consumo.
- [ ] Calcular la cantidad de notificaciones por estado (RF-20).
- [ ] Calcular los pendientes de cada vehículo: cantidad de tareas vencidas, urgentes y próximas (RF-03).
- [ ] Calcular el contador del encabezado: vencidas más urgentes de todos los vehículos (RF-22).
- [ ] Las tareas de tipo "Otro" nunca generan notificaciones (RF-17).

## Criterios de aceptación

- Una tarea desactivada no aparece en las notificaciones ni cuenta en los contadores (RF-23).
- Las tareas sin estado no aparecen en las notificaciones.
- El contador del encabezado suma solo vencidas y urgentes.
- Sin vehículos, la lista está vacía y los contadores valen 0.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
