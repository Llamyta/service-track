# Diseño

Dirección visual de ServiceTrack. Todo componente o vista nueva sigue este documento. Para trabajo de interfaz, usa también la skill `frontend-design` (`.claude/skills/frontend-design/`), respetando lo que se fija aquí: este documento es el brief y manda sobre la skill.

## Tema, público y propósito

- **Tema:** el mantenimiento de autos en Bolivia: el taller, la libreta de servicio y el sticker de "próximo cambio de aceite" que se pega en el parabrisas.
- **Público:** dueños de uno o varios vehículos, sin conocimientos de mecánica, que usan la app en el celular.
- **Propósito principal:** responder de un vistazo "¿qué le toca a mi auto y cuándo?".
- **Tono visual:** amigable y claro, como una app de servicio para el auto: fondo luminoso, tarjetas blancas redondeadas, un violeta índigo para las acciones y colores suaves. Nada que se sienta técnico o frío.

## Color

### Base

| Token | Hex | Uso |
| --- | --- | --- |
| `ink` | `#1F2430` | Texto principal e íconos |
| `muted` | `#646A7A` | Texto secundario (fechas, km, descripciones) |
| `background` | `#F4F5F9` | Fondo de la app |
| `surface` | `#FFFFFF` | Tarjetas, formularios, barra de navegación |
| `line` | `#E3E5EC` | Bordes de campos y separadores |
| `primary` | `#4F46E5` | Acciones: botón principal, enlaces, pestaña activa, foco |
| `primary-soft` | `#ECEBFD` | Fondos suaves: sticker de próximo servicio, opción seleccionada, fondo de íconos |
| `danger` | `#B71C1C` | Mensajes de error de los formularios y acciones destructivas ("Eliminar") |
| `danger-soft` | `#FDECEC` | Fondo de los avisos de error, como el de "No se pudo guardar" |

### Estados

Los tonos vienen de `docs/requirements.md` → Estados de las notificaciones (rojo, naranja, amarillo, verde y gris). Cada estado tiene un color para el texto y la barra, y un fondo suave para su etiqueta, que es lo que lo hace amigable sin perder claridad.

| Estado | Token de texto y barra | Hex | Token de fondo suave | Hex |
| --- | --- | --- | --- | --- |
| Vencido (rojo) | `status-overdue` | `#B71C1C` | `status-overdue-soft` | `#FDECEC` |
| Urgente (naranja) | `status-urgent` | `#A84B05` | `status-urgent-soft` | `#FEF1E2` |
| Próximo (amarillo) | `status-upcoming` | `#7A5C00` | `status-upcoming-soft` | `#FDF6D8` |
| Realizado (verde) | `status-done` | `#2E7D32` | `status-done-soft` | `#E8F5E9` |
| Sin registro (gris) | `status-none` | `#596570` | `status-none-soft` | `#EEF0F3` |

- El amarillo puro no se lee como texto, así que "Próximo" usa un amarillo oscuro para el texto y además `status-upcoming-accent` (`#E0B000`) para la barra lateral de la tarea.
- Todas las combinaciones de texto sobre su fondo suave, sobre blanco y sobre el fondo de la app cumplen el contraste AA (4,5:1). El blanco sobre `primary` también (6,3:1).
- `danger` tiene el mismo tono que "Vencido", pero es otro token: los errores y las acciones destructivas no son un estado, así que no usan los colores de estado.
- Los colores de estado se usan solo para estados, siempre acompañados de su texto ("Vencido", "Urgente", "Próximo", "Al día", "Sin registro"), como pide RNF-05. En el código salen de un único mapeo en `shared/ui`.
- El estado que `docs/requirements.md` llama **Realizado** se muestra en la interfaz con el texto "Al día": la tarea tiene un registro y todavía no le toca. En los requerimientos y en este documento, "Realizado" y "Al día" son el mismo estado (`done`).

### Tema oscuro

El tema oscuro (RF-24) es el mismo sistema de tokens con otros valores: los componentes no cambian, solo los colores. Es un **gris carbón neutro con el violeta como acento**, al estilo de los paneles oscuros actuales: fondo casi negro sin llegar al negro puro, tarjetas un tono más claras y el violeta reservado para las acciones y lo activo. Es la única excepción a "nada de grises de base" (ver Qué evitar): solo vale en este tema, que el usuario elige a propósito.

| Token | Claro | Oscuro |
| --- | --- | --- |
| `ink` | `#1F2430` | `#F1F1F4` |
| `muted` | `#646A7A` | `#A1A1AC` |
| `background` | `#F4F5F9` | `#18181D` |
| `surface` | `#FFFFFF` | `#23232A` |
| `line` | `#E3E5EC` | `#34343D` |
| `primary` | `#4F46E5` | `#A88BFF` |
| `primary-soft` | `#ECEBFD` | `#2F2945` |
| `danger` | `#B71C1C` | `#FF8F8F` |
| `danger-soft` | `#FDECEC` | `#3D2328` |

| Estado | Texto y barra (oscuro) | Fondo suave (oscuro) |
| --- | --- | --- |
| Vencido | `#FF8F8F` | `#3D2328` |
| Urgente | `#FFB36B` | `#3B2D1E` |
| Próximo | `#F0CF5E` (barra: `#E0B000`) | `#37321C` |
| Realizado | `#86D48C` | `#1E3324` |
| Sin registro | `#B0B4BE` | `#2C2D35` |

- Todas las combinaciones de texto sobre su fondo suave, sobre `surface` y sobre `background` cumplen AA; la más baja es `primary` sobre `primary-soft` (5,1:1). El botón principal lleva texto `surface` sobre `primary` (5,8:1).
- En oscuro, las tarjetas se separan del fondo por su tono, no por la sombra: la sombra suave casi no se ve sobre un fondo oscuro, y no hace falta reforzarla.
- Los campos de fecha, las casillas y las barras de desplazamiento del navegador también se ven oscuros (`color-scheme: dark`).
- El tema claro es el de por defecto, aunque el sistema operativo esté en oscuro: es la identidad luminosa de la app. El oscuro se usa solo si el usuario lo elige.

## Tipografía

- **Familia:** la fuente del sistema (`font-sans` de Tailwind). No se carga ninguna fuente web: la app funciona igual sin conexión y no suma dependencias.
- **Cifras:** km, montos y fechas usan números tabulares (`tabular-nums`) para que queden alineados.
- **Escala:** 14 px (datos secundarios), 16 px (texto), 20 px (títulos de sección), 28 px (nombre del vehículo y dato principal del sticker).
- **Pesos:** 400 para el texto, 500 para etiquetas y botones, 600 para títulos y datos clave.
- Textos en tipo oración, nunca en MAYÚSCULAS, y líneas de menos de 80 caracteres.

## Formas y espacios

- **Tarjetas:** fondo `surface` sobre `background`, radio de 16 px, sin borde y con una sombra muy suave (`0 1px 3px` de `ink` al 6 %) solo para separarlas del fondo.
- **Botón principal:** `primary` con texto blanco, ancho completo en celular, radio de 12 px y al menos 48 px de alto, como el botón "Guardar" de un formulario. Un solo botón principal por pantalla.
- **Botones secundarios:** texto `primary` sobre `primary-soft`, mismo radio.
- **Campos de formulario:** fondo `surface`, borde `line` y radio de 12 px; con foco, borde `primary`. Los desplegables ocultan la flecha del navegador y muestran una propia (un chevron de trazo, en `muted`) a 12 px del borde derecho, el mismo margen que el texto a la izquierda; el texto de la opción nunca queda debajo de ella.
- **Etiquetas de estado:** texto del estado sobre su fondo suave, con forma de píldora.
- Espaciado generoso: 16 px de margen lateral en celular y 12–16 px entre tarjetas.

## Layout

- Mobile first, una sola columna en celular y un ancho máximo de lectura en computadora.
- **Saltar al contenido:** el primer elemento enfocable de todas las vistas es un enlace "Saltar al contenido" que lleva al contenido principal, para no recorrer todo el encabezado con `Tab` (WCAG 2.4.1). No se ve hasta recibir el foco; entonces aparece arriba a la izquierda, sobre el encabezado, como una píldora `surface` con texto `primary`, la sombra de las tarjetas, al menos 44 px de alto y el foco visible en `primary`. Al activarlo, el foco pasa al contenido principal, que no muestra contorno porque no es un control.
- **Encabezado:** fondo `surface` sólido, presente en todas las vistas y siempre fijo arriba (sticky), en computadora y en celular: al bajar, el contenido pasa por debajo y el encabezado queda sobre él. Mide 60 px de alto, y todo a lo que la página salta o enfoca (el primer error de un formulario, el elemento con foco al usar `Tab`, el contenido principal) se detiene debajo de él, nunca tapado. El menú del celular y los diálogos de confirmación se abren por encima del encabezado. Muestra el nombre de la app, que lleva a "Mis vehículos", y la navegación: "Vehículos" y "Notificaciones", cada una con ícono y texto. "Notificaciones" lleva el contador de vencidos y urgentes en una píldora `status-overdue-soft` (RF-22). La pestaña activa se marca en `primary`. Al final del encabezado va el control de tema (RF-24): una píldora con una luna y un sol, donde el tema actual va resaltado (fondo `primary`, ícono `surface`) y el otro en `muted`, dentro de un área de al menos 44×44 px. Pulsarlo cambia al otro tema. Su nombre es siempre el tema al que lleva: "Modo oscuro" en el tema claro y "Modo claro" en el oscuro. En el encabezado ese texto no se ve, pero lo anuncian los lectores de pantalla.
- **Navegación en celular:** el encabezado muestra solo el nombre de la app y un botón de menú, que lleva el mismo contador para que siga visible. El botón abre un menú lateral (drawer) desde la derecha con las dos opciones; se cierra con Esc, con su botón de cerrar, al tocar fuera o al elegir una opción. Debajo de las dos opciones, separado por una línea, el menú tiene el mismo control en una fila completa: el texto del tema al que lleva ("Modo oscuro" o "Modo claro") a la izquierda y la píldora con la luna y el sol a la derecha. Toda la fila se puede tocar. Desde el ancho de tablet, la navegación va visible en el encabezado.
- **Detalle del vehículo:** arriba, un encabezado centrado con un ícono del auto en un círculo `primary-soft`, el nombre del vehículo grande, debajo marca, modelo y año, y la placa (si tiene) en una píldora `surface` con borde `line`, como una pequeña placa. El resto de la pantalla va alineado a la izquierda.
- **Listas:** cada vehículo, tarea, registro o aviso es una tarjeta. La tarjeta de un vehículo muestra también su placa, si tiene.

### En computadora

Es una app web: en pantallas anchas el contenido no se estira.

- Contenido centrado con un ancho máximo de 1040 px.
- "Mis vehículos" y "Notificaciones" muestran sus tarjetas en una grilla de 2 o 3 columnas.
- En el detalle del vehículo, el encabezado y el sticker van en una columna a la izquierda, y la lista de tareas a la derecha. La columna izquierda queda fija (sticky) al bajar por la lista, justo debajo del encabezado, así el vehículo, el sticker y sus acciones siguen a la vista. Siempre queda fija; si en una pantalla baja no entra entera, se desplaza por dentro, así el km y los botones nunca quedan ocultos.
- Los formularios ocupan todo el ancho del contenido y, desde el ancho de tablet, ponen dos campos por fila, en el mismo orden que en celular. Los bloques largos (listas de tareas, notas, avisos y botones) ocupan la fila completa, y dentro de las listas de tareas las casillas y los campos "Otro mantenimiento" también van de a dos por fila. En celular todo sigue en una sola columna.
- Áreas táctiles de al menos 44×44 px y foco visible en `primary`.

### El elemento central: el sticker de próximo servicio

Es la pieza más llamativa de la app. Va arriba del detalle del vehículo, inspirado en el sticker del parabrisas: una tarjeta `primary-soft` con radio grande que muestra la tarea más urgente, su km o fecha, su estado y un botón para registrarla.

```
┌─────────────────────────────┐
│ ServiceTrack          [☰(2)]│  ← encabezado: menú con contador
├─────────────────────────────┤
│          ( 🚗 )             │  ← ícono del auto en círculo suave
│        La camioneta         │
│     Toyota Hilux 2020       │
│        ( 2345ABC )          │  ← placa, si tiene
│ ╭─────────────────────────╮ │
│ │ Próximo servicio        │ │  ← el sticker (primary-soft)
│ │ Cambio de aceite        │ │
│ │ 45.000 km   (Urgente)   │ │
│ │ Faltan 400 km      (→)  │ │
│ ╰─────────────────────────╯ │
│ Km actual 44.600 [Actualizar]│
│                             │
│ Mantenimientos              │
│ ╭─────────────────────────╮ │
│ │▌[🛢] Cambio de aceite    │ │  ← tarjeta: barra de estado,
│ │▌ 45.000 km   (Urgente)  │ │     ícono, nombre y etiqueta
│ ╰─────────────────────────╯ │
│ ╭─────────────────────────╮ │
│ │▌[🔋] Revisión de batería │ │
│ │▌ 10/12/2027   (Al día)  │ │
│ ╰─────────────────────────╯ │
│ [ Registrar mantenimiento ] │  ← botón principal
└─────────────────────────────┘
```

Los emojis del boceto solo marcan dónde va cada ícono; los íconos reales son SVG (ver Íconos).

## Íconos

- Cada tarea del plan tiene su ícono (aceite, llanta, filtro, frenos, refrigerante, bujía, correa, batería) dentro de un cuadrado redondeado `primary-soft`, para reconocerla de un vistazo. Los mantenimientos "Otro" usan un ícono genérico de herramienta.
- Íconos de trazo simple, del mismo grosor y en color `primary` o `ink`. Nunca reemplazan al texto: lo acompañan.
- El favicon (`public/favicon.svg`) es el ícono del auto en `primary` sobre un cuadrado redondeado `primary-soft`, con el trazo más grueso para que se lea a 16 px. El fondo claro lo separa de la barra de pestañas tanto en el tema claro como en el oscuro del navegador. `index.html` lleva además la `meta description` y `theme-color` con `surface`.
- Se dibujan como SVG dentro del proyecto. Usar una librería de íconos es una dependencia nueva y hay que preguntar antes (`CLAUDE.md` → Dependencias).

## Tooltips

Los botones que son **solo un ícono**, sin texto visible, muestran su descripción en un tooltip: el menú (☰), cerrar menú y cerrar aviso (✕), el control de tema del encabezado y la flecha del sticker. Los botones con texto visible no llevan tooltip: repetirían lo que ya se lee.

- **Aspecto:** una etiqueta pequeña debajo del ícono, alineada a su borde derecho para no salirse de la pantalla en los botones pegados al borde: fondo `ink`, texto `surface` de 14 px, radio de 8 px y la sombra de las tarjetas. En el tema oscuro, `ink` es claro, así que el tooltip se invierte y sigue destacando.
- **Texto:** el mismo nombre que el botón ya tiene para los lectores de pantalla ("Cerrar aviso", "Abrir menú", "Registrar Cambio de aceite"). Por eso el tooltip no se anuncia: los lectores de pantalla no lo leen dos veces.
- **Cuándo aparece:** en computadora, al dejar el mouse sobre el ícono un momento (400 ms, para que no salte al cruzar la pantalla) y al recibir el foco con el teclado. En celular, al mantener el dedo presionado (500 ms); un toque normal hace la acción de siempre, y mantener presionado no la ejecuta.
- **Cuándo se oculta:** al quitar el mouse, al perder el foco, al levantar el dedo o con `Esc`. Se puede pasar el mouse por encima del tooltip sin que desaparezca.
- **Movimiento:** aparece con un fundido breve, sin animación con `prefers-reduced-motion`.

## Movimiento

Solo en respuesta a una acción del usuario: al registrar un mantenimiento, la tarjeta de la tarea cambia de estado con una transición breve. Sin animaciones al cargar la página. Se respeta `prefers-reduced-motion`.

Si al guardar un formulario hay errores, la página se desplaza con suavidad hasta el primero (centrado en la pantalla) y el foco queda en ese campo, para que el error nunca quede fuera de la vista. Con `prefers-reduced-motion`, el salto es inmediato, sin animación.

## Textos

- Español simple, cercano, en voz activa y tipo oración.
- Cada acción conserva su nombre en todo el flujo: el botón "Registrar mantenimiento" confirma con "Mantenimiento registrado". Cada acción que guarda confirma con un aviso:
  - Mantenimientos: "Mantenimiento registrado", "Mantenimiento actualizado" y "Mantenimiento eliminado".
  - Vehículos: "Vehículo agregado", "Vehículo actualizado", "Vehículo eliminado" y "Km actualizado".
- Los estados vacíos invitan a actuar, con un ícono amable y un botón: "Agrega tu primer vehículo para ver qué mantenimientos le tocan".
- Los errores dicen qué pasó y cómo resolverlo, sin disculpas ni vaguedades: "No se pudo guardar: el almacenamiento del navegador está lleno".
- Cada vista tiene su título en la pestaña del navegador (WCAG 2.4.2): "<título de la vista> · ServiceTrack", por ejemplo "Agregar vehículo · ServiceTrack" o "Suzuki Swift 2018 · ServiceTrack". Es el mismo texto del `<h1>`, también en "Mis vehículos", para que todas las vistas se anuncien igual. Las vistas de "no encontrado" y la pantalla de error también llevan el suyo.

## Qué evitar

- Colores grises y negros como base en el tema claro: la app tiene que sentirse luminosa y amable. El tema oscuro es la excepción: un gris carbón con acento violeta, nunca negro puro (ver Tema oscuro).
- Usar los colores de estado como decoración, o un estado indicado solo con color.
- Más de un botón principal por pantalla.
- Degradados, banners promocionales e ilustraciones decorativas que no informan nada.
- Etiquetas en MAYÚSCULAS, cadenas unidas con "·" y flechas "→" pegadas al texto de los botones.
- Animaciones de entrada en cada sección.
