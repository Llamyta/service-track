---
id: DEV-ST-02
title: Crear el catálogo de mantenimientos y su carga validada
assignee: -
status: TODO
---

## Descripción

Crear el JSON del catálogo con el plan base y los 16 modelos iniciales, y `domain/catalog.ts`, que lo valida y calcula el plan efectivo de cada vehículo (RF-02 y RF-06, `docs/data-model.md` → Catálogo, [ADR 005](../docs/decisions/005-plan-base-unico.md)).

Depende de: DEV-ST-01.

## Tareas

- [ ] Instalar Zod (está en el stack).
- [ ] Crear `data/maintenance.json` con las 9 tareas y el `basePlan` de `docs/requirements.md` → Plan de mantenimiento base, y las 4 marcas con sus 4 modelos (`docs/requirements.md` → Catálogo inicial), cada uno con su rango `years` (desde el año en que se empezó a vender, mínimo 2000, hasta el año modelo más reciente).
- [ ] Crear `domain/catalog.ts`: valida el JSON con Zod al cargarlo (cada entrada del plan y cada override con `everyKm`, `everyMonths` o ambos, salvo `remove: true`). Es el único archivo que importa `data/`.
- [ ] Calcular el plan efectivo de un vehículo: `basePlan`, con los `planOverrides` del modelo aplicados (un override reemplaza por completo la entrada), menos las tareas de `disabledTaskIds` (RF-23).
- [ ] Si la marca o el modelo no existen en el catálogo, devolver el `basePlan` y marcar el modelo como no disponible, para que la UI muestre "Modelo no disponible".
- [ ] Exponer funciones para listar marcas, modelos de una marca y años de un modelo, y para obtener el nombre de una tarea (o su id si ya no existe).
- [ ] Escribir primero los tests: el JSON real cumple las reglas, overrides que cambian un intervalo o quitan una tarea, tareas desactivadas y modelo inexistente.

## Criterios de aceptación

- Un test verifica que `data/maintenance.json` cumple las reglas de `docs/data-model.md`.
- Un override `{ "task": "oil", "everyKm": 10000 }` deja el aceite solo por km.
- Una tarea en `disabledTaskIds` no aparece en el plan efectivo.
- Un vehículo con un modelo que no existe usa el `basePlan` sin romper.
- Agregar un modelo o cambiar un intervalo se hace editando solo el JSON (RNF-07).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
