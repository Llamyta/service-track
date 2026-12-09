import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useStore } from '../../state/index.ts'
import { Button, ConfirmDialog } from '../../shared/ui/index.ts'

type DeleteVehicleButtonProps = {
  vehicleId: string
}

/** Deletes the vehicle and its history, only after confirming (RF-04). */
export function DeleteVehicleButton({ vehicleId }: DeleteVehicleButtonProps) {
  const { deleteVehicle } = useStore()
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)

  function handleConfirm() {
    const result = deleteVehicle(vehicleId)
    setIsConfirming(false)
    if (result.ok) {
      navigate('/')
    }
  }

  return (
    <>
      <Button variant="danger" onClick={() => setIsConfirming(true)}>
        Eliminar vehículo
      </Button>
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
