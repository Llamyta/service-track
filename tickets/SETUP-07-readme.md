---
id: SETUP-07
title: Escribir el README del proyecto
assignee: Llamyta
status: DONE
---

## Descripción

El repo es público y no tiene README. Agregar uno que explique qué es ServiceTrack, cómo correrlo y dónde está la documentación.

Depende de: SETUP-01, SETUP-02 y SETUP-04 (para documentar los comandos reales).

## Tareas

- [x] Describir la app en pocas líneas (a partir de `docs/requirements.md` → Descripción general).
- [x] Listar los requisitos (Node y pnpm) y los comandos de `CLAUDE.md` → Comandos.
- [x] Enlazar `docs/requirements.md`, `docs/architecture.md`, `docs/data-model.md`, `docs/decisions/` y `tickets/`.
- [x] Aclarar que los datos se guardan solo en el navegador ([ADR 001](../docs/decisions/001-sin-backend-localstorage.md)).

## Criterios de aceptación

- Siguiendo solo el README, alguien que clona el repo puede instalar, correr la app y ejecutar los tests.
- Los comandos del README coinciden con los scripts de `package.json`.
