import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { getEffectivePlan } from '../../domain/catalog.ts'
import type { Vehicle } from '../../domain/types.ts'
import { useStore } from '../../state/index.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import {
  FormActions,
  TextAreaField,
  TextField,
  secondaryButtonClasses,
} from '../../shared/ui/index.ts'
import { KmWarning } from './KmWarning.tsx'
import { ServiceTaskPicker } from './ServiceTaskPicker.tsx'
import { toServiceFieldPath, toServiceFormValues } from './serviceFormFields.ts'
import type { ServiceFormFields } from './serviceFormFields.ts'

type AddServiceFormProps = {
  vehicle: Vehicle
  /** The `?task=` of the link; ignored, with a note, if it is not in the plan. */
  requestedTaskId: string | null
  /** Where saving and cancelling go back to. */
  origin: string
}

/** Record a visit to the workshop (RF-10 to RF-12, RF-17). */
export function AddServiceForm({ vehicle, requestedTaskId, origin }: AddServiceFormProps) {
  const { catalog, today, addService } = useStore()
  const navigate = useNavigate()
  const plan = getEffectivePlan(catalog, vehicle)
  const isRequestedTaskInPlan = plan.some((item) => item.task === requestedTaskId)

  const form = useForm<ServiceFormFields>({
    // Today and the current km by default; both can be changed (RF-11).
    defaultValues: {
      date: today,
      km: String(vehicle.currentKm),
      cost: '',
      workshop: '',
      taskIds: requestedTaskId && isRequestedTaskInPlan ? [requestedTaskId] : [],
      customTasks: [],
      notes: '',
    },
  })
  const { handleSubmit, register, setError, formState } = form

  function handleSave(fields: ServiceFormFields) {
    const values = toServiceFormValues(fields)
    const result = addService(vehicle.id, values)
    if (result.ok) {
      const state: NavigationNotice = {
        notice: 'Mantenimiento registrado',
        updatedTaskIds: values.taskIds,
      }
      navigate(origin, { state })
      return
    }
    for (const [field, message] of Object.entries(result.errors)) {
      setError(toServiceFieldPath(field), { message })
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(handleSave)} noValidate className="flex flex-col gap-5">
        {requestedTaskId && !isRequestedTaskInPlan && (
          <p className="rounded-control bg-primary-soft p-3 text-pretty">
            Esa tarea no está en el plan de este vehículo, así que no viene marcada.
          </p>
        )}
        <TextField
          label="Fecha"
          type="date"
          max={today}
          error={formState.errors.date?.message}
          {...register('date')}
        />
        <TextField
          label="Km"
          inputMode="numeric"
          autoComplete="off"
          error={formState.errors.km?.message}
          {...register('km')}
        />
        <KmWarning vehicleId={vehicle.id} />
        <TextField
          label="Costo total (Bs)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Por ejemplo, 350,00"
          hint="El total de la factura de esta visita."
          error={formState.errors.cost?.message}
          {...register('cost')}
        />
        <TextField
          label="Taller"
          autoComplete="off"
          error={formState.errors.workshop?.message}
          {...register('workshop')}
        />
        <ServiceTaskPicker catalog={catalog} plan={plan} />
        <TextAreaField
          label="Notas"
          hint="Opcional. Por ejemplo, el aceite que usaron."
          error={formState.errors.notes?.message}
          {...register('notes')}
        />
        <FormActions
          rootError={formState.errors.root?.message}
          isSaving={formState.isSubmitting || formState.isSubmitSuccessful}
          cancel={
            <Link to={origin} className={secondaryButtonClasses}>
              Cancelar
            </Link>
          }
        />
      </form>
    </FormProvider>
  )
}
