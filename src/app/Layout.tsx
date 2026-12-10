import { Link, Outlet } from 'react-router'
import { useHeaderAlertCount } from '../state/index.ts'
import { MainNavLinks } from './MainNavLinks.tsx'
import { MobileNav } from './MobileNav.tsx'
import { NoticeBanner } from './NoticeBanner.tsx'
import { SaveErrorBanner } from './SaveErrorBanner.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

const MAIN_CONTENT_ID = 'main-content'

export function Layout() {
  const alertCount = useHeaderAlertCount()

  return (
    <div className="min-h-screen bg-background font-sans text-ink">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="fixed top-2 left-2 z-50 inline-flex min-h-11 items-center rounded-control bg-surface px-4 font-medium text-primary shadow-card not-focus:sr-only focus-visible:outline-2 focus-visible:outline-primary"
      >
        Saltar al contenido
      </a>
      {/* Sticky on every view and size; z-10 keeps the content below it. Its
          height is a token so the scroll padding and sticky offsets match. */}
      <header className="sticky top-0 z-10 bg-surface shadow-card">
        <div className="mx-auto flex h-header max-w-content items-center justify-between gap-4 px-4">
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
      {/* tabIndex -1 lets the skip link move focus here; main is not a control, so it shows no outline. */}
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="mx-auto max-w-content px-4 py-6 focus:outline-none"
      >
        <Outlet />
      </main>
    </div>
  )
}
