import type { ReactNode } from 'react'
import { Button } from '../../shared/ui/index.ts'

type FormActionsProps = {
  /** An error that belongs to no field, such as a vehicle that no longer exists. */
  rootError?: string
  /** True while saving and after success, so the form is never sent twice. */
  isSaving: boolean
  cancel: ReactNode
}

/** "Guardar" (the screen's primary button) and its cancel link. */
export function FormActions({ rootError, isSaving, cancel }: FormActionsProps) {
  return (
    <>
      {rootError && (
        <p role="alert" className="font-medium text-danger">
          {rootError}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? 'Guardando…' : 'Guardar'}
        </Button>
        {cancel}
      </div>
    </>
  )
}
