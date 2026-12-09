import { Link } from 'react-router'
import { countPendingForVehicle } from '../../domain/notifications.ts'
import { useNotifications, useStore } from '../../state/index.ts'
import { CarIcon, EmptyState, PageTitle, primaryButtonClasses } from '../../shared/ui/index.ts'
import { VehicleCard } from './VehicleCard.tsx'

const ADD_VEHICLE_LABEL = 'Agregar vehículo'

/** "Mis vehículos": one card per vehicle with its pending tasks (RF-03). */
export function VehicleListPage() {
  const { vehicles, catalog } = useStore()
  const notifications = useNotifications()
  const hasVehicles = vehicles.length > 0

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>Mis vehículos</PageTitle>
        {/* The empty state has its own button: one primary button per screen. */}
        {hasVehicles && (
          <Link to="/vehicles/new" className={primaryButtonClasses}>
            {ADD_VEHICLE_LABEL}
          </Link>
        )}
      </div>

      {hasVehicles ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id} className="min-w-0">
              <VehicleCard
                vehicle={vehicle}
                catalog={catalog}
                pending={countPendingForVehicle(notifications, vehicle.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<CarIcon className="size-7" />}
          title="Todavía no tienes vehículos"
          description="Agrega tu primer vehículo para ver qué mantenimientos le tocan"
          action={
            <Link to="/vehicles/new" className={primaryButtonClasses}>
              {ADD_VEHICLE_LABEL}
            </Link>
          }
        />
      )}
    </section>
  )
}
