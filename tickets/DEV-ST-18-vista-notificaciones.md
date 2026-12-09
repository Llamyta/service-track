---
id: DEV-ST-18
title: Construir la vista de notificaciones
assignee: -
status: DONE
---

## Descripción

Mostrar las notificaciones de todos los vehículos con filtros y contadores, y permitir marcarlas como realizadas (`docs/requirements.md` → RF-18 a RF-21).

Depende de: DEV-ST-15.

## Tareas

- [x] Construir `NotificationsPage` con una tarjeta por notificación: tarea, vehículo, estado y mensaje con lo que falta o el atraso, o el km y la fecha en que se realizó (RF-19).
- [x] Agregar los filtros por estado y por vehículo, guardados en la URL, con la cantidad de cada estado (RF-20).
- [x] Agregar "Marcar como realizado" en las vencidas, urgentes y próximas, que abre el formulario de registro con la tarea marcada (RF-21), y "Ir al vehículo".
- [x] Si el modelo de un vehículo ya no existe, mostrar "Modelo no disponible" en lugar de romper.
- [x] Estado vacío con y sin filtros.
- [x] Grilla de 2 o 3 columnas en computadora.
- [x] Escribir el test del flujo de filtros de notificaciones (`CLAUDE.md` → Tests).

## Criterios de aceptación

- Filtrar por "Urgente" muestra solo las urgentes, y el filtro se mantiene al recargar.
- Las cantidades de cada estado coinciden con `domain/notifications.ts`.
- Cada estado se muestra con su color y su texto (RNF-05).
- Las tareas desactivadas y las sin estado no aparecen (RF-23).
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
