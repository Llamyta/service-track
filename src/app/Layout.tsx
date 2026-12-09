import { Link, Outlet } from 'react-router'
import { useHeaderAlertCount } from '../state/index.ts'
import { MainNavLinks } from './MainNavLinks.tsx'
import { MobileNav } from './MobileNav.tsx'
import { NoticeBanner } from './NoticeBanner.tsx'
import { SaveErrorBanner } from './SaveErrorBanner.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

export function Layout() {
  const alertCount = useHeaderAlertCount()

  return (
    <div className="min-h-screen bg-background font-sans text-ink">
      <header className="bg-surface shadow-card">
        <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-2">
          <Link
            to="/"
            className="-ml-2 inline-flex min-h-11 items-center rounded-control px-2 text-xl font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            ServiceTrack
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            <MainNavLinks notificationCount={alertCount} />
            <ThemeToggle />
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
