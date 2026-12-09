import { useTheme } from '../state/index.ts'
import { MoonIcon, SunIcon } from '../shared/ui/index.ts'

type ThemeToggleProps = {
  /** The mobile menu shows the text; the header row shows only the icon. */
  hasVisibleLabel?: boolean
}

const LABEL = 'Modo oscuro'

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

// A toggle button with a fixed name and aria-pressed, so screen readers say
// "Modo oscuro" and whether it is on (RF-24, docs/design.md → Layout). The
// icon shows the theme the button switches to.
export function ThemeToggle({ hasVisibleLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const icon = isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />

  if (hasVisibleLabel) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-pressed={isDark}
        className={`flex min-h-11 w-full items-center gap-2 rounded-control px-3 font-medium text-muted hover:text-ink ${focusClasses}`}
      >
        {icon}
        <span>{LABEL}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      className={`inline-flex size-11 items-center justify-center rounded-control text-muted hover:bg-primary-soft hover:text-ink ${focusClasses}`}
    >
      {icon}
      <span className="sr-only">{LABEL}</span>
    </button>
  )
}
