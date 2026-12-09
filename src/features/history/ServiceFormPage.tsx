import { useParams } from 'react-router'
import { PageTitle } from '../../shared/ui/index.ts'

// The same form serves /services/new and /services/:serviceId/edit.
export function ServiceFormPage() {
  const { serviceId } = useParams()
  return (
    <PageTitle>
      {serviceId ? 'Editar mantenimiento' : 'Registrar mantenimiento'}
    </PageTitle>
  )
}
