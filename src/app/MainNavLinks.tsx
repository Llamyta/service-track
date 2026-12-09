import { useLocation } from 'react-router'
import { NotificationBadge } from '../features/notifications/index.ts'
import { BellIcon, CarIcon } from '../shared/ui/index.ts'
import { NavItem } from './NavItem.tsx'

type MainNavLinksProps = {
  notificationCount: number
  isVertical?: boolean
  onNavigate?: () => void
}

// The app's two sections, shared by the header row (tablet and up) and the
// mobile drawer.
export function MainNavLinks({
  notificationCount,
  isVertical = false,
  onNavigate,
}: MainNavLinksProps) {
  const { pathname } = useLocation()
  // Every vehicle screen (list, detail, forms, history) belongs to "Vehículos".
  const isVehiclesActive = pathname === '/' || pathname.startsWith('/vehicles/')
  const isNotificationsActive = pathname.startsWith('/notifications')

  return (
    <nav aria-label="Principal">
      <ul className={isVertical ? 'flex flex-col gap-1' : 'flex gap-1'}>
        <NavItem
          to="/"
          label="Vehículos"
          icon={<CarIcon className="size-5" />}
          isActive={isVehiclesActive}
          onNavigate={onNavigate}
        />
        <NavItem
          to="/notifications"
          label="Notificaciones"
          icon={<BellIcon className="size-5" />}
          isActive={isNotificationsActive}
          badge={<NotificationBadge count={notificationCount} />}
          onNavigate={onNavigate}
        />
      </ul>
    </nav>
  )
}
