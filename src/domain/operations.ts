import type { z } from 'zod'
import type {
  Catalog,
  FieldErrors,
  IsoDate,
  OperationResult,
  ServiceFormValues,
  ServiceRecord,
  TaskId,
  UserData,
  Vehicle,
  VehicleFormValues,
} from './types.ts'
import {
  createCurrentKmSchema,
  createServiceFormSchema,
  createVehicleFormSchema,
} from './validation.ts'

// Operations on the user's data (docs/architecture.md → Flujo de datos).
// Each one validates with domain/validation.ts, applies the business rules
// and returns new data; the data it receives is never changed. Ids and
// today's date come in as parameters, so the domain stays deterministic.

const VEHICLE_NOT_FOUND = 'No encontramos el vehículo. Puede que se haya eliminado.'
const SERVICE_NOT_FOUND = 'No encontramos el mantenimiento. Puede que se haya eliminado.'

function fail(errors: FieldErrors): OperationResult {
  return { ok: false, errors }
}

/** First message of each field, the one shown next to it. */
function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path.join('.') || 'root'
    errors[field] ??= issue.message
  }
  return errors
}

function findVehicle(data: UserData, vehicleId: string): Vehicle | undefined {
  return data.vehicles.find((vehicle) => vehicle.id === vehicleId)
}

function replaceVehicle(vehicles: Vehicle[], updated: Vehicle): Vehicle[] {
  return vehicles.map((vehicle) => (vehicle.id === updated.id ? updated : vehicle))
}

/**
 * A record with more km than the vehicle moves its current km up. Editing
 * or deleting a record never moves it down (Validaciones del historial).
 */
function raiseCurrentKm(vehicle: Vehicle, recordKm: number): Vehicle {
  return recordKm > vehicle.currentKm ? { ...vehicle, currentKm: recordKm } : vehicle
}

// ── Vehicles ────────────────────────────────────────────────────────────

type AddVehicleParams = {
  catalog: Catalog
  values: VehicleFormValues
  id: string
  today: IsoDate
}

/** Adds a vehicle (RF-01). Its km and date at registration are the current ones. */
export function addVehicle(
  data: UserData,
  { catalog, values, id, today }: AddVehicleParams,
): OperationResult {
  const parsed = createVehicleFormSchema({ catalog, services: [] }).safeParse(values)
  if (!parsed.success) {
    return fail(toFieldErrors(parsed.error))
  }
  const { brandId, modelId, year, nickname, plate, currentKm } = parsed.data
  // A new vehicle starts from its current km; there is no separate km at
  // registration to correct yet.
  const vehicle: Vehicle = {
    id,
    brandId,
    modelId,
    year,
    nickname,
    plate,
    initialKm: currentKm,
    currentKm,
    createdAt: today,
    disabledTaskIds: [],
  }
  return { ok: true, data: { ...data, vehicles: [...data.vehicles, vehicle] } }
}

type EditVehicleParams = {
  catalog: Catalog
  vehicleId: string
  values: VehicleFormValues
  /** Plan tasks the user turned off for this vehicle (RF-23). */
  disabledTaskIds: TaskId[]
}

/** Edits a vehicle (RF-04, RF-23). Its id and date at registration never change. */
export function editVehicle(
  data: UserData,
  { catalog, vehicleId, values, disabledTaskIds }: EditVehicleParams,
): OperationResult {
  const vehicle = findVehicle(data, vehicleId)
  if (!vehicle) {
    return fail({ root: VEHICLE_NOT_FOUND })
  }
  const parsed = createVehicleFormSchema({
    catalog,
    vehicle,
    services: data.services,
  }).safeParse(values)
  if (!parsed.success) {
    return fail(toFieldErrors(parsed.error))
  }
  const updated: Vehicle = {
    ...parsed.data,
    id: vehicle.id,
    createdAt: vehicle.createdAt,
    initialKm: parsed.data.initialKm ?? vehicle.initialKm,
    disabledTaskIds: [...new Set(disabledTaskIds)],
  }
  return { ok: true, data: { ...data, vehicles: replaceVehicle(data.vehicles, updated) } }
}

/** Deletes a vehicle and its whole history (RF-04). */
export function deleteVehicle(data: UserData, vehicleId: string): OperationResult {
  if (!findVehicle(data, vehicleId)) {
    return fail({ root: VEHICLE_NOT_FOUND })
  }
  return {
    ok: true,
    data: {
      ...data,
      vehicles: data.vehicles.filter((vehicle) => vehicle.id !== vehicleId),
      services: data.services.filter((service) => service.vehicleId !== vehicleId),
    },
  }
}

/** Updates the current km from the vehicle detail; the km at registration stays (RF-05). */
export function updateCurrentKm(
  data: UserData,
  { vehicleId, currentKm }: { vehicleId: string; currentKm: number },
): OperationResult {
  const vehicle = findVehicle(data, vehicleId)
  if (!vehicle) {
    return fail({ root: VEHICLE_NOT_FOUND })
  }
  const parsed = createCurrentKmSchema({ vehicle, services: data.services }).safeParse({
    currentKm,
  })
  if (!parsed.success) {
    return fail(toFieldErrors(parsed.error))
  }
  const updated = { ...vehicle, currentKm: parsed.data.currentKm }
  return { ok: true, data: { ...data, vehicles: replaceVehicle(data.vehicles, updated) } }
}

// ── Service records ─────────────────────────────────────────────────────

type AddServiceParams = {
  catalog: Catalog
  vehicleId: string
  values: ServiceFormValues
  id: string
  today: IsoDate
}

/** Records a visit to the workshop (RF-10 to RF-12, RF-17). */
export function addService(
  data: UserData,
  { catalog, vehicleId, values, id, today }: AddServiceParams,
): OperationResult {
  const vehicle = findVehicle(data, vehicleId)
  if (!vehicle) {
    return fail({ root: VEHICLE_NOT_FOUND })
  }
  const parsed = createServiceFormSchema({ catalog, vehicle, today }).safeParse(values)
  if (!parsed.success) {
    return fail(toFieldErrors(parsed.error))
  }
  const record: ServiceRecord = { ...parsed.data, id, vehicleId }
  return {
    ok: true,
    data: {
      ...data,
      vehicles: replaceVehicle(data.vehicles, raiseCurrentKm(vehicle, record.km)),
      services: [...data.services, record],
    },
  }
}

type EditServiceParams = {
  catalog: Catalog
  serviceId: string
  values: ServiceFormValues
  today: IsoDate
}

/** Edits a record; it keeps its id, its vehicle and the tasks that left the plan (RF-16). */
export function editService(
  data: UserData,
  { catalog, serviceId, values, today }: EditServiceParams,
): OperationResult {
  const editing = data.services.find((service) => service.id === serviceId)
  const vehicle = editing && findVehicle(data, editing.vehicleId)
  if (!editing || !vehicle) {
    return fail({ root: SERVICE_NOT_FOUND })
  }
  const parsed = createServiceFormSchema({ catalog, vehicle, today, editing }).safeParse(values)
  if (!parsed.success) {
    return fail(toFieldErrors(parsed.error))
  }
  const updated: ServiceRecord = { ...parsed.data, id: editing.id, vehicleId: editing.vehicleId }
  return {
    ok: true,
    data: {
      ...data,
      vehicles: replaceVehicle(data.vehicles, raiseCurrentKm(vehicle, updated.km)),
      services: data.services.map((service) => (service.id === serviceId ? updated : service)),
    },
  }
}

/** Deletes a record; the vehicle's current km stays as it is (RF-16). */
export function deleteService(data: UserData, serviceId: string): OperationResult {
  if (!data.services.some((service) => service.id === serviceId)) {
    return fail({ root: SERVICE_NOT_FOUND })
  }
  return {
    ok: true,
    data: { ...data, services: data.services.filter((service) => service.id !== serviceId) },
  }
}
