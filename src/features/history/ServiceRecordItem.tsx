import { getTaskName } from '../../domain/catalog.ts'
import type { Catalog, ServiceRecord } from '../../domain/types.ts'
import { formatBs, formatDate, formatKm } from '../../shared/format.ts'
import { TaskIcon } from '../../shared/ui/index.ts'
import { ServiceRecordActions } from './ServiceRecordActions.tsx'

type ServiceRecordItemProps = {
  service: ServiceRecord
  catalog: Catalog
}

/**
 * One visit (RF-14). A native <details> expands with the keyboard; tasks
 * that left the plan keep their catalog name, or their id if it is gone.
 */
export function ServiceRecordItem({ service, catalog }: ServiceRecordItemProps) {
  const taskNames = [
    ...service.taskIds.map((taskId) => getTaskName(catalog, taskId)),
    ...service.customTasks,
  ]

  return (
    <details className="group rounded-card bg-surface shadow-card">
      <summary className="flex cursor-pointer list-none flex-col gap-1 rounded-card p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-semibold tabular-nums">{formatDate(service.date)}</span>
          <span className="font-semibold tabular-nums">{formatBs(service.costCents)}</span>
        </span>
        <span className="text-sm text-muted">
          <span className="tabular-nums">{formatKm(service.km)}</span> en {service.workshop}
        </span>
        <span className="text-pretty">{taskNames.join(', ')}</span>
        <span className="mt-1 text-sm font-medium text-primary">
          <span className="group-open:hidden">Ver detalle</span>
          <span className="hidden group-open:inline">Ocultar detalle</span>
        </span>
      </summary>
      <div className="flex flex-col gap-3 border-t border-line px-4 pt-3 pb-4">
        <ul className="flex flex-col gap-2">
          {service.taskIds.map((taskId) => (
            <li key={taskId} className="flex items-center gap-3">
              <TaskIcon taskId={taskId} />
              <span>{getTaskName(catalog, taskId)}</span>
            </li>
          ))}
          {service.customTasks.map((name, index) => (
            <li key={`custom-${index}`} className="flex items-center gap-3">
              <TaskIcon />
              <span>
                {name} <span className="text-sm text-muted">(Otro)</span>
              </span>
            </li>
          ))}
        </ul>
        {service.notes && (
          <div>
            <p className="text-sm text-muted">Notas</p>
            <p className="break-words whitespace-pre-line">{service.notes}</p>
          </div>
        )}
        <ServiceRecordActions service={service} />
      </div>
    </details>
  )
}
