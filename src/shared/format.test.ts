import { describe, expect, it } from 'vitest'
import { formatBs, formatDate, formatKm } from './format.ts'

describe('formatKm', () => {
  it('shows 45000 as "45.000 km"', () => {
    expect(formatKm(45000)).toBe('45.000 km')
  })

  it('groups thousands also with four digits', () => {
    expect(formatKm(4500)).toBe('4.500 km')
  })

  it('shows small and negative distances', () => {
    expect(formatKm(0)).toBe('0 km')
    expect(formatKm(-400)).toBe('-400 km')
  })
})

describe('formatBs', () => {
  it('shows 35000 cents as "Bs 350,00"', () => {
    expect(formatBs(35000)).toBe('Bs 350,00')
  })

  it('shows thousands and cents', () => {
    expect(formatBs(150050)).toBe('Bs 1.500,50')
    expect(formatBs(0)).toBe('Bs 0,00')
  })
})

describe('formatDate', () => {
  it('shows a calendar date as day, month and year', () => {
    expect(formatDate('2027-12-10')).toBe('10/12/2027')
  })

  it('keeps the same day in any time zone', () => {
    // new Date('2026-10-15') would be read as UTC and show the 14th in Bolivia.
    expect(formatDate('2026-10-15')).toBe('15/10/2026')
  })
})
