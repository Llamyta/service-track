import { describe, expect, it } from 'vitest'
import { calculateTaskDueDates, findLastService } from './dueDates.ts'
import type { PlanItem, ServiceRecord, Vehicle } from './types.ts'

// Fixed dates only: "today" is the date of the example in docs/requirements.md.
const TODAY = '2026-12-08'

const OIL: PlanItem = { task: 'oil', everyKm: 5000, everyMonths: 6 }
const TIRE_ROTATION: PlanItem = { task: 'tireRotation', everyKm: 10000 }
const BATTERY_CHECK: PlanItem = { task: 'batteryCheck', everyMonths: 12 }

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

describe('calculateTaskDueDates', () => {
  it('matches the example in the requirements: 400 km and 128 days left for the oil change', () => {
    const service = makeService()

    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: OIL,
      services: [service],
      today: TODAY,
    })

    expect(due.lastService).toBe(service)
    expect(due.dueKm).toBe(45000)
    expect(due.remainingKm).toBe(400)
    expect(due.dueDate).toBe('2027-04-15')
    expect(due.remainingDays).toBe(128)
  })

  it('uses the larger share between km and days: 400 km left of 5,000 km is 92 %', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: OIL,
      services: [makeService()],
      today: TODAY,
    })

    expect(due.consumed).toBeCloseTo(0.92)
  })

  it('without records, is due at the first multiple above the km the vehicle was added with', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle({ initialKm: 44600, currentKm: 44600 }),
      planItem: OIL,
      services: [],
      today: TODAY,
    })

    expect(due.lastService).toBeUndefined()
    expect(due.dueKm).toBe(45000)
  })

  it('without records, skips to the next multiple when the vehicle was added exactly on one', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle({ initialKm: 45000, currentKm: 45000 }),
      planItem: OIL,
      services: [],
      today: TODAY,
    })

    expect(due.dueKm).toBe(50000)
  })

  it('without records, keeps the km due date when the current km goes up, so the task can become late', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle({ initialKm: 44600, currentKm: 46000 }),
      planItem: OIL,
      services: [],
      today: TODAY,
    })

    expect(due.dueKm).toBe(45000)
    expect(due.remainingKm).toBe(-1000)
  })

  it('without records, counts the time due date from the day the vehicle was added', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle({ createdAt: '2026-01-10' }),
      planItem: BATTERY_CHECK,
      services: [],
      today: TODAY,
    })

    expect(due.dueDate).toBe('2027-01-10')
    expect(due.remainingDays).toBe(33)
  })

  it('uses the last day of the month when the day does not exist: 31 August + 6 months is 28 February', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: OIL,
      services: [makeService({ date: '2026-08-31' })],
      today: TODAY,
    })

    expect(due.dueDate).toBe('2027-02-28')
  })

  it('uses 29 February in a leap year', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: OIL,
      services: [makeService({ date: '2027-08-31' })],
      today: '2027-09-01',
    })

    expect(due.dueDate).toBe('2028-02-29')
  })

  it('has no time due date for a task that is due only by km', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: TIRE_ROTATION,
      services: [],
      today: TODAY,
    })

    expect(due.dueKm).toBe(50000)
    expect(due.dueDate).toBeUndefined()
    expect(due.remainingDays).toBeUndefined()
    expect(due.consumed).toBeCloseTo(1 - 5400 / 10000)
  })

  it('has no km due date for a task that is due only by time', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: BATTERY_CHECK,
      services: [],
      today: TODAY,
    })

    expect(due.dueKm).toBeUndefined()
    expect(due.remainingKm).toBeUndefined()
    expect(due.dueDate).toBe('2027-12-01')
  })

  it('gives negative days left and more than 100 % used when the date has passed', () => {
    const due = calculateTaskDueDates({
      vehicle: makeVehicle(),
      planItem: OIL,
      services: [makeService({ date: '2026-05-08', km: 44000 })],
      today: TODAY,
    })

    expect(due.dueDate).toBe('2026-11-08')
    expect(due.remainingDays).toBe(-30)
    expect(due.consumed).toBeGreaterThan(1)
  })
})

describe('findLastService', () => {
  it('takes the most recent date that includes the task', () => {
    const older = makeService({ id: 'older', date: '2026-04-15', km: 35000 })
    const newer = makeService({ id: 'newer', date: '2026-10-15', km: 40000 })

    expect(findLastService([newer, older], 'hilux', 'oil')).toBe(newer)
  })

  it('goes by date even if an older record has a higher km', () => {
    const higherKm = makeService({ id: 'higher-km', date: '2026-05-01', km: 42000 })
    const newer = makeService({ id: 'newer', date: '2026-10-15', km: 40000 })

    expect(findLastService([higherKm, newer], 'hilux', 'oil')).toBe(newer)
  })

  it('takes the higher km when two records share the date', () => {
    const lower = makeService({ id: 'lower', km: 40000 })
    const higher = makeService({ id: 'higher', km: 40100 })

    expect(findLastService([lower, higher], 'hilux', 'oil')).toBe(higher)
    expect(findLastService([higher, lower], 'hilux', 'oil')).toBe(higher)
  })

  it('ignores records of other vehicles and records without the task', () => {
    const otherVehicle = makeService({ id: 'other', vehicleId: 'corolla', date: '2026-11-01' })
    const customOnly = makeService({
      id: 'custom',
      date: '2026-11-15',
      taskIds: [],
      customTasks: ['Cambio de una llanta'],
    })

    expect(findLastService([otherVehicle, customOnly], 'hilux', 'oil')).toBeUndefined()
  })
})
