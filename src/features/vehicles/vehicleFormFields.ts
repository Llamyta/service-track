import type { VehicleFormValues } from '../../domain/types.ts'
import { parseWholeNumber } from '../../shared/format.ts'

/** The vehicle form as the inputs hold it: every value is text. */
export type VehicleFormFields = {
  brandId: string
  modelId: string
  year: string
  nickname: string
  plate: string
  currentKm: string
}

export const EMPTY_VEHICLE_FIELDS: VehicleFormFields = {
  brandId: '',
  modelId: '',
  year: '',
  nickname: '',
  plate: '',
  currentKm: '',
}

/** Turns the inputs' text into the values domain/validation.ts checks. */
export function toVehicleFormValues(fields: VehicleFormFields): VehicleFormValues {
  return {
    brandId: fields.brandId,
    modelId: fields.modelId,
    year: fields.year === '' ? Number.NaN : Number(fields.year),
    nickname: fields.nickname,
    plate: fields.plate,
    currentKm: parseWholeNumber(fields.currentKm),
  }
}

export function isVehicleField(field: string): field is keyof VehicleFormFields {
  return Object.hasOwn(EMPTY_VEHICLE_FIELDS, field)
}

/** The edit form adds the km at registration and the plan tasks kept active. */
export type EditVehicleFormFields = VehicleFormFields & {
  /** Absent while the input is disabled: the vehicle already has records. */
  initialKm?: string
  activeTaskIds: string[]
}

export function toEditVehicleFormValues(fields: EditVehicleFormFields): VehicleFormValues {
  return {
    ...toVehicleFormValues(fields),
    initialKm: fields.initialKm === undefined ? undefined : parseWholeNumber(fields.initialKm),
  }
}

export function isEditVehicleField(field: string): field is keyof EditVehicleFormFields {
  return isVehicleField(field) || field === 'initialKm'
}
