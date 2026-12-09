---
id: DEV-ST-10
title: Crear la UI compartida y el formato de números
assignee: -
status: DONE
---

## Descripción

Crear los componentes reutilizables y las utilidades de formato que usarán todas las pantallas, siguiendo `docs/design.md` (usar también la skill `frontend-design`).

Depende de: DEV-ST-01.

## Tareas

- [x] Crear `shared/format.ts` con el formato `es-BO` de km (45.000 km), montos en Bs a partir de centavos (Bs 350,00) y fechas (RNF-06), con `Intl.NumberFormat` e `Intl.DateTimeFormat`.
- [x] Crear el mapeo único de estados en `shared/ui`: color, fondo suave y texto de cada estado ("Vencido", "Urgente", "Próximo", "Al día", "Sin registro"). Es el único lugar con las clases de los colores de estado.
- [x] Crear `StatusBadge` (píldora con el texto del estado sobre su fondo suave) y la barra lateral de estado de las tarjetas ("Próximo" usa `status-upcoming-accent`), siempre con texto (RNF-05).
- [x] Crear los componentes de tarjeta, botón principal y secundario, campos de formulario con label y error, diálogo de confirmación y estado vacío.
- [x] Crear los íconos de las tareas del plan y el de "Otro" como SVG (`docs/design.md` → Íconos).
- [x] Escribir tests de `shared/format.ts`.

## Criterios de aceptación

- `formatKm(45000)` da "45.000 km" y `formatBs(35000)` da "Bs 350,00".
- Ningún componente fuera del mapeo escribe las clases de los colores de estado.
- Los campos tienen label asociado, foco visible y áreas táctiles de al menos 44×44 px.
- El diálogo de confirmación se puede usar con teclado y se cierra con Esc.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
