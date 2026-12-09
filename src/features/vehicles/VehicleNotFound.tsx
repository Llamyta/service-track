import { Link } from 'react-router'
import { CarIcon, EmptyState, primaryButtonClasses } from '../../shared/ui/index.ts'

/** Shown when the vehicle in the address does not exist (it may have been deleted). */
export function VehicleNotFound() {
  return (
    <EmptyState
      icon={<CarIcon className="size-7" />}
      title="No encontramos este vehículo"
      description="Puede que se haya eliminado. Vuelve a tus vehículos para seguir."
      action={
        <Link to="/" className={primaryButtonClasses}>
          Ir a Mis vehículos
        </Link>
      }
    />
  )
}
