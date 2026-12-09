---
id: DEV-ST-07
title: Crear las operaciones sobre vehículos y registros
assignee: -
status: TODO
---

## Descripción

Crear las operaciones que cambian los datos del usuario. Validan, aplican las reglas de negocio y devuelven el nuevo estado o los errores, sin efectos secundarios (RF-01, RF-04, RF-05, RF-16 y `docs/architecture.md` → Flujo de datos).

Depende de: DEV-ST-06.

## Tareas

- [ ] Escribir primero los tests.
- [ ] Crear `domain/operations.ts` con: agregar, editar y eliminar un vehículo; actualizar su km actual; agregar, editar y eliminar un registro.
- [ ] Al agregar un vehículo, `initialKm` es igual al km actual, `createdAt` es la fecha de hoy y `disabledTaskIds` está vacío. El id y la fecha entran como parámetros.
- [ ] Eliminar un vehículo elimina también sus registros (RF-04).
- [ ] Actualizar el km actual nunca cambia `initialKm` (RF-05).
- [ ] Si el km de un registro es mayor que el km actual, actualizar el km del vehículo; editar o eliminar un registro nunca lo baja.
- [ ] Cada operación valida con `domain/validation.ts` y devuelve el nuevo estado o los errores.

## Criterios de aceptación

- Eliminar un vehículo con 3 registros deja 0 registros de ese vehículo.
- Registrar un mantenimiento con km 46.000 en un vehículo con 44.600 km actualiza el km actual a 46.000.
- Eliminar ese registro deja el km actual en 46.000.
- Una operación inválida devuelve errores y no cambia el estado.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
