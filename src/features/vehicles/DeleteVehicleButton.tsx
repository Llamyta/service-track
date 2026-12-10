import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useStore } from '../../state/index.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import { Button, ConfirmDialog } from '../../shared/ui/index.ts'

type DeleteVehicleButtonProps = {
  vehicleId: string
}

/** Deletes the vehicle and its history, only after confirming (RF-04). */
export function DeleteVehicleButton({ vehicleId }: DeleteVehicleButtonProps) {
  const { deleteVehicle } = useStore()
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string>()

  function handleConfirm() {
    const result = deleteVehicle(vehicleId)
    setIsConfirming(false)
    if (result.ok) {
      const state: NavigationNotice = { notice: 'Vehículo eliminado', updatedTaskIds: [] }
      navigate('/', { state })
      return
    }
    setError(result.errors.root ?? 'No se pudo eliminar el vehículo.')
  }

  return (
    <>
      <Button variant="danger" onClick={() => setIsConfirming(true)}>
        Eliminar vehículo
      </Button>
      {error && (
        <p role="alert" className="font-medium text-danger">
          {error}
        </p>
      )}
      <ConfirmDialog
        isOpen={isConfirming}
        title="¿Eliminar este vehículo?"
        description="También se elimina su historial de mantenimientos. No se puede deshacer."
        confirmLabel="Eliminar"
        isDestructive
        onConfirm={handleConfirm}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  )
}
