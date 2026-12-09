import { findBrand, findModel } from '../../domain/catalog.ts'
import type { Catalog, Vehicle } from '../../domain/types.ts'

// How a vehicle is named across the app. A brand or model that left the
// catalog shows a fallback label instead of breaking (CLAUDE.md → Manejo de errores).

export const UNAVAILABLE_MODEL_LABEL = 'Modelo no disponible'

/** Brand, model and year ("Toyota Hilux 2020"), or the fallback label. */
export function getVehicleDescription(catalog: Catalog, vehicle: Vehicle): string {
  const brand = findBrand(catalog, vehicle.brandId)
  const model = findModel(catalog, vehicle.brandId, vehicle.modelId)
  if (!brand || !model) {
    return UNAVAILABLE_MODEL_LABEL
  }
  return `${brand.name} ${model.name} ${vehicle.year}`
}

/** The vehicle's main name: its nickname, or its brand, model and year. */
export function getVehicleTitle(catalog: Catalog, vehicle: Vehicle): string {
  return vehicle.nickname ?? getVehicleDescription(catalog, vehicle)
}
