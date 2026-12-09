import { Link } from 'react-router'
import { getTaskName } from '../../domain/catalog.ts'
import type { Catalog, TaskNotification } from '../../domain/types.ts'
import { getDueLines, getVehicleTitle } from '../vehicles/index.ts'
import { formatDate, formatKm } from '../../shared/format.ts'
import { Card, StatusBadge, TaskIcon, secondaryButtonClasses } from '../../shared/ui/index.ts'

type NotificationCardProps = {
  notification: TaskNotification
  catalog: Catalog
}

/**
 * A task of a vehicle with its status and a message: what is left or how
 * late it is, or when it was done (RF-19).
 */
export function NotificationCard({ notification, catalog }: NotificationCardProps) {
  const { vehicle, planItem, status, lastService } = notification
  const name = getTaskName(catalog, planItem.task)
  const isPending = status !== 'done'

  return (
    <Card status={status} className="flex h-full flex-col gap-3">
      <div className="flex items-start gap-3">
        <TaskIcon taskId={planItem.task} />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">{name}</h2>
          <p className="text-sm text-muted break-words">{getVehicleTitle(catalog, vehicle)}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      {isPending ? (
        <ul className="flex flex-col gap-0.5 text-sm">
          {getDueLines(notification).map((line) => (
            <li key={line.due} className="flex flex-wrap gap-x-2 tabular-nums">
              <span className="font-medium">{line.due}</span>
              <span className="text-muted">{line.remaining}</span>
            </li>
          ))}
        </ul>
      ) : (
        lastService && (
          <p className="text-sm tabular-nums">
            Hecho el {formatDate(lastService.date)} a los {formatKm(lastService.km)}
          </p>
        )
      )}

      <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {isPending && (
          <Link
            to={`/vehicles/${vehicle.id}/services/new?task=${encodeURIComponent(planItem.task)}&from=notifications`}
            className={secondaryButtonClasses}
          >
            Marcar como realizado<span className="sr-only">: {name}</span>
          </Link>
        )}
        <Link
          to={`/vehicles/${vehicle.id}`}
          className="inline-flex min-h-11 items-center justify-center rounded-control px-3 font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Ir al vehículo
        </Link>
      </div>
    </Card>
  )
}
