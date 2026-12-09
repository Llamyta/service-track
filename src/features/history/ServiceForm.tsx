import { useRef } from 'react'
import type { FormEvent } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { getEffectivePlan } from '../../domain/catalog.ts'
import type { ServiceRecord, Vehicle } from '../../domain/types.ts'
import { useStore } from '../../state/index.ts'
import { formatAmount } from '../../shared/format.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import {
  FormActions,
  TextAreaField,
  formFullRowClasses,
  formGridClasses,
  TextField,
  secondaryButtonClasses,
  useScrollToFirstError,
} from '../../shared/ui/index.ts'
import { KmWarning } from './KmWarning.tsx'
import { ServiceTaskPicker } from './ServiceTaskPicker.tsx'
import { WorkshopField } from './WorkshopField.tsx'
import { toServiceFieldPath, toServiceFormValues } from './serviceFormFields.ts'
import type { ServiceFormFields } from './serviceFormFields.ts'

type ServiceFormProps = {
  vehicle: Vehicle
  /** The record being edited; absent when recording a new visit. */
  editing?: ServiceRecord
  /** The `?task=` of the link; ignored, with a note, if it is not in the plan. */
  requestedTaskId?: string | null
  /** Where saving and cancelling go back to. */
  origin: string
}

function getDefaultFields(
  vehicle: Vehicle,
  today: string,
  editing: ServiceRecord | undefined,
  markedTaskIds: string[],
): ServiceFormFields {
  if (editing) {
    return {
      date: editing.date,
      km: String(editing.km),
      // Stored in cents, shown in bolivianos.
      cost: formatAmount(editing.costCents),
      workshop: editing.workshop,
      taskIds: editing.taskIds,
      customTasks: editing.customTasks.map((name) => ({ name })),
      notes: editing.notes ?? '',
    }
  }
  // Today and the current km by default; both can be changed (RF-11).
  return {
    date: today,
    km: String(vehicle.currentKm),
    cost: '',
    workshop: '',
    taskIds: markedTaskIds,
    customTasks: [],
    notes: '',
  }
}

/** Record a visit to the workshop (RF-10 to RF-12, RF-17), or edit one (RF-16). */
export function ServiceForm({ vehicle, editing, requestedTaskId, origin }: ServiceFormProps) {
  const { catalog, today, addService, editService } = useStore()
  const navigate = useNavigate()
  const planTaskIds = getEffectivePlan(catalog, vehicle).map((item) => item.task)
  // An edited record keeps the tasks it already had, even if they left the
  // plan; no other task outside the plan can be added.
  const taskIds = [
    ...planTaskIds,
    ...(editing?.taskIds.filter((taskId) => !planTaskIds.includes(taskId)) ?? []),
  ]
  const isRequestedTaskInPlan =
    requestedTaskId !== undefined && requestedTaskId !== null && planTaskIds.includes(requestedTaskId)
  const hasInvalidRequest = !editing && Boolean(requestedTaskId) && !isRequestedTaskInPlan

  const form = useForm<ServiceFormFields>({
    defaultValues: getDefaultFields(
      vehicle,
      today,
      editing,
      isRequestedTaskInPlan && requestedTaskId ? [requestedTaskId] : [],
    ),
  })
  const { handleSubmit, register, setError, clearErrors, formState } = form
  const formRef = useRef<HTMLFormElement>(null)
  useScrollToFirstError({
    formRef,
    submitCount: formState.submitCount,
    hasErrors: Object.keys(formState.errors).length > 0,
  })

  // The domain validates everything again on each save, so earlier errors
  // are cleared first. React Hook Form only clears the errors of fields with
  // an input: without plan tasks there is no checkbox for `taskIds`, and its
  // old error would otherwise block every later save.
  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    clearErrors()
    return handleSubmit(handleSave)(event)
  }

  function handleSave(fields: ServiceFormFields) {
    const values = toServiceFormValues(fields)
    const result = editing
      ? editService(editing.id, values)
      : addService(vehicle.id, values)
    if (result.ok) {
      const state: NavigationNotice = {
        notice: editing ? 'Mantenimiento actualizado' : 'Mantenimiento registrado',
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
      <form ref={formRef} onSubmit={handleFormSubmit} noValidate className={formGridClasses}>
        {hasInvalidRequest && (
          <p className={`rounded-control bg-primary-soft p-3 text-pretty ${formFullRowClasses}`}>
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
        <KmWarning vehicleId={vehicle.id} editingId={editing?.id} />
        <TextField
          label="Costo total (Bs)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Por ejemplo, 350,00"
          hint="El total de la factura de esta visita."
          error={formState.errors.cost?.message}
          {...register('cost')}
        />
        <WorkshopField />
        <ServiceTaskPicker catalog={catalog} taskIds={taskIds} />
        <TextAreaField
          label="Notas"
          className={formFullRowClasses}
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
