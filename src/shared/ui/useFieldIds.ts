import { useId } from 'react'

type FieldIds = {
  inputId: string
  hintId: string
  errorId: string
  /** Links the control to its hint and error, so screen readers announce them. */
  describedBy: string | undefined
}

export function useFieldIds(id: string | undefined, hint?: string, error?: string): FieldIds {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ')
  return { inputId, hintId, errorId, describedBy: describedBy || undefined }
}
