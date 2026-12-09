import type { PendingCounts } from '../../domain/types.ts'
import { STATUS_STYLES } from '../../shared/ui/index.ts'

type PendingSummaryProps = {
  counts: PendingCounts
}

type PendingStatus = keyof PendingCounts

// Counted tasks agree with "tarea" (feminine) in Spanish.
const PENDING_LABELS: Record<PendingStatus, [singular: string, plural: string]> = {
  overdue: ['vencida', 'vencidas'],
  urgent: ['urgente', 'urgentes'],
  upcoming: ['próxima', 'próximas'],
}

const PENDING_ORDER: PendingStatus[] = ['overdue', 'urgent', 'upcoming']

/** The vehicle's overdue, urgent and upcoming tasks, each with its text (RF-03, RNF-05). */
export function PendingSummary({ counts }: PendingSummaryProps) {
  const pending = PENDING_ORDER.filter((status) => counts[status] > 0)

  if (pending.length === 0) {
    return <p className="text-sm text-muted">Sin mantenimientos pendientes</p>
  }

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Mantenimientos pendientes">
      {pending.map((status) => {
        const count = counts[status]
        const [singular, plural] = PENDING_LABELS[status]
        const style = STATUS_STYLES[status]
        return (
          <li
            key={status}
            className={`rounded-full px-2.5 py-0.5 text-sm font-medium tabular-nums ${style.softBackgroundClass} ${style.textClass}`}
          >
            {count} {count === 1 ? singular : plural}
          </li>
        )
      })}
    </ul>
  )
}
