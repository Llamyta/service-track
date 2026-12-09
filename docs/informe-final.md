# ServiceTrack — Agenda de mantenimiento de vehículos

| | |
| --- | --- |
| **Integrantes** | Maria Bernarda Serrano Larrea · Isabel _(apellidos)_ |
| **Módulo** | Módulo 1: Fundamentos del Desarrollo Web Full Stack con Inteligencia Artificial |
| **Fecha de entrega** | 10/12/2026 |
| **Repositorio** | https://github.com/Llamyta/service-track |

## 1. Antecedentes

Los vehículos necesitan mantenimientos periódicos: cambio de aceite, rotación de llantas, filtros, líquido de frenos, batería. Cada tarea tiene su propio intervalo, en kilómetros, en meses o en ambos ("cada 5.000 km o 6 meses, lo que ocurra primero").

Hoy la mayoría de los dueños de vehículos particulares lleva ese control con el sticker que pega el taller en el parabrisas, una libreta en la guantera, la memoria o lo que les recuerda el mecánico. El sticker solo sirve para el aceite, la libreta se pierde o queda incompleta y ninguno de esos medios avisa cuándo toca algo.

## 2. Identificación del problema

- **Dificultad:** saber qué mantenimiento le toca a cada vehículo y cuánto falta, cuando cada tarea tiene un intervalo distinto por km y por tiempo, y cuando se tiene más de un vehículo.
- **Usuarios afectados:** dueños de uno o varios vehículos particulares, sin conocimientos de mecánica ni herramientas de gestión de flotas.
- **Consecuencia:** mantenimientos atrasados que desgastan el vehículo y terminan en reparaciones más caras, y ningún registro de qué se hizo, dónde y cuánto costó.

## 3. Objetivos

**Objetivo general:** desarrollar una aplicación web que permita al dueño de un vehículo saber qué mantenimiento le toca y cuánto falta, y llevar el historial de lo realizado.

**Objetivos específicos** (verificables en la demostración):

1. Registrar un vehículo eligiendo marca, modelo y año de un catálogo y ver, para cada tarea del plan, el km y la fecha en que toca y su estado por color y texto.
2. Registrar un mantenimiento y comprobar que la tarea pasa a "Al día" y su próximo vencimiento se recalcula desde ese registro.
3. Ver en una vista de notificaciones todas las tareas vencidas, urgentes y próximas de todos los vehículos, con filtros por estado y por vehículo.
4. Validar los datos ingresados y mostrar mensajes claros de error, de confirmación y de ausencia de datos.

## 4. Alcance y solución técnica

**Funciones implementadas:** alta, edición y eliminación de vehículos (con confirmación); cálculo de vencimientos por km y por tiempo, con estados Vencido, Urgente (≤ 500 km o ≤ 15 días), Próximo (≤ 2.000 km o ≤ 45 días) y Al día; registro, edición y eliminación de mantenimientos con varias tareas por visita y tareas de tipo "Otro"; historial con total gastado; notificaciones con filtros y contador en el header; desactivación de tareas por vehículo; sugerencia de talleres ya usados.

**Tecnologías:** Vite, React y TypeScript (modo estricto), React Router, Tailwind CSS, React Hook Form, Zod, date-fns, y Vitest con React Testing Library. Sin backend: es un MVP de uso personal.

**Flujo de la información:**

```
 Hosting estático ──► Navegador: React (interfaz)
                            │  acción del usuario
                            ▼
 maintenance.json ──► domain/  (valida, calcula vencimientos y estados)
 (catálogo, solo lectura)   │  nuevo estado
                            ▼
                      state/ (store en memoria) ──► storage/ ──► localStorage
```

El catálogo de marcas, modelos y planes viene en un JSON incluido en el build. Los vehículos y el historial se guardan en el `localStorage`. Los vencimientos, estados y notificaciones no se guardan: se calculan cada vez con los datos, el catálogo y la fecha de hoy. La lógica de negocio está aislada en `domain/` como TypeScript puro, lo que permite testearla y reutilizarla si se agrega un backend (cuentas, base de datos central, notificaciones reales). El esquema completo está en el README.

## 5. Capturas de pantalla

![Figura 1](screenshots/01-mis-vehiculos.png)
**Figura 1.** Mis vehículos: cada vehículo muestra cuántas tareas tiene vencidas y urgentes; el header suma 4 avisos.

![Figura 2](screenshots/02-agregar-vehiculo.png)
**Figura 2.** Agregar vehículo: marca, modelo y año se eligen del catálogo; cada campo tiene su label.

![Figura 3](screenshots/03-detalle-vehiculo.png)
**Figura 3.** Detalle del vehículo: cada tarea con su vencimiento, lo que falta o el atraso, y su estado por color y texto.

![Figura 4](screenshots/04-registrar-errores.png)
**Figura 4.** Registrar mantenimiento desde "Cambio de aceite" (ya marcado): al guardar sin costo ni taller, se muestran los errores y el foco va al primero.

![Figura 5](screenshots/05-notificaciones.png)
**Figura 5.** Notificaciones de todos los vehículos, con filtros y la cantidad de cada estado.

![Figura 6](screenshots/06-menu-celular-foco.png)
**Figura 6.** Vista en celular: menú abierto con el teclado y foco visible en el botón de cerrar.

## 6. Pruebas y uso de IA

**Pruebas** (detalle en [`docs/testing.md`](https://github.com/Llamyta/service-track/blob/main/docs/testing.md)): 251 tests automáticos pasan, además de `typecheck` y `lint`.

| Prueba | Resultado |
| --- | --- |
| Ejecución correcta: agregar un vehículo con 44.600 km → el aceite toca a los 45.000 (Urgente) → registrar el cambio → pasa a "Al día" y aparece en el historial | ✅ |
| Entrada inválida y casos límite: formulario vacío, km menor al permitido, fecha futura, umbral exacto de 500 km, fin de mes, datos corruptos en el `localStorage` | ✅ La app no guarda, explica cada error y no se rompe |
| Teclado: flujo completo con `Tab` y `Enter`, sin mouse; `Esc` cierra el diálogo de confirmación y el menú del celular | ✅ Foco siempre visible (Figura 6) |

**Aporte de la IA** (registro completo en [`docs/ai-log.md`](https://github.com/Llamyta/service-track/blob/main/docs/ai-log.md)): el proyecto se desarrolló con Claude Code siguiendo las reglas de `CLAUDE.md`. Con la app terminada, se le pidió una revisión del proyecto en busca de bugs. La IA encontró que el formulario de mantenimiento quedaba trabado si el vehículo no tenía tareas activas y el primer intento fallaba, y lo reprodujo con un test. También encontró que la fecha de "hoy" no cambiaba a medianoche y que los ids fallaban fuera de HTTPS. **Decisión del equipo:** corregir cada bug en un commit separado y con su test, sin modificar `requirements.md`. **Verificación:** el test del bug falla sin el arreglo y pasa con él, y todos los checks quedaron en verde.

## 7. Conclusiones

Se cumplieron los cuatro objetivos específicos: el flujo de agregar un vehículo, ver sus vencimientos, registrar un mantenimiento y consultar las notificaciones funciona de principio a fin, con validaciones y mensajes para cada caso. Separar la lógica de negocio en un dominio puro y escribir los requerimientos antes de programar permitió usar la IA con control: la IA proponía, el equipo decidía, y los tests verificaban.

**Mejoras pendientes:** exportar e importar los datos (hoy solo viven en un navegador), notificaciones reales por correo o push, y un backend con cuentas para usar la app en varios dispositivos.

**Repositorio:** https://github.com/Llamyta/service-track
**Versión en línea:** _completar si se publica (Netlify o Vercel)_
