import type { ComponentProps } from 'react'
import { controlClasses } from './fieldClasses.ts'
import { FieldMessages } from './FieldMessages.tsx'
import { useFieldIds } from './useFieldIds.ts'

type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  hint?: string
  error?: string
}

/** Native select with its label, hint and error; options go as children. */
export function SelectField({
  label,
  hint,
  error,
  id,
  className = '',
  children,
  ...props
}: SelectFieldProps) {
  const { inputId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="font-medium">
        {label}
      </label>
      <select
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={controlClasses}
        {...props}
      >
        {children}
      </select>
      <FieldMessages hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  )
}
