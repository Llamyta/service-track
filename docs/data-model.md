# Modelo de datos

Hay dos fuentes de datos:

1. **Catálogo** (`src/data/maintenance.json`): tareas, plan base, marcas y modelos. De solo lectura; se edita a mano.
2. **Datos del usuario** (`localStorage`): vehículos y registros de mantenimiento.

Lo que se calcula (vencimientos, estados, notificaciones) no se guarda en ninguna de las dos.

## Catálogo

```json
{
  "tasks": {
    "oil":             { "name": "Cambio de aceite y filtro de aceite", "description": "..." },
    "tireRotation":    { "name": "Rotación de llantas", "description": "..." },
    "engineAirFilter": { "name": "Filtro de aire del motor", "description": "..." },
    "cabinAirFilter":  { "name": "Filtro de aire de cabina", "description": "..." },
    "brakeFluid":      { "name": "Líquido de frenos", "description": "..." },
    "coolant":         { "name": "Refrigerante", "description": "..." },
    "sparkPlugs":      { "name": "Bujías", "description": "..." },
    "timingBelt":      { "name": "Correa de distribución", "description": "..." },
    "batteryCheck":    { "name": "Revisión de batería", "description": "..." }
  },
  "basePlan": [
    { "task": "oil",             "everyKm": 5000,  "everyMonths": 6 },
    { "task": "tireRotation",    "everyKm": 10000 },
    { "task": "engineAirFilter", "everyKm": 20000 },
    { "task": "cabinAirFilter",  "everyKm": 40000, "everyMonths": 24 },
    { "task": "brakeFluid",      "everyKm": 40000, "everyMonths": 24 },
    { "task": "coolant",         "everyKm": 40000, "everyMonths": 24 },
    { "task": "sparkPlugs",      "everyKm": 60000 },
    { "task": "timingBelt",      "everyKm": 60000, "everyMonths": 48 },
    { "task": "batteryCheck",                      "everyMonths": 12 }
  ],
  "brands": [
    {
      "id": "toyota",
      "name": "Toyota",
      "models": [
        { "id": "hilux", "name": "Hilux", "years": [2000, 2027] }
      ]
    }
  ]
}
```

Reglas:

- Cada elemento del plan tiene `everyKm`, `everyMonths` o ambos; al menos uno es obligatorio.
- Todos los modelos usan `basePlan` ([ADR 005](decisions/005-plan-base-unico.md)).
- Un modelo puede tener `planOverrides` opcional para cambiar un intervalo o quitar una tarea, sin tocar código:

```json
{
  "id": "cx-5",
  "name": "CX-5",
  "years": [2012, 2027],
  "planOverrides": [
    { "task": "oil", "everyKm": 10000, "everyMonths": 12 },
    { "task": "timingBelt", "remove": true }
  ]
}
```

- Un override **reemplaza por completo** la entrada del plan base: el intervalo que no se indique deja de aplicar. Por ejemplo, `{ "task": "oil", "everyKm": 10000 }` deja el aceite solo por km. Igual que en el plan base, debe tener `everyKm`, `everyMonths` o ambos, salvo que sea `"remove": true`.
- `years` es `[desde, hasta]`; el selector de año del formulario ofrece ese rango. "Desde" es el año en que el modelo se empezó a vender, con un mínimo de 2000, para que se puedan registrar autos usados. Al editar el catálogo, "hasta" debe incluir el año modelo más reciente que ya está a la venta (en diciembre suele ser el del año siguiente).
- `domain/catalog.ts` valida el JSON al cargarlo y un test verifica que el archivo cumpla estas reglas.

### Catálogo inicial

| Marca | Modelos |
| --- | --- |
| Toyota | Hilux, Corolla, RAV4, Land Cruiser Prado |
| Suzuki | Swift, Grand Vitara, Vitara, Jimny |
| Nissan | Frontier, Sentra, Kicks, X-Trail |
| Mazda | CX-5, Mazda3, CX-30, BT-50 |

## Datos del usuario (localStorage)

Clave principal: `service-track:data`. Si los datos están corruptos, se guarda una copia en la clave de respaldo `service-track:data:corrupt` (ver [Versionado](#versionado)).

El tema elegido (RF-24) se guarda aparte, en la clave `service-track:theme`, con el texto `"light"` o `"dark"`. No es parte de `UserData` ni tiene versión: es una preferencia de la interfaz, no un dato del usuario. Si falta o tiene otro valor, se ignora y la app usa el tema claro, que es el de por defecto. Si no se puede guardar, el tema cambia igual durante esa visita.

```json
{
  "version": 1,
  "vehicles": [
    {
      "id": "b3f1c2e0-...",
      "brandId": "toyota",
      "modelId": "hilux",
      "year": 2020,
      "nickname": "La camioneta",
      "plate": "2345ABC",
      "initialKm": 44600,
      "currentKm": 44600,
      "createdAt": "2026-12-08",
      "disabledTaskIds": ["sparkPlugs"]
    }
  ],
  "services": [
    {
      "id": "9a7d...",
      "vehicleId": "b3f1c2e0-...",
      "date": "2026-10-15",
      "km": 40000,
      "costCents": 65000,
      "workshop": "Taller Rodríguez",
      "taskIds": ["oil", "tireRotation"],
      "customTasks": ["Cambio de plumillas"],
      "notes": "Aceite sintético 5W-30"
    }
  ]
}
```

### Vehicle

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | string | UUID v4, creado con `state/createId.ts` (`crypto.randomUUID()` o, fuera de HTTPS, `crypto.getRandomValues`) |
| `brandId` | string | id de marca del catálogo |
| `modelId` | string | id de modelo del catálogo |
| `year` | number | dentro del rango `years` del modelo |
| `nickname` | string? | opcional |
| `plate` | string? | opcional; placa del vehículo. Se guarda sin espacios al inicio ni al final y en mayúsculas, máximo 10 caracteres. No se valida el formato ni que sea única |
| `initialKm` | number | entero ≥ 0; km con que se registró el vehículo (al crearlo, igual a `currentKm`). Punto de partida del vencimiento por km si una tarea nunca se registró. Solo se cambia desde su propio campo del formulario de edición, mientras el vehículo no tiene registros (RF-04), y no puede ser mayor que `currentKm`. Cambiar el km actual (RF-05 o formulario de edición) nunca lo modifica |
| `currentKm` | number | entero ≥ 0; no puede ser menor que `initialKm` ni que el km del registro más alto del vehículo |
| `createdAt` | string | fecha ISO (`YYYY-MM-DD`); punto de partida del vencimiento por tiempo si una tarea nunca se registró |
| `disabledTaskIds` | string[] | tareas del plan que el usuario desactivó para este vehículo (RF-23), sin repetir; vacío por defecto |

**Plan efectivo de un vehículo:** el `basePlan`, con los `planOverrides` de su modelo aplicados, menos las tareas de `disabledTaskIds`. Es la lista de tareas que se calculan, se muestran y se pueden marcar al registrar un mantenimiento.

Si `brandId` o `modelId` ya no existen en el catálogo, el vehículo se muestra como "Modelo no disponible", usa el `basePlan` y se puede editar para elegir otro modelo.

### ServiceRecord

Un registro representa **una visita al taller** ([ADR 003](decisions/003-costo-por-visita.md)).

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | string | UUID |
| `vehicleId` | string | vehículo al que pertenece |
| `date` | string | fecha ISO; no puede ser futura |
| `km` | number | entero ≥ 0; si es mayor que `currentKm`, se actualiza el vehículo. Editar o eliminar el registro no baja `currentKm` |
| `costCents` | number | total de la visita en centavos de boliviano, entero ≥ 0 (Bs 650,00 = `65000`). Se guarda en centavos para que las sumas del total gastado no tengan errores de decimales; el formulario lo pide y lo muestra en Bs |
| `workshop` | string | obligatorio |
| `taskIds` | string[] | tareas realizadas, sin repetir. Al crear un registro, solo se aceptan ids del plan efectivo del vehículo. Al editarlo, se aceptan los ids del plan más los que el registro ya tenía, aunque hayan salido del plan. Al cargar los datos no se vuelve a validar contra el plan: si el plan cambia después (otro modelo, cambio en el JSON o tarea desactivada), el registro conserva sus ids |
| `customTasks` | string[] | mantenimientos tipo "Otro", con nombre libre (no vacío); no generan notificaciones ni cambian el estado de ninguna tarea |
| `notes` | string? | opcional |

Debe haber al menos una tarea entre `taskIds` y `customTasks`.

### Fechas

Todas las fechas (`createdAt`, `date`, `dueDate`) son fechas de calendario locales en formato `YYYY-MM-DD`, sin hora ni zona horaria. "Hoy" es la fecha local del navegador. Al convertirlas, no hay que usar `new Date("YYYY-MM-DD")`: JavaScript la interpreta como UTC y en Bolivia (UTC−4) da el día anterior. Hay que convertirlas con `parseISO` de date-fns, que interpreta `YYYY-MM-DD` como fecha local, y hacer los cálculos con date-fns (por ejemplo, `addMonths` ya aplica la regla de fin de mes de `docs/requirements.md`).

### Por qué los registros van en una lista aparte

`services` está al mismo nivel que `vehicles` (no anidado) para que editar o eliminar un registro sea simple, y para que eliminar un vehículo sea filtrar `services` por `vehicleId`.

### Versionado

`version` permite migrar el formato si cambia en el futuro. Al leer, `storage/migrations.ts` lleva los datos de cualquier versión anterior a la actual. Si los datos no se pueden leer, la app guarda una copia del texto original en la clave `service-track:data:corrupt` y arranca vacía en lugar de fallar. Si no se pueden escribir (por ejemplo, `localStorage` lleno), `saveData` informa el error sin perder el estado en memoria (RNF-08).

## Datos calculados (no se guardan)

Para cada vehículo y cada tarea de su plan efectivo, `domain/` calcula:

| Dato | Descripción |
| --- | --- |
| `lastService` | último registro que incluye la tarea, si existe: el de fecha más reciente y, si hay empate, el de mayor km |
| `dueKm` | km en que vence (si la tarea tiene `everyKm`) |
| `dueDate` | fecha en que vence (si la tarea tiene `everyMonths`) |
| `remainingKm` | `dueKm - currentKm` (negativo = atrasado) |
| `remainingDays` | días hasta `dueDate` (negativo = atrasado) |
| `consumed` | porcentaje del intervalo consumido, para ordenar: `1 − remainingKm ÷ everyKm` y `1 − remainingDays ÷ días del intervalo` (días entre la fecha de partida y `dueDate`); si hay los dos, el mayor. Puede superar el 100 % si está atrasada |
| `status` | `overdue` · `urgent` · `upcoming` · `done` · o `none` (nunca se registró y falta más de 2.000 km y más de 45 días). `none` no aparece en notificaciones; en el detalle del vehículo se muestra en gris como "Sin registro" |
