import { useParams } from 'react-router'
import { useStore } from '../../state/index.ts'
import { Card, PageTitle } from '../../shared/ui/index.ts'
import { AddVehicleForm } from './AddVehicleForm.tsx'
import { DeleteVehicleButton } from './DeleteVehicleButton.tsx'
import { EditVehicleForm } from './EditVehicleForm.tsx'
import { VehicleNotFound } from './VehicleNotFound.tsx'

/** The same page serves /vehicles/new and /vehicles/:id/edit. */
export function VehicleFormPage() {
  const { id } = useParams()
  const { vehicles } = useStore()

  if (!id) {
    return (
      <section className="flex w-full max-w-form flex-col gap-6">
        <PageTitle>Agregar vehículo</PageTitle>
        <Card className="p-5 sm:p-6">
          <AddVehicleForm />
        </Card>
      </section>
    )
  }

  const vehicle = vehicles.find((candidate) => candidate.id === id)
  if (!vehicle) {
    return <VehicleNotFound />
  }

  return (
    <section className="flex w-full max-w-form flex-col gap-6">
      <PageTitle>Editar vehículo</PageTitle>
      <Card className="p-5 sm:p-6">
        <EditVehicleForm vehicle={vehicle} />
      </Card>
      <div className="flex flex-col gap-2">
        <DeleteVehicleButton vehicleId={vehicle.id} />
      </div>
    </section>
  )
}
