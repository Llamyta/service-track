import { useEffect, useRef, useState } from 'react'
import type { FocusEvent, MouseEvent, PointerEvent, ReactNode } from 'react'

type TooltipProps = {
  /** The same text as the button's accessible name. */
  label: string
  /** Classes for the wrapper, for example `shrink-0` inside a flex row. */
  className?: string
  children: ReactNode
}

/** Wait before showing on hover, so it does not pop up while crossing the screen. */
const HOVER_DELAY_MS = 400

/** How long a finger has to stay on the icon to show the tooltip on a phone. */
const LONG_PRESS_MS = 500

function isKeyboardFocus(target: EventTarget): boolean {
  if (!(target instanceof Element)) {
    return false
  }
  try {
    return target.matches(':focus-visible')
  } catch {
    // Browsers without :focus-visible show it on any focus.
    return true
  }
}

/**
 * Shows the description of an icon-only button (docs/design.md → Tooltips):
 * on hover after a short wait, on keyboard focus, and on a long press on a phone.
 * It repeats the button's accessible name, so it is hidden from screen
 * readers. It lives inside the wrapper, so the pointer can move onto it
 * without closing it, and Esc closes it (WCAG 1.4.13).
 */
export function Tooltip({ label, className = '', children }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  // A long press shows the tooltip; the click that follows when the finger
  // lifts must not run the button's action.
  const isLongPressRef = useRef(false)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (!isVisible) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsVisible(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isVisible])

  function showAfter(delay: number, onShow?: () => void) {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onShow?.()
      setIsVisible(true)
    }, delay)
  }

  function hide() {
    clearTimeout(timerRef.current)
    setIsVisible(false)
  }

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      showAfter(HOVER_DELAY_MS)
    }
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      hide()
    }
  }

  function handlePointerDown(event: PointerEvent) {
    isLongPressRef.current = false
    if (event.pointerType === 'touch') {
      showAfter(LONG_PRESS_MS, () => {
        isLongPressRef.current = true
      })
    }
  }

  function handlePointerUp(event: PointerEvent) {
    if (event.pointerType === 'touch') {
      hide()
    }
  }

  function handleClickCapture(event: MouseEvent) {
    if (isLongPressRef.current) {
      isLongPressRef.current = false
      event.preventDefault()
      event.stopPropagation()
    }
  }

  // A tap also focuses the button on some phones; only keyboard focus
  // (focus-visible) shows the tooltip, so a short tap never does.
  function handleFocus(event: FocusEvent) {
    if (isKeyboardFocus(event.target)) {
      setIsVisible(true)
    }
  }

  // Without this, a long press on a link also opens the browser's own menu.
  function handleContextMenu(event: MouseEvent) {
    if (isLongPressRef.current || isVisible) {
      event.preventDefault()
    }
  }

  return (
    <span
      className={`relative inline-flex [-webkit-touch-callout:none] select-none ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={hide}
      onFocus={handleFocus}
      onBlur={hide}
      onClickCapture={handleClickCapture}
      onContextMenu={handleContextMenu}
    >
      {children}
      {isVisible && (
        <span
          aria-hidden="true"
          className="absolute top-full right-0 z-20 mt-2 w-max max-w-56 rounded-lg bg-ink px-2.5 py-1.5 text-sm font-medium text-surface shadow-card motion-safe:animate-tooltip-in"
        >
          {label}
        </span>
      )}
    </span>
  )
}
