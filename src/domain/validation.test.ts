import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import {
  createCurrentKmSchema,
  createServiceFormSchema,
  createVehicleFormSchema,
  getServiceKmWarning,
  userDataSchema,
} from './validation.ts'
import type {
  Catalog,
  ServiceFormValues,
  ServiceRecord,
  Vehicle,
  VehicleFormValues,
} from './types.ts'

// Fixed dates only: "today" is the date of the example in docs/requirements.md.
const TODAY = '2026-12-08'

const catalog: Catalog = {
  tasks: {
    oil: { name: 'Cambio de aceite y filtro de aceite', description: '' },
    tireRotation: { name: 'Rotación de llantas', description: '' },
    sparkPlugs: { name: 'Bujías', description: '' },
  },
  basePlan: [
    { task: 'oil', everyKm: 5000, everyMonths: 6 },
    { task: 'tireRotation', everyKm: 10000 },
    { task: 'sparkPlugs', everyKm: 60000 },
  ],
  brands: [
    {
      id: 'toyota',
      name: 'Toyota',
      models: [{ id: 'hilux', name: 'Hilux', years: [2000, 2027] }],
    },
  ],
}

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'hilux',
    brandId: 'toyota',
    modelId: 'hilux',
    year: 2020,
    initialKm: 40000,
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
    km: 42000,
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
  nickname: '',
  plate: '',
  currentKm: 44600,
}

const serviceValues: ServiceFormValues = {
  date: '2026-12-01',
  km: 44600,
  costCents: 35000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil'],
  customTasks: [],
  notes: '',
}

/** Error messages by field, to check what the user would see next to each one. */
function errorsOf(schema: z.ZodType, values: unknown): Record<string, string> {
  const result = schema.safeParse(values)
  if (result.success) {
    return {}
  }
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
  )
}

describe('stored data structure', () => {
  const storedData = {
    version: 1,
    vehicles: [makeVehicle({ brandId: 'lada', modelId: 'niva' })],
    services: [makeService({ taskIds: ['taskRemovedFromThePlan'] })],
  }

  it('loads a vehicle whose model left the catalog and a record whose task left the plan', () => {
    expect(userDataSchema.safeParse(storedData).success).toBe(true)
  })

  it('rejects data with a wrong shape', () => {
    const broken = [
      { ...storedData, vehicles: [{ id: 'hilux' }] },
      { ...storedData, services: [makeService({ date: '15/10/2026' })] },
      { ...storedData, services: [makeService({ date: '2026-02-30' })] },
      { ...storedData, services: [makeService({ km: -1 })] },
      { ...storedData, services: [makeService({ costCents: 10.5 })] },
      { ...storedData, services: [makeService({ taskIds: ['oil', 'oil'] })] },
      { ...storedData, vehicles: [makeVehicle({ disabledTaskIds: ['oil', 'oil'] })] },
    ]

    for (const data of broken) {
      expect(userDataSchema.safeParse(data).success).toBe(false)
    }
  })
})

describe('vehicle form', () => {
  const createSchema = createVehicleFormSchema({ catalog, services: [] })

  it('accepts a new vehicle and leaves out an empty nickname and plate', () => {
    const result = createSchema.parse(vehicleValues)

    expect(result).toEqual({
      brandId: 'toyota',
      modelId: 'hilux',
      year: 2020,
      currentKm: 44600,
    })
  })

  it('saves the plate trimmed and in upper case', () => {
    const result = createSchema.parse({ ...vehicleValues, plate: '  2345abc ' })

    expect(result.plate).toBe('2345ABC')
  })

  it('accepts any plate format, as long as it has up to 10 characters', () => {
    expect(createSchema.safeParse({ ...vehicleValues, plate: 'ABC-12 X' }).success).toBe(true)
    expect(errorsOf(createSchema, { ...vehicleValues, plate: '12345678901' })).toHaveProperty(
      'plate',
    )
  })

  it('asks for a brand and a model from the catalog', () => {
    expect(errorsOf(createSchema, { ...vehicleValues, brandId: '' })).toHaveProperty('brandId')
    expect(errorsOf(createSchema, { ...vehicleValues, modelId: 'niva' })).toHaveProperty(
      'modelId',
    )
  })

  it('accepts only years within the model range', () => {
    expect(createSchema.safeParse({ ...vehicleValues, year: 2000 }).success).toBe(true)
    expect(createSchema.safeParse({ ...vehicleValues, year: 2027 }).success).toBe(true)
    expect(errorsOf(createSchema, { ...vehicleValues, year: 1999 })).toHaveProperty('year')
    expect(errorsOf(createSchema, { ...vehicleValues, year: 2028 })).toHaveProperty('year')
  })

  it('asks for the current km as a whole number of 0 or more', () => {
    expect(errorsOf(createSchema, { ...vehicleValues, currentKm: Number.NaN })).toEqual({
      currentKm: 'Ingresa el km actual',
    })
    expect(errorsOf(createSchema, { ...vehicleValues, currentKm: -1 })).toHaveProperty(
      'currentKm',
    )
    expect(errorsOf(createSchema, { ...vehicleValues, currentKm: 10.5 })).toHaveProperty(
      'currentKm',
    )
  })

  describe('when editing', () => {
    const vehicle = makeVehicle()
    const withRecord = createVehicleFormSchema({
      catalog,
      vehicle,
      services: [makeService({ km: 42000 })],
    })
    const withoutRecords = createVehicleFormSchema({ catalog, vehicle, services: [] })

    it('does not let the current km go below the highest record', () => {
      expect(errorsOf(withRecord, { ...vehicleValues, currentKm: 41999 })).toHaveProperty(
        'currentKm',
      )
      expect(withRecord.safeParse({ ...vehicleValues, currentKm: 42000 }).success).toBe(true)
    })

    it('does not let the current km go below the km the vehicle was added with', () => {
      expect(errorsOf(withoutRecords, { ...vehicleValues, currentKm: 39999 })).toHaveProperty(
        'currentKm',
      )
    })

    it('lets the user correct the km at registration while the vehicle has no records', () => {
      const result = withoutRecords.parse({ ...vehicleValues, initialKm: 41000 })

      expect(result.initialKm).toBe(41000)
    })

    it('does not let the km at registration exceed the current km', () => {
      expect(
        errorsOf(withoutRecords, { ...vehicleValues, initialKm: 44601 }),
      ).toHaveProperty('initialKm')
    })

    it('does not let the km at registration change once the vehicle has records', () => {
      expect(errorsOf(withRecord, { ...vehicleValues, initialKm: 41000 })).toHaveProperty(
        'initialKm',
      )
      expect(withRecord.safeParse({ ...vehicleValues, initialKm: 40000 }).success).toBe(true)
    })
  })
})

describe('current km update', () => {
  const schema = createCurrentKmSchema({
    vehicle: makeVehicle(),
    services: [makeService({ km: 42000 }), makeService({ vehicleId: 'other', km: 90000 })],
  })

  it('accepts a km at or above the highest record of the vehicle', () => {
    expect(schema.safeParse({ currentKm: 42000 }).success).toBe(true)
    expect(schema.safeParse({ currentKm: 50000 }).success).toBe(true)
  })

  it('rejects a km below the highest record or below the km at registration', () => {
    expect(errorsOf(schema, { currentKm: 41999 })).toHaveProperty('currentKm')
    expect(
      errorsOf(createCurrentKmSchema({ vehicle: makeVehicle(), services: [] }), {
        currentKm: 39999,
      }),
    ).toHaveProperty('currentKm')
  })
})

describe('service form', () => {
  const vehicle = makeVehicle({ disabledTaskIds: ['sparkPlugs'] })
  const createSchema = createServiceFormSchema({ catalog, vehicle, today: TODAY })

  it('accepts a valid visit and trims its texts', () => {
    const result = createSchema.parse({
      ...serviceValues,
      workshop: '  Taller Rodríguez ',
      customTasks: [' Cambio de plumillas '],
      notes: ' ',
    })

    expect(result).toEqual({
      date: '2026-12-01',
      km: 44600,
      costCents: 35000,
      workshop: 'Taller Rodríguez',
      taskIds: ['oil'],
      customTasks: ['Cambio de plumillas'],
    })
  })

  it('accepts today but not a future date', () => {
    expect(createSchema.safeParse({ ...serviceValues, date: TODAY }).success).toBe(true)
    expect(errorsOf(createSchema, { ...serviceValues, date: '2026-12-09' })).toEqual({
      date: 'La fecha no puede ser futura',
    })
  })

  it('asks for a cost of 0 or more', () => {
    expect(createSchema.safeParse({ ...serviceValues, costCents: 0 }).success).toBe(true)
    expect(errorsOf(createSchema, { ...serviceValues, costCents: -100 })).toHaveProperty(
      'costCents',
    )
    expect(errorsOf(createSchema, { ...serviceValues, costCents: Number.NaN })).toHaveProperty(
      'costCents',
    )
  })

  it('asks for the workshop', () => {
    expect(errorsOf(createSchema, { ...serviceValues, workshop: '   ' })).toHaveProperty(
      'workshop',
    )
  })

  it('asks for at least one task, from the plan or "Otro"', () => {
    expect(errorsOf(createSchema, { ...serviceValues, taskIds: [] })).toHaveProperty('taskIds')
    expect(
      createSchema.safeParse({ ...serviceValues, taskIds: [], customTasks: ['Cambio de una llanta'] })
        .success,
    ).toBe(true)
  })

  it('reports a missing task together with the other errors', () => {
    const errors = errorsOf(createSchema, { ...serviceValues, workshop: '', taskIds: [] })

    expect(errors).toHaveProperty('workshop')
    expect(errors).toHaveProperty('taskIds')
  })

  it('does not accept an "Otro" task without a name', () => {
    expect(errorsOf(createSchema, { ...serviceValues, customTasks: ['  '] })).toHaveProperty(
      'customTasks.0',
    )
  })

  it('accepts only tasks of the effective plan when creating a record', () => {
    expect(errorsOf(createSchema, { ...serviceValues, taskIds: ['sparkPlugs'] })).toHaveProperty(
      'taskIds',
    )
    expect(errorsOf(createSchema, { ...serviceValues, taskIds: ['wipers'] })).toHaveProperty(
      'taskIds',
    )
  })

  it('keeps the tasks a record already had when editing it, even if they left the plan', () => {
    const editing = makeService({ taskIds: ['oil', 'sparkPlugs'] })
    const editSchema = createServiceFormSchema({ catalog, vehicle, today: TODAY, editing })

    expect(
      editSchema.safeParse({ ...serviceValues, taskIds: ['oil', 'sparkPlugs'] }).success,
    ).toBe(true)
    expect(errorsOf(editSchema, { ...serviceValues, taskIds: ['wipers'] })).toHaveProperty(
      'taskIds',
    )
  })
})

describe('getServiceKmWarning', () => {
  const services = [
    makeService({ id: 'april', date: '2026-04-15', km: 38000 }),
    makeService({ id: 'october', date: '2026-10-15', km: 42000 }),
  ]

  it('warns when the km is lower than a record with an earlier date', () => {
    expect(
      getServiceKmWarning({ vehicleId: 'hilux', date: '2026-12-01', km: 41000, services }),
    ).toBeDefined()
  })

  it('warns when the km is higher than a record with a later date', () => {
    expect(
      getServiceKmWarning({ vehicleId: 'hilux', date: '2026-06-01', km: 43000, services }),
    ).toBeDefined()
  })

  it('does not warn when the km fits between the other records', () => {
    expect(
      getServiceKmWarning({ vehicleId: 'hilux', date: '2026-06-01', km: 40000, services }),
    ).toBeUndefined()
  })

  it('ignores the record being edited and the records of other vehicles', () => {
    const otherVehicle = makeService({ vehicleId: 'other', date: '2026-01-01', km: 90000 })

    expect(
      getServiceKmWarning({
        vehicleId: 'hilux',
        date: '2026-10-15',
        km: 30000,
        services: [...services, otherVehicle],
        editingId: 'october',
      }),
    ).toBeDefined()
    expect(
      getServiceKmWarning({
        vehicleId: 'hilux',
        date: '2026-10-15',
        km: 39000,
        services: [...services, otherVehicle],
        editingId: 'october',
      }),
    ).toBeUndefined()
  })
})
