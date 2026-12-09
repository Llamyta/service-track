import { useParams } from 'react-router'
import { PageTitle } from '../../shared/ui/index.ts'

// The same form serves /vehicles/new and /vehicles/:id/edit.
export function VehicleFormPage() {
  const { id } = useParams()
  return <PageTitle>{id ? 'Editar vehículo' : 'Agregar vehículo'}</PageTitle>
}
