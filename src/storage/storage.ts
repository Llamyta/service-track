import type { UserData } from '../domain/types.ts'
import { userDataSchema } from '../domain/validation.ts'
import { CURRENT_DATA_VERSION, migrateData } from './migrations.ts'

// The only module that touches localStorage (CLAUDE.md → Estado y datos).
// Loading never fails: with missing or unreadable data the app starts empty
// (RNF-03). Saving reports errors instead of throwing, so the store keeps
// the data in memory and tells the user (RNF-08).

export const STORAGE_KEY = 'service-track:data'
export const CORRUPT_BACKUP_KEY = 'service-track:data:corrupt'

/** Why saving failed; the store turns it into a message for the user. */
export type SaveFailureReason = 'quota' | 'unavailable' | 'invalid'

export type SaveResult = { ok: true } | { ok: false; reason: SaveFailureReason }

function createEmptyData(): UserData {
  return { version: CURRENT_DATA_VERSION, vehicles: [], services: [] }
}

/**
 * Keeps the original text before starting empty, so unreadable data can
 * still be recovered by hand.
 */
function backUpCorruptData(raw: string, storage: Storage): void {
  console.warn(
    `ServiceTrack: the saved data could not be read. A copy was kept in "${CORRUPT_BACKUP_KEY}" and the app started empty.`,
  )
  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw)
  } catch (error) {
    console.warn('ServiceTrack: the copy of the unreadable data could not be saved.', error)
  }
}

function parseStoredData(raw: string): UserData | undefined {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return undefined
  }
  const result = userDataSchema.safeParse(migrateData(parsed))
  // Data from a newer version of the app cannot be trusted by this one.
  if (!result.success || result.data.version !== CURRENT_DATA_VERSION) {
    return undefined
  }
  return result.data
}

/** Reads the user's data. Never throws: problems end in an empty start. */
export function loadData(storage: Storage = localStorage): UserData {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch (error) {
    console.warn('ServiceTrack: the browser does not allow reading saved data.', error)
    return createEmptyData()
  }
  if (raw === null) {
    return createEmptyData()
  }
  const data = parseStoredData(raw)
  if (!data) {
    backUpCorruptData(raw, storage)
    return createEmptyData()
  }
  return data
}

function getFailureReason(error: unknown): SaveFailureReason {
  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? 'quota'
    : 'unavailable'
}

/**
 * Saves the user's data. The schema drops any field it does not know, so
 * calculated data (statuses, due dates, notifications) is never stored.
 */
export function saveData(data: UserData, storage: Storage = localStorage): SaveResult {
  const result = userDataSchema.safeParse(data)
  if (!result.success) {
    return { ok: false, reason: 'invalid' }
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(result.data))
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: getFailureReason(error) }
  }
}
