import { Link } from 'react-router'
import { getTaskName } from '../../domain/catalog.ts'
import type { Catalog, TaskDue } from '../../domain/types.ts'
import { ArrowRightIcon, StatusBadge, Tooltip, secondaryButtonClasses } from '../../shared/ui/index.ts'
import { getClosestDueLine } from './dueLabels.ts'

type NextServiceStickerProps = {
  vehicleId: string
  catalog: Catalog
  /** The most urgent active task; absent when every task is turned off. */
  task?: TaskDue
}

/**
 * The windshield sticker: the most urgent task, when it is due and its
 * status (docs/design.md → El elemento central).
 */
export function NextServiceSticker({ vehicleId, catalog, task }: NextServiceStickerProps) {
  if (!task) {
    return (
      <section className="flex flex-col gap-3 rounded-card bg-primary-soft p-5">
        <h2 className="text-sm font-medium text-muted">Próximo servicio</h2>
        <p className="text-pretty">No hay tareas activas para este vehículo.</p>
        <Link to={`/vehicles/${vehicleId}/edit`} className={secondaryButtonClasses}>
          Editar tareas
        </Link>
      </section>
    )
  }

  const name = getTaskName(catalog, task.planItem.task)
  const due = getClosestDueLine(task)

  return (
    <section className="flex flex-col gap-1 rounded-card bg-primary-soft p-5">
      <h2 className="text-sm font-medium text-muted">Próximo servicio</h2>
      <p className="text-xl font-semibold text-balance">{name}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            {due && <span className="text-display font-semibold tabular-nums">{due.due}</span>}
            <StatusBadge status={task.status} />
          </div>
          {due && <p className="tabular-nums">{due.remaining}</p>}
        </div>
        <Tooltip label={`Registrar ${name}`} className="shrink-0">
          <Link
            to={`/vehicles/${vehicleId}/services/new?task=${encodeURIComponent(task.planItem.task)}`}
            className="flex size-12 items-center justify-center rounded-full bg-surface text-primary hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowRightIcon className="size-6" />
            <span className="sr-only">Registrar {name}</span>
          </Link>
        </Tooltip>
      </div>
    </section>
  )
}
