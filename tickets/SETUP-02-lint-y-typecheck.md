---
id: SETUP-02
title: Configurar ESLint y el chequeo de tipos
assignee: Llamyta
status: TODO
---

## Descripción

Dejar listos los comandos `pnpm lint` y `pnpm typecheck` que pide `CLAUDE.md`. Ambos deben pasar antes de dar cualquier tarea por terminada.

Depende de: SETUP-01.

## Tareas

- [ ] Revisar la configuración de ESLint que trae la plantilla de Vite (TypeScript + React Hooks).
- [ ] Activar la regla que prohíbe `any` (`@typescript-eslint/no-explicit-any` como error), según las convenciones de `CLAUDE.md`.
- [ ] Activar `@typescript-eslint/no-non-null-assertion` (evitar `!`, `CLAUDE.md` → TypeScript).
- [ ] Exigir tipos de retorno explícitos en las funciones exportadas de `src/domain/` y `src/storage/` (`@typescript-eslint/explicit-module-boundary-types`, solo para esas carpetas).
- [ ] Confirmar que las reglas de imports sin usar y de hooks de React estén activas.
- [ ] Agregar el script `lint` en `package.json`.
- [ ] Agregar el script `typecheck` (`tsc --noEmit`, o el equivalente para la configuración de TypeScript de la plantilla).

## Criterios de aceptación

- `pnpm lint` y `pnpm typecheck` pasan sobre el proyecto recién creado.
- Un archivo con `any` o con `!` hace fallar `pnpm lint`.
- Las reglas usan solo typescript-eslint y los plugins que trae la plantilla; no se agregan librerías sin preguntar antes.
