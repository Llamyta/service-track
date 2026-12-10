# Pruebas del flujo principal

Flujo principal: **agregar un vehículo → ver qué mantenimiento le toca → registrar el mantenimiento → ver la tarea al día y el historial**.

Hay dos tipos de evidencia:

- **Tests automáticos** (Vitest + React Testing Library) que recorren la interfaz como lo haría el usuario y se ejecutan con `pnpm test:run`.
- **Pruebas manuales** en el navegador (`pnpm dev`), sobre todo la de teclado, que un test automático no reemplaza.

## Resultado de los tests automáticos

```
$ pnpm test:run
 Test Files  28 passed (28)
      Tests  251 passed (251)
```

Fecha de la ejecución: 2026-12-09. `pnpm typecheck` y `pnpm lint` también pasan.

Los tests del dominio usan fechas fijas, así que dan el mismo resultado cualquier día.

---

## Prueba 1 — Ejecución correcta

**Objetivo:** completar el flujo principal de principio a fin.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | En "Mis vehículos", pulsar "Agregar vehículo" | Se abre el formulario |
| 2 | Elegir Toyota → Hilux → 2020, nombre del vehículo "La camioneta", placa `2345abc`, km actual `44.600`, y guardar | Se abre el detalle del vehículo. La placa se guarda en mayúsculas (`2345ABC`) |
| 3 | Revisar la tarea "Cambio de aceite" (cada 5.000 km) | Toca a los **45.000 km** (primer múltiplo mayor que 44.600). Faltan 400 km: estado **Urgente** (naranja, con texto) |
| 4 | Pulsar "Marcar como realizado" en esa tarea, completar costo y taller, y guardar | La tarea pasa a **Al día** y su próximo vencimiento se calcula desde ese registro |
| 5 | Abrir "Historial" | Aparece la visita con fecha, km, taller, costo y tareas, y el resumen con el total gastado |
| 6 | Recargar la página | Los datos siguen ahí (`localStorage`) |

**Tests automáticos que lo cubren:**

- `VehicleFormPage.test.tsx` → `saves the vehicle, opens its detail and keeps it after reloading`
- `ServiceFormPage.test.tsx` → `records an oil change: it turns done and its next due date starts from this record`
- `ServiceFormPage.test.tsx` → `raises the vehicle km when the record has more`
- `dueDates.test.ts` y `status.test.ts` → los ejemplos de `requirements.md` (44.600 km → vence a los 45.000; con 400 km restantes, urgente)

**Resultado:** ✅ Pasa.

---

## Prueba 2 — Caso límite y entrada inválida

**Objetivo:** comprobar que la app no guarda datos inválidos y explica qué falta.

| Caso | Acción | Resultado esperado |
| --- | --- | --- |
| Formulario vacío | En "Agregar vehículo", pulsar "Guardar" sin llenar nada | No se guarda. Junto a cada campo: "Elige la marca", "Elige el modelo", "Elige el año", "Ingresa el km actual". La página baja al primer error y le pone el foco |
| Km menor al permitido | En el detalle, actualizar el km actual a un valor menor que el km con que se registró | No se guarda: "No puede ser menor que el km al registrar el vehículo". El km anterior se mantiene |
| Fecha futura y campos vacíos | Registrar un mantenimiento con fecha de mañana, sin costo, sin taller y sin tareas | No se guarda y se indica cada error |
| Umbral exacto | Una tarea con exactamente 500 km restantes, y otra con 501 | La primera es **Urgente** ("500 km o menos"); la segunda, **Próximo** |
| Fin de mes | Un registro del 31 de agosto con una tarea cada 6 meses | Vence el 28 de febrero (último día del mes), no el 3 de marzo |
| Datos corruptos | Escribir texto inválido en `service-track:data` del `localStorage` y recargar | La app arranca vacía sin romperse y guarda una copia en `service-track:data:corrupt` |
| Estado vacío | Abrir la app sin vehículos, o filtrar notificaciones sin resultados | Mensaje claro de que no hay datos y una acción para empezar |

**Tests automáticos que lo cubren:**

- `VehicleFormPage.test.tsx` → `does not save without brand, model, year or km, and says what is missing`
- `VehicleDetailPage.test.tsx` → `shows the error and keeps the km when it is lower than allowed`
- `ServiceFormPage.test.tsx` → `does not save with a future date, no cost, no workshop or no tasks`
- `ServiceFormPage.test.tsx` → `saves an "Otro" task after a failed try when every plan task is turned off` (bug encontrado en la revisión con IA, ver [ai-log.md](ai-log.md))
- `status.test.ts` y `dueDates.test.ts` → umbrales exactos y fin de mes
- `storage.test.ts` → datos vacíos, corruptos y `localStorage` no disponible

**Resultado:** ✅ Pasa.

---

## Prueba 3 — Accesibilidad con teclado

**Objetivo:** completar el flujo principal solo con el teclado (`Tab`, `Shift+Tab`, `Enter`, `Espacio`, flechas y `Esc`), con el foco siempre visible.

| Paso | Acción con teclado | Qué comprobar |
| --- | --- | --- |
| 1 | `Tab` desde el inicio de la página | Aparece "Saltar al contenido"; con `Enter` el foco pasa al contenido principal, sin recorrer el header |
| 2 | Recargar y pulsar `Tab` dos veces o más | El foco recorre el header (nombre de la app, Mis vehículos, Notificaciones) con un borde visible en color `primary` |
| 3 | Llegar a "Agregar vehículo" y pulsar `Enter` | Se abre el formulario |
| 4 | Llenar el formulario: flechas en los `select`, escribir en los campos, `Tab` para avanzar | Cada campo tiene su label; el orden del foco sigue el orden visual |
| 5 | Pulsar `Enter` en "Guardar" con un campo vacío | Aparece el error y el foco va al primer campo con error |
| 6 | Completar y guardar | Se abre el detalle del vehículo |
| 7 | Llegar a "Marcar como realizado" de una tarea, completar el formulario y guardar | Se registra el mantenimiento |
| 8 | En el historial, abrir el detalle de un registro con `Enter` | Se expande y muestra las notas |
| 9 | Pulsar "Eliminar" y, en el diálogo de confirmación, pulsar `Esc` | El diálogo se cierra sin borrar nada |
| 10 | En celular (ventana angosta), abrir el menú con `Enter` | El menú se abre y se puede recorrer con `Tab` |

**Contraste:** la paleta de `docs/design.md` cumple el nivel AA (4,5:1) en todas las combinaciones de texto y fondo; el blanco sobre `primary` llega a 6,3:1. Los estados nunca se comunican solo con color: siempre llevan texto (Vencido, Urgente, Próximo, Al día).

**Tests automáticos relacionados:**

- `VehicleHistoryPage.test.tsx` → `expands the detail with the keyboard to show the notes`
- `ServiceFormPage.test.tsx` → `scrolls smoothly to the first error and focuses it when saving fails`
- `ConfirmDialog.test.tsx` y `MobileNav.test.tsx` → diálogo de confirmación y menú del celular
- `routes.test.tsx` → `offers a skip link to the main content as the first Tab stop`

**Resultado de la prueba manual:**

| Fecha | Navegador | Quién la hizo | Resultado | Observaciones |
| --- | --- | --- | --- | --- |
| 2026-12-09 | Chrome (macOS) | Equipo | ✅ Pasa | `Tab` recorre las acciones en orden y `Enter` las ejecuta; el flujo principal se completa sin mouse. El foco se ve siempre con un borde violeta (`primary`). En la vista de celular, el menú se abre con `Enter` y el foco pasa al botón de cerrar. `Esc` no hace nada en las pantallas normales, como corresponde: solo cierra el diálogo de confirmación y el menú del celular (cubierto por `ConfirmDialog.test.tsx`) |
