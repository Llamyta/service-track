import type { ComponentProps } from 'react'
import { controlClasses } from './fieldClasses.ts'
import { FieldMessages } from './FieldMessages.tsx'
import { useFieldIds } from './useFieldIds.ts'

type TextAreaFieldProps = ComponentProps<'textarea'> & {
  label: string
  hint?: string
  error?: string
}

/** Multi-line text with its label, hint and error. */
export function TextAreaField({
  label,
  hint,
  error,
  id,
  className = '',
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const { inputId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="font-medium">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${controlClasses} py-2`}
        {...props}
      />
      <FieldMessages hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  )
}
