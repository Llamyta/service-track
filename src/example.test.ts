import { describe, expect, it } from 'vitest'

// Example tests that prove the setup works for pure functions and for
// localStorage. Remove them once domain/ and storage/ have real tests.

function formatLocalDate(date: Date): string {
  const year = String(date.getFullYear())
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

describe('example pure function', () => {
  it('formats a fixed calendar date as YYYY-MM-DD', () => {
    expect(formatLocalDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('keeps the last day of the month', () => {
    expect(formatLocalDate(new Date(2026, 1, 28))).toBe('2026-02-28')
  })
})

describe('example localStorage access', () => {
  it('reads back a value that was saved', () => {
    localStorage.setItem('example-key', 'saved value')

    expect(localStorage.getItem('example-key')).toBe('saved value')
  })

  it('starts each test with empty storage', () => {
    expect(localStorage.getItem('example-key')).toBeNull()
  })
})
