import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { ServiceRecord } from '../../domain/types.ts'
import { useStore } from '../../state/index.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import { Button, ConfirmDialog, secondaryButtonClasses } from '../../shared/ui/index.ts'

type ServiceRecordActionsProps = {
  service: ServiceRecord
}

/** Edit or delete a record of the history (RF-16); deleting asks first. */
export function ServiceRecordActions({ service }: ServiceRecordActionsProps) {
  const { deleteService } = useStore()
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const historyPath = `/vehicles/${service.vehicleId}/history`

  function handleConfirm() {
    const result = deleteService(service.id)
    setIsConfirming(false)
    if (result.ok) {
      const state: NavigationNotice = {
        notice: 'Mantenimiento eliminado',
        updatedTaskIds: service.taskIds,
      }
      navigate(historyPath, { replace: true, state })
      return
    }
    setError(result.errors.root ?? 'No se pudo eliminar el mantenimiento.')
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="font-medium text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to={`/vehicles/${service.vehicleId}/services/${service.id}/edit?from=history`}
          className={secondaryButtonClasses}
        >
          Editar
        </Link>
        <Button variant="danger" onClick={() => setIsConfirming(true)}>
          Eliminar
        </Button>
        <ConfirmDialog
          isOpen={isConfirming}
          title="¿Eliminar este mantenimiento?"
          description="Sus tareas vuelven al estado que les corresponda según los registros anteriores. No se puede deshacer."
          confirmLabel="Eliminar"
          isDestructive
          onConfirm={handleConfirm}
          onCancel={() => setIsConfirming(false)}
        />
      </div>
    </div>
  )
}
