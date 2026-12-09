---
id: SETUP-06
title: Configurar React Router con las rutas y el layout base
assignee: Llamyta
status: TODO
---

## Descripción

Configurar React Router con las ocho rutas de `docs/architecture.md` → Vistas y rutas. Cada ruta muestra por ahora una página vacía con su título, para construir las vistas después sobre una navegación que ya funciona. El layout y el encabezado siguen `docs/design.md` (usar también la skill `frontend-design`).

Depende de: SETUP-03 y SETUP-05.

## Tareas

- [ ] Instalar React Router.
- [ ] Crear `app/routes.tsx` con las ocho rutas. El parámetro opcional `?task=` de "Registrar mantenimiento" no es parte de la ruta: la página lo leerá con `useSearchParams`.
- [ ] Crear `app/Layout.tsx` con un encabezado con navegación (Mis vehículos, Notificaciones) y un espacio para el contador de notificaciones (RF-22), todavía sin datos. Usar HTML semántico (`header`, `nav`, `main`).
- [ ] Crear `app/providers.tsx` con el Router. El `StoreProvider` se agrega cuando exista `state/`.
- [ ] Crear `app/ErrorBoundary.tsx` y envolver la app con él, con una pantalla de respaldo amigable en español (`CLAUDE.md` → Manejo de errores).
- [ ] Crear las páginas vacías en cada feature y exportarlas desde su `index.ts`.
- [ ] Crear `app/NotFoundPage.tsx` para rutas que no existen (ruta `*`).

## Criterios de aceptación

- Se puede navegar a las ocho rutas y cada una muestra su título en español; una ruta inexistente muestra la página de "no encontrado".
- El encabezado aparece en todas las vistas.
- Un error lanzado a propósito dentro de una página muestra la pantalla de respaldo en lugar de una pantalla en blanco.
- El layout es mobile first y se ve bien en celular y en computadora (RNF-04), con los colores, la tipografía y la alineación de `docs/design.md`.
- Los textos de la pantalla de error y de "no encontrado" siguen `docs/design.md` → Textos: dicen qué pasó y qué hacer, sin disculpas.
- La navegación se puede usar con teclado, con foco visible, y los enlaces miden al menos 44×44 px.
- `pnpm lint`, `pnpm typecheck` y `pnpm build` pasan.
