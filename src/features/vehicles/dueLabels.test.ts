import { describe, expect, it } from 'vitest'
import type { TaskDue } from '../../domain/types.ts'
import {
  describeRemainingDays,
  describeRemainingKm,
  getClosestDueLine,
  getDueLines,
} from './dueLabels.ts'

describe('remaining km and days in words', () => {
  it('says what is left, or how late the task is', () => {
    expect(describeRemainingKm(400)).toBe('Faltan 400 km')
    expect(describeRemainingKm(0)).toBe('Toca ahora')
    expect(describeRemainingKm(-1000)).toBe('Atrasado por 1.000 km')
    expect(describeRemainingDays(128)).toBe('Faltan 128 días')
    expect(describeRemainingDays(1)).toBe('Falta 1 día')
    expect(describeRemainingDays(0)).toBe('Toca hoy')
    expect(describeRemainingDays(-1)).toBe('Atrasado por 1 día')
    expect(describeRemainingDays(1128)).toBe('Faltan 1.128 días')
    expect(describeRemainingDays(-1500)).toBe('Atrasado por 1.500 días')
  })
})

describe('due lines', () => {
  // The oil change of the requirements example: 400 km and 128 days left.
  const oil: TaskDue = {
    planItem: { task: 'oil', everyKm: 5000, everyMonths: 6 },
    dueKm: 45000,
    remainingKm: 400,
    dueDate: '2027-04-15',
    remainingDays: 128,
    consumed: 0.92,
    status: 'urgent',
  }

  it('shows when the task is due by km and by date', () => {
    expect(getDueLines(oil)).toEqual([
      { due: '45.000 km', remaining: 'Faltan 400 km' },
      { due: '15/04/2027', remaining: 'Faltan 128 días' },
    ])
  })

  it('picks the criterion that comes first for the sticker', () => {
    expect(getClosestDueLine(oil)).toEqual({ due: '45.000 km', remaining: 'Faltan 400 km' })
    expect(
      getClosestDueLine({ ...oil, remainingKm: 4900, remainingDays: 10, consumed: 0.95 }),
    ).toEqual({ due: '15/04/2027', remaining: 'Faltan 10 días' })
  })
})
