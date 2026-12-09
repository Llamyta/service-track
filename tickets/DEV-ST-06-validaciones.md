---
id: DEV-ST-06
title: Definir las validaciones de vehículos y registros
assignee: -
status: TODO
---

## Descripción

Crear los esquemas de Zod que comparten los formularios y `storage/`: los de estructura, para validar los datos al cargarlos, y las reglas que dependen del plan y del historial del vehículo, que se aplican solo al guardar (`docs/data-model.md` y `docs/requirements.md` → Validaciones del historial).

Depende de: DEV-ST-02.

## Tareas

- [ ] Escribir primero los tests.
- [ ] Crear en `domain/validation.ts` los esquemas de estructura de `Vehicle`, `ServiceRecord` y de los datos guardados (`version`, `vehicles`, `services`), con `taskIds` y `disabledTaskIds` sin repetir.
- [ ] Reglas del vehículo: marca y modelo del catálogo, año dentro del rango del modelo, km enteros ≥ 0, placa sin espacios al inicio ni al final, en mayúsculas y de 10 caracteres como máximo, sin validar su formato ni que sea única.
- [ ] Reglas del km: el km actual no puede ser menor que `initialKm` ni que el km del registro más alto (RF-05); `initialKm` solo se puede editar si el vehículo no tiene registros y no puede ser mayor que el km actual (RF-04).
- [ ] Reglas del registro: fecha no futura, costo obligatorio y ≥ 0, taller obligatorio, al menos una tarea (del plan o "Otro"), nombres de "Otro" no vacíos.
- [ ] Tareas del registro: al crearlo, solo ids del plan efectivo; al editarlo, también los que el registro ya tenía.
- [ ] Advertencia (no error) si el km no es coherente con registros de fecha anterior o posterior del mismo vehículo.
- [ ] Mensajes de error en español y en lenguaje simple.

## Criterios de aceptación

- Los esquemas de estructura no validan contra el plan ni contra el catálogo, así que se siguen cargando un registro cuyas tareas salieron del plan y un vehículo cuyo modelo ya no existe.
- Una fecha futura, un costo negativo o un registro sin tareas dan error.
- Un km menor que el de un registro anterior da advertencia, pero permite guardar.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
