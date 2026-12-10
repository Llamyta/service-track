import { Link } from 'react-router'
import { CarIcon, DocumentTitle, EmptyState, primaryButtonClasses } from '../../shared/ui/index.ts'

const TITLE = 'No encontramos este vehículo'

/** Shown when the vehicle in the address does not exist (it may have been deleted). */
export function VehicleNotFound() {
  return (
    <>
      <DocumentTitle title={TITLE} />
      <EmptyState
        icon={<CarIcon className="size-7" />}
        title={TITLE}
        description="Puede que se haya eliminado. Vuelve a tus vehículos para seguir."
        action={
          <Link to="/" className={primaryButtonClasses}>
            Ir a Mis vehículos
          </Link>
        }
      />
    </>
  )
}
