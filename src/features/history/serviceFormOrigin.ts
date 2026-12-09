// The service form returns to the screen it was opened from. Links add
// `?from=history` or `?from=notifications`; anything else returns to the
// vehicle detail.

export function getServiceFormOrigin(vehicleId: string, from: string | null): string {
  switch (from) {
    case 'history':
      return `/vehicles/${vehicleId}/history`
    case 'notifications':
      return '/notifications'
    default:
      return `/vehicles/${vehicleId}`
  }
}
