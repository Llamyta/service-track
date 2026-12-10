import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import type { Vehicle } from '../../domain/types.ts'
import { useStore } from '../../state/index.ts'
import { formatKm, parseWholeNumber } from '../../shared/format.ts'
import type { NavigationNotice } from '../../shared/navigationNotice.ts'
import { Button, TextField } from '../../shared/ui/index.ts'

type CurrentKmFormProps = {
  vehicle: Vehicle
}

type CurrentKmFields = {
  currentKm: string
}

/** "Km actual 44.600 [Actualizar]": update the km after using the vehicle (RF-05). */
export function CurrentKmForm({ vehicle }: CurrentKmFormProps) {
  const { updateCurrentKm } = useStore()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isEditing, setIsEditing] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CurrentKmFields>({ defaultValues: { currentKm: '' } })

  function handleStart() {
    reset({ currentKm: String(vehicle.currentKm) })
    setIsEditing(true)
  }

  function handleSave(fields: CurrentKmFields) {
    const result = updateCurrentKm(vehicle.id, parseWholeNumber(fields.currentKm))
    if (result.ok) {
      setIsEditing(false)
      // The km is saved without leaving the detail. Navigating to the same
      // route, in place, lets the layout's NoticeBanner confirm it like any
      // other save, and a new navigation shows it again after being closed.
      const state: NavigationNotice = { notice: 'Km actualizado', updatedTaskIds: [] }
      navigate(pathname, { replace: true, state })
      return
    }
    setError('currentKm', { message: result.errors.currentKm ?? result.errors.root })
  }

  if (!isEditing) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-card bg-surface px-4 py-2 shadow-card">
        <p>
          Km actual{' '}
          <span className="font-semibold tabular-nums">{formatKm(vehicle.currentKm)}</span>
        </p>
        <Button variant="secondary" className="w-auto" onClick={handleStart}>
          Actualizar
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(handleSave)}
      noValidate
      className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-card"
    >
      <TextField
        label="Km actual"
        inputMode="numeric"
        autoComplete="off"
        autoFocus
        error={errors.currentKm?.message}
        {...register('currentKm')}
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" type="submit" isLoading={isSubmitting}>
          Guardar km
        </Button>
        <Button variant="secondary" onClick={() => setIsEditing(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
