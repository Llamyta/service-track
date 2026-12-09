// Form controls from docs/design.md → Formas y espacios: surface background,
// line border, 12 px radius and a primary border on focus. At least 48 px
// tall, above the 44 px touch target.
export const controlClasses =
  'min-h-12 w-full rounded-control border border-line bg-surface px-3 text-ink focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-invalid:border-danger disabled:bg-background disabled:text-muted'
