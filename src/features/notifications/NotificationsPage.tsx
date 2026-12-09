import { Link, useSearchParams } from 'react-router'
import {
  countByStatus,
  filterNotifications,
} from '../../domain/notifications.ts'
import type { NotificationFilters } from '../../domain/types.ts'
import { useNotifications, useStore } from '../../state/index.ts'
import {
  BellIcon,
  Button,
  EmptyState,
  PageTitle,
  primaryButtonClasses,
} from '../../shared/ui/index.ts'
import { NotificationCard } from './NotificationCard.tsx'
import { StatusFilter } from './StatusFilter.tsx'
import { VehicleFilter } from './VehicleFilter.tsx'
import { readNotificationFilters, toSearchParams } from './notificationFilters.ts'

/** Every task with a status, of every vehicle, with filters and counts (RF-18 to RF-21). */
export function NotificationsPage() {
  const { vehicles, catalog } = useStore()
  const notifications = useNotifications()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readNotificationFilters(searchParams)

  // Counts follow the vehicle filter, so they match what a status filter would show.
  const ofVehicle = filterNotifications(notifications, { vehicleId: filters.vehicleId })
  const counts = countByStatus(ofVehicle)
  const visible = filterNotifications(ofVehicle, { status: filters.status })
  const hasFilters = filters.status !== undefined || filters.vehicleId !== undefined

  function updateFilters(changes: NotificationFilters) {
    setSearchParams(toSearchParams({ ...filters, ...changes }), { replace: true })
  }

  if (vehicles.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <PageTitle>Notificaciones</PageTitle>
        <EmptyState
          icon={<BellIcon className="size-7" />}
          title="Todavía no hay notificaciones"
          description="Agrega tu primer vehículo para ver qué mantenimientos le tocan"
          action={
            <Link to="/vehicles/new" className={primaryButtonClasses}>
              Agregar vehículo
            </Link>
          }
        />
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <PageTitle>Notificaciones</PageTitle>
      <div className="flex flex-col gap-4">
        <StatusFilter
          selected={filters.status}
          counts={counts}
          onChange={(status) => updateFilters({ status })}
        />
        <VehicleFilter
          vehicles={vehicles}
          catalog={catalog}
          selected={filters.vehicleId}
          onChange={(vehicleId) => updateFilters({ vehicleId })}
        />
      </div>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {visible.map((notification) => (
            <li key={`${notification.vehicle.id}-${notification.planItem.task}`} className="min-w-0">
              <NotificationCard notification={notification} catalog={catalog} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<BellIcon className="size-7" />}
          title={hasFilters ? 'No hay notificaciones con estos filtros' : 'No hay notificaciones'}
          description={
            hasFilters
              ? 'Prueba con otro estado u otro vehículo.'
              : 'Ninguna tarea está por vencer ni tiene registros todavía.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={() => setSearchParams({}, { replace: true })}>
                Quitar filtros
              </Button>
            ) : undefined
          }
        />
      )}
    </section>
  )
}
