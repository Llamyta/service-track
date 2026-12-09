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

// The header button; the mobile menu has its own, inside the drawer. Its
// name is the theme it switches to.
function headerToggle(): HTMLElement {
  return within(screen.getByRole('banner')).getAllByRole('button', {
    name: /^Modo (oscuro|claro)$/,
  })[0]
}

afterEach(() => {
  vi.restoreAllMocks()
  delete document.documentElement.dataset.theme
})

describe('theme toggle', () => {
  it('starts light and offers the dark theme, then offers the light one', () => {
    renderApp()
    expect(headerToggle().textContent).toBe('Modo oscuro')
    expect(document.documentElement.dataset.theme).toBe('light')

    fireEvent.click(headerToggle())

    expect(headerToggle().textContent).toBe('Modo claro')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('keeps the chosen theme after reloading the page', () => {
    const { unmount } = renderApp()
    fireEvent.click(headerToggle())
    unmount()

    renderApp()

    expect(headerToggle().textContent).toBe('Modo claro')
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

    expect(headerToggle().textContent).toBe('Modo oscuro')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('goes back to light when pressed again', () => {
    renderApp()
    fireEvent.click(headerToggle())

    fireEvent.click(headerToggle())

    expect(headerToggle().textContent).toBe('Modo oscuro')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('is in the mobile menu with its text visible', () => {
    renderApp()

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Menú' })
    fireEvent.click(within(drawer).getByRole('button', { name: 'Modo oscuro' }))

    expect(within(drawer).getByText('Modo claro')).toBeTruthy()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
