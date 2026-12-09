import { Link } from 'react-router'
import { getTaskName } from '../../domain/catalog.ts'
import type { Catalog, TaskDue } from '../../domain/types.ts'
import { Card, StatusBadge, TaskIcon } from '../../shared/ui/index.ts'
import { getDueLines } from './dueLabels.ts'

type TaskCardProps = {
  vehicleId: string
  catalog: Catalog
  task: TaskDue
  /** Just recorded: the card is highlighted briefly (docs/design.md → Movimiento). */
  isJustUpdated?: boolean
}

/** A task of the vehicle: when it is due, what is left and its status (RF-09). */
export function TaskCard({ vehicleId, catalog, task, isJustUpdated = false }: TaskCardProps) {
  const name = getTaskName(catalog, task.planItem.task)

  return (
    <Card
      status={task.status}
      className={`flex flex-col gap-2 ${isJustUpdated ? 'motion-safe:animate-task-updated' : ''}`}
    >
      <div className="flex items-start gap-3">
        <TaskIcon taskId={task.planItem.task} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold break-words">{name}</h3>
          <ul className="mt-1 flex flex-col gap-0.5 text-sm">
            {getDueLines(task).map((line) => (
              <li key={line.due} className="flex flex-wrap gap-x-2 tabular-nums">
                <span className="font-medium">{line.due}</span>
                <span className="text-muted">{line.remaining}</span>
              </li>
            ))}
          </ul>
        </div>
        <StatusBadge status={task.status} />
      </div>
      <Link
        to={`/vehicles/${vehicleId}/services/new?task=${encodeURIComponent(task.planItem.task)}`}
        className="-ml-2 inline-flex min-h-11 items-center self-start rounded-control px-2 font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        Marcar como realizado<span className="sr-only">: {name}</span>
      </Link>
    </Card>
  )
}
