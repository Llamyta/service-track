// Shared button looks from docs/design.md → Formas y espacios, usable on
// both <button> and router links.
const baseButtonClasses =
  'inline-flex min-h-12 w-full items-center justify-center rounded-control px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto'

export const primaryButtonClasses = `${baseButtonClasses} bg-primary text-surface`

export const secondaryButtonClasses = `${baseButtonClasses} bg-primary-soft text-primary`
