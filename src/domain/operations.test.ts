import { describe, expect, it } from 'vitest'
import {
  addService,
  addVehicle,
  deleteService,
  deleteVehicle,
  editService,
  editVehicle,
  updateCurrentKm,
} from './operations.ts'
import type {
  Catalog,
  OperationResult,
  ServiceFormValues,
  ServiceRecord,
  UserData,
  Vehicle,
  VehicleFormValues,
} from './types.ts'

// Fixed dates only: "today" is the date of the example in docs/requirements.md.
const TODAY = '2026-12-08'

const catalog: Catalog = {
  tasks: {
    oil: { name: 'Cambio de aceite y filtro de aceite', description: '' },
    sparkPlugs: { name: 'Bujías', description: '' },
  },
  basePlan: [
    { task: 'oil', everyKm: 5000, everyMonths: 6 },
    { task: 'sparkPlugs', everyKm: 60000 },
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

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'hilux',
    brandId: 'toyota',
    modelId: 'hilux',
    year: 2020,
    initialKm: 44600,
    currentKm: 44600,
    createdAt: '2026-01-10',
    disabledTaskIds: [],
    ...overrides,
  }
}

function makeService(overrides: Partial<ServiceRecord> = {}): ServiceRecord {
  return {
    id: 'service',
    vehicleId: 'hilux',
    date: '2026-10-15',
    km: 44000,
    costCents: 65000,
    workshop: 'Taller Rodríguez',
    taskIds: ['oil'],
    customTasks: [],
    ...overrides,
  }
}

const vehicleValues: VehicleFormValues = {
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  plate: ' 2345abc ',
  currentKm: 44600,
}

const serviceValues: ServiceFormValues = {
  date: '2026-12-01',
  km: 46000,
  costCents: 35000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil'],
  customTasks: [],
  notes: '',
}

const emptyData: UserData = { version: 1, vehicles: [], services: [] }

/** The new data of a successful operation; fails the test with its errors otherwise. */
function dataOf(result: OperationResult): UserData {
  if (!result.ok) {
    throw new Error(`Expected success, got ${JSON.stringify(result.errors)}`)
  }
  return result.data
}

function errorsOf(result: OperationResult): Record<string, string> {
  if (result.ok) {
    throw new Error('Expected errors, got success')
  }
  return result.errors
}

function vehicleIn(data: UserData, id = 'hilux'): Vehicle | undefined {
  return data.vehicles.find((vehicle) => vehicle.id === id)
}

describe('addVehicle', () => {
  it('adds the vehicle starting from its current km and today', () => {
    const data = dataOf(
      addVehicle(emptyData, { catalog, values: vehicleValues, id: 'hilux', today: TODAY }),
    )

    expect(data.vehicles).toEqual([
      {
        id: 'hilux',
        brandId: 'toyota',
        modelId: 'hilux',
        year: 2020,
        nickname: 'La camioneta',
        plate: '2345ABC',
        initialKm: 44600,
        currentKm: 44600,
        createdAt: TODAY,
        disabledTaskIds: [],
      },
    ])
  })

  it('returns the errors and leaves the data as it was when the form is invalid', () => {
    const result = addVehicle(emptyData, {
      catalog,
      values: { ...vehicleValues, modelId: '' },
      id: 'hilux',
      today: TODAY,
    })

    expect(errorsOf(result)).toHaveProperty('modelId')
    expect(emptyData.vehicles).toEqual([])
  })
})

describe('editVehicle', () => {
  const data: UserData = { version: 1, vehicles: [makeVehicle()], services: [] }

  it('changes the vehicle and keeps its id, date and km at registration', () => {
    const edited = dataOf(
      editVehicle(data, {
        catalog,
        vehicleId: 'hilux',
        values: { ...vehicleValues, modelId: 'corolla', currentKm: 50000 },
        disabledTaskIds: ['sparkPlugs'],
      }),
    )

    expect(vehicleIn(edited)).toMatchObject({
      id: 'hilux',
      modelId: 'corolla',
      currentKm: 50000,
      initialKm: 44600,
      createdAt: '2026-01-10',
      disabledTaskIds: ['sparkPlugs'],
    })
  })

  it('corrects the km at registration while the vehicle has no records', () => {
    const edited = dataOf(
      editVehicle(data, {
        catalog,
        vehicleId: 'hilux',
        values: { ...vehicleValues, initialKm: 44000 },
        disabledTaskIds: [],
      }),
    )

    expect(vehicleIn(edited)?.initialKm).toBe(44000)
  })

  it('reports a vehicle that no longer exists', () => {
    const result = editVehicle(data, {
      catalog,
      vehicleId: 'unknown',
      values: vehicleValues,
      disabledTaskIds: [],
    })

    expect(errorsOf(result)).toHaveProperty('root')
  })
})

describe('deleteVehicle', () => {
  it('deletes the vehicle with all its records and keeps the other vehicles', () => {
    const data: UserData = {
      version: 1,
      vehicles: [makeVehicle(), makeVehicle({ id: 'corolla' })],
      services: [
        makeService({ id: 'a' }),
        makeService({ id: 'b' }),
        makeService({ id: 'c' }),
        makeService({ id: 'd', vehicleId: 'corolla' }),
      ],
    }

    const result = dataOf(deleteVehicle(data, 'hilux'))

    expect(result.vehicles.map((vehicle) => vehicle.id)).toEqual(['corolla'])
    expect(result.services.map((service) => service.id)).toEqual(['d'])
  })
})

describe('updateCurrentKm', () => {
  const data: UserData = {
    version: 1,
    vehicles: [makeVehicle()],
    services: [makeService({ km: 44000 })],
  }

  it('updates the current km and never the km at registration', () => {
    const updated = dataOf(updateCurrentKm(data, { vehicleId: 'hilux', currentKm: 47000 }))

    expect(vehicleIn(updated)).toMatchObject({ currentKm: 47000, initialKm: 44600 })
  })

  it('rejects a km below the km at registration', () => {
    const result = updateCurrentKm(data, { vehicleId: 'hilux', currentKm: 44000 })

    expect(errorsOf(result)).toHaveProperty('currentKm')
  })
})

describe('service records', () => {
  const data: UserData = { version: 1, vehicles: [makeVehicle()], services: [] }

  function addRecord(values: ServiceFormValues = serviceValues): UserData {
    return dataOf(
      addService(data, { catalog, vehicleId: 'hilux', values, id: 'visit', today: TODAY }),
    )
  }

  it('saves the record for the vehicle', () => {
    expect(addRecord().services).toEqual([
      {
        id: 'visit',
        vehicleId: 'hilux',
        date: '2026-12-01',
        km: 46000,
        costCents: 35000,
        workshop: 'Taller Rodríguez',
        taskIds: ['oil'],
        customTasks: [],
      },
    ])
  })

  it('raises the current km to 46,000 when a record has more km than the vehicle', () => {
    expect(vehicleIn(addRecord())?.currentKm).toBe(46000)
  })

  it('keeps the current km when the record has less km', () => {
    expect(vehicleIn(addRecord({ ...serviceValues, km: 40000 }))?.currentKm).toBe(44600)
  })

  it('keeps the current km at 46,000 after deleting that record', () => {
    const afterDelete = dataOf(deleteService(addRecord(), 'visit'))

    expect(afterDelete.services).toEqual([])
    expect(vehicleIn(afterDelete)?.currentKm).toBe(46000)
  })

  it('never lowers the current km when editing a record', () => {
    const edited = dataOf(
      editService(addRecord(), {
        catalog,
        serviceId: 'visit',
        values: { ...serviceValues, km: 45000 },
        today: TODAY,
      }),
    )

    expect(edited.services[0]).toMatchObject({ id: 'visit', vehicleId: 'hilux', km: 45000 })
    expect(vehicleIn(edited)?.currentKm).toBe(46000)
  })

  it('raises the current km when an edited record has more km', () => {
    const edited = dataOf(
      editService(addRecord(), {
        catalog,
        serviceId: 'visit',
        values: { ...serviceValues, km: 47000 },
        today: TODAY,
      }),
    )

    expect(vehicleIn(edited)?.currentKm).toBe(47000)
  })

  it('returns the errors and saves nothing when the record is invalid', () => {
    const result = addService(data, {
      catalog,
      vehicleId: 'hilux',
      values: { ...serviceValues, date: '2026-12-09' },
      id: 'visit',
      today: TODAY,
    })

    expect(errorsOf(result)).toHaveProperty('date')
    expect(data.services).toEqual([])
  })

  it('reports a record or a vehicle that no longer exists', () => {
    expect(errorsOf(deleteService(data, 'unknown'))).toHaveProperty('root')
    expect(
      errorsOf(
        addService(data, {
          catalog,
          vehicleId: 'unknown',
          values: serviceValues,
          id: 'visit',
          today: TODAY,
        }),
      ),
    ).toHaveProperty('root')
  })
})

describe('immutability', () => {
  it('never changes the data it receives', () => {
    const data: UserData = {
      version: 1,
      vehicles: [makeVehicle()],
      services: [makeService()],
    }
    const before = structuredClone(data)

    addService(data, { catalog, vehicleId: 'hilux', values: serviceValues, id: 'x', today: TODAY })
    updateCurrentKm(data, { vehicleId: 'hilux', currentKm: 50000 })
    deleteVehicle(data, 'hilux')

    expect(data).toEqual(before)
  })
})
