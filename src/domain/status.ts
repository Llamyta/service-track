import { getEffectivePlan } from './catalog.ts'
import {
  UPCOMING_DAYS_THRESHOLD,
  UPCOMING_KM_THRESHOLD,
  URGENT_DAYS_THRESHOLD,
  URGENT_KM_THRESHOLD,
} from './config.ts'
import { calculateTaskDueDates } from './dueDates.ts'
import type {
  Catalog,
  IsoDate,
  ServiceRecord,
  TaskDue,
  TaskDueDates,
  TaskStatus,
  Vehicle,
} from './types.ts'

// Statuses from docs/requirements.md → Estados de las notificaciones,
// evaluated in order: overdue, urgent, upcoming, done.

/** Most urgent first; the order notifications and task lists use. */
const STATUS_ORDER: TaskStatus[] = ['overdue', 'urgent', 'upcoming', 'done', 'none']

type AlertStatus = Extract<TaskStatus, 'overdue' | 'urgent' | 'upcoming'>

/**
 * Alert for one criterion (km or days). Exactly 0 left is still urgent:
 * a task is overdue only once it is past due (negative).
 */
function getAlert(
  remaining: number | undefined,
  urgentThreshold: number,
  upcomingThreshold: number,
): AlertStatus | undefined {
  if (remaining === undefined) {
    return undefined
  }
  if (remaining < 0) {
    return 'overdue'
  }
  if (remaining <= urgentThreshold) {
    return 'urgent'
  }
  if (remaining <= upcomingThreshold) {
    return 'upcoming'
  }
  return undefined
}

function rankOf(status: TaskStatus): number {
  return STATUS_ORDER.indexOf(status)
}

/**
 * Status of a task: the more urgent of its km and time alerts. Without an
 * alert it is done if it has a record, or has no status if it was never done.
 */
export function getTaskStatus(due: TaskDueDates): TaskStatus {
  const alerts = [
    getAlert(due.remainingKm, URGENT_KM_THRESHOLD, UPCOMING_KM_THRESHOLD),
    getAlert(due.remainingDays, URGENT_DAYS_THRESHOLD, UPCOMING_DAYS_THRESHOLD),
  ].filter((alert) => alert !== undefined)

  if (alerts.length > 0) {
    return alerts.reduce((mostUrgent, alert) =>
      rankOf(alert) < rankOf(mostUrgent) ? alert : mostUrgent,
    )
  }
  return due.lastService ? 'done' : 'none'
}

type Sortable = Pick<TaskDue, 'status' | 'consumed'>

/**
 * Sorts by status (overdue, urgent, upcoming, done, none) and, within a
 * status, by the share of the interval used, highest first. Returns a new
 * list; ties keep their original order.
 */
export function sortByUrgency<T extends Sortable>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => rankOf(a.status) - rankOf(b.status) || b.consumed - a.consumed,
  )
}

type CalculateVehicleTasksParams = {
  catalog: Catalog
  vehicle: Vehicle
  services: ServiceRecord[]
  today: IsoDate
}

/**
 * Due dates and status of every task in the vehicle's effective plan
 * (disabled tasks left out), sorted by urgency (RF-09).
 */
export function calculateVehicleTasks({
  catalog,
  vehicle,
  services,
  today,
}: CalculateVehicleTasksParams): TaskDue[] {
  const tasks = getEffectivePlan(catalog, vehicle).map((planItem) => {
    const dueDates = calculateTaskDueDates({ vehicle, planItem, services, today })
    return { ...dueDates, status: getTaskStatus(dueDates) }
  })
  return sortByUrgency(tasks)
}
