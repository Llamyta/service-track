import { calculateVehicleTasks, sortByUrgency } from './status.ts'
import type {
  Catalog,
  IsoDate,
  NotificationFilters,
  NotificationStatus,
  PendingCounts,
  ServiceRecord,
  TaskNotification,
  Vehicle,
} from './types.ts'

// Notifications from docs/requirements.md (RF-18 to RF-22). They are
// calculated from the user's data every time and never stored.

type CalculateNotificationsParams = {
  catalog: Catalog
  vehicles: Vehicle[]
  services: ServiceRecord[]
  today: IsoDate
}

/**
 * Every task with a status, of every vehicle, sorted by urgency across
 * vehicles. Tasks without status and disabled tasks are left out; "Otro"
 * tasks are not in any plan, so they never show up (RF-17, RF-23).
 */
export function calculateNotifications({
  catalog,
  vehicles,
  services,
  today,
}: CalculateNotificationsParams): TaskNotification[] {
  const notifications: TaskNotification[] = []
  for (const vehicle of vehicles) {
    for (const task of calculateVehicleTasks({ catalog, vehicle, services, today })) {
      if (task.status !== 'none') {
        notifications.push({ ...task, status: task.status, vehicle })
      }
    }
  }
  return sortByUrgency(notifications)
}

/** How many notifications each status has, for the filters (RF-20). */
export function countByStatus(
  notifications: TaskNotification[],
): Record<NotificationStatus, number> {
  const counts = { overdue: 0, urgent: 0, upcoming: 0, done: 0 }
  for (const notification of notifications) {
    counts[notification.status] += 1
  }
  return counts
}

/** Overdue, urgent and upcoming tasks of one vehicle, for its card (RF-03). */
export function countPendingForVehicle(
  notifications: TaskNotification[],
  vehicleId: string,
): PendingCounts {
  const counts = countByStatus(
    notifications.filter((notification) => notification.vehicle.id === vehicleId),
  )
  return { overdue: counts.overdue, urgent: counts.urgent, upcoming: counts.upcoming }
}

/** The header counter: overdue plus urgent tasks of all vehicles (RF-22). */
export function countHeaderAlerts(notifications: TaskNotification[]): number {
  const counts = countByStatus(notifications)
  return counts.overdue + counts.urgent
}

/** The notifications that match the chosen status and vehicle (RF-20). Keeps the order. */
export function filterNotifications(
  notifications: TaskNotification[],
  { status, vehicleId }: NotificationFilters,
): TaskNotification[] {
  return notifications.filter(
    (notification) =>
      (status === undefined || notification.status === status) &&
      (vehicleId === undefined || notification.vehicle.id === vehicleId),
  )
}
