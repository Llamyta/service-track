import type { TaskStatus } from '../../domain/types.ts'
import { STATUS_STYLES } from './statusStyles.ts'

type StatusBadgeProps = {
  status: TaskStatus
}

/** Status pill: its text on its soft background (docs/design.md → Formas y espacios). */
export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status]
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${style.softBackgroundClass} ${style.textClass}`}
    >
      {style.label}
    </span>
  )
}
