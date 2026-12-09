import type { ComponentProps, ReactNode } from 'react'

type CheckboxFieldProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: ReactNode
}

/** Checkbox whose label and box share one touch target of at least 44 px. */
export function CheckboxField({ label, className = '', ...props }: CheckboxFieldProps) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-1 has-focus-visible:outline-2 has-focus-visible:outline-primary ${className}`}
    >
      <input type="checkbox" className="size-5 shrink-0 accent-primary" {...props} />
      <span>{label}</span>
    </label>
  )
}
