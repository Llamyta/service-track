# ServiceTrack

Página web personal para llevar el mantenimiento de vehículos. El usuario registra sus vehículos (marca, modelo, año, km), la app calcula qué mantenimientos le tocan, guarda el historial de lo que se hizo y muestra notificaciones por color según la urgencia.

Es un MVP: sin backend, sin base de datos, sin login.

## Antes de implementar

1. Lee `docs/requirements.md`: es la fuente de verdad de qué hace la app.
2. Lee `docs/architecture.md` y `docs/data-model.md` antes de crear archivos o tipos nuevos.
3. Revisa `docs/decisions/` antes de proponer cambios de stack o de enfoque: esas decisiones ya están tomadas.
4. Para tareas que tocan más de un módulo, propón un plan y espera aprobación antes de escribir código.

Si un requerimiento no está claro o contradice los docs, pregunta. No inventes reglas de negocio.

## Stack

- Vite + React + TypeScript (modo `strict`)
- React Router para la navegación entre vistas
- Tailwind CSS para estilos
- Vitest + React Testing Library para tests
- pnpm como gestor de paquetes

No agregues librerías nuevas sin preguntar antes.

## Comandos

```bash
pnpm install      # instalar dependencias
pnpm dev          # servidor de desarrollo
pnpm build        # build de producción (sitio estático)
pnpm test         # tests en modo watch
pnpm test:run     # tests una sola vez
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
```

Antes de dar una tarea por terminada: `pnpm typecheck`, `pnpm lint` y `pnpm test:run` deben pasar.

## Estructura

```
src/
├── data/          catálogo de solo lectura (maintenance.json)
├── domain/        lógica de negocio pura: vencimientos, estados, validaciones, operaciones
├── storage/       lectura/escritura del localStorage y migraciones (sin React)
├── state/         contexto de React con los datos del usuario y hook useStore
├── features/
│   ├── vehicles/       lista, alta/edición y detalle de vehículos
│   ├── history/        registro e historial de mantenimientos
│   └── notifications/  vista de notificaciones y contador del header
├── shared/        componentes de UI reutilizables y utilidades de formato
└── app/           rutas, layout y providers
```

Detalle y reglas de dependencia en `docs/architecture.md`.

## Reglas de arquitectura

- `domain/` es TypeScript puro: no importa React, ni `storage/`, ni `state/`, ni accede a `localStorage`. No llama a `Date.now()` ni a `new Date()` sin argumentos: la fecha actual entra como parámetro. Solo `domain/catalog.ts` importa `data/maintenance.json`.
- Las reglas de negocio (validaciones, actualizar el km del vehículo al registrar un mantenimiento) viven en `domain/` (`validation.ts` y `operations.ts`), no en `storage/` ni en `state/`.
- Solo `storage/` toca `localStorage`. Los componentes nunca lo leen ni lo escriben: usan `useStore` de `state/`.
- Las notificaciones y los vencimientos se calculan, no se guardan.
- El catálogo (`data/maintenance.json`) es de solo lectura en tiempo de ejecución.
- Cada feature expone lo necesario desde su `index.ts`; no importes archivos internos de otra feature.

## Convenciones

- Código, nombres de archivos, tipos y variables en inglés. Textos de la UI en español.
- Componentes en PascalCase (`VehicleCard.tsx`), resto de archivos en camelCase (`dueDates.ts`).
- Componentes funcionales con hooks. Sin `any`; si un tipo no se conoce, usa `unknown` y valídalo.
- Montos en bolivianos (Bs) y números con formato `es-BO` (45.000 km, Bs 350,00). Usa las utilidades de `shared/format`.
- Las fechas son strings `YYYY-MM-DD` de calendario local. Nunca uses `new Date("YYYY-MM-DD")` (se interpreta en UTC); ver `docs/data-model.md`.
- Los colores de estado siempre van acompañados de texto o ícono (accesibilidad).

## Tests

- Todo lo de `domain/` lleva tests unitarios. Escribe primero los tests a partir de los ejemplos de `docs/requirements.md`.
- `storage/` se testea con un `localStorage` simulado, incluido el caso de datos vacíos o corruptos.
- Tests de componentes solo para flujos clave (registrar vehículo, registrar mantenimiento, filtros de notificaciones).

## Qué no hacer

- No agregar backend, API, base de datos ni autenticación.
- No guardar en `localStorage` datos calculados (estados, vencimientos, notificaciones).
- No cambiar los umbrales ni los intervalos fuera de `domain/config.ts` y `data/maintenance.json`.
- No modificar `docs/requirements.md` sin que se pida; si el código necesita algo que no está ahí, pregunta.

## Git

- Commits pequeños, uno por tarea, en inglés y en imperativo: `Add due date calculation for time-based tasks`.
- Si cambia un requerimiento, se actualiza primero `docs/` y después el código.
