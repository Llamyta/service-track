import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom does not implement the modal methods of <dialog> yet. This minimal
// stand-in toggles `open` and fires `close`, which is all the app relies on.
if (!('showModal' in HTMLDialogElement.prototype)) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true
    },
    close(this: HTMLDialogElement) {
      this.open = false
      this.dispatchEvent(new Event('close'))
    },
  })
}

// jsdom has no matchMedia either; tests run as a narrow screen where no
// media query matches.
if (typeof window.matchMedia !== 'function') {
  Object.assign(window, {
    matchMedia: (query: string): MediaQueryList => {
      const list = new EventTarget()
      return Object.assign(list, {
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
      })
    },
  })
}

// jsdom does not lay out the page, so it has no scrollIntoView. Tests spy on
// this stand-in to check that the page scrolls to the first error.
if (typeof Element.prototype.scrollIntoView !== 'function') {
  Element.prototype.scrollIntoView = () => {}
}

// Globals are off, so Testing Library cannot register its own cleanup.
// Clearing localStorage keeps each test independent of the previous one.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
