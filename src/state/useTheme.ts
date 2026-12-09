import { useEffect, useSyncExternalStore } from 'react'
import { loadTheme, saveTheme } from '../storage/theme.ts'
import type { Theme } from '../storage/theme.ts'

/** Light is the default, even on a dark system (RF-24). */
const DEFAULT_THEME: Theme = 'light'

// The theme lives in the browser (the saved choice), not in React state, so
// every toggle reads the same value without a provider. Listeners are told
// when the user changes it.
const listeners = new Set<() => void>()

// Keeps the choice when the browser does not let it be saved, so the button
// still works for the rest of the visit (docs/data-model.md).
let unsavedTheme: Theme | undefined

function readTheme(): Theme {
  return unsavedTheme ?? loadTheme() ?? DEFAULT_THEME
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Another tab that changes the theme updates this one too.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export type ThemeValue = {
  theme: Theme
  toggleTheme: () => void
}

/** The current theme (RF-24): the user's choice or, until there is one, light. */
export function useTheme(): ThemeValue {
  const theme = useSyncExternalStore(subscribe, readTheme)

  // The CSS turns dark only with this attribute (src/index.css).
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    unsavedTheme = saveTheme(nextTheme) ? undefined : nextTheme
    listeners.forEach((listener) => listener())
  }

  return { theme, toggleTheme }
}
