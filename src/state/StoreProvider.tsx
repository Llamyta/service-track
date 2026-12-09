import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { catalog } from '../domain/catalog.ts'
import * as operations from '../domain/operations.ts'
import type { OperationResult, UserData } from '../domain/types.ts'
import { loadData, saveData } from '../storage/storage.ts'
import type { SaveFailureReason } from '../storage/storage.ts'
import { createId } from './createId.ts'
import { StoreContext } from './StoreContext.ts'
import type { ActionResult, StoreValue } from './StoreContext.ts'
import { useToday } from './useToday.ts'

type StoreProviderProps = {
  children: ReactNode
}

/**
 * Holds the user's data (docs/architecture.md → Flujo de datos): each action
 * runs a domain operation, replaces the data and saves it. If saving fails,
 * the change stays in memory and the error is exposed (RNF-08).
 */
export function StoreProvider({ children }: StoreProviderProps) {
  // loadData never throws: missing or unreadable data starts empty (RNF-03).
  const [data, setData] = useState<UserData>(() => loadData())
  const [saveError, setSaveError] = useState<SaveFailureReason>()
  const today = useToday()
  // Latest data for actions, so two actions in a row never start from a
  // version React has not rendered yet.
  const dataRef = useRef(data)

  function commit(result: OperationResult, id: string): ActionResult {
    if (!result.ok) {
      return result
    }
    dataRef.current = result.data
    setData(result.data)
    const saved = saveData(result.data)
    setSaveError(saved.ok ? undefined : saved.reason)
    return { ok: true, id }
  }

  const value: StoreValue = {
    vehicles: data.vehicles,
    services: data.services,
    catalog,
    today,
    saveError,
    dismissSaveError: () => setSaveError(undefined),
    addVehicle: (values) => {
      const id = createId()
      return commit(operations.addVehicle(dataRef.current, { catalog, values, id, today }), id)
    },
    editVehicle: (vehicleId, values, disabledTaskIds) =>
      commit(
        operations.editVehicle(dataRef.current, { catalog, vehicleId, values, disabledTaskIds }),
        vehicleId,
      ),
    deleteVehicle: (vehicleId) =>
      commit(operations.deleteVehicle(dataRef.current, vehicleId), vehicleId),
    updateCurrentKm: (vehicleId, currentKm) =>
      commit(operations.updateCurrentKm(dataRef.current, { vehicleId, currentKm }), vehicleId),
    addService: (vehicleId, values) => {
      const id = createId()
      return commit(
        operations.addService(dataRef.current, { catalog, vehicleId, values, id, today }),
        id,
      )
    },
    editService: (serviceId, values) =>
      commit(
        operations.editService(dataRef.current, { catalog, serviceId, values, today }),
        serviceId,
      ),
    deleteService: (serviceId) =>
      commit(operations.deleteService(dataRef.current, serviceId), serviceId),
  }

  return <StoreContext value={value}>{children}</StoreContext>
}
