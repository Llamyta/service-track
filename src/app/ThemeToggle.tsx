import type { ReactNode } from 'react'
import { useTheme } from '../state/index.ts'
import { MoonIcon, SunIcon, Tooltip } from '../shared/ui/index.ts'

type ThemeToggleProps = {
  /** The mobile menu shows the text in a full row; the header row shows only the control. */
  hasVisibleLabel?: boolean
}

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

type ThemeSegmentProps = {
  isActive: boolean
  children: ReactNode
}

function ThemeSegment({ isActive, children }: ThemeSegmentProps) {
  return (
    <span
      className={`inline-flex size-7 items-center justify-center rounded-full transition-colors motion-reduce:transition-none ${isActive ? 'bg-primary text-surface' : 'text-muted'}`}
    >
      {children}
    </span>
  )
}

type ThemePillProps = {
  isDark: boolean
}

// The moon and the sun side by side; the current theme is the highlighted one.
function ThemePill({ isDark }: ThemePillProps) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-background p-0.5 ring-1 ring-line"
    >
      <ThemeSegment isActive={isDark}>
        <MoonIcon className="size-4" />
      </ThemeSegment>
      <ThemeSegment isActive={!isDark}>
        <SunIcon className="size-4" />
      </ThemeSegment>
    </span>
  )
}

// The pill shows the current theme; the text names the one the button
// switches to ("Modo claro" in the dark theme, "Modo oscuro" in the light
// one), so the button always says what it does (RF-24, docs/design.md → Layout).
export function ThemeToggle({ hasVisibleLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Modo claro' : 'Modo oscuro'

  if (hasVisibleLabel) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`flex min-h-11 w-full items-center gap-2 rounded-control px-3 font-medium text-muted hover:text-ink ${focusClasses}`}
      >
        <span className="flex-1 text-left">{label}</span>
        <ThemePill isDark={isDark} />
      </button>
    )
  }

  return (
    <Tooltip label={label}>
      <button
        type="button"
        onClick={toggleTheme}
        className={`inline-flex min-h-11 items-center rounded-control px-1.5 ${focusClasses}`}
      >
        <ThemePill isDark={isDark} />
        <span className="sr-only">{label}</span>
      </button>
    </Tooltip>
  )
}
