import { differenceInMilliseconds, format, startOfTomorrow } from 'date-fns'
import { useEffect, useState } from 'react'
import type { IsoDate } from '../domain/types.ts'

function readToday(): IsoDate {
  return format(new Date(), 'yyyy-MM-dd')
}

/**
 * Today's local date. It changes at midnight, so an app left open overnight
 * moves time-based tasks to their new status (docs/requirements.md →
 * Recalcular). It is also read again when the tab becomes visible, because
 * browsers delay timers in hidden tabs and in a computer that was asleep.
 */
export function useToday(): IsoDate {
  const [today, setToday] = useState(readToday)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    // Reads the date and waits for the next midnight. If the timer fires a
    // little early, the date is the same and it simply waits again.
    function refresh() {
      setToday(readToday())
      clearTimeout(timer)
      timer = setTimeout(refresh, differenceInMilliseconds(startOfTomorrow(), new Date()))
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        refresh()
      }
    }

    refresh()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return today
}
