import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UserData } from '../domain/types.ts'
import { CORRUPT_BACKUP_KEY, STORAGE_KEY, loadData, saveData } from './storage.ts'

const EMPTY_DATA: UserData = { version: 1, vehicles: [], services: [] }

const savedData: UserData = {
  version: 1,
  vehicles: [
    {
      id: 'hilux',
      brandId: 'toyota',
      modelId: 'hilux',
      year: 2020,
      nickname: 'La camioneta',
      plate: '2345ABC',
      initialKm: 44600,
      currentKm: 44600,
      createdAt: '2026-12-08',
      disabledTaskIds: ['sparkPlugs'],
    },
  ],
  services: [
    {
      id: 'visit',
      vehicleId: 'hilux',
      date: '2026-10-15',
      km: 40000,
      costCents: 65000,
      workshop: 'Taller Rodríguez',
      taskIds: ['oil', 'tireRotation'],
      customTasks: ['Cambio de plumillas'],
      notes: 'Aceite sintético 5W-30',
    },
  ],
}

/** An in-memory Storage, so each test controls exactly what is stored. */
function createStorage(initial: Record<string, string> = {}): Storage {
  const items = new Map(Object.entries(initial))
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, value)
    },
  }
}

function failingStorage(error: Error): Storage {
  return {
    ...createStorage(),
    getItem: () => {
      throw error
    },
    setItem: () => {
      throw error
    },
  }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('loadData', () => {
  it('starts with no vehicles when nothing is stored', () => {
    expect(loadData(createStorage())).toEqual(EMPTY_DATA)
  })

  it('reads back the same data that was saved', () => {
    const storage = createStorage()

    saveData(savedData, storage)

    expect(loadData(storage)).toEqual(savedData)
  })

  it.each([
    ['text that is not JSON', '{not json'],
    ['data that does not match the schema', JSON.stringify({ version: 1, vehicles: 'none' })],
    ['data from a newer version of the app', JSON.stringify({ ...savedData, version: 99 })],
  ])('keeps a copy and starts empty with %s', (_case, stored) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = createStorage({ [STORAGE_KEY]: stored })

    expect(loadData(storage)).toEqual(EMPTY_DATA)
    expect(storage.getItem(CORRUPT_BACKUP_KEY)).toBe(stored)
    expect(warn).toHaveBeenCalled()
  })

  it('starts empty instead of failing when the browser does not allow reading', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(loadData(failingStorage(new DOMException('denied', 'SecurityError')))).toEqual(
      EMPTY_DATA,
    )
  })

  it('starts empty even if the copy of corrupt data cannot be saved', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage: Storage = {
      ...createStorage({ [STORAGE_KEY]: '{not json' }),
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError')
      },
    }

    expect(loadData(storage)).toEqual(EMPTY_DATA)
  })
})

describe('saveData', () => {
  it('saves the data under the app key', () => {
    const storage = createStorage()

    expect(saveData(savedData, storage)).toEqual({ ok: true })
    expect(storage.getItem(STORAGE_KEY)).toBe(JSON.stringify(savedData))
  })

  it('reports a full storage instead of failing', () => {
    const storage = failingStorage(new DOMException('full', 'QuotaExceededError'))

    expect(saveData(savedData, storage)).toEqual({ ok: false, reason: 'quota' })
  })

  it('reports a browser that does not allow saving', () => {
    const storage = failingStorage(new DOMException('denied', 'SecurityError'))

    expect(saveData(savedData, storage)).toEqual({ ok: false, reason: 'unavailable' })
  })

  it('saves only vehicles and records, never calculated data', () => {
    const storage = createStorage()
    const withCalculated = {
      ...savedData,
      notifications: [{ status: 'urgent' }],
      vehicles: savedData.vehicles.map((vehicle) => ({ ...vehicle, status: 'urgent' })),
    }

    saveData(withCalculated, storage)

    const stored = storage.getItem(STORAGE_KEY) ?? ''
    expect(stored).not.toContain('notifications')
    expect(stored).not.toContain('status')
  })
})
