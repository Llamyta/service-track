import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import type { IsoDate } from '../domain/types.ts'

function readToday(): IsoDate {
  return format(new Date(), 'yyyy-MM-dd')
}

/**
 * Today's local date. It is read again when the tab becomes visible, so an
 * app left open overnight moves time-based tasks to their new status
 * (docs/requirements.md → Recalcular).
 */
export function useToday(): IsoDate {
  const [today, setToday] = useState(readToday)

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        setToday(readToday())
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  return today
}
