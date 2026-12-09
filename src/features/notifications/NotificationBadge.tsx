type NotificationBadgeProps = {
  count: number
}

// Header counter of overdue plus urgent notifications (RF-22).
// Hidden when there is nothing to report.
export function NotificationBadge({ count }: NotificationBadgeProps) {
  if (count === 0) {
    return null
  }

  return (
    <span className="rounded-full bg-status-overdue-soft px-2 text-sm font-semibold tabular-nums text-status-overdue">
      {count}
      <span className="sr-only"> vencidas o urgentes</span>
    </span>
  )
}
