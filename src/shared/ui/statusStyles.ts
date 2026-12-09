import type { TaskStatus } from '../../domain/types.ts'

// The single mapping of status colors (CLAUDE.md → Estilos). No other file
// writes the status color classes. Each status always carries its text, so
// it never depends on color alone (RNF-05).

export type StatusStyle = {
  /** Text shown with the color, in the badge and anywhere the status appears. */
  label: string
  textClass: string
  softBackgroundClass: string
  /** Side bar of a task card; yellow text is unreadable, so "Próximo" uses its accent. */
  barClass: string
}

export const STATUS_STYLES: Record<TaskStatus, StatusStyle> = {
  overdue: {
    label: 'Vencido',
    textClass: 'text-status-overdue',
    softBackgroundClass: 'bg-status-overdue-soft',
    barClass: 'bg-status-overdue',
  },
  urgent: {
    label: 'Urgente',
    textClass: 'text-status-urgent',
    softBackgroundClass: 'bg-status-urgent-soft',
    barClass: 'bg-status-urgent',
  },
  upcoming: {
    label: 'Próximo',
    textClass: 'text-status-upcoming',
    softBackgroundClass: 'bg-status-upcoming-soft',
    barClass: 'bg-status-upcoming-accent',
  },
  done: {
    label: 'Al día',
    textClass: 'text-status-done',
    softBackgroundClass: 'bg-status-done-soft',
    barClass: 'bg-status-done',
  },
  none: {
    label: 'Sin registro',
    textClass: 'text-status-none',
    softBackgroundClass: 'bg-status-none-soft',
    barClass: 'bg-status-none',
  },
}

/** Header counter of overdue plus urgent tasks (RF-22, docs/design.md → Layout). */
export const ALERT_COUNT_CLASSES = 'bg-status-overdue-soft text-status-overdue'
