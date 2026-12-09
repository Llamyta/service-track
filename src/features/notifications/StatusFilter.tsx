import type { NotificationStatus } from '../../domain/types.ts'
import { STATUS_STYLES } from '../../shared/ui/index.ts'
import { NOTIFICATION_STATUSES } from './notificationFilters.ts'

type StatusFilterProps = {
  selected?: NotificationStatus
  counts: Record<NotificationStatus, number>
  onChange: (status: NotificationStatus | undefined) => void
}

const baseClasses =
  'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

/** One button per status with its count and text (RF-20, RNF-05). */
export function StatusFilter({ selected, counts, onChange }: StatusFilterProps) {
  const total = NOTIFICATION_STATUSES.reduce((sum, status) => sum + counts[status], 0)

  return (
    <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selected === undefined}
        onClick={() => onChange(undefined)}
        className={`${baseClasses} ${selected === undefined ? 'bg-primary-soft text-primary outline-2 outline-offset-2 outline-primary' : 'bg-surface text-ink shadow-card hover:text-primary'}`}
      >
        Todas <span className="tabular-nums">{total}</span>
      </button>
      {NOTIFICATION_STATUSES.map((status) => {
        const style = STATUS_STYLES[status]
        const isSelected = selected === status
        return (
          <button
            key={status}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(isSelected ? undefined : status)}
            className={`${baseClasses} ${style.softBackgroundClass} ${style.textClass} ${isSelected ? 'outline-2 outline-offset-2 outline-current' : 'hover:brightness-95'}`}
          >
            {style.label} <span className="tabular-nums">{counts[status]}</span>
          </button>
        )
      })}
    </div>
  )
}
