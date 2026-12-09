import type { ReactNode } from 'react'
import { Button } from './Button.tsx'
import { formFullRowClasses } from './fieldClasses.ts'

type FormActionsProps = {
  /** An error that belongs to no field, such as a vehicle that no longer exists. */
  rootError?: string
  /** True while saving and after success, so the form is never sent twice. */
  isSaving: boolean
  cancel: ReactNode
}

/** "Guardar" (the screen's primary button) and its cancel link, on a row of their own. */
export function FormActions({ rootError, isSaving, cancel }: FormActionsProps) {
  return (
    <div className={`flex flex-col gap-5 ${formFullRowClasses}`}>
      {rootError && (
        <p role="alert" data-form-error className="font-medium text-danger">
          {rootError}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? 'Guardando…' : 'Guardar'}
        </Button>
        {cancel}
      </div>
    </div>
  )
}
