---
id: DEV-ST-17
title: Editar y eliminar registros del historial
assignee: -
status: DONE
---

## Descripción

Permitir editar y eliminar registros del historial (`docs/requirements.md` → RF-16, Validaciones del historial y Recalcular).

Depende de: DEV-ST-16.

## Tareas

- [x] Reutilizar `ServiceFormPage` en modo edición con los datos del registro; el costo guardado en centavos se muestra en Bs.
- [x] Al editar, conservar las tareas que el registro ya tenía aunque hayan salido del plan; no permitir agregar tareas que no están en el plan.
- [x] Agregar "Editar" y "Eliminar" en cada registro del historial; eliminar pide confirmación.
- [x] Si el id del registro no existe, mostrar un mensaje con un enlace al historial.

## Criterios de aceptación

- Editar o eliminar un registro nunca baja el km actual del vehículo.
- Al eliminar un registro, sus tareas vuelven al estado de su registro anterior o, si no queda ninguno, al de RF-08.
- Eliminar pide confirmación; cancelar no borra nada.
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
