import { describe, expect, it, vi } from 'vitest'
import { THEME_KEY, loadTheme, saveTheme } from './theme.ts'

function failingStorage(): Storage {
  const fail = () => {
    throw new DOMException('Blocked', 'SecurityError')
  }
  return {
    length: 0,
    clear: fail,
    getItem: fail,
    key: fail,
    removeItem: fail,
    setItem: fail,
  }
}

describe('saved theme', () => {
  it('has no theme until the user chooses one', () => {
    expect(loadTheme()).toBeUndefined()
  })

  it('remembers the chosen theme', () => {
    expect(saveTheme('dark')).toBe(true)
    expect(loadTheme()).toBe('dark')

    saveTheme('light')
    expect(loadTheme()).toBe('light')
  })

  it('ignores a value that is not a theme', () => {
    localStorage.setItem(THEME_KEY, 'purple')

    expect(loadTheme()).toBeUndefined()
  })

  it('does not fail when the browser blocks the storage', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(loadTheme(failingStorage())).toBeUndefined()
    expect(saveTheme('dark', failingStorage())).toBe(false)

    warn.mockRestore()
  })
})
