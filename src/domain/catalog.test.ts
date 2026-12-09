import { describe, expect, it } from 'vitest'
import {
  catalog,
  findBrand,
  findModel,
  getEffectivePlan,
  getModelPlan,
  getModels,
  getModelYears,
  getTaskName,
  isModelAvailable,
  parseCatalog,
} from './catalog.ts'
import type { Catalog, Model, PlanItem } from './types.ts'

// A small catalog of our own, so the rules are tested independently of the
// real JSON (ADR 006: functions receive the catalog as a parameter).
const testCatalog: Catalog = {
  tasks: {
    oil: { name: 'Cambio de aceite y filtro de aceite', description: 'Aceite' },
    timingBelt: { name: 'Correa de distribución', description: 'Correa' },
    batteryCheck: { name: 'Revisión de batería', description: 'Batería' },
  },
  basePlan: [
    { task: 'oil', everyKm: 5000, everyMonths: 6 },
    { task: 'timingBelt', everyKm: 60000, everyMonths: 48 },
    { task: 'batteryCheck', everyMonths: 12 },
  ],
  brands: [
    {
      id: 'mazda',
      name: 'Mazda',
      models: [
        {
          id: 'cx-5',
          name: 'CX-5',
          years: [2012, 2027],
          planOverrides: [
            { task: 'oil', everyKm: 10000 },
            { task: 'timingBelt', remove: true },
          ],
        },
        { id: 'mazda3', name: 'Mazda3', years: [2004, 2027] },
      ],
    },
  ],
}

function vehicle(brandId: string, modelId: string, disabledTaskIds: string[] = []) {
  return { brandId, modelId, disabledTaskIds }
}

function tasksOf(plan: PlanItem[]): string[] {
  return plan.map((item) => item.task)
}

describe('real catalog (data/maintenance.json)', () => {
  it('passes validation when the app loads it', () => {
    expect(catalog.brands.length).toBeGreaterThan(0)
  })

  it('has the base plan from the requirements', () => {
    expect(catalog.basePlan).toEqual([
      { task: 'oil', everyKm: 5000, everyMonths: 6 },
      { task: 'tireRotation', everyKm: 10000 },
      { task: 'engineAirFilter', everyKm: 20000 },
      { task: 'cabinAirFilter', everyKm: 40000, everyMonths: 24 },
      { task: 'brakeFluid', everyKm: 40000, everyMonths: 24 },
      { task: 'coolant', everyKm: 40000, everyMonths: 24 },
      { task: 'sparkPlugs', everyKm: 60000 },
      { task: 'timingBelt', everyKm: 60000, everyMonths: 48 },
      { task: 'batteryCheck', everyMonths: 12 },
    ])
  })

  it('has the 4 initial brands with 4 models each', () => {
    const models = catalog.brands.map((brand) => [
      brand.name,
      brand.models.map((model) => model.name),
    ])

    expect(models).toEqual([
      ['Toyota', ['Hilux', 'Corolla', 'RAV4', 'Land Cruiser Prado']],
      ['Suzuki', ['Swift', 'Grand Vitara', 'Vitara', 'Jimny']],
      ['Nissan', ['Frontier', 'Sentra', 'Kicks', 'X-Trail']],
      ['Mazda', ['CX-5', 'Mazda3', 'CX-30', 'BT-50']],
    ])
  })

  it('names every task of the base plan in Spanish', () => {
    for (const item of catalog.basePlan) {
      expect(getTaskName(catalog, item.task)).not.toBe(item.task)
    }
  })
})

describe('catalog validation', () => {
  it('accepts a valid catalog', () => {
    expect(parseCatalog(testCatalog)).toEqual(testCatalog)
  })

  it('rejects a plan item with no interval', () => {
    const invalid = { ...testCatalog, basePlan: [{ task: 'oil' }] }

    expect(() => parseCatalog(invalid)).toThrow()
  })

  it('rejects a misspelled interval key', () => {
    const invalid = { ...testCatalog, basePlan: [{ task: 'oil', everyKM: 5000 }] }

    expect(() => parseCatalog(invalid)).toThrow()
  })

  it('rejects a plan item whose task does not exist', () => {
    const invalid = { ...testCatalog, basePlan: [{ task: 'wipers', everyKm: 1000 }] }

    expect(() => parseCatalog(invalid)).toThrow()
  })

  it('rejects an override for a task outside the base plan', () => {
    const invalid = {
      ...testCatalog,
      brands: [
        {
          id: 'mazda',
          name: 'Mazda',
          models: [
            {
              id: 'cx-5',
              name: 'CX-5',
              years: [2012, 2027],
              planOverrides: [{ task: 'wipers', everyKm: 1000 }],
            },
          ],
        },
      ],
    }

    expect(() => parseCatalog(invalid)).toThrow()
  })

  it('rejects model years before 2000 or in reverse order', () => {
    const withYears = (years: [number, number]) => ({
      ...testCatalog,
      brands: [
        { id: 'mazda', name: 'Mazda', models: [{ id: 'cx-5', name: 'CX-5', years }] },
      ],
    })

    expect(() => parseCatalog(withYears([1998, 2027]))).toThrow()
    expect(() => parseCatalog(withYears([2027, 2012]))).toThrow()
  })

  it('rejects repeated model ids within a brand', () => {
    const model = { id: 'cx-5', name: 'CX-5', years: [2012, 2027] }
    const invalid = {
      ...testCatalog,
      brands: [{ id: 'mazda', name: 'Mazda', models: [model, model] }],
    }

    expect(() => parseCatalog(invalid)).toThrow()
  })
})

describe('effective plan', () => {
  it('uses the base plan for a model without overrides', () => {
    expect(getEffectivePlan(testCatalog, vehicle('mazda', 'mazda3'))).toEqual(
      testCatalog.basePlan,
    )
  })

  it('replaces the whole entry with an override, leaving oil only by km', () => {
    const plan = getEffectivePlan(testCatalog, vehicle('mazda', 'cx-5'))

    expect(plan.find((item) => item.task === 'oil')).toEqual({
      task: 'oil',
      everyKm: 10000,
    })
  })

  it('drops a task removed by an override', () => {
    const plan = getEffectivePlan(testCatalog, vehicle('mazda', 'cx-5'))

    expect(tasksOf(plan)).toEqual(['oil', 'batteryCheck'])
  })

  it('leaves out the tasks the user disabled for the vehicle', () => {
    const plan = getEffectivePlan(
      testCatalog,
      vehicle('mazda', 'mazda3', ['batteryCheck']),
    )

    expect(tasksOf(plan)).toEqual(['oil', 'timingBelt'])
  })

  it('keeps disabled tasks in the model plan, for the edit form', () => {
    expect(tasksOf(getModelPlan(testCatalog, 'mazda', 'mazda3'))).toEqual([
      'oil',
      'timingBelt',
      'batteryCheck',
    ])
  })

  it('uses the base plan when the model no longer exists', () => {
    const plan = getEffectivePlan(testCatalog, vehicle('mazda', 'rx-8'))

    expect(plan).toEqual(testCatalog.basePlan)
    expect(isModelAvailable(testCatalog, vehicle('mazda', 'rx-8'))).toBe(false)
  })

  it('uses the base plan when the brand no longer exists', () => {
    expect(getEffectivePlan(testCatalog, vehicle('lada', 'niva'))).toEqual(
      testCatalog.basePlan,
    )
    expect(isModelAvailable(testCatalog, vehicle('lada', 'niva'))).toBe(false)
  })

  it('reports an existing model as available', () => {
    expect(isModelAvailable(testCatalog, vehicle('mazda', 'cx-5'))).toBe(true)
  })
})

describe('catalog lookups', () => {
  it('finds brands and models by id', () => {
    expect(findBrand(testCatalog, 'mazda')?.name).toBe('Mazda')
    expect(findModel(testCatalog, 'mazda', 'cx-5')?.name).toBe('CX-5')
    expect(findModel(testCatalog, 'mazda', 'rx-8')).toBeUndefined()
  })

  it('lists no models for an unknown brand', () => {
    expect(getModels(testCatalog, 'lada')).toEqual([])
  })

  it('lists every year of the model range, both ends included', () => {
    const model: Model = { id: 'x', name: 'X', years: [2018, 2020] }

    expect(getModelYears(model)).toEqual([2018, 2019, 2020])
  })

  it('names a task by its catalog name, or by its id if it no longer exists', () => {
    expect(getTaskName(testCatalog, 'oil')).toBe('Cambio de aceite y filtro de aceite')
    expect(getTaskName(testCatalog, 'wipers')).toBe('wipers')
  })

  it('does not mistake built-in object properties for tasks', () => {
    expect(getTaskName(testCatalog, 'constructor')).toBe('constructor')

    const invalid = {
      ...testCatalog,
      basePlan: [{ task: 'constructor', everyKm: 1000 }],
    }
    expect(() => parseCatalog(invalid)).toThrow()
  })
})
