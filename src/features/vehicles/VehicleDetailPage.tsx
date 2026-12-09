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
      {/* Sticky beside the task list on wide screens, but only when the window
          is tall enough to show it whole: a sticky column taller than the
          screen would hide its bottom (the km and the buttons). */}
      <div className="flex flex-col gap-4 md:[@media(min-height:48rem)]:sticky md:[@media(min-height:48rem)]:top-6 md:self-start">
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
