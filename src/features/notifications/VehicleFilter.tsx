import type { Catalog, Vehicle } from '../../domain/types.ts'
import { getVehicleTitle } from '../vehicles/index.ts'
import { SelectField } from '../../shared/ui/index.ts'

type VehicleFilterProps = {
  vehicles: Vehicle[]
  catalog: Catalog
  selected?: string
  onChange: (vehicleId: string | undefined) => void
}

/** Shows the notifications of one vehicle or of all of them (RF-20). */
export function VehicleFilter({ vehicles, catalog, selected, onChange }: VehicleFilterProps) {
  return (
    <SelectField
      label="Vehículo"
      value={selected ?? ''}
      onChange={(event) => onChange(event.target.value || undefined)}
      className="sm:max-w-xs"
    >
      <option value="">Todos los vehículos</option>
      {vehicles.map((vehicle) => (
        <option key={vehicle.id} value={vehicle.id}>
          {getVehicleTitle(catalog, vehicle)}
        </option>
      ))}
    </SelectField>
  )
}
