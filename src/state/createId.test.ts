import { afterEach, expect, it, vi } from 'vitest'
import { createId } from './createId.ts'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

afterEach(() => {
  vi.unstubAllGlobals()
})

it('creates a random UUID', () => {
  expect(createId()).toMatch(UUID_V4)
})

it('creates a random UUID without crypto.randomUUID, as outside HTTPS', () => {
  vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) })

  const id = createId()

  expect(id).toMatch(UUID_V4)
  expect(createId()).not.toBe(id)
})

