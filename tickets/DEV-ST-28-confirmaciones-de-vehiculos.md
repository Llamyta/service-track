---
id: DEV-ST-28
title: Confirmar con un aviso las acciones sobre los vehículos
assignee: Isabel
status: TODO
---

## Descripción

Al registrar, editar o eliminar un mantenimiento, la app confirma con un aviso ("Mantenimiento registrado", "Mantenimiento actualizado", "Mantenimiento eliminado"). Con los vehículos no hay ninguna confirmación: al agregar, editar, eliminar o actualizar el km, la pantalla cambia sin decir qué pasó.

El enunciado del proyecto pide "mensajes claros de error, confirmación o ausencia de resultados", y `docs/design.md` → Textos pide que cada acción confirme con su mismo nombre. Ya existe el mecanismo: la pantalla que guarda navega con un `NavigationNotice` en el `state` (`src/shared/navigationNotice.ts`) y `NoticeBanner` lo muestra, con `role="status"` para los lectores de pantalla.

Depende de: DEV-ST-12, DEV-ST-13, DEV-ST-14.

## Tareas

- [ ] `docs/design.md` → Textos: agregar los avisos de vehículos a la lista de confirmaciones.
- [ ] `AddVehicleForm.tsx`: al guardar, navegar al detalle con el aviso "Vehículo agregado".
- [ ] `EditVehicleForm.tsx`: navegar con "Vehículo actualizado".
- [ ] `DeleteVehicleButton.tsx`: volver a "Mis vehículos" con "Vehículo eliminado".
- [ ] Actualizar el km desde el detalle (`CurrentKmForm`): confirmar con "Km actualizado". Como esa acción no cambia de pantalla, se puede navegar a la misma ruta con `replace` y el aviso en el `state`, para reutilizar `NoticeBanner` en lugar de crear otro componente.
- [ ] Agregar a los tests de esos flujos que el aviso aparece.

## Criterios de aceptación

- Agregar, editar y eliminar un vehículo, y actualizar su km, muestran su aviso con el mismo nombre que la acción.
- El aviso se anuncia en lectores de pantalla, se puede cerrar y se oculta solo, igual que el de los mantenimientos.
- Si guardar falla, no aparece el aviso de confirmación, sino el error de siempre.
- `pnpm lint`, `pnpm typecheck` y `pnpm test:run` pasan.
