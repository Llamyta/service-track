---
id: DEV-ST-15
title: Construir el formulario para registrar un mantenimiento
assignee: -
status: TODO
---

## Descripción

Permitir registrar una visita al taller con una o varias tareas, incluidas las de tipo "Otro" (`docs/requirements.md` → RF-10, RF-11, RF-12, RF-17 y Validaciones del historial).

Depende de: DEV-ST-14.

## Tareas

- [ ] Construir `ServiceFormPage` en modo alta con React Hook Form: fecha (hoy por defecto), km (el actual por defecto), costo total en Bs, taller, tareas del plan efectivo, tareas "Otro" con nombre libre y notas.
- [ ] Si la URL trae `?task=`, esa tarea viene marcada (RF-11); sin `?task=`, ninguna tarea viene marcada (`docs/architecture.md` → Vistas y rutas).
- [ ] Mostrar los errores junto a cada campo y la advertencia de km incoherente, que no bloquea el guardado.
- [ ] Desactivar el botón mientras se guarda y evitar envíos dobles; "Cancelar" vuelve sin guardar.
- [ ] Convertir el costo de Bs a centavos al leer el formulario.
- [ ] Al guardar, volver a la pantalla de origen y mostrar "Mantenimiento registrado"; la tarea cambia de estado con una transición breve que respeta `prefers-reduced-motion` (`docs/design.md` → Movimiento).
- [ ] Si el vehículo de la URL no existe, mostrar un mensaje con un enlace a Mis vehículos.
- [ ] Escribir el test del flujo "registrar mantenimiento" (`CLAUDE.md` → Tests).

## Criterios de aceptación

- Registrar un cambio de aceite lo deja en Realizado y recalcula su vencimiento desde el km y la fecha registrados.
- Un registro con varias tareas (por ejemplo, aceite y rotación de llantas) las deja a todas en Realizado (RF-12).
- Una tarea "Otro" se guarda en el registro, pero no cambia el estado de ninguna tarea.
- Una tarea desactivada no aparece entre las tareas del formulario (RF-23).
- Un km mayor que el actual actualiza el km del vehículo.
- No se puede guardar con fecha futura, sin costo, sin taller o sin tareas.
- El formulario mide unos 560 px de ancho en computadora (`docs/design.md` → Layout).
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
