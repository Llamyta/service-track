import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * What counts as an error on screen: a field marked invalid, or a message
 * marked with `data-form-error` because it belongs to no single input (the
 * task list, the form as a whole).
 */
const ERROR_SELECTOR = '[aria-invalid="true"], [data-form-error]'

type ScrollToFirstErrorParams = {
  formRef: RefObject<HTMLFormElement | null>
  /** React Hook Form's `submitCount`: it changes on every save attempt. */
  submitCount: number
  hasErrors: boolean
}

/**
 * After a save attempt with errors, scrolls smoothly to the first one and
 * focuses it (docs/design.md → Movimiento). Errors appear only after the
 * render that follows the save, so it runs as an effect, once per attempt.
 */
export function useScrollToFirstError({
  formRef,
  submitCount,
  hasErrors,
}: ScrollToFirstErrorParams): void {
  useEffect(() => {
    if (submitCount === 0 || !hasErrors) {
      return
    }
    const target = formRef.current?.querySelector<HTMLElement>(ERROR_SELECTOR)
    if (!target) {
      return
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Centered, so the label above the field and the message below it show too.
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' })
    // Without preventScroll, focusing would jump to the field and cut the animation.
    target.focus({ preventScroll: true })
    // Fixing a field never adds errors, so only a new save attempt scrolls again.
  }, [formRef, submitCount, hasErrors])
}
