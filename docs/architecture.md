# Arquitectura

ServiceTrack es una aplicación web estática (SPA) que corre solo en el navegador. No tiene servidor: el catálogo de mantenimientos viene en un JSON incluido en el build y los datos del usuario se guardan en el `localStorage`.

## Stack

| Capa | Tecnología | Motivo |
| --- | --- | --- |
| Build y dev server | Vite | Simple y rápido para una SPA sin backend ([ADR 002](decisions/002-vite-react-sin-nextjs.md)) |
| UI | React + TypeScript | Stack conocido por el equipo; tipos para el modelo de datos |
| Navegación | React Router | Seis vistas (ocho rutas, más la página de "no encontrado") con URLs propias |
| Estilos | Tailwind CSS | Rapidez para un MVP y colores de estado consistentes; la dirección visual está en [design.md](design.md) |
| Tests | Vitest + React Testing Library | Integrado con Vite |
| Validación | Zod | Valida en el borde los datos externos (`localStorage`, catálogo) y los formularios |
| Formularios | React Hook Form | Formularios con validación de Zod |
| Fechas | date-fns | Cálculos de fechas sin errores de zona horaria ni de fin de mes |
| Persistencia | `localStorage` | Sin backend ([ADR 001](decisions/001-sin-backend-localstorage.md)) |

## Capas y dependencias

| Capa | Puede importar de |
| --- | --- |
| `app/` | `features/`, `state/`, `shared/` |
| `features/` | `state/`, `domain/`, `shared/` |
| `state/` | `domain/`, `storage/` |
| `storage/` | `domain/` (tipos y esquemas de validación de `domain/validation.ts`) |
| `shared/` | `domain/` (solo tipos) |
| `domain/` | `data/` (solo desde `domain/catalog.ts`) |
| `data/` | nada |

Lo que no aparece en la tabla no se puede importar. Reglas:

- **`domain/`** es lógica pura y testeable ([ADR 006](decisions/006-dominio-puro.md)). Solo depende de sus propios tipos, del JSON de `data/` (que se importa únicamente desde `domain/catalog.ts`) y de las librerías puras Zod y date-fns.
- **`storage/`** es TypeScript sin React. Lee y escribe el `localStorage` y aplica migraciones. Usa los tipos y los esquemas de estructura de `domain/` para validar los datos al cargarlos, pero no contiene reglas de negocio.
- **`state/`** contiene el contexto de React con los datos del usuario. Ejecuta las operaciones de `domain/` y persiste el resultado con `storage/`.
- **`features/`** construye las pantallas con `state/`, `domain/` y `shared/`. No importa `storage/` directamente.
- **`shared/`** contiene UI reutilizable y utilidades de formato. Solo importa tipos de `domain/` (por ejemplo, el tipo de estado para los badges).
- **`app/`** arma las rutas, el layout y los providers.

## Estructura de carpetas

```
src/
├── app/
│   ├── routes.tsx          definición de rutas
│   ├── Layout.tsx          header con navegación y contador de notificaciones
│   ├── ErrorBoundary.tsx   captura errores de render y muestra una pantalla de respaldo
│   ├── ThemeToggle.tsx     control de tema (luna y sol) del encabezado y del menú (RF-24)
│   ├── NotFoundPage.tsx    página para rutas que no existen
│   └── providers.tsx       monta el Router y el StoreProvider
├── data/
│   └── maintenance.json    catálogo: tareas, plan base, marcas y modelos
├── domain/
│   ├── types.ts            tipos del modelo (Vehicle, ServiceRecord, Task, ...)
│   ├── config.ts           umbrales: 500/2.000 km y 15/45 días
│   ├── catalog.ts          carga y valida el JSON; plan efectivo de cada vehículo (modelo, overrides y tareas desactivadas)
│   ├── dueDates.ts         próximo vencimiento por km y por fecha
│   ├── status.ts           estado de cada tarea (vencido, urgente, próximo, realizado)
│   ├── notifications.ts    lista de notificaciones de todos los vehículos
│   ├── validation.ts       validaciones de vehículo y de registro de mantenimiento
│   ├── operations.ts       agregar, editar y eliminar vehículos y registros (devuelven el nuevo estado)
│   └── *.test.ts
├── storage/
│   ├── storage.ts          loadData / saveData sobre el localStorage
│   ├── migrations.ts       migraciones por versión del esquema
│   ├── theme.ts            loadTheme / saveTheme: la preferencia de tema, en su propia clave
│   └── storage.test.ts
├── state/
│   ├── StoreProvider.tsx   contexto con vehículos y registros
│   ├── useStore.ts         hook que expone los datos y las acciones
│   ├── useTheme.ts         tema actual (RF-24): la elección guardada o, si no hay, el claro; lo aplica en <html> y lo guarda al cambiarlo
│   ├── useToday.ts         fecha local de hoy; cambia a medianoche y al volver a la pestaña
│   ├── createId.ts         UUID de los vehículos y registros nuevos, también fuera de HTTPS
│   └── index.ts
├── features/
│   ├── vehicles/
│   │   ├── VehicleListPage.tsx
│   │   ├── VehicleFormPage.tsx
│   │   ├── VehicleDetailPage.tsx
│   │   └── index.ts
│   ├── history/
│   │   ├── ServiceFormPage.tsx
│   │   ├── VehicleHistoryPage.tsx
│   │   └── index.ts
│   └── notifications/
│       ├── NotificationsPage.tsx
│       ├── NotificationBadge.tsx
│       └── index.ts
└── shared/
    ├── ui/                 botones, tarjetas, badges de estado, diálogos de confirmación, tooltips
    └── format.ts           formato de km, Bs y fechas en es-BO
```

## Vistas y rutas

| Ruta | Vista |
| --- | --- |
| `/` | Mis vehículos |
| `/vehicles/new` | Agregar vehículo |
| `/vehicles/:id` | Detalle del vehículo |
| `/vehicles/:id/edit` | Editar vehículo |
| `/vehicles/:id/history` | Historial del vehículo (el detalle de cada registro se expande en la lista) |
| `/vehicles/:id/services/new?task=:taskId` | Registrar mantenimiento (`task` es opcional: con él, la tarea viene marcada; sin él, el formulario abre sin tareas marcadas) |
| `/vehicles/:id/services/:serviceId/edit` | Editar registro |
| `/notifications` | Notificaciones |
| `*` | Página no encontrada |

## Flujo de datos

1. Al iniciar, `StoreProvider` llama a `storage/loadData`, que lee el `localStorage` y aplica migraciones si la versión es vieja. Si los datos están vacíos, arranca con un estado vacío. Si están corruptos, primero guarda una copia del texto original en `service-track:data:corrupt` y después arranca vacío.
2. El estado (vehículos y registros) vive en el contexto de `state/` y se expone con el hook `useStore`.
3. Cada acción (agregar vehículo, registrar mantenimiento, etc.) llama a una operación de `domain/operations`. La operación valida con `domain/validation`, aplica las reglas (por ejemplo, actualizar el km del vehículo) y devuelve el nuevo estado o los errores. `state/` reemplaza el estado y lo persiste con `storage/saveData`. Si guardar falla, `state/` conserva el estado en memoria y muestra un error (RNF-08).
4. El tema (RF-24) va aparte de los datos del usuario. El hook `useTheme` (en `state/`) lee la elección con `storage/loadTheme`, la aplica como atributo `data-theme` en `<html>` y la guarda con `storage/saveTheme` cuando el usuario la cambia. No usa un contexto: el tema vive en el navegador (la clave guardada) y el hook lo lee con `useSyncExternalStore`, así el botón del encabezado y el del menú del celular muestran siempre el mismo. Cada token de color de `src/index.css` tiene su valor claro y su valor oscuro con `light-dark()`, y `color-scheme` elige cuál: claro por defecto, oscuro solo con `data-theme="dark"`.
5. Las vistas calculan lo que muestran llamando a `domain/` con el estado, el catálogo y la fecha actual: vencimientos, estados y notificaciones. Nada de eso se guarda.

## Lógica de negocio principal

El detalle de las reglas está en `docs/requirements.md`. Resumen:

- Cada tarea tiene intervalo en km, en meses o en ambos, y vence con lo que ocurra primero ([ADR 004](decisions/004-vencimiento-km-o-tiempo.md)).
- El próximo vencimiento se calcula desde el último registro de esa tarea. Si no hay registro: por km, el primer múltiplo del intervalo mayor que el km con que se registró el vehículo (`initialKm`); por tiempo, desde la fecha en que el vehículo se registró en la app (`createdAt`).
- Estados, evaluados en orden: vencido, urgente (≤ 500 km o ≤ 15 días), próximo (≤ 2.000 km o ≤ 45 días) y realizado (tiene al menos un registro). Si vence por km y por tiempo, toma el más urgente.
- Los mantenimientos de tipo "Otro" aparecen en el historial, pero no generan notificaciones ni cambian el estado de ninguna tarea.

## Despliegue

`pnpm build` genera un sitio estático en `dist/`. No hay variables de entorno ni secretos.

Las rutas son URLs normales (`/vehicles/:id`), no con `#`. Por eso el hosting tiene que devolver `index.html` para cualquier ruta; si no, abrir o recargar una URL interna da error 404. Netlify y Vercel lo permiten con una regla de reescritura. GitHub Pages no lo permite de forma nativa, así que no se recomienda para esta app.
