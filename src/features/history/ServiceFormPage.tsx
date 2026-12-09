import { useParams, useSearchParams } from 'react-router'
import { VehicleNotFound } from '../vehicles/index.ts'
import { useStore } from '../../state/index.ts'
import { Card, PageTitle } from '../../shared/ui/index.ts'
import { AddServiceForm } from './AddServiceForm.tsx'
import { getServiceFormOrigin } from './serviceFormOrigin.ts'

// The same page serves /services/new and /services/:serviceId/edit; editing
// comes in DEV-ST-17.
export function ServiceFormPage() {
  const { id, serviceId } = useParams()
  const [searchParams] = useSearchParams()
  const { vehicles } = useStore()
  const vehicle = vehicles.find((candidate) => candidate.id === id)

  if (!vehicle) {
    return <VehicleNotFound />
  }

  return (
    <section className="flex w-full max-w-form flex-col gap-6">
      <PageTitle>{serviceId ? 'Editar mantenimiento' : 'Registrar mantenimiento'}</PageTitle>
      {!serviceId && (
        <Card className="p-5 sm:p-6">
          <AddServiceForm
            vehicle={vehicle}
            requestedTaskId={searchParams.get('task')}
            origin={getServiceFormOrigin(vehicle.id, searchParams.get('from'))}
          />
        </Card>
      )}
    </section>
  )
}
