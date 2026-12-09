import type { Catalog, Vehicle } from '../../domain/types.ts'
import { CarIcon, PageTitle } from '../../shared/ui/index.ts'
import { getVehicleDescription, getVehicleTitle } from './vehicleLabels.ts'

type VehicleHeaderProps = {
  vehicle: Vehicle
  catalog: Catalog
}

/** Centered header of the detail (docs/design.md → Layout). */
export function VehicleHeader({ vehicle, catalog }: VehicleHeaderProps) {
  const title = getVehicleTitle(catalog, vehicle)
  const description = getVehicleDescription(catalog, vehicle)

  return (
    <header className="flex flex-col items-center gap-2 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <CarIcon className="size-8" />
      </span>
      <PageTitle>{title}</PageTitle>
      {title !== description && <p className="text-muted">{description}</p>}
      {vehicle.plate && (
        <span className="rounded-full border border-line bg-surface px-3 py-0.5 text-sm font-medium tracking-wide">
          {vehicle.plate}
        </span>
      )}
    </header>
  )
}
