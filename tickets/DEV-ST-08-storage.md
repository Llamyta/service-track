---
id: DEV-ST-08
title: Leer y guardar los datos en el localStorage
assignee: -
status: DONE
---

## Descripción

Crear la capa `storage/`, la única que toca el `localStorage`: carga validada, migraciones, copia de datos corruptos y manejo de errores al guardar (`docs/data-model.md` → Datos del usuario y Versionado, RNF-02, RNF-03 y RNF-08).

Depende de: DEV-ST-06.

## Tareas

- [x] Escribir primero los tests con un `localStorage` simulado.
- [x] Crear `storage/storage.ts` con `loadData` y `saveData` sobre la clave `service-track:data`.
- [x] `loadData` valida con los esquemas de estructura de `domain/validation.ts`. Si no hay datos, devuelve un estado vacío.
- [x] Si los datos están corruptos, guarda el texto original en `service-track:data:corrupt`, registra una advertencia y devuelve un estado vacío (RNF-03).
- [x] `saveData` captura el error si no se puede escribir (cuota llena, modo privado) y lo informa sin perder el estado en memoria (RNF-08).
- [x] Crear `storage/migrations.ts`, que lleva los datos de versiones anteriores a la actual (por ahora, la versión 1).
- [x] Eliminar `src/example.test.ts`, que ya no hace falta porque `domain/` y `storage/` tienen tests reales.

## Criterios de aceptación

- Con el `localStorage` vacío, la app arranca sin vehículos.
- Con JSON inválido o datos que no cumplen el esquema, se guarda la copia en `service-track:data:corrupt` y se arranca vacía.
- Si `setItem` lanza un error, `saveData` lo devuelve en lugar de romper.
- Los datos guardados y vueltos a leer son iguales.
- Solo se guardan vehículos y registros: nunca estados, vencimientos ni notificaciones.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
