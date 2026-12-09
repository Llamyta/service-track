import type { ComponentProps } from 'react'
import { BUTTON_CLASSES } from './buttonClasses.ts'
import type { ButtonVariant } from './buttonClasses.ts'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  /** Disables the button while saving, so a form is never sent twice. */
  isLoading?: boolean
}

export function Button({
  variant = 'primary',
  isLoading = false,
  type = 'button',
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`${BUTTON_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
