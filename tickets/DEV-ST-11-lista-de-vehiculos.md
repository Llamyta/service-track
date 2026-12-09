---
id: DEV-ST-11
title: Construir la vista Mis vehículos
assignee: -
status: DONE
---

## Descripción

Mostrar los vehículos del usuario en tarjetas, con el indicador de pendientes, y el estado vacío que invita a agregar el primero (`docs/requirements.md` → RF-03 y Vistas, `docs/design.md`).

Depende de: DEV-ST-09 y DEV-ST-10.

## Tareas

- [x] Construir `VehicleListPage` con una tarjeta por vehículo: apodo, marca y modelo, placa (si tiene), km actual y cantidad de tareas vencidas, urgentes y próximas, cada una con su texto.
- [x] Si el modelo ya no existe en el catálogo, mostrar "Modelo no disponible".
- [x] Cada tarjeta abre el detalle del vehículo y la vista tiene el botón "Agregar vehículo".
- [x] Estado vacío: "Agrega tu primer vehículo para ver qué mantenimientos le tocan", con su botón (`docs/design.md` → Textos).
- [x] Grilla de 2 o 3 columnas en computadora y una columna en celular.

## Criterios de aceptación

- Sin vehículos se ve el estado vacío; con vehículos, sus tarjetas.
- Los pendientes de cada tarjeta coinciden con `domain/notifications.ts`.
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
