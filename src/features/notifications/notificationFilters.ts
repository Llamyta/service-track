import type { NotificationFilters, NotificationStatus } from '../../domain/types.ts'

// The filters live in the URL (?status=urgent&vehicle=<id>), so they stay
// after reloading and can be shared. Unknown values are ignored.

export const NOTIFICATION_STATUSES: NotificationStatus[] = ['overdue', 'urgent', 'upcoming', 'done']

function isNotificationStatus(value: string | null): value is NotificationStatus {
  return NOTIFICATION_STATUSES.some((status) => status === value)
}

export function readNotificationFilters(params: URLSearchParams): NotificationFilters {
  const status = params.get('status')
  const vehicleId = params.get('vehicle')
  return {
    status: isNotificationStatus(status) ? status : undefined,
    vehicleId: vehicleId || undefined,
  }
}

export function toSearchParams({ status, vehicleId }: NotificationFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (status) {
    params.set('status', status)
  }
  if (vehicleId) {
    params.set('vehicle', vehicleId)
  }
  return params
}
