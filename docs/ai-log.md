# Registro de uso de IA

El proyecto se desarrolló con **Claude Code** (asistente de programación en la terminal). Para que la IA siguiera las reglas del proyecto, el equipo escribió antes los documentos que usa como contexto:

- [`CLAUDE.md`](../CLAUDE.md): stack, reglas de arquitectura y convenciones.
- [`docs/requirements.md`](requirements.md): la fuente de verdad de qué hace la app. La IA tiene prohibido inventar reglas de negocio.
- La skill `implement` (`.claude/skills/implement/`): fija el orden de trabajo por ticket (leer docs → rama → implementar → revisar → checks) y obliga a esperar la aprobación del equipo antes de cada commit, push o PR.

Así, la IA propone y el equipo decide. Abajo se registran tres intervenciones en etapas distintas del proyecto. Los prompts se copiaron tal como se escribieron.

## Resumen

| # | Etapa | Qué se le pidió | Resultado | Evidencia |
| --- | --- | --- | --- | --- |
| 1 | Planificación | Dividir el desarrollo en tickets | 19 tickets DEV-ST ordenados por capas | PR [#10](https://github.com/Llamyta/service-track/pull/10) |
| 2 | Revisión y QA | Revisar el proyecto en busca de bugs | 3 bugs, 1 riesgo y 1 inconsistencia; 5 arreglos con tests | PR [#30](https://github.com/Llamyta/service-track/pull/30) |
| 3 | Diseño de interfaz | Formularios a pantalla completa en web | Cambio ajustado: dos campos por fila en web, una columna en celular | PR [#31](https://github.com/Llamyta/service-track/pull/31), [#34](https://github.com/Llamyta/service-track/pull/34) |

---

## Intervención 1 — Planificación: dividir el trabajo en tickets

**Etapa:** planificación, antes de escribir el código de la app (después de configurar el proyecto en los tickets SETUP).

**Prompt:**

> perfecto, ahora necesito que definamos los tickets para el desarrollo del proyecto, estos tickets tendran el id de tipo DEV-ST-[ID] o sea DEV-ST-01

**Propuesta de la IA:**

- Leyó `requirements.md`, `data-model.md`, `architecture.md` y los ADR, y antes de escribir propuso 19 tickets en un orden que respeta las capas de la arquitectura: primero el dominio puro (tipos, catálogo, vencimientos, estados, notificaciones, validaciones, operaciones), después `storage/` y el store, y al final las pantallas.
- Cada ticket trae descripción, tareas, criterios de aceptación y una línea "Depende de".
- Al revisar sus propios tickets encontró una dependencia que faltaba (el contador del header, DEV-ST-09, usa el mapeo de colores de estado que se crea en DEV-ST-10) y la corrigió.

**Decisión del equipo:**

- Se aceptó la división en 19 tickets y el orden por capas, porque permite escribir y testear la lógica de vencimientos antes de tener pantallas.
- Se pidió que cada ticket se trabaje en su propia rama con el nombre del id (`DEV-ST-03`) y se integre con un PR. Ese flujo quedó escrito en [`tickets/README.md`](../tickets/README.md).

**Cómo se verificó:**

- La IA comprobó con un script que cada RF y RNF de `requirements.md` aparece citado en al menos un ticket, y repasó tres veces los tickets contra los requerimientos. En esos repasos aparecieron criterios que solo se podían comprobar con pantallas de tickets posteriores, y se movieron.
- El equipo revisó el PR #10 antes de integrarlo.
- Durante el desarrollo, cada ticket se cerró con `pnpm typecheck`, `pnpm lint` y `pnpm test:run` en verde.

---

## Intervención 2 — Revisión: buscar bugs y comprobar los requerimientos

**Etapa:** revisión y control de calidad, con la app ya completa (DEV-ST-01 a DEV-ST-19 integrados).

**Prompt:**

> quiero que hagas un review del proyecto y que verifique que no hayan bichos y que estemos cumpliendo con los requerimientoos del proyecto

**Propuesta de la IA:**

Un informe con estos hallazgos (sin tocar el código):

1. **Bug confirmado:** si un vehículo tiene todas las tareas del plan desactivadas y el primer intento de guardar un mantenimiento falla, el formulario queda trabado aunque se agregue una tarea "Otro". Lo reprodujo con un test temporal. La causa: React Hook Form solo limpia, al reenviar, los errores de campos con un input registrado, y sin checkboxes el error de `taskIds` no se borraba nunca.
2. **Bug:** la fecha de "hoy" no cambiaba a medianoche si la pestaña seguía abierta, así que los estados por tiempo no se recalculaban y el formulario rechazaba la fecha real como "futura".
3. **Riesgo:** `crypto.randomUUID()` solo funciona con HTTPS o en `localhost`. Al abrir la app desde el celular por la IP de la red local, agregar un vehículo fallaba en silencio.
4. **Inconsistencia en los docs:** `requirements.md` llama "Realizado" al estado verde y la interfaz muestra "Al día".
5. **Menor:** si fallaba eliminar un vehículo o un registro, el diálogo se cerraba sin mensaje.

También confirmó que RF-01 a RF-23 y RNF-01 a RNF-08 están implementados y que se cumplen las reglas de arquitectura (`domain/` puro, solo `storage/` toca el `localStorage`, sin `any` ni casts).

**Decisión del equipo:**

- Corregir los puntos 1, 2, 3 y 5, cada uno con su test y en un commit separado, en la rama `fix/review-findings`.
- Punto 4: no cambiar `requirements.md` (la regla del proyecto es no modificarlo sin pedirlo). Se aclaró en `docs/design.md` que "Realizado" es el estado y "Al día" su texto en pantalla.
- La IA sugirió **no** partir el build en varios archivos por un aviso de tamaño (538 kB), porque lo pesado lo cargan todas las pantallas. El equipo estuvo de acuerdo: no aporta en un MVP.

**Cómo se verificó:**

- Para el bug 1 se escribió un test que reproduce el caso (`saves an "Otro" task after a failed try when every plan task is turned off`, en `ServiceFormPage.test.tsx`): **falla sin el arreglo y pasa con él**.
- Se agregaron tests nuevos para la fecha a medianoche (`useToday.test.ts`) y para los ids fuera de HTTPS (`createId.test.ts`).
- `typecheck`, `lint` y `test:run` pasaron (de 240 a 247 tests).
- Se revisó el PR #30 antes de integrarlo.

---

## Intervención 3 — Diseño: formularios en pantallas anchas

**Etapa:** ajustes de interfaz, después de probar la app en el navegador.

**Prompt:**

> cuando estemos en web que el formulario ocupe la pantalla completa

**Propuesta de la IA:**

No aplicó el cambio directamente. Avisó que chocaba con `docs/design.md` ("los formularios mantienen un ancho de lectura cómodo, unos 560 px, en lugar de ocupar todo el ancho") y que tocaba dos features y los docs, así que, según `CLAUDE.md`, primero había que acordar un plan.

**Decisión del equipo:**

> el formulario de mobile se quedara como esta y el de web que tenga dos inputs por fila

En lugar de estirar los campos a todo el ancho, se decidió usar todo el ancho con **dos campos por fila** en pantallas grandes y dejar una columna en el celular. Se actualizó primero `docs/design.md` y después el código.

**Cómo se verificó:**

- Se probó la app en el navegador en tamaño celular y escritorio.
- En esa revisión manual el equipo encontró que **la IA solo había aplicado el cambio a un formulario**:

  > estaba revisando el proyecto y note un par de cosas, solo hay 1 formulario donde cambiaste lo que te dije de usar 2 filas para web y 1 para mobile. quiero que este comportamiento este en todos los formularios. corrigelo

  Se corrigió en el resto de los formularios (PR #34). De la misma revisión salió otra mejora: si un formulario tiene errores al guardar, la página se desplaza con suavidad hasta el primero y le pone el foco (sin animación si el usuario pidió reducir el movimiento). Tiene sus tests en `ServiceFormPage.test.tsx`.
- `typecheck`, `lint` y `test:run` en verde antes de cada commit.

**Aprendizaje:** los checks automáticos pasaban, pero no detectaban que el cambio estaba incompleto. La revisión manual de la interfaz sigue siendo necesaria.
