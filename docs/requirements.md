# ServiceTrack — Requerimientos

## Descripción general

Página web personal para llevar el control del mantenimiento de uno o varios vehículos. El usuario registra sus vehículos con modelo y kilometraje actual, y el sistema calcula qué mantenimientos le tocan según el plan del modelo.

El sistema también guarda un historial de los mantenimientos realizados (fecha, kilometraje, costo y taller) y muestra notificaciones simuladas con colores según la urgencia.

**Objetivos:**

- Saber en todo momento qué mantenimiento le toca a cada vehículo y cuánto falta.
- Detectar mantenimientos atrasados o urgentes de un vistazo.
- Tener un registro de lo que se hizo, dónde y cuánto costó.

## Usuario y restricciones técnicas

El sistema tiene un solo tipo de usuario: el dueño de los vehículos. No hay login, registro de cuenta ni rol de administrador.

| Aspecto | Definición |
| --- | --- |
| Tipo de aplicación | Página web personal, usada en el celular o la computadora de cada usuario (no en un tótem compartido) |
| Backend | No tiene |
| Base de datos | No tiene |
| Planes de mantenimiento | Archivo JSON incluido en el proyecto, de solo lectura |
| Datos del usuario | `localStorage` del navegador: vehículos e historial |
| Notificaciones | Simuladas, calculadas a partir del `localStorage` (no son notificaciones push reales) |
| Administración del catálogo | Se edita el JSON a mano; no hay panel de administración |

## Requerimientos funcionales

### Gestión de vehículos

- **RF-01** El usuario puede registrar varios vehículos indicando marca, modelo, año, nombre del vehículo (opcional), placa (opcional) y kilometraje actual.
- **RF-02** La marca, el modelo y el año se eligen del catálogo definido en el JSON.
- **RF-03** El usuario puede ver la lista de sus vehículos con un indicador de mantenimientos pendientes: la cantidad de tareas vencidas, urgentes y próximas de cada vehículo.
- **RF-04** El usuario puede editar y eliminar un vehículo. Eliminar pide confirmación y borra también su historial. Al editar, el km actual sigue las mismas reglas que RF-05. Además, el formulario de edición muestra un campo aparte, "Km al registrar en la app" (el punto de partida de RF-08), que se puede editar solo mientras el vehículo no tenga registros en su historial y no puede ser mayor que el km actual. Sirve para corregir un km mal escrito al registrar el vehículo.
- **RF-05** El usuario puede actualizar el kilometraje actual de cada vehículo desde su detalle (el vehículo se usó). No puede ser menor que el km con que se registró el vehículo ni que el km del registro más alto de su historial. Esta acción nunca cambia el km con que se registró.

### Cálculo de mantenimientos

- **RF-06** Cada modelo tiene un plan de mantenimiento en el JSON: una lista de tareas con su intervalo en km, en meses o en ambos (por ejemplo, cambio de aceite cada 5.000 km o 6 meses, lo que ocurra primero).
- **RF-07** Para cada tarea, el próximo mantenimiento se calcula desde su último registro: km del registro más el intervalo en km, y fecha del registro más el intervalo en meses. Vence con lo que ocurra primero. El último registro de una tarea es el de fecha más reciente que la incluye; si hay dos con la misma fecha, el de mayor km.
- **RF-08** Si una tarea nunca se registró, el vencimiento por km es el primer múltiplo de su intervalo **mayor** que el km con que se registró el vehículo en la aplicación (por ejemplo, registrado con 44.600 km y aceite cada 5.000 km: toca a los 45.000; registrado con 45.000 km: toca a los 50.000). Ese vencimiento queda fijo aunque el km actual cambie, así que la tarea puede llegar a vencer. El vencimiento por tiempo se cuenta desde la fecha en que el vehículo se registró en la aplicación.
- **RF-09** El sistema muestra, por vehículo, cada tarea activa (RF-23) con el km y la fecha en que toca, y lo que falta (o el atraso) en km y en días. Las tareas sin estado (ver Reglas de negocio) también se muestran, en gris y con el texto "Sin registro". Las tareas se ordenan igual que las notificaciones (por estado y por porcentaje consumido) y las que no tienen estado van al final.

### Historial de mantenimientos

- **RF-10** Al marcar un mantenimiento como realizado, o al elegir "Registrar mantenimiento" en el detalle o el historial del vehículo (por ejemplo, para una visita que solo tiene trabajos de tipo "Otro"), se abre un formulario que el usuario llena a mano con: fecha, kilometraje, costo total de la visita, taller, tareas realizadas y notas (opcional).
- **RF-11** La fecha viene con la de hoy y el kilometraje con el km actual del vehículo; ambos son editables. Si el formulario se abre desde una tarea (detalle del vehículo o notificación), esa tarea viene marcada.
- **RF-12** Un registro puede incluir varias tareas hechas en la misma visita al taller.
- **RF-13** (Opcional) El campo taller sugiere los nombres que el usuario ya ingresó antes.
- **RF-14** El usuario puede ver el historial de cada vehículo, ordenado del más reciente al más antiguo (si dos registros tienen la misma fecha, primero el de mayor km, igual que en RF-07), con fecha, km, taller, costo y tareas.
- **RF-15** El historial de cada vehículo muestra un resumen: total gastado, cantidad de visitas al taller (registros) y fecha de la última.
- **RF-16** El usuario puede editar y eliminar un registro del historial. Eliminar pide confirmación.
- **RF-17** Además de las tareas del plan, el usuario puede registrar un mantenimiento de tipo "Otro" escribiendo su nombre (por ejemplo, "Cambio de una llanta"). Aparece en el historial con el resto, pero no genera notificaciones porque no tiene intervalo.

### Notificaciones

- **RF-18** Existe una vista de notificaciones que reúne las tareas de todos los vehículos clasificadas por estado y color.
- **RF-19** Cada notificación muestra la tarea, el vehículo, el estado y un mensaje con lo que falta (o el atraso), o el km y la fecha en que se realizó.
- **RF-20** La vista permite filtrar por estado y por vehículo, y muestra la cantidad de notificaciones de cada estado.
- **RF-21** Las notificaciones vencidas, urgentes y próximas tienen una acción "Marcar como realizado" que abre el formulario de RF-10.
- **RF-22** El encabezado muestra un contador con la suma de notificaciones vencidas y urgentes.

### Tareas por vehículo

- **RF-23** El usuario puede desactivar tareas del plan para un vehículo concreto (por ejemplo, "Bujías" en un motor diésel) y volver a activarlas, desde el formulario de edición del vehículo. Una tarea desactivada no aparece en el detalle del vehículo ni en el formulario de registro, no genera notificaciones y no cuenta en los indicadores ni en el contador. Sus registros anteriores se conservan en el historial. Al reactivarla, su vencimiento se calcula como siempre: desde su último registro o, si no tiene, según RF-08.

### Apariencia

- **RF-24** El usuario puede cambiar entre el tema claro y el oscuro con un control del encabezado que muestra una luna y un sol, con el tema actual resaltado y el nombre del tema al que cambia ("Modo oscuro" o "Modo claro"), disponible en todas las vistas (en celular, dentro del menú). Por defecto, la app usa el tema claro, aunque el sistema operativo esté en oscuro; cuando el usuario elige el oscuro, la app lo recuerda en ese navegador. El cambio de tema no modifica ningún dato ni la información que se muestra: los estados mantienen su texto y su color (RNF-05), con el contraste AA en los dos temas.

## Reglas de negocio

### Estados de las notificaciones

Cada tarea de cada vehículo se clasifica en uno de estos estados, evaluados en este orden:

| Estado | Color | Condición |
| --- | --- | --- |
| Vencido | Rojo | El km actual superó el km en que tocaba la tarea, o ya pasó la fecha en que tocaba |
| Urgente | Naranja | Faltan 500 km o menos, o 15 días o menos |
| Próximo | Amarillo | Faltan más de 500 km y hasta 2.000 km, o más de 15 días y hasta 45 días |
| Realizado | Verde | La tarea tiene al menos un registro en el historial |

- Las tareas que nunca se registraron y a las que les faltan más de 2.000 km y más de 45 días quedan sin estado: no se muestran en notificaciones y en el detalle del vehículo aparecen en gris como "Sin registro".
- Si una tarea vence por km y por tiempo, toma el estado más urgente de los dos.
- Límites exactos: con 0 km o 0 días restantes la tarea es **Urgente**. Es **Vencido** solo con km o días negativos (cuando el km actual supera el km del vencimiento o la fecha actual es posterior a la del vencimiento).
- La fecha de vencimiento por tiempo se calcula sumando meses calendario. Si el día no existe en el mes de destino, se usa el último día de ese mes (31 de agosto + 6 meses = 28 de febrero, o 29 si es bisiesto).
- Los umbrales (500 km, 2.000 km, 15 días y 45 días) se configuran en el código (`domain/config.ts`), no desde la interfaz.
- Las notificaciones se ordenan por estado (vencido, urgente, próximo, realizado) y, dentro de cada estado, por el porcentaje del intervalo ya consumido, de mayor a menor. El porcentaje es `1 − lo que falta ÷ intervalo`, calculado en km y en días; si la tarea tiene los dos, se usa el mayor. Por ejemplo, con 400 km restantes de un intervalo de 5.000 km, el consumo es 92 %.

### Validaciones del historial

- La fecha no puede ser futura.
- El costo total de la visita es obligatorio y no puede ser negativo. Moneda: bolivianos (Bs).
- El taller es obligatorio.
- Debe seleccionarse al menos una tarea (del plan o de tipo "Otro").
- Si el km ingresado es mayor al km actual del vehículo, el km actual se actualiza a ese valor.
- Editar o eliminar un registro no baja el km actual del vehículo.
- Si el km no es coherente con otros registros del mismo vehículo (menor que el de un registro de fecha anterior, o mayor que el de uno de fecha posterior), se muestra una advertencia, pero se permite guardar.

### Recalcular

- Las notificaciones y los vencimientos no se guardan: se recalculan cada vez que cambia el km de un vehículo, el historial o la fecha actual (las tareas por tiempo cambian de estado con el paso de los días).
- Al guardar un registro, solo cambian de estado las tareas del plan marcadas en él: pasan a **Realizado** (verde) y su próximo vencimiento se recalcula desde el km y la fecha registrados. Los mantenimientos de tipo "Otro" del mismo registro quedan en el historial, pero no cambian el estado de ninguna tarea. Por ejemplo, si en una visita se registran "Cambio de aceite" (tarea del plan) y "Cambio de una llanta" (tipo "Otro"), solo el cambio de aceite pasa a Realizado.
- Excepción: si el registro es de un mantenimiento hecho hace tiempo (fecha antigua o km bastante menor que el actual), el vencimiento calculado desde ese registro puede haber pasado ya o estar cerca, y la tarea queda en el estado que le corresponda (vencido, urgente o próximo) en lugar de verde. Por ejemplo, si hoy se registra un cambio de aceite hecho hace 7 meses, y el intervalo es de 6 meses, la tarea queda **Vencida**, porque ya toca cambiarlo otra vez.
- Al eliminar un registro, sus tareas vuelven al estado que les corresponda según su registro anterior o, si no les queda ninguno, según RF-08.

### Ejemplo

Hoy es 8 de diciembre de 2026. Toyota Hilux con 44.600 km. Último cambio de aceite registrado el 15 de octubre de 2026 a los 40.000 km; el intervalo es de 5.000 km o 6 meses.

- Por km: toca a los 45.000 km; faltan 400 km → Urgente.
- Por tiempo: toca el 15 de abril de 2027; faltan 128 días → sin alerta por tiempo.

Se toma el más urgente, así que la tarea aparece como **Urgente** (naranja).

### Catálogo

- Si el modelo de un vehículo ya no existe en el catálogo, el vehículo se muestra como "Modelo no disponible", usa el plan base y se puede editar para elegir otro modelo.
- Si una tarea deja de estar en el plan de un vehículo (porque se editó el vehículo y se eligió otro modelo, porque cambió el JSON o porque el usuario la desactivó, RF-23), sus registros anteriores se conservan. Siguen apareciendo en el historial con el nombre de la tarea del catálogo, o con su id si la tarea ya no existe, pero esa tarea ya no genera notificaciones. Esos registros se pueden editar sin perder esa tarea; lo que no se puede es agregar a un registro una tarea que no está en el plan.
- El rango de años de cada modelo va desde el año en que se empezó a vender (como mínimo, 2000) hasta el año modelo más reciente a la venta, para que también se puedan registrar autos usados.

### Costo por visita

Se registra un solo costo total por visita al taller. Los talleres no cobran de una sola forma: muchos cobran por tarea realizada ([La Nación](https://www.lanacion.com.ar/autos/cuanto-cobra-un-mecanico-por-hora-en-argentina-en-marzo-2026-nid10032026/)), otros por hora o con una tarifa fija por trabajo ([C3 Care Car Center](https://www.c3carecarcenter.com/blog/precios-mecanicos/)), y los concesionarios suelen vender cada mantenimiento programado a un precio único ([Toyota Colombia](https://www.toyota.com.co/wp-content/uploads/2023/02/Brochure_MPT_16_02_2023-V2.pdf)). En todos los casos el usuario recibe una factura con un total por visita, que es el dato que siempre tiene a mano.

## Plan de mantenimiento base

El MVP usa un mismo plan base para todos los modelos, con intervalos conservadores para Sudamérica. Todas las tareas aplican a todos los modelos; si alguna no aplica a un vehículo concreto, el usuario la desactiva (RF-23). Cada tarea vence por km o por meses, lo que ocurra primero; un guion indica que esa tarea no vence por ese criterio.

| Tarea | Cada (km) | Cada (meses) |
| --- | --- | --- |
| Cambio de aceite y filtro de aceite | 5.000 | 6 |
| Rotación de llantas | 10.000 | – |
| Filtro de aire del motor | 20.000 | – |
| Filtro de aire de cabina | 40.000 | 24 |
| Líquido de frenos | 40.000 | 24 |
| Refrigerante | 40.000 | 24 |
| Bujías | 60.000 | – |
| Correa de distribución | 60.000 | 48 |
| Revisión de batería | – | 12 |

Las tareas con meses existen porque algunos componentes se degradan con el tiempo aunque el auto se use poco: el aceite, el líquido de frenos (absorbe humedad) y el refrigerante. La revisión de batería vence solo por tiempo.

Referencias usadas para los intervalos:

- Aceite cada 5.000 km o 6 meses en Sudamérica: [manual Kia](https://ownersmanual.kia.com/full_webhelp/SK3/2025/es_ES/20240516001406_images_xml/topics/chapter9_4_5.html) y [plan Hilux](https://www.c3carecarcenter.com/taller-de-mecanica/mantenimiento-1/mantenimiento-automotriz-toyota-hilux/).
- Líquido de frenos y filtro de cabina cada 40.000 km o 2 años: [manual Mazda CX-5](https://owners-manual.mazda.com/gen/en/cx-5/cx-5_8ft7eo17b/contents/07020104.html).
- Refrigerante cada 2 años o 40.000 km: [Kia Perú](https://www.kia.com/pe/util/news/cada-cuanto-realizar-mantenimiento-preventivo.html).
- Correa de distribución cada 60.000 km o 48 meses: [Nissan Sudáfrica](https://www.nissan.co.za/content/dam/Nissan/za/Maintenance/new/Magnite_1.0L_Non_turbo.pdf).

Rotación de llantas, filtro de aire del motor, bujías y revisión de batería usan intervalos habituales, todavía sin una referencia específica.

Los fabricantes difieren entre sí: Mazda indica servicio cada 10.000 km o 12 meses para el CX-5 en Australia, y algunos refrigerantes de larga duración duran 10 años. El JSON permite que cada modelo sobrescriba un intervalo o quite una tarea, así que estos valores se pueden ajustar por modelo sin cambiar el código.

## Catálogo inicial (MVP)

El JSON inicial incluye 4 marcas y 4 modelos por marca, todos con el plan base.

| Marca | Modelos |
| --- | --- |
| Toyota | Hilux, Corolla, RAV4, Land Cruiser Prado |
| Suzuki | Swift, Grand Vitara, Vitara, Jimny |
| Nissan | Frontier, Sentra, Kicks, X-Trail |
| Mazda | CX-5, Mazda3, CX-30, BT-50 |

Suzuki, Toyota y Nissan son históricamente las marcas líderes en Bolivia; la Hilux es el modelo más vendido de Toyota y el Grand Vitara el de Suzuki ([eju.tv](https://eju.tv/?p=535877)). El resto de los modelos se eligió entre los más vendidos de cada marca en la región.

## Vistas

| Vista | Contenido | Acciones |
| --- | --- | --- |
| Mis vehículos | Tarjetas con nombre del vehículo, marca y modelo, placa (si tiene), km actual e indicador de pendientes | Agregar vehículo, abrir detalle |
| Agregar / editar vehículo | Formulario: marca, modelo, año, nombre del vehículo, placa, km actual. Al editar, también "Km al registrar en la app" (solo editable si el vehículo no tiene registros) y la lista de tareas del plan para activarlas o desactivarlas (RF-23) | Guardar, cancelar, eliminar |
| Detalle del vehículo | Datos del vehículo (incluida la placa, si tiene) y lista de tareas activas con estado, km y fecha en que tocan, y lo que falta | Actualizar km, marcar como realizado, registrar mantenimiento, activar o desactivar tareas (lleva al formulario de edición), ver historial |
| Registrar / editar mantenimiento | Formulario: fecha, km, costo total, taller, tareas realizadas (incluido "Otro"), notas | Guardar, cancelar |
| Historial del vehículo | Resumen (total gastado, cantidad de visitas, última visita) y lista de registros | Registrar mantenimiento, ver detalle (se expande en la lista), editar, eliminar |
| Notificaciones | Tarjetas con color por estado y filtros por estado y vehículo, con contador | Filtrar, marcar como realizado, ir al vehículo |

El encabezado, presente en todas las vistas, incluye la navegación y el contador de notificaciones vencidas y urgentes.

## Requerimientos no funcionales

- **RNF-01** La aplicación funciona solo en el navegador, sin servidor ni conexión a una API.
- **RNF-02** Los datos persisten en el `localStorage` y se mantienen al cerrar y volver a abrir el navegador.
- **RNF-03** Si los datos del `localStorage` están vacíos o corruptos, la aplicación inicia sin vehículos en lugar de fallar. Si están corruptos, antes guarda una copia del texto original para no perderlo.
- **RNF-04** La interfaz es responsive y se puede usar en celular y en computadora.
- **RNF-05** Los colores de estado se acompañan siempre de un texto o ícono, para que se entiendan sin depender solo del color.
- **RNF-06** Los números se muestran con formato local (por ejemplo, 45.000 km y Bs 350,00).
- **RNF-07** Agregar un modelo o cambiar un intervalo se hace editando solo el JSON, sin tocar el código.
- **RNF-08** Si no se pueden guardar los datos (por ejemplo, porque el `localStorage` está lleno), la aplicación muestra un error y los cambios se mantienen en pantalla hasta que se recargue la página.

## Fuera de alcance

- Backend, base de datos y sincronización entre dispositivos.
- Login, cuentas de usuario y roles.
- Panel de administración del catálogo.
- Notificaciones reales (push, email o WhatsApp).
- Agenda de citas con talleres.
- Historial general de todos los vehículos: el historial se consulta por vehículo.
- Desglose del costo por tarea: se registra solo el total de la visita.
- Exportar e importar los datos como respaldo. Los datos viven solo en el navegador ([ADR 001](decisions/001-sin-backend-localstorage.md)).
