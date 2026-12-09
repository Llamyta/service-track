import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useToday } from './useToday.ts'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 8, 23, 59))
})

afterEach(() => {
  vi.useRealTimers()
})

it('starts with the local date', () => {
  const { result } = renderHook(() => useToday())

  expect(result.current).toBe('2026-12-08')
})

it('moves to the next day at midnight while the app stays open', () => {
  const { result } = renderHook(() => useToday())

  act(() => {
    vi.advanceTimersByTime(60 * 1000)
  })

  expect(result.current).toBe('2026-12-09')
})

it('keeps moving on the following nights', () => {
  const { result } = renderHook(() => useToday())

  act(() => {
    vi.advanceTimersByTime(60 * 1000 + 24 * 60 * 60 * 1000)
  })

  expect(result.current).toBe('2026-12-10')
})

it('reads the date again when the tab becomes visible', () => {
  const { result } = renderHook(() => useToday())

  // A computer that was asleep: the clock moved, but no timer fired.
  vi.setSystemTime(new Date(2026, 11, 11, 8, 0))
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })

  expect(result.current).toBe('2026-12-11')
})
