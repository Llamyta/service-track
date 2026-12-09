import { describe, expect, it } from 'vitest'
import { calculateVehicleTasks, getTaskStatus, sortByUrgency } from './status.ts'
import type {
  Catalog,
  PlanItem,
  ServiceRecord,
  TaskDueDates,
  TaskStatus,
  Vehicle,
} from './types.ts'

// Fixed dates only: "today" is the date of the example in docs/requirements.md.
const TODAY = '2026-12-08'

const KM_ONLY: PlanItem = { task: 'tireRotation', everyKm: 10000 }
const TIME_ONLY: PlanItem = { task: 'batteryCheck', everyMonths: 12 }
const KM_AND_TIME: PlanItem = { task: 'oil', everyKm: 5000, everyMonths: 6 }

function makeService(overrides: Partial<ServiceRecord> = {}): ServiceRecord {
  return {
    id: 'service',
    vehicleId: 'hilux',
    date: '2026-10-15',
    km: 40000,
    costCents: 65000,
    workshop: 'Taller Rodríguez',
    taskIds: ['oil'],
    customTasks: [],
    ...overrides,
  }
}

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'hilux',
    brandId: 'toyota',
    modelId: 'hilux',
    year: 2020,
    initialKm: 44600,
    currentKm: 44600,
    createdAt: '2026-12-01',
    disabledTaskIds: [],
    ...overrides,
  }
}

type DueOptions = {
  remainingKm?: number
  remainingDays?: number
  hasRecord?: boolean
}

// Builds just what getTaskStatus reads: what is left and whether there is a record.
function statusFor(planItem: PlanItem, options: DueOptions): TaskStatus {
  const due: TaskDueDates = {
    planItem,
    remainingKm: options.remainingKm,
    remainingDays: options.remainingDays,
    lastService: options.hasRecord ? makeService() : undefined,
    consumed: 0,
  }
  return getTaskStatus(due)
}

describe('getTaskStatus', () => {
  it('marks a task as urgent, not overdue, with exactly 0 km or 0 days left', () => {
    expect(statusFor(KM_ONLY, { remainingKm: 0 })).toBe('urgent')
    expect(statusFor(TIME_ONLY, { remainingDays: 0 })).toBe('urgent')
  })

  it('marks a task as overdue only when km or days are negative', () => {
    expect(statusFor(KM_ONLY, { remainingKm: -1 })).toBe('overdue')
    expect(statusFor(TIME_ONLY, { remainingDays: -1 })).toBe('overdue')
  })

  it('marks oil change as urgent when 500 km remain and as upcoming when 501 remain', () => {
    expect(statusFor(KM_ONLY, { remainingKm: 500 })).toBe('urgent')
    expect(statusFor(KM_ONLY, { remainingKm: 501 })).toBe('upcoming')
  })

  it('stops warning by km after 2,000 km left', () => {
    expect(statusFor(KM_ONLY, { remainingKm: 2000 })).toBe('upcoming')
    expect(statusFor(KM_ONLY, { remainingKm: 2001, hasRecord: true })).toBe('done')
    expect(statusFor(KM_ONLY, { remainingKm: 2001 })).toBe('none')
  })

  it('marks a task as urgent with 15 days left and as upcoming with 16', () => {
    expect(statusFor(TIME_ONLY, { remainingDays: 15 })).toBe('urgent')
    expect(statusFor(TIME_ONLY, { remainingDays: 16 })).toBe('upcoming')
  })

  it('stops warning by time after 45 days left', () => {
    expect(statusFor(TIME_ONLY, { remainingDays: 45 })).toBe('upcoming')
    expect(statusFor(TIME_ONLY, { remainingDays: 46, hasRecord: true })).toBe('done')
    expect(statusFor(TIME_ONLY, { remainingDays: 46 })).toBe('none')
  })

  it('takes the more urgent of km and time', () => {
    expect(statusFor(KM_AND_TIME, { remainingKm: 3000, remainingDays: 10 })).toBe('urgent')
    expect(statusFor(KM_AND_TIME, { remainingKm: -5, remainingDays: 100 })).toBe('overdue')
    expect(statusFor(KM_AND_TIME, { remainingKm: 400, remainingDays: 128 })).toBe('urgent')
  })

  it('leaves a task without status only when it was never done and both are far away', () => {
    expect(statusFor(KM_AND_TIME, { remainingKm: 2001, remainingDays: 46 })).toBe('none')
    expect(statusFor(KM_AND_TIME, { remainingKm: 2001, remainingDays: 45 })).toBe('upcoming')
  })
})

describe('calculateVehicleTasks', () => {
  const catalog: Catalog = {
    tasks: {
      oil: { name: 'Cambio de aceite y filtro de aceite', description: '' },
      tireRotation: { name: 'Rotación de llantas', description: '' },
      engineAirFilter: { name: 'Filtro de aire del motor', description: '' },
      coolant: { name: 'Refrigerante', description: '' },
      sparkPlugs: { name: 'Bujías', description: '' },
      batteryCheck: { name: 'Revisión de batería', description: '' },
    },
    basePlan: [
      { task: 'oil', everyKm: 5000, everyMonths: 6 },
      { task: 'tireRotation', everyKm: 10000 },
      { task: 'engineAirFilter', everyKm: 20000 },
      { task: 'coolant', everyKm: 40000, everyMonths: 24 },
      { task: 'sparkPlugs', everyKm: 60000 },
      { task: 'batteryCheck', everyMonths: 12 },
    ],
    brands: [
      { id: 'toyota', name: 'Toyota', models: [{ id: 'hilux', name: 'Hilux', years: [2000, 2027] }] },
    ],
  }

  function statusesOf(vehicle: Vehicle, services: ServiceRecord[]) {
    return calculateVehicleTasks({ catalog, vehicle, services, today: TODAY }).map(
      (task) => [task.planItem.task, task.status],
    )
  }

  it('marks the oil change of the requirements example as urgent', () => {
    const tasks = calculateVehicleTasks({
      catalog,
      vehicle: makeVehicle(),
      services: [makeService()],
      today: TODAY,
    })

    expect(tasks.find((task) => task.planItem.task === 'oil')?.status).toBe('urgent')
  })

  it('marks an oil change done 7 months ago as overdue, even if recorded today', () => {
    const sevenMonthsAgo = makeService({ date: '2026-05-08', km: 44000 })

    const tasks = calculateVehicleTasks({
      catalog,
      vehicle: makeVehicle(),
      services: [sevenMonthsAgo],
      today: TODAY,
    })

    expect(tasks.find((task) => task.planItem.task === 'oil')?.status).toBe('overdue')
  })

  it('marks a recorded task as done while it is far from due', () => {
    const recentOil = makeService({ date: '2026-12-01', km: 44600 })

    expect(statusesOf(makeVehicle(), [recentOil])).toContainEqual(['oil', 'done'])
  })

  it('sorts by status and, within a status, by the share of the interval used', () => {
    const services = [
      makeService({ id: 'oil', taskIds: ['oil'] }),
      makeService({ id: 'filter', taskIds: ['engineAirFilter'], km: 25000 }),
      makeService({ id: 'coolant', taskIds: ['coolant'], date: '2024-11-01', km: 10000 }),
      makeService({ id: 'tires', taskIds: ['tireRotation'], km: 36000 }),
      makeService({ id: 'plugs', taskIds: ['sparkPlugs'], date: '2026-11-01', km: 44000 }),
    ]

    expect(statusesOf(makeVehicle(), services)).toEqual([
      ['coolant', 'overdue'],
      ['engineAirFilter', 'urgent'], // 400 km left of 20,000: 98 % used
      ['oil', 'urgent'], // 400 km left of 5,000: 92 % used
      ['tireRotation', 'upcoming'],
      ['sparkPlugs', 'done'],
      ['batteryCheck', 'none'],
    ])
  })

  it('calculates a re-enabled task from its last record, as if it was never disabled', () => {
    const oilRecord = makeService({ date: '2026-10-15', km: 40000 })
    const disabled = makeVehicle({ disabledTaskIds: ['oil'] })

    const whileDisabled = calculateVehicleTasks({
      catalog,
      vehicle: disabled,
      services: [oilRecord],
      today: TODAY,
    })
    const reEnabled = calculateVehicleTasks({
      catalog,
      vehicle: { ...disabled, disabledTaskIds: [] },
      services: [oilRecord],
      today: TODAY,
    })

    expect(whileDisabled.map((task) => task.planItem.task)).not.toContain('oil')
    expect(reEnabled.find((task) => task.planItem.task === 'oil')).toMatchObject({
      lastService: oilRecord,
      dueKm: 45000,
      status: 'urgent',
    })
  })

  it('takes a task back to its previous record, or to RF-08, when a record is deleted', () => {
    const april = makeService({ id: 'april', date: '2026-04-15', km: 38000 })
    const october = makeService({ id: 'october', date: '2026-10-15', km: 40000 })
    const oilOf = (services: ServiceRecord[]) =>
      calculateVehicleTasks({ catalog, vehicle: makeVehicle(), services, today: TODAY }).find(
        (task) => task.planItem.task === 'oil',
      )

    // Without October, April is the last record: due at 43,000 km, already late.
    expect(oilOf([april])).toMatchObject({ lastService: april, dueKm: 43000, status: 'overdue' })
    // Without any record, RF-08: first multiple of 5,000 above 44,600 km.
    expect(oilOf([])).toMatchObject({ lastService: undefined, dueKm: 45000 })
    expect(oilOf([april, october])?.lastService).toBe(october)
  })

  it('leaves out the tasks the user disabled for the vehicle', () => {
    const vehicle = makeVehicle({ disabledTaskIds: ['batteryCheck', 'oil'] })

    const tasks = statusesOf(vehicle, []).map(([task]) => task)

    expect(tasks).not.toContain('batteryCheck')
    expect(tasks).not.toContain('oil')
  })
})

describe('sortByUrgency', () => {
  it('puts tasks without status last, whatever their share used', () => {
    const sorted = sortByUrgency([
      { status: 'none', consumed: 0.99 },
      { status: 'done', consumed: 0.1 },
    ])

    expect(sorted.map((item) => item.status)).toEqual(['done', 'none'])
  })

  it('does not change the list it receives', () => {
    const items: { status: TaskStatus; consumed: number }[] = [
      { status: 'done', consumed: 0.1 },
      { status: 'overdue', consumed: 1.2 },
    ]

    sortByUrgency(items)

    expect(items[0].status).toBe('done')
  })
})
