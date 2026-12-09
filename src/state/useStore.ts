import { useContext } from 'react'
import { StoreContext } from './StoreContext.ts'
import type { StoreValue } from './StoreContext.ts'

/** The only way components read and change the user's data (CLAUDE.md → Estado y datos). */
export function useStore(): StoreValue {
  const store = useContext(StoreContext)
  if (!store) {
    throw new Error('useStore must be used inside <StoreProvider>')
  }
  return store
}
