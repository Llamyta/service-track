---
id: DEV-ST-25
title: Cambiar "Apodo" por "Nombre del vehículo" en la interfaz y la documentación
assignee: Isabel
status: DONE
---

## Descripción

El campo opcional para ponerle un nombre propio al vehículo (por ejemplo, "La camioneta") se llama "Apodo". La palabra no deja claro qué se espera ni para qué sirve. Se reemplaza por **"Nombre del vehículo"**, que se entiende sin explicación, en la interfaz y en toda la documentación.

Es solo un cambio de texto. El campo en el código y en el `localStorage` se sigue llamando `nickname`: el código está en inglés (`CLAUDE.md` → Convenciones) y cambiar la clave obligaría a una migración de los datos guardados (`docs/data-model.md` → Versionado), sin ningún beneficio para el usuario.

Como cambia el texto de un requerimiento, primero se actualizan los docs y después el código (`CLAUDE.md` → Git y flujo de trabajo).

Depende de: DEV-ST-12 (agregar vehículo), DEV-ST-13 (editar vehículo).

## Tareas

- [x] `docs/requirements.md`: cambiar "apodo" por "nombre del vehículo" en RF-01 y en la tabla de Vistas ("Mis vehículos" y "Agregar / editar vehículo").
- [x] `docs/design.md` → Layout, detalle del vehículo: "el apodo grande" pasa a "el nombre del vehículo grande".
- [x] `docs/testing.md` → Prueba 1, paso 2, y la frase del README sobre el texto que escribe el usuario ("apodos, talleres, notas").
- [x] `src/features/vehicles/VehicleFields.tsx`: la etiqueta del campo pasa a "Nombre del vehículo". La pista se mantiene: "Opcional. Por ejemplo, La camioneta."
- [x] Actualizar los tests que buscan el campo por su etiqueta: `VehicleFormPage.test.tsx` y `EditVehicleForm.test.tsx`.
- [x] Buscar "apodo" en `src/`, `docs/` y el README (`grep -rni apodo src docs README.md`) para que no quede ninguno. Los tickets ya terminados (DEV-ST-11, 12 y 14) no se tocan: son el registro de lo que se hizo.

## Criterios de aceptación

- Los formularios "Agregar vehículo" y "Editar vehículo" muestran el campo "Nombre del vehículo", con su label asociado.
- Los vehículos que ya tenían un apodo guardado lo siguen mostrando igual: no se pierde ningún dato y no hace falta migrar.
- La palabra "apodo" no aparece en la interfaz, en `docs/` ni en el README.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
