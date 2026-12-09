---
id: DEV-ST-12
title: Construir el formulario para agregar un vehículo
assignee: -
status: TODO
---

## Descripción

Permitir registrar un vehículo eligiendo marca, modelo y año del catálogo (`docs/requirements.md` → RF-01 y RF-02).

Depende de: DEV-ST-11.

## Tareas

- [ ] Instalar React Hook Form (está en el stack).
- [ ] Construir `VehicleFormPage` en modo alta con React Hook Form y los esquemas de `domain/validation.ts`: marca, modelo y año en cascada (el año ofrece el rango del modelo), apodo, placa y km actual.
- [ ] Mostrar los errores junto a cada campo, en español.
- [ ] Desactivar el botón mientras se guarda y evitar envíos dobles.
- [ ] Al guardar, ir al detalle del vehículo nuevo; "Cancelar" vuelve a la lista.
- [ ] Escribir el test del flujo "registrar vehículo" (`CLAUDE.md` → Tests).

## Criterios de aceptación

- Al cambiar la marca se reinician el modelo y el año.
- No se puede guardar sin marca, modelo, año o km.
- El vehículo guardado aparece en Mis vehículos y sigue ahí al recargar.
- El formulario mide unos 560 px de ancho en computadora (`docs/design.md` → Layout).
- Se ve bien en celular y en computadora (RNF-04).
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
