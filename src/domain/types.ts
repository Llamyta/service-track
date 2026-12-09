// Domain types from docs/data-model.md. Every layer uses these; they are
// never redefined in components.

/** Local calendar date as `YYYY-MM-DD`, without time or time zone. */
export type IsoDate = string

/** Key of a task in the catalog (`oil`, `tireRotation`, ...). */
export type TaskId = string

export type TaskStatus = 'overdue' | 'urgent' | 'upcoming' | 'done' | 'none'

// ── Catalog (src/data/maintenance.json, read-only) ──────────────────────

export type Task = {
  name: string
  description: string
}

// A plan item needs `everyKm`, `everyMonths` or both; the union rejects
// an item with neither at compile time.
type KmInterval = { everyKm: number; everyMonths?: number }
type MonthInterval = { everyKm?: number; everyMonths: number }

export type PlanItem = { task: TaskId } & (KmInterval | MonthInterval)

/** Replaces the base plan entry completely, or removes the task. */
export type PlanOverride = PlanItem | { task: TaskId; remove: true }

export type Model = {
  id: string
  name: string
  /** `[from, to]`, inclusive: the years the year selector offers. */
  years: [number, number]
  planOverrides?: PlanOverride[]
}

export type Brand = {
  id: string
  name: string
  models: Model[]
}

export type Catalog = {
  tasks: Record<TaskId, Task>
  basePlan: PlanItem[]
  brands: Brand[]
}

// ── User data (localStorage) ────────────────────────────────────────────

export type Vehicle = {
  id: string
  brandId: string
  modelId: string
  year: number
  nickname?: string
  /** Trimmed, upper case, at most 10 characters. */
  plate?: string
  /** Km when the vehicle was added; start of the km due date of tasks never done. */
  initialKm: number
  currentKm: number
  /** Start of the time due date of tasks never done. */
  createdAt: IsoDate
  disabledTaskIds: TaskId[]
}

/** One visit to the workshop (docs/decisions/003-costo-por-visita.md). */
export type ServiceRecord = {
  id: string
  vehicleId: string
  date: IsoDate
  km: number
  /** Total of the visit in boliviano cents (Bs 650,00 = 65000). */
  costCents: number
  workshop: string
  taskIds: TaskId[]
  /** "Otro" tasks: free names, they never change any task status. */
  customTasks: string[]
  notes?: string
}

export type UserData = {
  version: number
  vehicles: Vehicle[]
  services: ServiceRecord[]
}

// ── Form data ───────────────────────────────────────────────────────────

/** Vehicle fields as the form holds them; `initialKm` only when editing. */
export type VehicleFormValues = {
  brandId: string
  modelId: string
  year: number
  nickname: string
  plate: string
  currentKm: number
  initialKm?: number
}

/** Validated and normalized vehicle data, ready for the operations. */
export type VehicleInput = {
  brandId: string
  modelId: string
  year: number
  nickname?: string
  plate?: string
  currentKm: number
  initialKm?: number
}

/** Service record fields as the form holds them; the cost already in cents. */
export type ServiceFormValues = {
  date: IsoDate
  km: number
  costCents: number
  workshop: string
  taskIds: TaskId[]
  customTasks: string[]
  notes: string
}

/** Validated and normalized service record data, ready for the operations. */
export type ServiceInput = {
  date: IsoDate
  km: number
  costCents: number
  workshop: string
  taskIds: TaskId[]
  customTasks: string[]
  notes?: string
}

// ── Calculated data (never stored) ──────────────────────────────────────

/** When one task of a vehicle's effective plan is due, before its status. */
export type TaskDueDates = {
  planItem: PlanItem
  lastService?: ServiceRecord
  /** Present when the task has `everyKm`. */
  dueKm?: number
  remainingKm?: number
  /** Present when the task has `everyMonths`. */
  dueDate?: IsoDate
  remainingDays?: number
  /** Share of the interval already used (0.92 = 92 %); can exceed 1 when late. */
  consumed: number
}

/** Due date and status of one task of a vehicle's effective plan. */
export type TaskDue = TaskDueDates & {
  status: TaskStatus
}

/** Statuses shown as notifications: tasks without status are left out. */
export type NotificationStatus = Exclude<TaskStatus, 'none'>

/**
 * One task of one vehicle in the notifications view (RF-18). Not named
 * `Notification` so it does not clash with the browser's Notification type.
 */
export type TaskNotification = Omit<TaskDue, 'status'> & {
  status: NotificationStatus
  vehicle: Vehicle
}

/** Pending tasks of a vehicle, shown on its card (RF-03). */
export type PendingCounts = Record<Extract<TaskStatus, 'overdue' | 'urgent' | 'upcoming'>, number>

// ── Operations ──────────────────────────────────────────────────────────

/**
 * Error messages by form field (`currentKm`, `taskIds`, ...). Errors that
 * belong to no field, such as a vehicle that no longer exists, use `root`.
 */
export type FieldErrors = Record<string, string>

/** An operation returns the new data, or the errors and leaves the data as it was. */
export type OperationResult = { ok: true; data: UserData } | { ok: false; errors: FieldErrors }

/** Summary of a vehicle's history (RF-15). */
export type HistorySummary = {
  /** Sum of every visit's cost, in cents. */
  totalCents: number
  visitCount: number
  /** Absent while the vehicle has no records. */
  lastVisitDate?: IsoDate
}

/** Filters of the notifications view (RF-20); a missing filter shows everything. */
export type NotificationFilters = {
  status?: NotificationStatus
  vehicleId?: string
}
