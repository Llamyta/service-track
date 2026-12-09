# 004 — Vencimiento por km o por tiempo, lo que ocurra primero

**Estado:** aceptada

## Contexto

Algunos componentes se degradan con el uso y otros con el tiempo, aunque el auto se mueva poco: el aceite, el líquido de frenos (absorbe humedad) y el refrigerante. Los fabricantes expresan sus intervalos como "cada X km o Y meses, lo que ocurra primero".

## Decisión

- Cada tarea del plan tiene `everyKm`, `everyMonths` o ambos.
- El vencimiento por km es el km del último registro más `everyKm`; el vencimiento por tiempo es la fecha del último registro más `everyMonths`.
- Si la tarea nunca se registró: por km, el primer múltiplo de `everyKm` mayor que el km con que se registró el vehículo (`initialKm`); por tiempo, se cuenta desde la fecha en que el vehículo se registró en la app (`createdAt`). Se usa `initialKm` y no el km actual para que el vencimiento quede fijo: si se calculara desde el km actual, se correría al siguiente múltiplo cada vez que se actualiza el km y la tarea nunca llegaría a vencer.
- Umbrales: urgente con 500 km o menos, o 15 días o menos; próximo con 2.000 km o menos, o 45 días o menos.
- Si una tarea vence por km y por tiempo, toma el estado más urgente de los dos.

## Consecuencias

- Las notificaciones reflejan mejor la realidad de autos que se usan poco.
- Hay tareas que vencen solo por tiempo, como la revisión de batería cada 12 meses.
- El cálculo necesita la fecha actual: entra como parámetro a `domain/` para que los tests sean deterministas.
