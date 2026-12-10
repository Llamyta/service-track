import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { readNavigationNotice } from '../shared/navigationNotice.ts'
import { CloseIcon, Tooltip } from '../shared/ui/index.ts'

/** How long the confirmation stays before it hides itself. */
const NOTICE_DURATION_MS = 5000

/**
 * Confirms what the previous screen saved ("Mantenimiento registrado"),
 * with the same name as the action (docs/design.md → Textos).
 */
export function NoticeBanner() {
  const location = useLocation()
  const notice = readNavigationNotice(location.state)?.notice
  // Each navigation has its own key, so a closed notice stays closed until
  // the next save brings a new one.
  const [closedKey, setClosedKey] = useState<string>()
  const isVisible = notice !== undefined && closedKey !== location.key

  useEffect(() => {
    if (!isVisible) {
      return
    }
    const timer = setTimeout(() => setClosedKey(location.key), NOTICE_DURATION_MS)
    return () => clearTimeout(timer)
  }, [isVisible, location.key])

  return (
    <div role="status" aria-live="polite">
      {isVisible && (
        <div className="bg-primary-soft text-primary">
          <div className="mx-auto flex max-w-content items-center gap-3 px-4 py-2">
            <p className="flex-1 py-2.5 font-medium">{notice}</p>
            <Tooltip label="Cerrar aviso" className="shrink-0">
              <button
                type="button"
                onClick={() => setClosedKey(location.key)}
                className="inline-flex size-11 items-center justify-center rounded-control hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <CloseIcon className="size-5" />
                <span className="sr-only">Cerrar aviso</span>
              </button>
            </Tooltip>
          </div>
        </div>
      )}
    </div>
  )
}
