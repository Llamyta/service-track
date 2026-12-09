import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { Layout } from './Layout.tsx'
import { routes } from './routes.tsx'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('app routes', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    ['/', 'Mis vehículos'],
    ['/vehicles/new', 'Agregar vehículo'],
    ['/vehicles/v1', 'Detalle del vehículo'],
    ['/vehicles/v1/edit', 'Editar vehículo'],
    ['/vehicles/v1/history', 'Historial del vehículo'],
    ['/vehicles/v1/services/new?task=oil-change', 'Registrar mantenimiento'],
    ['/vehicles/v1/services/s1/edit', 'Editar mantenimiento'],
    ['/notifications', 'Notificaciones'],
  ])('shows the header and the title at %s', (path, title) => {
    renderAt(path)

    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title)
  })

  it('shows the not found page for an unknown address', () => {
    renderAt('/unknown/address')

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'No encontramos esta página',
    )
  })

  it('shows the fallback screen with the header when a page fails', () => {
    // React and the router log the thrown error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function BrokenPage(): never {
      throw new Error('Broken on purpose')
    }
    const router = createMemoryRouter([
      {
        element: <Layout />,
        children: [
          {
            errorElement: <ErrorBoundary />,
            children: [{ index: true, element: <BrokenPage /> }],
          },
        ],
      },
    ])

    render(<RouterProvider router={router} />)

    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'No se pudo mostrar esta página',
    )
  })

  it('marks the active section in the navigation', () => {
    renderAt('/vehicles/v1/history')

    const vehiclesLink = screen.getByRole('link', { name: 'Vehículos' })
    expect(vehiclesLink.getAttribute('aria-current')).toBe('page')
  })
})
