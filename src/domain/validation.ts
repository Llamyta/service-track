import { isValid, parseISO } from 'date-fns'
import { z } from 'zod'
import { findModel, getEffectivePlan } from './catalog.ts'
import type {
  Catalog,
  IsoDate,
  ServiceFormValues,
  ServiceInput,
  ServiceRecord,
  UserData,
  Vehicle,
  VehicleFormValues,
  VehicleInput,
} from './types.ts'

// Validation rules from docs/data-model.md and docs/requirements.md →
// Validaciones del historial, shared by the forms and storage/.
// Two kinds (CLAUDE.md → Formularios y validación):
// - structure schemas check the shape of stored data when it loads, and
//   never the catalog or the plan, which may have changed since;
// - form schemas add the rules that depend on the catalog, the plan and
//   the vehicle's history, and run only when saving.

const PLATE_MAX_LENGTH = 10
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isCalendarDate(value: string): boolean {
  return ISO_DATE_PATTERN.test(value) && isValid(parseISO(value))
}

function hasRepeats(values: string[]): boolean {
  return new Set(values).size !== values.length
}

const isoDate = z.string().refine(isCalendarDate, 'Ingresa una fecha válida')
const km = (message: string) =>
  z
    .number({ error: message })
    .int('Ingresa un número entero')
    .nonnegative('No puede ser negativo')
const uniqueIds = z.array(z.string()).refine((ids) => !hasRepeats(ids), 'Hay tareas repetidas')

// ── Structure (storage/) ────────────────────────────────────────────────

export const vehicleSchema: z.ZodType<Vehicle> = z.object({
  id: z.string().min(1),
  brandId: z.string(),
  modelId: z.string(),
  year: z.number().int(),
  nickname: z.string().optional(),
  plate: z.string().optional(),
  initialKm: km('Ingresa el km'),
  currentKm: km('Ingresa el km'),
  createdAt: isoDate,
  disabledTaskIds: uniqueIds,
})

export const serviceRecordSchema: z.ZodType<ServiceRecord> = z.object({
  id: z.string().min(1),
  vehicleId: z.string().min(1),
  date: isoDate,
  km: km('Ingresa el km'),
  costCents: z.number().int().nonnegative(),
  workshop: z.string(),
  taskIds: uniqueIds,
  customTasks: z.array(z.string()),
  notes: z.string().optional(),
})

export const userDataSchema: z.ZodType<UserData> = z.object({
  version: z.number().int().positive(),
  vehicles: z.array(vehicleSchema),
  services: z.array(serviceRecordSchema),
})

// ── Shared helpers ──────────────────────────────────────────────────────

/** Trims the text and turns an empty field into "not set". */
const optionalText = z
  .string()
  .transform((value) => value.trim())
  .transform((value) => (value === '' ? undefined : value))

function servicesOf(services: ServiceRecord[], vehicleId: string): ServiceRecord[] {
  return services.filter((service) => service.vehicleId === vehicleId)
}

/** The current km may not drop below the highest record of the vehicle (RF-05). */
function highestRecordKm(services: ServiceRecord[], vehicleId: string): number {
  return Math.max(0, ...servicesOf(services, vehicleId).map((service) => service.km))
}

// ── Vehicle form ────────────────────────────────────────────────────────

type VehicleFormContext = {
  catalog: Catalog
  /** The vehicle being edited; absent when adding one. */
  vehicle?: Vehicle
  services: ServiceRecord[]
}

/** Vehicle form (RF-01, RF-02, RF-04): add and edit. */
export function createVehicleFormSchema({
  catalog,
  vehicle,
  services,
}: VehicleFormContext): z.ZodType<VehicleInput, VehicleFormValues> {
  const hasRecords = vehicle !== undefined && servicesOf(services, vehicle.id).length > 0
  const minCurrentKm = vehicle ? highestRecordKm(services, vehicle.id) : 0

  return z
    .object({
      brandId: z.string().min(1, 'Elige la marca'),
      modelId: z.string().min(1, 'Elige el modelo'),
      year: z.number({ error: 'Elige el año' }).int(),
      nickname: optionalText,
      plate: optionalText
        .refine(
          (plate) => plate === undefined || plate.length <= PLATE_MAX_LENGTH,
          `La placa puede tener hasta ${PLATE_MAX_LENGTH} caracteres`,
        )
        .transform((plate) => plate?.toUpperCase()),
      currentKm: km('Ingresa el km actual'),
      initialKm: km('Ingresa el km al registrar el vehículo').optional(),
    })
    .superRefine((values, context) => {
      const model = findModel(catalog, values.brandId, values.modelId)
      if (values.modelId !== '' && !model) {
        context.addIssue({ code: 'custom', path: ['modelId'], message: 'Elige el modelo' })
      }
      if (model) {
        const [from, to] = model.years
        if (values.year < from || values.year > to) {
          context.addIssue({
            code: 'custom',
            path: ['year'],
            message: `Elige un año entre ${from} y ${to}`,
          })
        }
      }

      // The km at registration can only be corrected while there are no
      // records, because the due dates of those records depend on it (RF-04).
      const initialKm = values.initialKm ?? vehicle?.initialKm ?? values.currentKm
      if (hasRecords && vehicle && initialKm !== vehicle.initialKm) {
        context.addIssue({
          code: 'custom',
          path: ['initialKm'],
          message: 'No se puede cambiar porque el vehículo ya tiene mantenimientos registrados',
        })
      } else if (values.initialKm !== undefined && values.initialKm > values.currentKm) {
        context.addIssue({
          code: 'custom',
          path: ['initialKm'],
          message: 'No puede ser mayor que el km actual',
        })
      }

      if (values.currentKm < initialKm) {
        context.addIssue({
          code: 'custom',
          path: ['currentKm'],
          message: 'No puede ser menor que el km al registrar el vehículo',
        })
      } else if (values.currentKm < minCurrentKm) {
        context.addIssue({
          code: 'custom',
          path: ['currentKm'],
          message: 'No puede ser menor que el km del último mantenimiento registrado',
        })
      }
    })
}

/** Updating the current km from the vehicle detail (RF-05). */
export function createCurrentKmSchema({
  vehicle,
  services,
}: Pick<VehicleFormContext, 'services'> & { vehicle: Vehicle }): z.ZodType<
  { currentKm: number },
  { currentKm: number }
> {
  const minCurrentKm = Math.max(vehicle.initialKm, highestRecordKm(services, vehicle.id))
  return z.object({
    currentKm: km('Ingresa el km actual').min(
      minCurrentKm,
      'No puede ser menor que el km al registrar el vehículo ni que el de su último mantenimiento',
    ),
  })
}

// ── Service record form ─────────────────────────────────────────────────

type ServiceFormContext = {
  catalog: Catalog
  vehicle: Vehicle
  today: IsoDate
  /** The record being edited; absent when adding one. */
  editing?: ServiceRecord
}

/** Service record form (RF-10 to RF-12, RF-17): add and edit. */
export function createServiceFormSchema({
  catalog,
  vehicle,
  today,
  editing,
}: ServiceFormContext): z.ZodType<ServiceInput, ServiceFormValues> {
  // A new record takes only tasks of the effective plan; an edited one also
  // keeps the tasks it already had, even if they left the plan since.
  const allowedTaskIds = new Set([
    ...getEffectivePlan(catalog, vehicle).map((item) => item.task),
    ...(editing?.taskIds ?? []),
  ])

  return z
    .object({
      // YYYY-MM-DD strings compare in calendar order.
      date: isoDate.refine((date) => date <= today, 'La fecha no puede ser futura'),
      km: km('Ingresa el km'),
      costCents: z
        .number({ error: 'Ingresa el costo total' })
        .int('Ingresa un monto válido')
        .nonnegative('El costo no puede ser negativo'),
      workshop: z.string().trim().min(1, 'Ingresa el taller'),
      taskIds: uniqueIds.refine(
        (ids) => ids.every((id) => allowedTaskIds.has(id)),
        'Esta tarea no está en el plan del vehículo',
      ),
      customTasks: z.array(z.string().trim().min(1, 'Escribe el nombre del mantenimiento')),
      notes: optionalText,
    })
    .refine(
      (values) => {
        const taskCount = Array.isArray(values.taskIds) ? values.taskIds.length : 0
        const customCount = Array.isArray(values.customTasks) ? values.customTasks.length : 0
        return taskCount + customCount > 0
      },
      {
        path: ['taskIds'],
        message: 'Elige al menos una tarea o agrega un mantenimiento "Otro"',
        // Zod skips object checks when a field already failed; run it anyway
        // so the form shows every error on the first try.
        when: () => true,
      },
    )
}

type KmWarningParams = {
  vehicleId: string
  date: IsoDate
  km: number
  services: ServiceRecord[]
  /** The record being edited, which must not be compared with itself. */
  editingId?: string
}

/**
 * A warning, not an error: the km does not fit the vehicle's other records
 * (lower than an earlier one or higher than a later one). Saving is allowed.
 */
export function getServiceKmWarning({
  vehicleId,
  date,
  km: recordKm,
  services,
  editingId,
}: KmWarningParams): string | undefined {
  const others = servicesOf(services, vehicleId).filter((service) => service.id !== editingId)
  if (others.some((service) => service.date < date && service.km > recordKm)) {
    return 'El km es menor que el de un mantenimiento anterior. Revisa que esté bien.'
  }
  if (others.some((service) => service.date > date && service.km < recordKm)) {
    return 'El km es mayor que el de un mantenimiento posterior. Revisa que esté bien.'
  }
  return undefined
}
