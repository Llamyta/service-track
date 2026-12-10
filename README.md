# ServiceTrack

Página web personal para llevar el mantenimiento de tus vehículos. Registras cada vehículo con su marca, modelo, año y kilometraje, y la app calcula qué mantenimientos le tocan según el plan del modelo, guarda el historial de lo que se hizo (fecha, km, costo y taller) y muestra avisos con colores según la urgencia.

Es un MVP sin backend, sin base de datos y sin cuentas de usuario.

## Problema y usuario

**Usuario:** el dueño de uno o varios vehículos particulares que no lleva un control formal del mantenimiento. No es mecánico ni administra una flota.

**Problema:** hoy el mantenimiento se recuerda con el sticker del parabrisas, la libreta de la guantera, la memoria o lo que diga el taller. Cada tarea tiene su propio intervalo en km, en meses o en ambos (aceite cada 5.000 km o 6 meses, refrigerante cada 2 años...), y con más de un vehículo es fácil perder la cuenta. La consecuencia es que los mantenimientos se pasan de fecha, el vehículo se desgasta más, las reparaciones salen más caras y no queda registro de cuánto se gastó ni dónde.

**Tarea principal:** registrar un vehículo, ver qué mantenimiento le toca y cuánto falta, y registrar el mantenimiento cuando se hace para que el vencimiento se recalcule.

## Flujo principal

1. **Mis vehículos** → "Agregar vehículo": elegir marca, modelo y año del catálogo e ingresar el km actual.
2. **Detalle del vehículo**: la app muestra cada tarea del plan con el km y la fecha en que toca, lo que falta y su estado por color y texto (Vencido, Urgente, Próximo, Al día).
3. **Registrar mantenimiento** desde una tarea: fecha, km, costo, taller y tareas hechas. Al guardar, la tarea pasa a "Al día", su próximo vencimiento se calcula desde ese registro y el km del vehículo se actualiza si el registro tiene más.
4. **Historial**: lista de visitas al taller con el total gastado.
5. **Notificaciones**: todas las tareas de todos los vehículos, con filtros por estado y por vehículo. El header muestra un contador con las vencidas y urgentes.

En cualquier vista se puede cambiar entre el **tema claro y el oscuro** con el control de luna y sol del header (en celular, dentro del menú). Por defecto se usa el tema claro, y la elección queda guardada en el navegador.

## Arquitectura

ServiceTrack es una aplicación de una sola página (SPA) que corre entera en el navegador. No hay servidor de aplicación: el hosting solo entrega archivos estáticos.

```mermaid
flowchart LR
    subgraph Hosting["Hosting estático (dist/)"]
        HTML["index.html"]
        JS["JS + CSS del build<br/>(incluye maintenance.json)"]
    end

    subgraph Navegador
        UI["Interfaz React<br/>(features/ y app/)"]
        STATE["Store en memoria<br/>(state/ · useStore)"]
        DOMAIN["Reglas de negocio<br/>(domain/: vencimientos,<br/>estados, validaciones)"]
        STORAGE["storage/<br/>loadData · saveData"]
        LS[("localStorage<br/>service-track:data")]
    end

    HTML -- "(1) el navegador pide la página" --> UI
    JS -- "(2) carga el código y el catálogo" --> DOMAIN
    STORAGE -- "(3) lee y valida los datos guardados" --> STATE
    LS <--> STORAGE
    UI -- "(4) acción del usuario" --> STATE
    STATE -- "(5) valida y aplica la regla" --> DOMAIN
    STATE -- "(6) guarda el nuevo estado" --> STORAGE
    DOMAIN -- "(7) vencimientos y estados calculados" --> UI
```

1. **Cómo se carga la interfaz:** el navegador descarga `index.html` y el JavaScript y el CSS que genera `pnpm build`. React Router decide qué vista mostrar según la URL, sin volver a pedir páginas al servidor.
2. **De dónde vienen los datos:**
   - El **catálogo** (marcas, modelos, años y plan de mantenimiento) es el archivo `src/data/maintenance.json`, que viene incluido en el build. Es de solo lectura y se valida con Zod al cargarlo.
   - Los **datos del usuario** (vehículos e historial) se leen del `localStorage` al abrir la app. Si están vacíos, la app arranca vacía; si están corruptos, guarda una copia aparte y arranca vacía sin romperse.
3. **Dónde se guardan los cambios:** cada acción (agregar un vehículo, registrar un mantenimiento) pasa por `domain/`, que valida los datos y devuelve el nuevo estado. `state/` lo guarda en memoria y lo escribe en el `localStorage` con `storage/`. Si el navegador no deja guardar (por ejemplo, porque el almacenamiento está lleno), la app avisa con un mensaje.
4. **Lo que no se guarda:** los vencimientos, los estados y las notificaciones se calculan cada vez a partir de los datos, el catálogo y la fecha de hoy.

El detalle de capas y reglas de dependencia está en [docs/architecture.md](docs/architecture.md).

### Qué haría un backend

Hoy no hace falta porque cada persona usa la app en su propio dispositivo. Si la app agregara cuentas de usuario o datos compartidos (por ejemplo, una familia o una empresa con varios autos), un backend se encargaría de:

- **Autenticación y autorización:** crear cuentas, iniciar sesión y asegurar que cada usuario vea solo sus vehículos o los que comparte con otros.
- **Base de datos central:** guardar vehículos e historial en el servidor para tenerlos en cualquier dispositivo y no perderlos al borrar el navegador. Reemplazaría al `localStorage` en `storage/`.
- **Validación en el servidor:** volver a validar cada dato recibido, porque el navegador no es confiable. Las reglas de `domain/` son TypeScript puro y se podrían reutilizar ahí ([ADR 006](docs/decisions/006-dominio-puro.md)).
- **Catálogo administrable:** servir el plan de mantenimiento desde una API en lugar de editar el JSON a mano.
- **Notificaciones reales:** avisar por correo o push cuando una tarea está por vencer, aunque la app esté cerrada.
- **Concurrencia y respaldos:** resolver ediciones simultáneas de varias personas y hacer copias de seguridad.

## Tus datos se quedan en tu navegador

Los vehículos y el historial se guardan solo en el `localStorage` del navegador donde usas la app ([ADR 001](docs/decisions/001-sin-backend-localstorage.md)). No se envían a ningún servidor. Por eso:

- Si cambias de navegador o de dispositivo, no vas a ver tus datos.
- Si borras los datos del navegador, se pierden.
- El `localStorage` no está cifrado: cualquiera con acceso a ese navegador puede leerlo. No guardes información sensible en las notas.

El texto que escribes (nombres de vehículos, talleres, notas) se muestra siempre como texto: React lo escapa y la app no usa `dangerouslySetInnerHTML`, así que no se puede inyectar HTML ni scripts.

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
| [docs/ai-log.md](docs/ai-log.md) | Registro de uso de IA: prompts, propuestas, decisiones y verificación |
| [docs/testing.md](docs/testing.md) | Pruebas del flujo principal: caso correcto, entrada inválida y teclado |
| [docs/informe-final.md](docs/informe-final.md) | Informe final del proyecto |
| [tickets/](tickets/) | Tickets de trabajo y flujo de ramas ([tickets/README.md](tickets/README.md)) |
| [CLAUDE.md](CLAUDE.md) | Convenciones de código y reglas del proyecto |

## Despliegue

`pnpm build` genera un sitio estático en `dist/`, sin variables de entorno. Las rutas son URLs normales (`/vehicles/:id`), así que el hosting tiene que devolver `index.html` para cualquier ruta. Netlify y Vercel lo permiten con una regla de reescritura; GitHub Pages no lo permite de forma nativa. Más detalle en [docs/architecture.md](docs/architecture.md) → Despliegue.

Abrir `dist/index.html` con doble clic no funciona: el navegador bloquea los módulos de JavaScript que se cargan desde `file://`. Para probar el build en tu computadora, usa `pnpm preview`.
