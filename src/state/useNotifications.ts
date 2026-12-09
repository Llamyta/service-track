import { useMemo } from 'react'
import { calculateNotifications, countHeaderAlerts } from '../domain/notifications.ts'
import type { TaskNotification } from '../domain/types.ts'
import { useStore } from './useStore.ts'

/**
 * Notifications of every vehicle, recalculated when the data or the date
 * change; never stored. Memoized because the header uses it on every screen.
 */
export function useNotifications(): TaskNotification[] {
  const { catalog, vehicles, services, today } = useStore()
  return useMemo(
    () => calculateNotifications({ catalog, vehicles, services, today }),
    [catalog, vehicles, services, today],
  )
}

/** The header counter: overdue plus urgent tasks of every vehicle (RF-22). */
export function useHeaderAlertCount(): number {
  return countHeaderAlerts(useNotifications())
}
