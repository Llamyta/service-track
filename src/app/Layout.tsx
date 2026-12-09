import { Outlet, useLocation } from 'react-router'
import { NotificationBadge } from '../features/notifications/index.ts'
import { BellIcon, CarIcon } from '../shared/ui/index.ts'
import { NavItem } from './NavItem.tsx'

// Until the store exists (state/), the header counter has no data.
const PENDING_NOTIFICATIONS_PLACEHOLDER = 0

export function Layout() {
  const { pathname } = useLocation()
  // Every vehicle screen (list, detail, forms, history) belongs to "Vehículos".
  const isVehiclesActive = pathname === '/' || pathname.startsWith('/vehicles')
  const isNotificationsActive = pathname.startsWith('/notifications')

  return (
    <div className="min-h-screen bg-background font-sans text-ink">
      <header className="bg-surface shadow-card">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
          <span className="text-xl font-semibold">ServiceTrack</span>
          <nav aria-label="Principal">
            <ul className="flex gap-1">
              <NavItem
                to="/"
                label="Vehículos"
                icon={<CarIcon className="size-5" />}
                isActive={isVehiclesActive}
              />
              <NavItem
                to="/notifications"
                label="Notificaciones"
                icon={<BellIcon className="size-5" />}
                isActive={isNotificationsActive}
              >
                <NotificationBadge count={PENDING_NOTIFICATIONS_PLACEHOLDER} />
              </NavItem>
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-content px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
