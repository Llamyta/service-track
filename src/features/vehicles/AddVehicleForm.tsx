import { useRef } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { useStore } from '../../state/index.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import {
  FormActions,
  formGridClasses,
  secondaryButtonClasses,
  useScrollToFirstError,
} from '../../shared/ui/index.ts'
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
  const formRef = useRef<HTMLFormElement>(null)
  useScrollToFirstError({
    formRef,
    submitCount: formState.submitCount,
    hasErrors: Object.keys(formState.errors).length > 0,
  })

  function handleSave(fields: VehicleFormFields) {
    const result = addVehicle(toVehicleFormValues(fields))
    if (result.ok) {
      const state: NavigationNotice = { notice: 'Vehículo agregado', updatedTaskIds: [] }
      navigate(`/vehicles/${result.id}`, { state })
      return
    }
    for (const [field, message] of Object.entries(result.errors)) {
      setError(isVehicleField(field) ? field : 'root', { message })
    }
  }

  return (
    <FormProvider {...form}>
      <form ref={formRef} onSubmit={handleSubmit(handleSave)} noValidate className={formGridClasses}>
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
