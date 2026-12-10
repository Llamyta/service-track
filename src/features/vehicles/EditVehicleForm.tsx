import { useRef } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { getModelPlan, isModelAvailable } from '../../domain/catalog.ts'
import type { Vehicle } from '../../domain/types.ts'
import { useStore } from '../../state/index.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import {
  FormActions,
  TextField,
  formFullRowClasses,
  formGridClasses,
  secondaryButtonClasses,
  useScrollToFirstError,
} from '../../shared/ui/index.ts'
import { PlanTaskToggles } from './PlanTaskToggles.tsx'
import { VehicleFields } from './VehicleFields.tsx'
import { isEditVehicleField, toEditVehicleFormValues } from './vehicleFormFields.ts'
import type { EditVehicleFormFields } from './vehicleFormFields.ts'

type EditVehicleFormProps = {
  vehicle: Vehicle
}

/** Edit a vehicle (RF-04) and choose which plan tasks apply to it (RF-23). */
export function EditVehicleForm({ vehicle }: EditVehicleFormProps) {
  const { catalog, services, editVehicle } = useStore()
  const navigate = useNavigate()
  const hasRecords = services.some((service) => service.vehicleId === vehicle.id)
  const isAvailable = isModelAvailable(catalog, vehicle)
  const modelPlan = getModelPlan(catalog, vehicle.brandId, vehicle.modelId)

  const form = useForm<EditVehicleFormFields>({
    defaultValues: {
      // A model that left the catalog cannot be kept: the user picks another.
      brandId: isAvailable ? vehicle.brandId : '',
      modelId: isAvailable ? vehicle.modelId : '',
      year: isAvailable ? String(vehicle.year) : '',
      nickname: vehicle.nickname ?? '',
      plate: vehicle.plate ?? '',
      currentKm: String(vehicle.currentKm),
      initialKm: String(vehicle.initialKm),
      activeTaskIds: modelPlan
        .map((item) => item.task)
        .filter((task) => !vehicle.disabledTaskIds.includes(task)),
    },
  })
  const { control, handleSubmit, register, setError, formState } = form
  const modelId = useWatch({ control, name: 'modelId' })
  const formRef = useRef<HTMLFormElement>(null)
  useScrollToFirstError({
    formRef,
    submitCount: formState.submitCount,
    hasErrors: Object.keys(formState.errors).length > 0,
  })

  function handleSave(fields: EditVehicleFormFields) {
    const plan = getModelPlan(catalog, fields.brandId, fields.modelId)
    const disabledTaskIds = plan
      .map((item) => item.task)
      .filter((task) => !fields.activeTaskIds.includes(task))
    const result = editVehicle(vehicle.id, toEditVehicleFormValues(fields), disabledTaskIds)
    if (result.ok) {
      const state: NavigationNotice = { notice: 'Vehículo actualizado', updatedTaskIds: [] }
      navigate(`/vehicles/${vehicle.id}`, { state })
      return
    }
    for (const [field, message] of Object.entries(result.errors)) {
      setError(isEditVehicleField(field) ? field : 'root', { message })
    }
  }

  return (
    <FormProvider {...form}>
      <form ref={formRef} onSubmit={handleSubmit(handleSave)} noValidate className={formGridClasses}>
        {!isAvailable && (
          <p className={`rounded-control bg-primary-soft p-3 text-pretty ${formFullRowClasses}`}>
            El modelo de este vehículo ya no está en el catálogo. Elige otro modelo para guardarlo.
          </p>
        )}
        <VehicleFields />
        <TextField
          label="Km al registrar en la app"
          inputMode="numeric"
          autoComplete="off"
          disabled={hasRecords}
          hint={
            hasRecords
              ? 'No se puede cambiar porque el vehículo ya tiene mantenimientos registrados.'
              : 'El km que tenía cuando lo agregaste. Corrígelo si lo escribiste mal.'
          }
          error={formState.errors.initialKm?.message}
          {...register('initialKm')}
        />
        {modelId !== '' && <PlanTaskToggles />}
        <FormActions
          rootError={formState.errors.root?.message}
          isSaving={formState.isSubmitting || formState.isSubmitSuccessful}
          cancel={
            <Link to={`/vehicles/${vehicle.id}`} className={secondaryButtonClasses}>
              Cancelar
            </Link>
          }
        />
      </form>
    </FormProvider>
  )
}
