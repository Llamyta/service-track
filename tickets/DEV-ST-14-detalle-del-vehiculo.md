---
id: DEV-ST-14
title: Construir el detalle del vehículo
assignee: -
status: DONE
---

## Descripción

Mostrar los datos del vehículo, el sticker de próximo servicio y la lista de tareas con su estado, y permitir actualizar el km (`docs/requirements.md` → RF-05 y RF-09, `docs/design.md` → Layout y El elemento central).

Depende de: DEV-ST-11.

## Tareas

- [x] Construir el encabezado de `VehicleDetailPage`: ícono del auto en círculo `primary-soft`, apodo, marca, modelo y año (o "Modelo no disponible"), y la placa en su píldora.
- [x] Construir el sticker de próximo servicio con la tarea más urgente, su km o fecha, su estado y un botón para registrarla.
- [x] Listar las tareas activas con ícono, nombre, km y fecha en que tocan, lo que falta o el atraso en km y en días, y su estado; las tareas sin estado en gris como "Sin registro", al final (RF-09).
- [x] Agregar "Marcar como realizado" en cada tarea, que abre el formulario de registro con esa tarea marcada (`?task=`, RF-10 y RF-11).
- [x] Agregar "Actualizar km" con validación (RF-05); el botón se desactiva mientras se guarda.
- [x] Agregar los accesos a "Registrar mantenimiento" (botón principal), al historial y a editar el vehículo, que es donde se activan o desactivan tareas (`docs/requirements.md` → Vistas).
- [x] En computadora, encabezado y sticker en la columna izquierda y tareas a la derecha.
- [x] Si el id de la URL no existe, mostrar un mensaje con un enlace a Mis vehículos.

## Criterios de aceptación

- Con el ejemplo de `docs/requirements.md`, el cambio de aceite aparece como Urgente con "Faltan 400 km".
- Actualizar el km recalcula los estados al instante.
- Un km menor que el permitido muestra el error y no se guarda.
- Una tarea desactivada no aparece en la lista (RF-23).
- Hay un solo botón principal en la pantalla.
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
