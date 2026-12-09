import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StoreProvider } from '../state/index.ts'
import { routes } from './routes.tsx'

function renderApp() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

// The header button; the mobile menu has its own, inside the drawer.
function headerToggle(): HTMLElement {
  return within(screen.getByRole('banner')).getAllByRole('button', { name: 'Modo oscuro' })[0]
}

function isPressed(button: HTMLElement): boolean {
  return button.getAttribute('aria-pressed') === 'true'
}

afterEach(() => {
  vi.restoreAllMocks()
  delete document.documentElement.dataset.theme
})

describe('theme toggle', () => {
  it('starts with the light theme and switches to dark', () => {
    renderApp()
    expect(isPressed(headerToggle())).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')

    fireEvent.click(headerToggle())

    expect(isPressed(headerToggle())).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('keeps the chosen theme after reloading the page', () => {
    const { unmount } = renderApp()
    fireEvent.click(headerToggle())
    unmount()

    renderApp()

    expect(isPressed(headerToggle())).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('starts light even when the system uses a dark theme', () => {
    const systemMatchMedia = window.matchMedia
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      Object.assign(systemMatchMedia(query), {
        matches: query === '(prefers-color-scheme: dark)',
      }),
    )
    renderApp()

    expect(isPressed(headerToggle())).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('goes back to light when pressed again', () => {
    renderApp()
    fireEvent.click(headerToggle())

    fireEvent.click(headerToggle())

    expect(isPressed(headerToggle())).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('is in the mobile menu with its text visible', () => {
    renderApp()

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Menú' })
    fireEvent.click(within(drawer).getByRole('button', { name: 'Modo oscuro' }))

    expect(within(drawer).getByText('Modo oscuro')).toBeTruthy()
    expect(isPressed(headerToggle())).toBe(true)
  })
})
