import { parseISO } from 'date-fns'
import type { IsoDate } from '../domain/types.ts'

// Number and date formats for the UI, in es-BO (RNF-06): 45.000 km,
// Bs 350,00 and 10/12/2027. Amounts are stored in cents and only turned
// into bolivianos here, to show them.

const CENTS_PER_BOLIVIANO = 100

// Grouping is forced so 4-digit numbers look the same in every browser
// ("4.500 km"), whatever their locale data says.
const integerFormat = new Intl.NumberFormat('es-BO', { useGrouping: 'always' })

const amountFormat = new Intl.NumberFormat('es-BO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: 'always',
})

const dateFormat = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function formatKm(km: number): string {
  return `${integerFormat.format(km)} km`
}

/** An amount stored in cents, shown in bolivianos: 35000 → "Bs 350,00". */
export function formatBs(cents: number): string {
  return `Bs ${amountFormat.format(cents / CENTS_PER_BOLIVIANO)}`
}

/** A `YYYY-MM-DD` calendar date, read as a local date (never as UTC). */
export function formatDate(date: IsoDate): string {
  return dateFormat.format(parseISO(date))
}

/**
 * Reads a whole number the user typed, with or without es-BO thousands
 * separators ("44.600"). An empty field or anything else gives NaN, which
 * the domain validation reports next to the field.
 */
export function parseWholeNumber(text: string): number {
  const digits = text.replace(/[.\s]/g, '')
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN
}
