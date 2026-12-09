---
id: SETUP-01
title: Inicializar el proyecto con Vite, React y TypeScript
assignee: Llamyta
status: TODO
---

## Descripción

Crear la base de la aplicación con Vite + React + TypeScript, usando pnpm como gestor de paquetes ([ADR 002](../docs/decisions/002-vite-react-sin-nextjs.md), `CLAUDE.md` → Stack). TypeScript debe estar en modo `strict`.

## Tareas

- [ ] Crear el proyecto con la plantilla `react-ts` de Vite en la raíz del repo, sin borrar `CLAUDE.md`, `docs/` ni `tickets/`.
- [ ] Verificar que `tsconfig` tenga `"strict": true`.
- [ ] Cambiar el título de `index.html` a "ServiceTrack" y poner `lang="es"`.
- [ ] Quitar el contenido de ejemplo de la plantilla (logos, contador, estilos de demo).
- [ ] Confirmar que `.gitignore` ignora `node_modules/` y `dist/`.
- [ ] Commitear `pnpm-lock.yaml`.

## Criterios de aceptación

- `pnpm install`, `pnpm dev` y `pnpm build` funcionan sin errores.
- `pnpm build` genera un sitio estático en `dist/`.
- La app muestra una página vacía con el título "ServiceTrack".
