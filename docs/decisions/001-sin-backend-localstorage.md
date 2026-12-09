# 001 — Sin backend: datos en localStorage

**Estado:** aceptada

## Contexto

ServiceTrack es un MVP de uso personal: cada persona lo usa en su propio celular o computadora. No hay requerimiento de cuentas, ni de compartir datos, ni de sincronizar entre dispositivos.

## Decisión

No habrá backend ni base de datos. El catálogo de mantenimientos va en un JSON incluido en el build y los datos del usuario (vehículos e historial) se guardan en el `localStorage` del navegador.

## Consecuencias

- Desarrollo y despliegue mucho más simples: es un sitio estático.
- Sin costos de servidor ni manejo de datos personales en la nube.
- Los datos viven en un solo navegador: si el usuario cambia de dispositivo o borra los datos del navegador, los pierde.
- No sirve para un tótem compartido, porque todos verían los mismos vehículos.

## Alternativas descartadas

- **Backend propio con base de datos:** más trabajo del que necesita el MVP.
- **Firebase o Supabase:** razonables si más adelante se necesita sincronizar entre dispositivos. Queda como evolución posible.
