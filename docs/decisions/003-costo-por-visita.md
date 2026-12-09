# 003 — Costo total por visita, no por tarea

**Estado:** aceptada

## Contexto

Al registrar un mantenimiento, el usuario ingresa el costo. Los talleres cobran de formas distintas: por tarea, por hora o con un precio único por mantenimiento programado. En todos los casos el usuario recibe una factura con un total por visita.

## Decisión

Cada registro representa una visita al taller con una o varias tareas y **un solo costo total** en bolivianos.

## Consecuencias

- El formulario es más rápido de llenar y usa el dato que el usuario siempre tiene: el total de la factura.
- El historial permite ver el gasto total por vehículo.
- No se puede saber cuánto costó cada tarea por separado. El desglose por tarea queda fuera del alcance del MVP.
