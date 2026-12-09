import { describe, expect, it } from 'vitest'
import { CURRENT_DATA_VERSION, migrateData } from './migrations.ts'

describe('migrateData', () => {
  it('leaves data of the current version as it is', () => {
    const data = { version: CURRENT_DATA_VERSION, vehicles: [], services: [] }

    expect(migrateData(data)).toEqual(data)
  })

  it('applies each migration in order until the target version', () => {
    const migrations = {
      1: (data: Record<string, unknown>) => ({ ...data, version: 2, garages: [] }),
      2: (data: Record<string, unknown>) => ({ ...data, version: 3, renamed: true }),
    }

    expect(migrateData({ version: 1 }, migrations, 3)).toEqual({
      version: 3,
      garages: [],
      renamed: true,
    })
  })

  it('leaves data it cannot migrate unchanged, so loading treats it as unreadable', () => {
    expect(migrateData({ version: 1 }, {}, 3)).toEqual({ version: 1 })
    expect(migrateData('not an object')).toBe('not an object')
    expect(migrateData({ vehicles: [] })).toEqual({ vehicles: [] })
  })
})
