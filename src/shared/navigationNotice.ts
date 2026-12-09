import type { TaskId } from '../domain/types.ts'

// After saving, a screen hands the next one a short confirmation through the
// router's navigation state ("Mantenimiento registrado"), plus the tasks it
// changed so they can be highlighted. Navigation state is untyped, so it is
// checked before use.

export type NavigationNotice = {
  notice: string
  updatedTaskIds: TaskId[]
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

/** The notice carried by the navigation state, if there is a valid one. */
export function readNavigationNotice(state: unknown): NavigationNotice | undefined {
  if (typeof state !== 'object' || state === null) {
    return undefined
  }
  const notice: unknown = Reflect.get(state, 'notice')
  const updatedTaskIds: unknown = Reflect.get(state, 'updatedTaskIds')
  if (typeof notice !== 'string' || !isStringArray(updatedTaskIds)) {
    return undefined
  }
  return { notice, updatedTaskIds }
}
