import { Link, useLocation, useParams } from 'react-router'
import { calculateVehicleTasks } from '../../domain/status.ts'
import { useStore } from '../../state/index.ts'
import { readNavigationNotice } from '../../shared/navigationNotice.ts'
import { primaryButtonClasses, secondaryButtonClasses } from '../../shared/ui/index.ts'
import { CurrentKmForm } from './CurrentKmForm.tsx'
import { NextServiceSticker } from './NextServiceSticker.tsx'
import { TaskCard } from './TaskCard.tsx'
import { VehicleHeader } from './VehicleHeader.tsx'
import { VehicleNotFound } from './VehicleNotFound.tsx'

/**
 * Vehicle detail (RF-05, RF-09): header, next service sticker and the
 * active tasks sorted by urgency, recalculated from the data and today's date.
 */
export function VehicleDetailPage() {
  const { id } = useParams()
  const { vehicles, services, catalog, today } = useStore()
  const updatedTaskIds = readNavigationNotice(useLocation().state)?.updatedTaskIds ?? []
  const vehicle = vehicles.find((candidate) => candidate.id === id)

  if (!vehicle) {
    return <VehicleNotFound />
  }

  const tasks = calculateVehicleTasks({ catalog, vehicle, services, today })

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-8">
      {/* Always sticky beside the task list on wide screens, just below the
          sticky header. Its height is capped to the viewport left under the
          header and it scrolls on its own, so on short windows the km and the
          buttons stay reachable instead of being hidden below the fold. The inner scroll clips anything at its edge, so p-1/-m-1
          leaves room for the buttons' focus rings without shifting the layout. */}
      <div className="flex flex-col gap-4 md:sticky md:top-[calc(var(--spacing-header)+--spacing(6))] md:-m-1 md:max-h-[calc(100dvh-var(--spacing-header)-3rem)] md:self-start md:overflow-y-auto md:p-1">
        <VehicleHeader vehicle={vehicle} catalog={catalog} />
        <NextServiceSticker vehicleId={vehicle.id} catalog={catalog} task={tasks[0]} />
        <CurrentKmForm key={vehicle.currentKm} vehicle={vehicle} />
        <div className="grid grid-cols-2 gap-3">
          <Link to={`/vehicles/${vehicle.id}/history`} className={secondaryButtonClasses}>
            Ver historial
          </Link>
          <Link to={`/vehicles/${vehicle.id}/edit`} className={secondaryButtonClasses}>
            Editar vehículo
          </Link>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Mantenimientos</h2>
        {tasks.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => (
              <li key={task.planItem.task}>
                <TaskCard
                  vehicleId={vehicle.id}
                  catalog={catalog}
                  task={task}
                  isJustUpdated={updatedTaskIds.includes(task.planItem.task)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">
            No hay tareas activas. Actívalas desde Editar vehículo.
          </p>
        )}
        <Link
          to={`/vehicles/${vehicle.id}/services/new`}
          className={`mt-2 ${primaryButtonClasses}`}
        >
          Registrar mantenimiento
        </Link>
      </section>
    </div>
  )
}
