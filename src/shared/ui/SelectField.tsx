import type { ComponentProps } from 'react'
import { ChevronDownIcon } from './ChevronDownIcon.tsx'
import { controlClasses } from './fieldClasses.ts'
import { FieldMessages } from './FieldMessages.tsx'
import { useFieldIds } from './useFieldIds.ts'

type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  hint?: string
  error?: string
}

/**
 * Native select with its label, hint and error; options go as children.
 * The browser's arrow ignores the padding and looks different in each browser,
 * so it is hidden and replaced by our own, inset like the text (px-3). The
 * icon lets clicks through so they still open the select.
 */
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
      <div className="relative">
        <select
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${controlClasses} appearance-none pr-10`}
          {...props}
        >
          {children}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted" />
      </div>
      <FieldMessages hintId={hintId} errorId={errorId} hint={hint} error={error} />
    </div>
  )
}
