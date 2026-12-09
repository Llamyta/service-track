// Form controls from docs/design.md → Formas y espacios: surface background,
// line border, 12 px radius and a primary border on focus. At least 48 px
// tall, above the 44 px touch target.
export const controlClasses =
  'min-h-12 w-full rounded-control border border-line bg-surface px-3 text-ink focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-invalid:border-danger disabled:bg-background disabled:text-muted'

// Form layout from docs/design.md → En computadora: one column on a phone,
// two fields per row from tablet width, keeping the phone's order so the
// keyboard goes through the fields in the order they are read.
export const formGridClasses = 'grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-x-6'

/** Long blocks (task lists, notes, notices, buttons) take the whole row. */
export const formFullRowClasses = 'md:col-span-2'

/** Checkbox lists inside a full row: also two per row from tablet width. */
export const formChoiceGridClasses = 'grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-x-6'
