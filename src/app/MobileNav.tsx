import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { NotificationBadge } from '../features/notifications/index.ts'
import { CloseIcon, MenuIcon, Tooltip } from '../shared/ui/index.ts'
import { MainNavLinks } from './MainNavLinks.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

type MobileNavProps = {
  notificationCount: number
}

// Same breakpoint as Tailwind's `sm`, where the header shows the links inline.
const INLINE_NAV_QUERY = '(min-width: 40rem)'

const iconButtonClasses =
  'relative inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

// A native modal <dialog> gives focus trapping, Esc to close and an inert
// page behind it without extra libraries.
export function MobileNav({ notificationCount }: MobileNavProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  // A modal left open while widening the window would block the page.
  useEffect(() => {
    const query = window.matchMedia(INLINE_NAV_QUERY)
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) {
        dialogRef.current?.close()
      }
    }
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [])

  function handleOpen() {
    dialogRef.current?.showModal()
    setIsOpen(true)
  }

  function handleClose() {
    dialogRef.current?.close()
  }

  // Clicks on the backdrop target the <dialog> itself, not its panel.
  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      handleClose()
    }
  }

  return (
    <div className="sm:hidden">
      <Tooltip label="Abrir menú">
        <button
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={iconButtonClasses}
        >
          <MenuIcon className="size-6" />
          <span className="sr-only">Abrir menú</span>
          <span className="absolute -top-0.5 -right-0.5">
            <NotificationBadge count={notificationCount} />
          </span>
        </button>
      </Tooltip>
      <dialog
        ref={dialogRef}
        aria-labelledby="mobile-nav-title"
        onClose={() => setIsOpen(false)}
        onClick={handleBackdropClick}
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-80 max-w-[85vw] bg-surface p-0 text-ink shadow-card backdrop:bg-ink/40 motion-safe:open:animate-drawer-in"
      >
        <div className="flex h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <h2 id="mobile-nav-title" className="text-xl font-semibold">
              Menú
            </h2>
            <Tooltip label="Cerrar menú">
              <button
                type="button"
                onClick={handleClose}
                className={iconButtonClasses}
              >
                <CloseIcon className="size-6" />
                <span className="sr-only">Cerrar menú</span>
              </button>
            </Tooltip>
          </div>
          {isOpen && (
            <>
              <MainNavLinks
                notificationCount={notificationCount}
                isVertical
                onNavigate={handleClose}
              />
              <div className="border-t border-line pt-4">
                <ThemeToggle hasVisibleLabel />
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
