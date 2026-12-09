import { Link } from 'react-router'
import type { Catalog, PendingCounts, Vehicle } from '../../domain/types.ts'
import { formatKm } from '../../shared/format.ts'
import { Card, CarIcon } from '../../shared/ui/index.ts'
import { PendingSummary } from './PendingSummary.tsx'
import { getVehicleDescription, getVehicleTitle } from './vehicleLabels.ts'

type VehicleCardProps = {
  vehicle: Vehicle
  catalog: Catalog
  pending: PendingCounts
}

/** A vehicle in the list; the whole card opens its detail. */
export function VehicleCard({ vehicle, catalog, pending }: VehicleCardProps) {
  const title = getVehicleTitle(catalog, vehicle)
  const description = getVehicleDescription(catalog, vehicle)

  return (
    <Link
      to={`/vehicles/${vehicle.id}`}
      className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card className="flex h-full flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
            <CarIcon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="line-clamp-2 text-xl font-semibold break-words group-hover:text-primary">{title}</h2>
            {title !== description && (
              <p className="break-words text-muted">{description}</p>
            )}
          </div>
          {vehicle.plate && (
            <span className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 text-sm font-medium tracking-wide">
              {vehicle.plate}
            </span>
          )}
        </div>
        <p className="text-sm text-muted">
          Km actual <span className="font-semibold text-ink tabular-nums">{formatKm(vehicle.currentKm)}</span>
        </p>
        <PendingSummary counts={pending} />
      </Card>
    </Link>
  )
}
