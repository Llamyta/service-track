import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { useStore } from '../../state/index.ts'
import { secondaryButtonClasses } from '../../shared/ui/index.ts'
import { FormActions } from './FormActions.tsx'
import { VehicleFields } from './VehicleFields.tsx'
import {
  EMPTY_VEHICLE_FIELDS,
  isVehicleField,
  toVehicleFormValues,
} from './vehicleFormFields.ts'
import type { VehicleFormFields } from './vehicleFormFields.ts'

/**
 * Add a vehicle (RF-01, RF-02). Validation lives in domain/: the store
 * action checks the values and its field errors are shown next to each field.
 */
export function AddVehicleForm() {
  const { addVehicle } = useStore()
  const navigate = useNavigate()
  const form = useForm<VehicleFormFields>({ defaultValues: EMPTY_VEHICLE_FIELDS })
  const { handleSubmit, setError, formState } = form

  function handleSave(fields: VehicleFormFields) {
    const result = addVehicle(toVehicleFormValues(fields))
    if (result.ok) {
      navigate(`/vehicles/${result.id}`)
      return
    }
    for (const [field, message] of Object.entries(result.errors)) {
      setError(isVehicleField(field) ? field : 'root', { message })
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(handleSave)} noValidate className="flex flex-col gap-5">
        <VehicleFields />
        <FormActions
          rootError={formState.errors.root?.message}
          isSaving={formState.isSubmitting || formState.isSubmitSuccessful}
          cancel={
            <Link to="/" className={secondaryButtonClasses}>
              Cancelar
            </Link>
          }
        />
      </form>
    </FormProvider>
  )
}
