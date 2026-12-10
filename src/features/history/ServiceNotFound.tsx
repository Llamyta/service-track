import { Link } from 'react-router'
import { DocumentTitle, EmptyState, WrenchIcon, primaryButtonClasses } from '../../shared/ui/index.ts'

const TITLE = 'No encontramos este mantenimiento'

type ServiceNotFoundProps = {
  vehicleId: string
}

/** Shown when the record in the address does not exist (it may have been deleted). */
export function ServiceNotFound({ vehicleId }: ServiceNotFoundProps) {
  return (
    <>
      <DocumentTitle title={TITLE} />
      <EmptyState
        icon={<WrenchIcon className="size-7" />}
        title={TITLE}
        description="Puede que se haya eliminado. Vuelve al historial para seguir."
        action={
          <Link to={`/vehicles/${vehicleId}/history`} className={primaryButtonClasses}>
            Ir al historial
          </Link>
        }
      />
    </>
  )
}
