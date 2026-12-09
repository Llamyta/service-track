---
id: DEV-ST-03
title: Calcular los vencimientos de cada tarea
assignee: -
status: TODO
---

## Descripción

Calcular, para cada tarea del plan efectivo de un vehículo, cuándo vence por km y por tiempo, cuánto falta y qué porcentaje del intervalo se consumió (`docs/requirements.md` → RF-07, RF-08 y [ADR 004](../docs/decisions/004-vencimiento-km-o-tiempo.md)).

Depende de: DEV-ST-02.

## Tareas

- [ ] Instalar date-fns (está en el stack).
- [ ] Escribir primero los tests a partir de los ejemplos de `docs/requirements.md`, con fechas fijas.
- [ ] Crear `domain/dueDates.ts` con una función que encuentre el último registro de una tarea: el de fecha más reciente que la incluye y, si hay empate, el de mayor km (RF-07). Los registros de tipo "Otro" no cuentan.
- [ ] Calcular `dueKm`: km del último registro más `everyKm`; sin registro, el primer múltiplo de `everyKm` mayor que `initialKm` (RF-08).
- [ ] Calcular `dueDate`: fecha del último registro más `everyMonths` con `addMonths`; sin registro, desde `createdAt`. Convertir las fechas con `parseISO`, nunca con `new Date("YYYY-MM-DD")` (`docs/data-model.md` → Fechas).
- [ ] Calcular `remainingKm`, `remainingDays` (negativos si hay atraso) y `consumed`: `1 − remainingKm ÷ everyKm` y `1 − remainingDays ÷ días del intervalo` (días entre la fecha de partida y `dueDate`); si hay los dos, el mayor. Puede superar el 100 % (`docs/data-model.md` → Datos calculados).
- [ ] La fecha de hoy entra como parámetro; la función no llama a `new Date()` sin argumentos.

## Criterios de aceptación

- Ejemplo de `docs/requirements.md`: hoy 2026-12-08, Hilux con 44.600 km, aceite registrado el 2026-10-15 a los 40.000 km → vence a los 45.000 km (faltan 400) y el 2027-04-15 (faltan 128 días).
- Registrado con 44.600 km y sin registros de aceite → vence a los 45.000 km; registrado con 45.000 km → a los 50.000 km.
- 31 de agosto + 6 meses da 28 de febrero (29 si es bisiesto).
- Si una tarea nunca se registró, cambiar el km actual no mueve su vencimiento por km (RF-08), así que la tarea puede llegar a vencer.
- Con dos registros de la misma fecha, se usa el de mayor km.
- Con 400 km restantes de un intervalo de 5.000 km, el consumo es 92 %.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
