import { useFormContext, useWatch } from 'react-hook-form'
import { getServiceKmWarning } from '../../domain/validation.ts'
import { useStore } from '../../state/index.ts'
import { parseWholeNumber } from '../../shared/format.ts'
import { formFullRowClasses } from '../../shared/ui/index.ts'
import type { ServiceFormFields } from './serviceFormFields.ts'

type KmWarningProps = {
  vehicleId: string
  /** The record being edited, which is not compared with itself. */
  editingId?: string
}

/**
 * Warns, while typing, when the km does not fit the vehicle's other records.
 * It never blocks saving (docs/requirements.md → Validaciones del historial).
 */
export function KmWarning({ vehicleId, editingId }: KmWarningProps) {
  const { services } = useStore()
  const { control } = useFormContext<ServiceFormFields>()
  const [date, kmText] = useWatch({ control, name: ['date', 'km'] })
  const km = parseWholeNumber(kmText)
  const warning = Number.isNaN(km)
    ? undefined
    : getServiceKmWarning({ vehicleId, date, km, services, editingId })

  if (!warning) {
    return null
  }
  return (
    <p
      role="status"
      className={`rounded-control bg-primary-soft p-3 text-sm text-pretty ${formFullRowClasses}`}
    >
      {warning}
    </p>
  )
}
