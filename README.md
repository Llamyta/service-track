# ServiceTrack

Página web personal para llevar el mantenimiento de tus vehículos. Registras cada vehículo con su marca, modelo, año y kilometraje, y la app calcula qué mantenimientos le tocan según el plan del modelo, guarda el historial de lo que se hizo (fecha, km, costo y taller) y muestra avisos con colores según la urgencia.

Es un MVP sin backend, sin base de datos y sin cuentas de usuario.

## Tus datos se quedan en tu navegador

Los vehículos y el historial se guardan solo en el `localStorage` del navegador donde usas la app ([ADR 001](docs/decisions/001-sin-backend-localstorage.md)). No se envían a ningún servidor. Por eso:

- Si cambias de navegador o de dispositivo, no vas a ver tus datos.
- Si borras los datos del navegador, se pierden.

## Requisitos

- **Node.js** 22 (22.22.2 o superior), 24 (24.15 o superior) o 26 en adelante. Recomendado: la versión LTS más reciente. Las versiones 23 y 25 no están soportadas.
- **pnpm** 12. El proyecto fija la versión exacta en el campo `packageManager` de `package.json`. La forma más simple de usarla:

  ```bash
  corepack enable   # incluido con Node 22 y 24
  ```

  Si tu versión de Node no trae Corepack, instala pnpm con `npm install -g pnpm@12`.

## Cómo empezar

```bash
git clone https://github.com/Llamyta/service-track.git
cd service-track
pnpm install
pnpm dev
```

`pnpm dev` muestra en la terminal la dirección local donde se abre la app (por defecto, http://localhost:5173).

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm install` | Instala las dependencias |
| `pnpm dev` | Levanta el servidor de desarrollo |
| `pnpm build` | Revisa los tipos y genera el sitio estático en `dist/` |
| `pnpm preview` | Sirve localmente el build de `dist/` |
| `pnpm test` | Corre los tests en modo watch |
| `pnpm test:run` | Corre los tests una sola vez |
| `pnpm lint` | Revisa el código con ESLint, incluidas las reglas entre capas |
| `pnpm typecheck` | Revisa los tipos con TypeScript (`tsc -b`) |

Antes de hacer commit, `pnpm typecheck`, `pnpm lint` y `pnpm test:run` tienen que pasar.

## Stack

Vite, React y TypeScript (modo `strict`), React Router, Tailwind CSS, Vitest con React Testing Library, Zod, React Hook Form y date-fns. Los motivos de cada elección están en [docs/architecture.md](docs/architecture.md).

## Documentación

| Documento | Contenido |
| --- | --- |
| [docs/requirements.md](docs/requirements.md) | Qué hace la app: requerimientos, reglas de negocio y plan de mantenimiento. Es la fuente de verdad |
| [docs/architecture.md](docs/architecture.md) | Capas, estructura de carpetas, rutas y flujo de datos |
| [docs/data-model.md](docs/data-model.md) | Tipos, formato del `localStorage` y validaciones |
| [docs/design.md](docs/design.md) | Dirección visual: colores, tipografía, layout y textos |
| [docs/decisions/](docs/decisions/) | Decisiones de arquitectura (ADR) ya tomadas |
| [tickets/](tickets/) | Tickets de trabajo y flujo de ramas ([tickets/README.md](tickets/README.md)) |
| [CLAUDE.md](CLAUDE.md) | Convenciones de código y reglas del proyecto |

## Despliegue

`pnpm build` genera un sitio estático en `dist/`, sin variables de entorno. Las rutas son URLs normales (`/vehicles/:id`), así que el hosting tiene que devolver `index.html` para cualquier ruta. Netlify y Vercel lo permiten con una regla de reescritura; GitHub Pages no lo permite de forma nativa. Más detalle en [docs/architecture.md](docs/architecture.md) → Despliegue.
