---
id: DEV-ST-09
title: Crear el store de la app
assignee: -
status: TODO
---

## Descripción

Crear el contexto de React con los datos del usuario y el hook `useStore`. El store ejecuta las operaciones de `domain/`, persiste el resultado con `storage/` y avisa si no se pudo guardar (`docs/architecture.md` → Flujo de datos).

Depende de: DEV-ST-05, DEV-ST-07, DEV-ST-08 y DEV-ST-10.

## Tareas

- [ ] Crear `state/StoreProvider.tsx`: carga los datos con `loadData` al iniciar y expone vehículos, registros y acciones.
- [ ] Crear `state/useStore.ts` y exportarlos desde `state/index.ts`.
- [ ] Cada acción llama a la operación de `domain/operations.ts`, reemplaza el estado y lo guarda con `saveData`. Si guardar falla, el estado se mantiene en memoria y se muestra el error (RNF-08): "No se pudo guardar: el almacenamiento del navegador está lleno" (`docs/design.md` → Textos).
- [ ] Exponer la fecha de hoy (fecha local del navegador) para pasarla a `domain/`. Se vuelve a leer cuando la app vuelve a estar visible, para que los estados por tiempo cambien con el paso de los días (`docs/requirements.md` → Recalcular).
- [ ] Generar los ids nuevos con `crypto.randomUUID()` (`docs/data-model.md`) y pasarlos a las operaciones.
- [ ] Montar el `StoreProvider` en `app/providers.tsx` (`docs/architecture.md` → Estructura de carpetas). `loadData` nunca lanza errores (RNF-03), así que el arranque no depende de la pantalla de error.
- [ ] Reemplazar el contador fijo del encabezado por el real (RF-22) y pasar `NotificationBadge` al mapeo único de estados de `shared/ui` (DEV-ST-10).

## Criterios de aceptación

- Los componentes leen y cambian los datos solo con `useStore`.
- Al recargar la página, los datos siguen ahí (RNF-02).
- Si el `localStorage` está lleno, la app muestra el error y los cambios se ven hasta recargar.
- El contador del encabezado muestra vencidas más urgentes y se actualiza al cambiar los datos.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
