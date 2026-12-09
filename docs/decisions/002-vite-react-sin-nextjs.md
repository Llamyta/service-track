# 002 — Vite + React en lugar de Next.js

**Estado:** aceptada

## Contexto

La app no tiene backend y todos sus datos están en el navegador (`localStorage`). El equipo conoce tanto Next.js como React.

## Decisión

Usar Vite + React + TypeScript como SPA, con React Router para la navegación.

## Consecuencias

- El build genera un sitio estático que se publica en cualquier hosting.
- No hay que marcar componentes como `"use client"` ni evitar errores de hidratación por leer `localStorage` en el servidor.
- Se pierde el renderizado en servidor y el SEO de Next.js, que esta app no necesita.

## Alternativas descartadas

- **Next.js con `output: "export"`:** funciona, pero casi todo tendría que ser componente de cliente, así que sus ventajas no se aprovechan.
