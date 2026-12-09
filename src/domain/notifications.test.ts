import { describe, expect, it } from 'vitest'
import {
  calculateNotifications,
  countByStatus,
  countHeaderAlerts,
  countPendingForVehicle,
  filterNotifications,
} from './notifications.ts'
import type { Catalog, ServiceRecord, Vehicle } from './types.ts'

// Fixed dates only: "today" is the date of the example in docs/requirements.md.
const TODAY = '2026-12-08'

const catalog: Catalog = {
  tasks: {
    oil: { name: 'Cambio de aceite y filtro de aceite', description: '' },
    tireRotation: { name: 'Rotación de llantas', description: '' },
    batteryCheck: { name: 'Revisión de batería', description: '' },
  },
  basePlan: [
    { task: 'oil', everyKm: 5000, everyMonths: 6 },
    { task: 'tireRotation', everyKm: 10000 },
    { task: 'batteryCheck', everyMonths: 12 },
  ],
  brands: [
    {
      id: 'toyota',
      name: 'Toyota',
      models: [
        { id: 'hilux', name: 'Hilux', years: [2000, 2027] },
        { id: 'corolla', name: 'Corolla', years: [2000, 2027] },
      ],
    },
  ],
}

function makeVehicle(id: string, km: number, overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id,
    brandId: 'toyota',
    modelId: id,
    year: 2020,
    initialKm: km,
    currentKm: km,
    createdAt: '2026-12-01',
    disabledTaskIds: [],
    ...overrides,
  }
}

function makeService(
  vehicleId: string,
  taskIds: string[],
  date: string,
  km: number,
): ServiceRecord {
  return {
    id: `${vehicleId}-${taskIds.join('-')}-${date}`,
    vehicleId,
    date,
    km,
    costCents: 65000,
    workshop: 'Taller Rodríguez',
    taskIds,
    customTasks: [],
  }
}

// Hilux: oil urgent (400 km left), tire rotation upcoming (1,400 km left),
// battery never checked and far away (no status).
const hilux = makeVehicle('hilux', 44600)
// Corolla: oil overdue (due on 2026-11-08), tire rotation done, battery no status.
const corolla = makeVehicle('corolla', 20000)

const services = [
  makeService('hilux', ['oil'], '2026-10-15', 40000),
  makeService('hilux', ['tireRotation'], '2026-10-15', 36000),
  makeService('corolla', ['oil'], '2026-05-08', 19000),
  makeService('corolla', ['tireRotation'], '2026-12-01', 20000),
]

function notificationsFor(vehicles: Vehicle[], records = services) {
  return calculateNotifications({ catalog, vehicles, services: records, today: TODAY })
}

describe('calculateNotifications', () => {
  it('lists the tasks of every vehicle sorted by status, across vehicles', () => {
    const summary = notificationsFor([hilux, corolla]).map((notification) => [
      notification.vehicle.id,
      notification.planItem.task,
      notification.status,
    ])

    expect(summary).toEqual([
      ['corolla', 'oil', 'overdue'],
      ['hilux', 'oil', 'urgent'],
      ['hilux', 'tireRotation', 'upcoming'],
      ['corolla', 'tireRotation', 'done'],
    ])
  })

  it('leaves out tasks without status', () => {
    const tasks = notificationsFor([hilux, corolla]).map(
      (notification) => notification.planItem.task,
    )

    expect(tasks).not.toContain('batteryCheck')
  })

  it('leaves out tasks the user disabled for a vehicle', () => {
    const hiluxWithoutOil = { ...hilux, disabledTaskIds: ['oil'] }

    const notifications = notificationsFor([hiluxWithoutOil])

    expect(notifications.map((notification) => notification.planItem.task)).toEqual([
      'tireRotation',
    ])
    expect(countHeaderAlerts(notifications)).toBe(0)
  })

  it('never creates notifications from "Otro" tasks', () => {
    const newCar = makeVehicle('corolla', 0)
    const customOnly: ServiceRecord = {
      ...makeService('corolla', [], '2026-12-05', 0),
      customTasks: ['Cambio de una llanta'],
    }

    expect(notificationsFor([newCar], [customOnly])).toEqual([])
  })

  it('is empty when there are no vehicles', () => {
    expect(notificationsFor([])).toEqual([])
  })
})

describe('notification counters', () => {
  const notifications = notificationsFor([hilux, corolla])

  it('counts the notifications of each status', () => {
    expect(countByStatus(notifications)).toEqual({
      overdue: 1,
      urgent: 1,
      upcoming: 1,
      done: 1,
    })
  })

  it('counts the overdue, urgent and upcoming tasks of each vehicle', () => {
    expect(countPendingForVehicle(notifications, 'hilux')).toEqual({
      overdue: 0,
      urgent: 1,
      upcoming: 1,
    })
    expect(countPendingForVehicle(notifications, 'corolla')).toEqual({
      overdue: 1,
      urgent: 0,
      upcoming: 0,
    })
  })

  it('adds only overdue and urgent tasks to the header counter', () => {
    expect(countHeaderAlerts(notifications)).toBe(2)
  })

  it('gives zero in every counter when there are no notifications', () => {
    expect(countByStatus([])).toEqual({ overdue: 0, urgent: 0, upcoming: 0, done: 0 })
    expect(countPendingForVehicle([], 'hilux')).toEqual({
      overdue: 0,
      urgent: 0,
      upcoming: 0,
    })
    expect(countHeaderAlerts([])).toBe(0)
  })
})

describe('filterNotifications', () => {
  const notifications = notificationsFor([hilux, corolla])

  function summary(filtered: ReturnType<typeof filterNotifications>) {
    return filtered.map((notification) => [notification.vehicle.id, notification.status])
  }

  it('keeps everything, in the same order, without filters', () => {
    expect(filterNotifications(notifications, {})).toEqual(notifications)
  })

  it('keeps only the chosen status', () => {
    expect(summary(filterNotifications(notifications, { status: 'urgent' }))).toEqual([
      ['hilux', 'urgent'],
    ])
  })

  it('keeps only the chosen vehicle', () => {
    expect(summary(filterNotifications(notifications, { vehicleId: 'corolla' }))).toEqual([
      ['corolla', 'overdue'],
      ['corolla', 'done'],
    ])
  })

  it('combines both filters', () => {
    expect(
      filterNotifications(notifications, { status: 'urgent', vehicleId: 'corolla' }),
    ).toEqual([])
  })
})
