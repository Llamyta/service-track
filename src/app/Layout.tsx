import { Outlet } from 'react-router'
import { useHeaderAlertCount } from '../state/index.ts'
import { MainNavLinks } from './MainNavLinks.tsx'
import { MobileNav } from './MobileNav.tsx'
import { NoticeBanner } from './NoticeBanner.tsx'
import { SaveErrorBanner } from './SaveErrorBanner.tsx'

export function Layout() {
  const alertCount = useHeaderAlertCount()

  return (
    <div className="min-h-screen bg-background font-sans text-ink">
      <header className="bg-surface shadow-card">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-2">
          <span className="text-xl font-semibold">ServiceTrack</span>
          <div className="hidden sm:block">
            <MainNavLinks notificationCount={alertCount} />
          </div>
          <MobileNav notificationCount={alertCount} />
        </div>
      </header>
      <SaveErrorBanner />
      <NoticeBanner />
      <main className="mx-auto max-w-content px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
