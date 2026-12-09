import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { useStore } from '../../state/index.ts'
import { Button, Card, PageTitle, secondaryButtonClasses } from '../../shared/ui/index.ts'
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
function AddVehicleForm() {
  const { addVehicle } = useStore()
  const navigate = useNavigate()
  const form = useForm<VehicleFormFields>({ defaultValues: EMPTY_VEHICLE_FIELDS })
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = form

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
        {errors.root?.message && (
          <p role="alert" className="font-medium text-danger">
            {errors.root.message}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
          {/* Stays disabled after saving, while it navigates: no double submits. */}
          <Button type="submit" isLoading={isSubmitting || isSubmitSuccessful}>
            {isSubmitting ? 'Guardando…' : 'Guardar'}
          </Button>
          <Link to="/" className={secondaryButtonClasses}>
            Cancelar
          </Link>
        </div>
      </form>
    </FormProvider>
  )
}

// The same page serves /vehicles/new and /vehicles/:id/edit; editing comes
// in DEV-ST-13.
export function VehicleFormPage() {
  const { id } = useParams()

  return (
    <section className="flex w-full max-w-form flex-col gap-6">
      <PageTitle>{id ? 'Editar vehículo' : 'Agregar vehículo'}</PageTitle>
      {!id && (
        <Card className="p-5 sm:p-6">
          <AddVehicleForm />
        </Card>
      )}
    </section>
  )
}
