---
id: DEV-ST-13
title: Editar y eliminar un vehículo
assignee: -
status: DONE
---

## Descripción

Permitir editar un vehículo, desactivar o activar tareas de su plan y eliminarlo con su historial (`docs/requirements.md` → RF-04 y RF-23).

Depende de: DEV-ST-12.

## Tareas

- [x] Reutilizar `VehicleFormPage` en modo edición con los datos del vehículo.
- [x] Agregar el campo "Km al registrar en la app", editable solo si el vehículo no tiene registros y nunca mayor que el km actual (RF-04).
- [x] Agregar la lista de tareas del plan para activarlas o desactivarlas (RF-23).
- [x] Si el modelo ya no existe, mostrar "Modelo no disponible" y permitir elegir otro.
- [x] Agregar "Eliminar vehículo" con confirmación, que borra también su historial, y vuelve a Mis vehículos.
- [x] Si el id de la URL no existe, mostrar un mensaje con un enlace a Mis vehículos.

## Criterios de aceptación

- Una tarea desactivada sale del plan efectivo del vehículo y sus registros anteriores se conservan.
- Al editar, el km actual sigue las mismas reglas que en el detalle (RF-05).
- Con registros en el historial, "Km al registrar en la app" no se puede editar.
- Al reactivar una tarea, su vencimiento se calcula desde su último registro o, si no tiene, según RF-08 (RF-23).
- Eliminar pide confirmación; cancelar no borra nada.
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
