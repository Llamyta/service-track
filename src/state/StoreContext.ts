import { createContext } from 'react'
import type {
  Catalog,
  FieldErrors,
  IsoDate,
  ServiceFormValues,
  ServiceRecord,
  TaskId,
  Vehicle,
  VehicleFormValues,
} from '../domain/types.ts'
import type { SaveFailureReason } from '../storage/storage.ts'

/**
 * What an action tells the screen: the id of the vehicle or record it
 * touched, or the errors to show next to each field.
 */
export type ActionResult = { ok: true; id: string } | { ok: false; errors: FieldErrors }

export type StoreValue = {
  vehicles: Vehicle[]
  services: ServiceRecord[]
  catalog: Catalog
  /** Today's local date, passed to domain/ for every calculation. */
  today: IsoDate
  /** Set when the last change could not be saved; the change stays in memory (RNF-08). */
  saveError: SaveFailureReason | undefined
  dismissSaveError: () => void
  addVehicle: (values: VehicleFormValues) => ActionResult
  editVehicle: (
    vehicleId: string,
    values: VehicleFormValues,
    disabledTaskIds: TaskId[],
  ) => ActionResult
  deleteVehicle: (vehicleId: string) => ActionResult
  updateCurrentKm: (vehicleId: string, currentKm: number) => ActionResult
  addService: (vehicleId: string, values: ServiceFormValues) => ActionResult
  editService: (serviceId: string, values: ServiceFormValues) => ActionResult
  deleteService: (serviceId: string) => ActionResult
}

export const StoreContext = createContext<StoreValue | undefined>(undefined)
