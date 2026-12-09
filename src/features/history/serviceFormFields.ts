import type { ServiceFormValues } from '../../domain/types.ts'
import { parseBsToCents, parseWholeNumber } from '../../shared/format.ts'

/** The service form as the inputs hold it: text, plus checkbox and list values. */
export type ServiceFormFields = {
  date: string
  km: string
  /** In bolivianos, as the user types them. */
  cost: string
  workshop: string
  taskIds: string[]
  /** Objects, because React Hook Form's field arrays need them. */
  customTasks: { name: string }[]
  notes: string
}

/** Turns the inputs into the values domain/validation.ts checks; the cost goes to cents. */
export function toServiceFormValues(fields: ServiceFormFields): ServiceFormValues {
  return {
    date: fields.date,
    km: parseWholeNumber(fields.km),
    costCents: parseBsToCents(fields.cost),
    workshop: fields.workshop,
    taskIds: fields.taskIds,
    customTasks: fields.customTasks.map((task) => task.name),
    notes: fields.notes,
  }
}

type ServiceFieldPath =
  | 'date'
  | 'km'
  | 'cost'
  | 'workshop'
  | 'taskIds'
  | 'notes'
  | `customTasks.${number}.name`
  | 'root'

/** Where each domain error is shown: `costCents` goes to the Bs field. */
export function toServiceFieldPath(field: string): ServiceFieldPath {
  const customTask = /^customTasks\.(\d+)$/.exec(field)
  if (customTask) {
    return `customTasks.${Number(customTask[1])}.name`
  }
  switch (field) {
    case 'costCents':
      return 'cost'
    case 'date':
    case 'km':
    case 'workshop':
    case 'taskIds':
    case 'notes':
      return field
    default:
      return 'root'
  }
}
