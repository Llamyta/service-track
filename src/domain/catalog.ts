import { z } from 'zod'
import rawCatalog from '../data/maintenance.json'
import type { Brand, Catalog, Model, PlanItem, TaskId, Vehicle } from './types.ts'

// The catalog is read-only data edited by hand (RNF-07). It is validated
// here, the only module that imports data/, so a mistake in the JSON fails
// loudly in tests instead of producing wrong due dates.

/** Model years start at 2000 at the earliest (docs/requirements.md → Catálogo). */
const MIN_MODEL_YEAR = 2000

const interval = z.number().int().positive()

// Strict objects reject misspelled keys such as `everyKM`, which would
// otherwise be dropped silently and leave a task without its interval.
const planItemSchema = z.union([
  z.strictObject({ task: z.string(), everyKm: interval, everyMonths: interval.optional() }),
  z.strictObject({ task: z.string(), everyKm: interval.optional(), everyMonths: interval }),
])

const planOverrideSchema = z.union([
  planItemSchema,
  z.strictObject({ task: z.string(), remove: z.literal(true) }),
])

const modelSchema = z
  .strictObject({
    id: z.string().min(1),
    name: z.string().min(1),
    years: z.tuple([z.number().int(), z.number().int()]),
    planOverrides: z.array(planOverrideSchema).optional(),
  })
  .refine(({ years: [from, to] }) => from >= MIN_MODEL_YEAR && from <= to, {
    message: `years must start at ${MIN_MODEL_YEAR} or later and end on or after the start`,
  })

const brandSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  models: z.array(modelSchema),
})

function hasRepeats(values: string[]): boolean {
  return new Set(values).size !== values.length
}

const catalogSchema = z
  .strictObject({
    tasks: z.record(
      z.string(),
      z.strictObject({ name: z.string().min(1), description: z.string() }),
    ),
    basePlan: z.array(planItemSchema),
    brands: z.array(brandSchema),
  })
  .superRefine((catalog, context) => {
    const planTasks = catalog.basePlan.map((item) => item.task)

    for (const task of planTasks) {
      if (!Object.hasOwn(catalog.tasks, task)) {
        context.addIssue({ code: 'custom', message: `Unknown task in basePlan: ${task}` })
      }
    }
    if (hasRepeats(planTasks)) {
      context.addIssue({ code: 'custom', message: 'basePlan repeats a task' })
    }
    if (hasRepeats(catalog.brands.map((brand) => brand.id))) {
      context.addIssue({ code: 'custom', message: 'Brand ids must be unique' })
    }
    for (const brand of catalog.brands) {
      if (hasRepeats(brand.models.map((model) => model.id))) {
        context.addIssue({ code: 'custom', message: `Repeated model id in ${brand.id}` })
      }
      for (const model of brand.models) {
        for (const override of model.planOverrides ?? []) {
          if (!planTasks.includes(override.task)) {
            context.addIssue({
              code: 'custom',
              message: `Override of ${brand.id}/${model.id} for a task outside basePlan: ${override.task}`,
            })
          }
        }
      }
    }
  })

/** Validates catalog data; throws with the list of problems if it is invalid. */
export function parseCatalog(data: unknown): Catalog {
  return catalogSchema.parse(data)
}

/** The app's catalog, validated once when the module loads. */
export const catalog: Catalog = parseCatalog(rawCatalog)

type VehicleModelRef = Pick<Vehicle, 'brandId' | 'modelId'>

export function findBrand(catalog: Catalog, brandId: string): Brand | undefined {
  return catalog.brands.find((brand) => brand.id === brandId)
}

export function getModels(catalog: Catalog, brandId: string): Model[] {
  return findBrand(catalog, brandId)?.models ?? []
}

export function findModel(
  catalog: Catalog,
  brandId: string,
  modelId: string,
): Model | undefined {
  return getModels(catalog, brandId).find((model) => model.id === modelId)
}

/** Every year the year selector offers for the model, both ends included. */
export function getModelYears(model: Model): number[] {
  const [from, to] = model.years
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

/** False when the vehicle's brand or model left the catalog ("Modelo no disponible"). */
export function isModelAvailable(catalog: Catalog, vehicle: VehicleModelRef): boolean {
  return findModel(catalog, vehicle.brandId, vehicle.modelId) !== undefined
}

/**
 * The model's plan: the base plan with its overrides applied. An override
 * replaces the whole entry, so an interval it leaves out no longer applies.
 * An unknown model falls back to the base plan.
 */
export function getModelPlan(
  catalog: Catalog,
  brandId: string,
  modelId: string,
): PlanItem[] {
  const overrides = findModel(catalog, brandId, modelId)?.planOverrides ?? []

  return catalog.basePlan.flatMap((item) => {
    const override = overrides.find((candidate) => candidate.task === item.task)
    if (!override) {
      return [item]
    }
    return 'remove' in override ? [] : [override]
  })
}

/**
 * The tasks that are calculated, shown and can be recorded for a vehicle:
 * its model plan minus the tasks the user disabled (RF-23).
 */
export function getEffectivePlan(
  catalog: Catalog,
  vehicle: VehicleModelRef & Pick<Vehicle, 'disabledTaskIds'>,
): PlanItem[] {
  return getModelPlan(catalog, vehicle.brandId, vehicle.modelId).filter(
    (item) => !vehicle.disabledTaskIds.includes(item.task),
  )
}

/** The task's catalog name, or its id if it is no longer in the catalog. */
export function getTaskName(catalog: Catalog, taskId: TaskId): string {
  // hasOwn, not `in` or indexing: ids like "constructor" must not match
  // properties inherited from Object.prototype.
  return Object.hasOwn(catalog.tasks, taskId) ? catalog.tasks[taskId].name : taskId
}
