# ServiceTrack

Página web personal para llevar el mantenimiento de vehículos. El usuario registra sus vehículos (marca, modelo, año, km), la app calcula qué mantenimientos le tocan, guarda el historial de lo que se hizo y muestra notificaciones por color según la urgencia.

Es un MVP: sin backend, sin base de datos, sin login.

## Antes de implementar

1. Lee `docs/requirements.md`: es la fuente de verdad de qué hace la app.
2. Lee `docs/architecture.md` y `docs/data-model.md` antes de crear archivos o tipos nuevos, y `docs/design.md` antes de crear o cambiar cualquier interfaz.
3. Revisa `docs/decisions/` antes de proponer cambios de stack o de enfoque: esas decisiones ya están tomadas.
4. Para tareas que tocan más de un módulo, propón un plan y espera aprobación antes de escribir código.

Si un requerimiento no está claro o contradice los docs, pregunta. No inventes reglas de negocio.

## Stack

- Vite + React + TypeScript (modo `strict`)
- React Router para la navegación entre vistas
- Tailwind CSS para estilos
- Vitest + React Testing Library para tests
- Zod para validar datos externos y esquemas de formularios
- React Hook Form para formularios
- date-fns para cálculos con fechas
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
- Montos en bolivianos (Bs) y números con formato `es-BO` (45.000 km, Bs 350,00). Usa las utilidades de `shared/format`. Los montos se guardan y se suman en centavos (enteros); se convierten a Bs solo para mostrarlos o al leer el formulario.
- Las fechas son strings `YYYY-MM-DD` de calendario local. Nunca uses `new Date("YYYY-MM-DD")` (se interpreta en UTC); ver `docs/data-model.md`.
- Los colores de estado siempre van acompañados de texto o ícono (accesibilidad).

### Patrones generales

- Usa **componentes funcionales** con hooks (nada de componentes de clase).
- Mantén los archivos pequeños y enfocados: divide los componentes grandes en archivos más chicos (~150 líneas como límite orientativo).
- Un componente por archivo; el nombre del archivo coincide con el del componente.
- Documenta la lógica compleja con comentarios claros: explica el *porqué*, no el *qué*.
- Maneja los errores de forma explícita y con un mensaje para el usuario: nunca falles en silencio.
- Prefiere funciones puras; evita efectos secundarios fuera de los hooks y de `storage/`.
- Nada de números mágicos: los umbrales y los intervalos viven en `domain/config.ts` o en el JSON del catálogo.
- Elimina el código muerto y los imports sin usar; no dejes código comentado.

### TypeScript

- TypeScript estricto: evita `any`; si un tipo no se conoce, usa `unknown` y acótalo.
- Tipa correctamente todas las props y el estado.
- Define las props con un `type` llamado `<Componente>Props`.
- Los tipos del dominio viven en `domain/types.ts`; no los redefinas en los componentes.
- Usa uniones de literales de string para conjuntos fijos (`'overdue' | 'urgent' | 'upcoming' | 'done' | 'none'`) en lugar de enums.
- Evita las aserciones de no nulo (`!`) y los casts (`as`), salvo que un comentario lo justifique.
- Tipos de retorno explícitos en las funciones exportadas de `domain/` y `storage/`.
- Valida todos los datos externos (`localStorage`, JSON del catálogo) con Zod en el borde; adentro, confía en los tipos.

### React

- Los componentes solo renderizan y manejan eventos de la UI; las reglas de negocio van en `domain/`.
- Extrae la lógica reutilizable a hooks propios (`useVehicle`, `useNotifications`).
- Deriva los valores en lugar de guardarlos en el estado (vencimientos, estados, totales).
- Usa `useMemo` solo para cálculos costosos, no por defecto.
- Las listas siempre usan keys estables (ids, nunca el índice del array).
- Evita pasar props por más de 2 niveles: usa el contexto del store.
- Cada página maneja sus tres estados: vacío, error y con datos.

### Estado y datos

- Solo `storage/` lee o escribe el `localStorage`.
- Todas las escrituras pasan por las acciones del store; los componentes nunca modifican los datos directamente.
- Nunca guardes datos calculados (estados, vencimientos, notificaciones).
- Las fechas se guardan como strings ISO (`YYYY-MM-DD`); conviértelas a `Date` solo para calcular.
- La fecha actual siempre entra como parámetro a las funciones del dominio (nada de `new Date()` dentro de `domain/`).
- Usa date-fns para los cálculos con fechas; nunca sumes meses ni días a mano.

### Formularios y validación

- Usa React Hook Form con esquemas de Zod.
- Las reglas de validación viven en `domain/validation.ts` y las comparten los formularios y `storage/`. `storage/` usa solo los esquemas de estructura al cargar los datos; las reglas que dependen del plan del vehículo se aplican solo al guardar (ver `docs/data-model.md`).
- Muestra los errores junto a cada campo, en español y en lenguaje simple.
- Desactiva el botón de enviar mientras se guarda y evita los envíos dobles.
- Las acciones destructivas (eliminar vehículo, eliminar registro) siempre piden confirmación.

### Manejo de errores

- Datos del `localStorage` corruptos o ausentes nunca deben romper la app: guarda una copia de los datos corruptos, arranca vacía y registra una advertencia (RNF-03).
- Envuelve la app en un error boundary con una pantalla de respaldo amigable.
- La escritura en `localStorage` puede fallar (cuota llena, modo privado): captura el error y muestra un mensaje (RNF-08).
- Los ids de marca o modelo desconocidos en los datos guardados muestran una etiqueta de respaldo ("Modelo no disponible") en lugar de romper la app.

### Estilos

- La dirección visual (colores, tipografía, layout, movimiento y textos) está en `docs/design.md`. Para trabajo de interfaz, usa también la skill `frontend-design`, respetando lo que fija ese documento.
- Solo clases utilitarias de Tailwind; nada de estilos inline ni archivos CSS aparte, salvo que sea necesario.
- Los colores de estado salen de un único mapeo en `shared/ui`: nunca los escribas a mano en los componentes.
- Mobile first: diseña para pantallas pequeñas y después agrega breakpoints.
- Reutiliza los componentes de `shared/ui` antes de crear otros nuevos.

### Accesibilidad

- El estado nunca se comunica solo con color: siempre va acompañado de texto o ícono.
- Usa HTML semántico (`button`, `nav`, `main`, `label`) antes que atributos ARIA.
- Todos los inputs tienen su label asociado.
- Los elementos interactivos se pueden usar con teclado y tienen un foco visible.
- Las áreas táctiles miden al menos 44×44 px.

### Nombres

- Código en inglés, textos de la UI en español.
- Componentes en PascalCase (`VehicleCard.tsx`); el resto de los archivos en camelCase (`dueDates.ts`).
- Los hooks empiezan con `use`, los manejadores de eventos con `handle` (`handleSubmit`) y las props booleanas con `is`/`has` (`isOverdue`).
- Las funciones del dominio son verbos que describen el resultado (`calculateDueDate`, `getTaskStatus`).

### Tests

- Cada función de `domain/` tiene tests unitarios, incluidos los casos límite (sin registros, umbrales exactos, fin de mes).
- Escribe los tests del dominio antes de la implementación, a partir de los ejemplos de `docs/requirements.md`.
- Los tests usan fechas fijas, nunca la fecha actual real.
- Los nombres de los tests describen el comportamiento en lenguaje simple (`marks oil change as urgent when 400 km remain`).
- No testees detalles de implementación; testea lo que ve el usuario.

### Dependencias

- Pregunta antes de agregar una dependencia nueva y explica por qué hace falta.
- Prefiere librerías pequeñas y bien mantenidas; no uses una librería para algo que se resuelve en pocas líneas.

### Git y flujo de trabajo

- Una tarea por rama y por commit; commits en inglés y en imperativo (`Add due date calculation for time-based tasks`).
- `typecheck`, `lint` y `test:run` deben pasar antes de hacer commit.
- Si cambia un requerimiento, se actualiza primero `docs/` y después el código.
- Para cambios que tocan más de un módulo, propón un plan y espera aprobación.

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
