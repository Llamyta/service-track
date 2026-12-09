# 005 — Un plan de mantenimiento base para todos los modelos

**Estado:** aceptada

## Contexto

El catálogo inicial tiene 16 modelos (4 marcas, 4 modelos cada una). Cada fabricante publica su propio plan y varían entre sí; además, el mismo modelo puede cambiar según el motor o el país.

## Decisión

Todos los modelos usan un mismo `basePlan` con intervalos conservadores para Sudamérica (por ejemplo, aceite cada 5.000 km o 6 meses). Todas las tareas aplican a todos los modelos.

El JSON admite `planOverrides` por modelo para cambiar un intervalo o quitar una tarea, de modo que se pueda afinar sin tocar código.

## Consecuencias

- Cargar el catálogo es rápido y cada modelo nuevo es una línea en el JSON.
- Los intervalos son referenciales y pueden ser más frecuentes que los del fabricante.
- En motores diésel la tarea "Bujías" se refiere en la práctica a las bujías de precalentamiento. Si una tarea no aplica a un vehículo concreto, el usuario puede desactivarla para ese vehículo (RF-23), sin cambiar el plan del modelo.
