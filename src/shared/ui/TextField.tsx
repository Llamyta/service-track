import type { ComponentProps } from 'react'
import { controlClasses } from './fieldClasses.ts'
import { FieldMessages } from './FieldMessages.tsx'
import { useFieldIds } from './useFieldIds.ts'

type TextFieldProps = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
}

/** Input with its label, hint and error. Works with React Hook Form's `register`. */
export function TextField({ label, hint, error, id, className = '', ...props }: TextFieldProps) {
  const { inputId, hintId, errorId, describedBy } = useFieldIds(id, hint, error)
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={controlClasses}
        {...props}
      />
      <FieldMessages hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  )
}
