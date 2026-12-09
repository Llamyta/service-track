// Migrations of the stored data (docs/data-model.md → Versionado). When the
// format changes, bump CURRENT_DATA_VERSION and add the step that takes data
// from the previous version to the new one, keyed by the version it starts from.

export const CURRENT_DATA_VERSION = 1

type StoredObject = Record<string, unknown>
type Migration = (data: StoredObject) => StoredObject

/** Steps by starting version: `{ 1: v1ToV2 }`. Empty while there is only version 1. */
const MIGRATIONS: Record<number, Migration> = {}

function isStoredObject(value: unknown): value is StoredObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Takes data of any older version to the target version, one step at a
 * time. Data it cannot migrate is returned unchanged, so validation on
 * load rejects it and the app keeps a copy instead of losing it.
 */
export function migrateData(
  data: unknown,
  migrations: Record<number, Migration> = MIGRATIONS,
  targetVersion: number = CURRENT_DATA_VERSION,
): unknown {
  if (!isStoredObject(data)) {
    return data
  }
  let migrated = data
  while (typeof migrated.version === 'number' && migrated.version < targetVersion) {
    const step = migrations[migrated.version]
    if (!step) {
      return data
    }
    migrated = step(migrated)
  }
  return migrated
}
