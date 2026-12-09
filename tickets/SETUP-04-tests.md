---
id: SETUP-04
title: Configurar Vitest y React Testing Library
assignee: Llamyta
status: DONE
---

## Descripción

Preparar el entorno de tests con Vitest y React Testing Library (`CLAUDE.md` → Stack y Tests). `domain/` se testea con tests unitarios, `storage/` con un `localStorage` simulado y los flujos clave con tests de componentes.

Depende de: SETUP-01.

## Tareas

- [x] Instalar Vitest, React Testing Library y jsdom como entorno DOM para los tests de componentes y de `storage/` (jsdom es parte del stack de tests, no una librería nueva de la app).
- [x] Configurar Vitest en la configuración de Vite.
- [x] Agregar los scripts `test` (modo watch) y `test:run` (una sola vez).
- [x] Escribir un test de ejemplo para una función pura y otro para un componente, para comprobar que los dos tipos funcionan. Los tests usan fechas fijas y nombres que describen el comportamiento (`CLAUDE.md` → Tests).

## Criterios de aceptación

- `pnpm test:run` ejecuta los tests de ejemplo y pasan.
- En los tests se puede usar `localStorage`.
- `pnpm lint` y `pnpm typecheck` siguen pasando con los archivos de test.
