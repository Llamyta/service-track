---
id: SETUP-05
title: Crear la estructura de carpetas y las reglas entre capas
assignee: Llamyta
status: TODO
---

## Descripción

Crear las carpetas de `src/` definidas en `docs/architecture.md` → Estructura de carpetas, y hacer que ESLint impida las importaciones que la tabla "Capas y dependencias" no permite. Así las reglas de arquitectura se comprueban solas y no dependen de acordarse.

Depende de: SETUP-02.

## Tareas

- [ ] Crear `src/app/`, `src/data/`, `src/domain/`, `src/storage/`, `src/state/`, `src/features/` (`vehicles/`, `history/`, `notifications/`) y `src/shared/` (`ui/`).
- [ ] Crear un `index.ts` vacío en cada feature y en `state/`.
- [ ] Configurar `no-restricted-imports` (la versión de typescript-eslint, sin librerías nuevas) para que cada capa solo pueda importar de las capas que permite la tabla de `docs/architecture.md`. Para `shared/`, que solo puede importar tipos de `domain/`, usar `allowTypeImports`.
- [ ] Prohibir que `domain/` importe React; sí puede importar Zod y date-fns.
- [ ] Prohibir que una feature importe archivos internos de otra (solo desde su `index.ts`).

## Criterios de aceptación

- La estructura de `src/` coincide con `docs/architecture.md`.
- Un import de `storage/` desde `features/`, o de React desde `domain/`, hace fallar `pnpm lint`.
- `pnpm lint`, `pnpm typecheck` y `pnpm build` pasan.
