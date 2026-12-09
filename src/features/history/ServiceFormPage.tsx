import { useParams, useSearchParams } from 'react-router'
import { VehicleNotFound } from '../vehicles/index.ts'
import { useStore } from '../../state/index.ts'
import { Card, PageTitle } from '../../shared/ui/index.ts'
import { ServiceForm } from './ServiceForm.tsx'
import { ServiceNotFound } from './ServiceNotFound.tsx'
import { getServiceFormOrigin } from './serviceFormOrigin.ts'

/** The same page serves /services/new and /services/:serviceId/edit. */
export function ServiceFormPage() {
  const { id, serviceId } = useParams()
  const [searchParams] = useSearchParams()
  const { vehicles, services } = useStore()
  const vehicle = vehicles.find((candidate) => candidate.id === id)

  if (!vehicle) {
    return <VehicleNotFound />
  }

  const origin = getServiceFormOrigin(vehicle.id, searchParams.get('from'))

  if (serviceId) {
    // A record of another vehicle is treated as missing too.
    const editing = services.find(
      (service) => service.id === serviceId && service.vehicleId === vehicle.id,
    )
    if (!editing) {
      return <ServiceNotFound vehicleId={vehicle.id} />
    }
    return (
      <section className="flex w-full max-w-form flex-col gap-6">
        <PageTitle>Editar mantenimiento</PageTitle>
        <Card className="p-5 sm:p-6">
          <ServiceForm vehicle={vehicle} editing={editing} origin={origin} />
        </Card>
      </section>
    )
  }

  return (
    <section className="flex w-full max-w-form flex-col gap-6">
      <PageTitle>Registrar mantenimiento</PageTitle>
      <Card className="p-5 sm:p-6">
        <ServiceForm
          vehicle={vehicle}
          requestedTaskId={searchParams.get('task')}
          origin={origin}
        />
      </Card>
    </section>
  )
}
