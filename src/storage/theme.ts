import { z } from 'zod'

// The theme the user chose (RF-24). It is a preference of the interface, not
// user data, so it lives in its own key, outside UserData and its versions
// (docs/data-model.md). Neither function throws: a theme that cannot be read
// or saved must never break the app.

export const THEME_KEY = 'service-track:theme'

const themeSchema = z.enum(['light', 'dark'])

export type Theme = z.infer<typeof themeSchema>

/** The saved theme, or undefined when there is none or it is not valid. */
export function loadTheme(storage: Storage = localStorage): Theme | undefined {
  try {
    const result = themeSchema.safeParse(storage.getItem(THEME_KEY))
    return result.success ? result.data : undefined
  } catch (error) {
    console.warn('ServiceTrack: the browser does not allow reading the saved theme.', error)
    return undefined
  }
}

/** Saves the theme. Returns false when the browser does not allow it. */
export function saveTheme(theme: Theme, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(THEME_KEY, theme)
    return true
  } catch (error) {
    console.warn('ServiceTrack: the theme could not be saved; it applies only to this visit.', error)
    return false
  }
}
