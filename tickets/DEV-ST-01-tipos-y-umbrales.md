---
id: DEV-ST-01
title: Definir los tipos del dominio y los umbrales
assignee: -
status: DONE
---

## Descripción

Crear los tipos del modelo de datos y los umbrales de los estados, que usan todas las capas. Es la base de `domain/` (`docs/architecture.md` → Estructura de carpetas y `docs/data-model.md`).

Depende de: SETUP-05.

## Tareas

- [x] Crear `domain/types.ts` con los tipos del catálogo (`Task`, `PlanItem`, `PlanOverride`, `Brand`, `Model`, `Catalog`), de los datos del usuario (`Vehicle`, `ServiceRecord`, `UserData`) y de los datos calculados (`TaskDue` con `lastService`, `dueKm`, `dueDate`, `remainingKm`, `remainingDays`, `consumed` y `status`), según `docs/data-model.md`.
- [x] Definir el estado como unión de literales: `'overdue' | 'urgent' | 'upcoming' | 'done' | 'none'` (`CLAUDE.md` → TypeScript).
- [x] Crear `domain/config.ts` con los umbrales: 500 km y 15 días para urgente, 2.000 km y 45 días para próximo (`docs/requirements.md` → Estados de las notificaciones).
- [x] Las fechas se tipan como strings `YYYY-MM-DD` y los montos como centavos enteros (`costCents`).

## Criterios de aceptación

- Los tipos coinciden campo por campo con `docs/data-model.md`, incluidos los opcionales (`nickname`, `plate`, `notes`).
- Los umbrales solo existen en `domain/config.ts`.
- `domain/` no importa React ni `storage/` ni `state/` (lo comprueba `pnpm lint`).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
