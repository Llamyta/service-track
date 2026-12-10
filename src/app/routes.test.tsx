import { fireEvent, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { Layout } from './Layout.tsx'
import { StoreProvider } from '../state/index.ts'
import { routes } from './routes.tsx'

// A vehicle and a record, so the screens that show them find their data.
function storeSampleData() {
  localStorage.setItem(
    'service-track:data',
    JSON.stringify({
      version: 1,
      vehicles: [
        {
          id: 'v1',
          brandId: 'toyota',
          modelId: 'hilux',
          year: 2020,
          initialKm: 40000,
          currentKm: 44600,
          createdAt: '2026-01-10',
          disabledTaskIds: [],
        },
      ],
      services: [
        {
          id: 's1',
          vehicleId: 'v1',
          date: '2026-10-15',
          km: 42000,
          costCents: 65000,
          workshop: 'Taller Rodríguez',
          taskIds: ['oil'],
          customTasks: [],
        },
      ],
    }),
  )
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

describe('app routes', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    ['/', 'Mis vehículos'],
    ['/vehicles/new', 'Agregar vehículo'],
    ['/vehicles/v1', 'Toyota Hilux 2020'],
    ['/vehicles/v1/edit', 'Editar vehículo'],
    ['/vehicles/v1/history', 'Historial del vehículo'],
    ['/vehicles/v1/services/new?task=oil-change', 'Registrar mantenimiento'],
    ['/vehicles/v1/services/s1/edit', 'Editar mantenimiento'],
    ['/notifications', 'Notificaciones'],
  ])('shows the header and the title at %s', (path, title) => {
    storeSampleData()
    renderAt(path)

    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title)
  })

  it.each([
    ['/', 'Mis vehículos · ServiceTrack'],
    ['/vehicles/new', 'Agregar vehículo · ServiceTrack'],
    ['/vehicles/v1', 'Toyota Hilux 2020 · ServiceTrack'],
    ['/vehicles/v1/history', 'Historial del vehículo · ServiceTrack'],
    ['/notifications', 'Notificaciones · ServiceTrack'],
    ['/vehicles/missing', 'No encontramos este vehículo · ServiceTrack'],
    ['/vehicles/v1/services/missing/edit', 'No encontramos este mantenimiento · ServiceTrack'],
    ['/unknown/address', 'No encontramos esta página · ServiceTrack'],
  ])('names the browser tab after the view at %s', (path, tabTitle) => {
    storeSampleData()
    renderAt(path)

    expect(document.title).toBe(tabTitle)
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

    render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )

    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'No se pudo mostrar esta página',
    )
    expect(document.title).toBe('No se pudo mostrar esta página · ServiceTrack')
  })

  it('counts overdue and urgent tasks in the header', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
    // Added at 44,600 km: the first oil change is due at 45,000, so it is urgent.
    localStorage.setItem(
      'service-track:data',
      JSON.stringify({
        version: 1,
        vehicles: [
          {
            id: 'v1',
            brandId: 'toyota',
            modelId: 'hilux',
            year: 2020,
            initialKm: 44600,
            currentKm: 44600,
            createdAt: '2026-12-01',
            disabledTaskIds: [],
          },
        ],
        services: [],
      }),
    )

    renderAt('/')

    const notificationsLink = screen.getByRole('link', { name: /Notificaciones/ })
    expect(notificationsLink.textContent).toContain('1 vencidas o urgentes')
    vi.useRealTimers()
  })

  it('marks the active section in the navigation', () => {
    renderAt('/vehicles/v1/history')

    const vehiclesLink = screen.getByRole('link', { name: 'Vehículos' })
    expect(vehiclesLink.getAttribute('aria-current')).toBe('page')
  })

  it('offers a skip link to the main content as the first Tab stop', () => {
    renderAt('/')

    const skipLink = screen.getByRole('link', { name: 'Saltar al contenido' })
    expect(skipLink.getAttribute('href')).toBe('#main-content')

    // No element uses a positive tabindex, so the Tab order is the document order.
    const firstTabStop = document.querySelector(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    expect(firstTabStop).toBe(skipLink)

    const main = screen.getByRole('main')
    expect(main.id).toBe('main-content')
    expect(main.getAttribute('tabindex')).toBe('-1')
  })

  it('goes back to "Mis vehículos" from the app name in the header', async () => {
    storeSampleData()
    renderAt('/notifications')

    fireEvent.click(screen.getByRole('link', { name: 'ServiceTrack' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Mis vehículos' })).toBeTruthy()
  })
})
