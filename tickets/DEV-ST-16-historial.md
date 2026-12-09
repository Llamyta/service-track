---
id: DEV-ST-16
title: Construir el historial del vehículo
assignee: -
status: TODO
---

## Descripción

Mostrar el resumen y la lista de registros de un vehículo (`docs/requirements.md` → RF-14 y RF-15).

Depende de: DEV-ST-15.

## Tareas

- [ ] Construir `VehicleHistoryPage` con el resumen: total gastado, cantidad de visitas y fecha de la última (RF-15).
- [ ] Listar los registros del más reciente al más antiguo; con la misma fecha, primero el de mayor km (RF-14).
- [ ] Cada registro muestra fecha, km, taller, costo y tareas (incluidas las de tipo "Otro"), y se expande para ver las notas y el detalle.
- [ ] Las tareas que salieron del plan se muestran con su nombre del catálogo, o con su id si ya no existe.
- [ ] Agregar el botón "Registrar mantenimiento" y un estado vacío que invita a registrar el primero.
- [ ] Si el vehículo de la URL no existe, mostrar un mensaje con un enlace a Mis vehículos.

## Criterios de aceptación

- El total gastado suma los centavos y se muestra en Bs con formato es-BO.
- Las tareas de tipo "Otro" aparecen en el registro junto con las del plan (RF-17).
- Una tarea desactivada o que salió del plan sigue apareciendo en sus registros anteriores (RF-23).
- El detalle se puede expandir con teclado.
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
