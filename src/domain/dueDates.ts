import { addMonths, differenceInCalendarDays, format, parseISO } from 'date-fns'
import type {
  IsoDate,
  PlanItem,
  ServiceRecord,
  TaskDueDates,
  TaskId,
  Vehicle,
} from './types.ts'

// Due dates from docs/requirements.md (RF-07, RF-08) and ADR 004: a task is
// due by km, by time or both, whichever comes first. Dates are local
// calendar dates, so they are parsed with parseISO (never `new Date(string)`,
// which reads them as UTC) and moved with date-fns.

const ISO_DATE_FORMAT = 'yyyy-MM-dd'

/**
 * The last record that includes the task: the most recent date and, on the
 * same date, the higher km (RF-07). "Otro" tasks are not in `taskIds`, so
 * records that only have them never count.
 */
export function findLastService(
  services: ServiceRecord[],
  vehicleId: string,
  taskId: TaskId,
): ServiceRecord | undefined {
  let last: ServiceRecord | undefined
  for (const service of services) {
    if (service.vehicleId !== vehicleId || !service.taskIds.includes(taskId)) {
      continue
    }
    // YYYY-MM-DD strings sort in calendar order.
    const isLater =
      !last ||
      service.date > last.date ||
      (service.date === last.date && service.km > last.km)
    if (isLater) {
      last = service
    }
  }
  return last
}

/**
 * Km due date. Without records it is the first multiple of the interval
 * above the km the vehicle was added with, so it stays fixed when the
 * current km changes and the task can become late (RF-08, ADR 004).
 */
function calculateDueKm(
  everyKm: number,
  vehicle: Vehicle,
  lastService: ServiceRecord | undefined,
): number {
  if (lastService) {
    return lastService.km + everyKm
  }
  return (Math.floor(vehicle.initialKm / everyKm) + 1) * everyKm
}

type CalculateTaskDueDatesParams = {
  vehicle: Vehicle
  planItem: PlanItem
  services: ServiceRecord[]
  today: IsoDate
}

/** When the task is due, what is left and how much of its interval was used. */
export function calculateTaskDueDates({
  vehicle,
  planItem,
  services,
  today,
}: CalculateTaskDueDatesParams): TaskDueDates {
  const lastService = findLastService(services, vehicle.id, planItem.task)
  const due: TaskDueDates = { planItem, lastService, consumed: 0 }
  const consumedShares: number[] = []

  if (planItem.everyKm !== undefined) {
    const dueKm = calculateDueKm(planItem.everyKm, vehicle, lastService)
    const remainingKm = dueKm - vehicle.currentKm
    due.dueKm = dueKm
    due.remainingKm = remainingKm
    consumedShares.push(1 - remainingKm / planItem.everyKm)
  }

  if (planItem.everyMonths !== undefined) {
    // Without records, time counts from the day the vehicle was added.
    const start = parseISO(lastService?.date ?? vehicle.createdAt)
    // addMonths moves to the last day of the month when the day does not
    // exist: 31 August + 6 months = 28 (or 29) February.
    const dueDate = addMonths(start, planItem.everyMonths)
    const remainingDays = differenceInCalendarDays(dueDate, parseISO(today))
    const intervalDays = differenceInCalendarDays(dueDate, start)
    due.dueDate = format(dueDate, ISO_DATE_FORMAT)
    due.remainingDays = remainingDays
    consumedShares.push(1 - remainingDays / intervalDays)
  }

  // A plan item always has at least one interval, so there is a share.
  due.consumed = Math.max(...consumedShares)
  return due
}
