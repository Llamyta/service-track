// Status thresholds from docs/requirements.md → Estados de las notificaciones.
// They are configured here only, never from the UI.

/** Urgent with this many km left or fewer (0 km left is still urgent). */
export const URGENT_KM_THRESHOLD = 500

/** Urgent with this many days left or fewer (0 days left is still urgent). */
export const URGENT_DAYS_THRESHOLD = 15

/** Upcoming with more than the urgent threshold and up to this many km left. */
export const UPCOMING_KM_THRESHOLD = 2000

/** Upcoming with more than the urgent threshold and up to this many days left. */
export const UPCOMING_DAYS_THRESHOLD = 45
