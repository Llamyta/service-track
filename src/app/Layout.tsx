import { Outlet } from 'react-router'
import { MainNavLinks } from './MainNavLinks.tsx'
import { MobileNav } from './MobileNav.tsx'

// Until the store exists (state/), the header counter has no data.
const PENDING_NOTIFICATIONS_PLACEHOLDER = 0

export function Layout() {
  return (
    <div className="min-h-screen bg-background font-sans text-ink">
      <header className="bg-surface shadow-card">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-2">
          <span className="text-xl font-semibold">ServiceTrack</span>
          <div className="hidden sm:block">
            <MainNavLinks
              notificationCount={PENDING_NOTIFICATIONS_PLACEHOLDER}
            />
          </div>
          <MobileNav notificationCount={PENDING_NOTIFICATIONS_PLACEHOLDER} />
        </div>
      </header>
      <main className="mx-auto max-w-content px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
