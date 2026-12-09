import { useId } from 'react'
import { useFormContext } from 'react-hook-form'
import { listWorkshops } from '../../domain/history.ts'
import { useStore } from '../../state/index.ts'
import { TextField } from '../../shared/ui/index.ts'
import type { ServiceFormFields } from './serviceFormFields.ts'

/**
 * The workshop field, suggesting the workshops already entered with a native
 * <datalist> (RF-13). Any new name can still be typed.
 */
export function WorkshopField() {
  const { services } = useStore()
  const listId = useId()
  const {
    register,
    formState: { errors },
  } = useFormContext<ServiceFormFields>()

  return (
    <>
      <TextField
        label="Taller"
        autoComplete="off"
        list={listId}
        error={errors.workshop?.message}
        {...register('workshop')}
      />
      <datalist id={listId}>
        {listWorkshops(services).map((workshop) => (
          <option key={workshop} value={workshop} />
        ))}
      </datalist>
    </>
  )
}
