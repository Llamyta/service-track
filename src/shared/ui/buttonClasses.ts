// Button looks from docs/design.md → Formas y espacios, usable on both
// <button> and router links. One primary button per screen.

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

const baseButtonClasses =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-control px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto'

export const primaryButtonClasses = `${baseButtonClasses} bg-primary text-surface hover:bg-primary/90`

export const secondaryButtonClasses = `${baseButtonClasses} bg-primary-soft text-primary hover:brightness-95`

/** Destructive actions such as "Eliminar"; never the screen's primary button. */
export const dangerButtonClasses = `${baseButtonClasses} bg-danger-soft text-danger hover:brightness-95`

export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: primaryButtonClasses,
  secondary: secondaryButtonClasses,
  danger: dangerButtonClasses,
}
