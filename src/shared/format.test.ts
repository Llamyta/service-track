import { describe, expect, it } from 'vitest'
import {
  formatAmount,
  formatBs,
  formatDate,
  formatInteger,
  formatKm,
  parseBsToCents,
  parseWholeNumber,
} from './format.ts'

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

describe('formatInteger', () => {
  it('groups thousands with a dot, also with four digits', () => {
    expect(formatInteger(1128)).toBe('1.128')
    expect(formatInteger(45000)).toBe('45.000')
    expect(formatInteger(7)).toBe('7')
  })
})

describe('formatBs', () => {
  it('shows 35000 cents as "Bs 350,00"', () => {
    expect(formatBs(35000)).toBe('Bs 350,00')
  })

  it('gives the amount without the symbol, ready to read back into cents', () => {
    expect(formatAmount(115000)).toBe('1.150,00')
    expect(parseBsToCents(formatAmount(115050))).toBe(115050)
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

describe('parseWholeNumber', () => {
  it('reads a number typed with or without thousands separators', () => {
    expect(parseWholeNumber('44600')).toBe(44600)
    expect(parseWholeNumber('44.600')).toBe(44600)
    expect(parseWholeNumber(' 44 600 ')).toBe(44600)
  })

  it('gives NaN for an empty field or text that is not a whole number, so validation flags it', () => {
    expect(parseWholeNumber('')).toBeNaN()
    expect(parseWholeNumber('abc')).toBeNaN()
    expect(parseWholeNumber('10,5')).toBeNaN()
    expect(parseWholeNumber('-5')).toBeNaN()
  })
})

describe('parseBsToCents', () => {
  it('reads bolivianos in the es-BO format and stores them in cents', () => {
    expect(parseBsToCents('350')).toBe(35000)
    expect(parseBsToCents('350,5')).toBe(35050)
    expect(parseBsToCents('1.500,50')).toBe(150050)
    expect(parseBsToCents(' 1 500 ')).toBe(150000)
    expect(parseBsToCents('0')).toBe(0)
  })

  it('also reads a dot followed by one or two digits as the decimal point', () => {
    expect(parseBsToCents('350.50')).toBe(35050)
    expect(parseBsToCents('1.500')).toBe(150000)
  })

  it('gives NaN for an empty field or something that is not an amount', () => {
    expect(parseBsToCents('')).toBeNaN()
    expect(parseBsToCents('abc')).toBeNaN()
    expect(parseBsToCents('10,555')).toBeNaN()
    expect(parseBsToCents('-50')).toBeNaN()
  })
})
