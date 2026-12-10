import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Outlet, RouterProvider, createMemoryRouter, useLocation, useParams } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StoreProvider } from '../../state/index.ts'
import { readNavigationNotice } from '../../shared/navigationNotice.ts'
import { VehicleFormPage } from './VehicleFormPage.tsx'
import { VehicleListPage } from './VehicleListPage.tsx'

function DetailStub() {
  const { id } = useParams()
  return <p>Detalle de {id}</p>
}

// Stands in for the layout's NoticeBanner (app/ is out of reach of features):
// shows the confirmation the save handed over in the navigation state.
function NoticeLayout() {
  const notice = readNavigationNotice(useLocation().state)?.notice
  return (
    <>
      {notice && <p role="status">{notice}</p>}
      <Outlet />
    </>
  )
}

function renderApp() {
  const router = createMemoryRouter(
    [
      {
        element: <NoticeLayout />,
        children: [
          { path: '/', element: <VehicleListPage /> },
          { path: '/vehicles/new', element: <VehicleFormPage /> },
          { path: '/vehicles/:id', element: <DetailStub /> },
        ],
      },
    ],
    { initialEntries: ['/vehicles/new'] },
  )
  const view = render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
  return { router, ...view }
}

function selectNamed(label: string): HTMLSelectElement {
  const element = screen.getByLabelText(label)
  if (!(element instanceof HTMLSelectElement)) {
    throw new Error(`${label} is not a select`)
  }
  return element
}

function select(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('add a vehicle', () => {
  it('saves the vehicle, opens its detail and confirms it, and keeps it after reloading', async () => {
    const { unmount } = renderApp()

    select('Marca', 'toyota')
    select('Modelo', 'hilux')
    select('Año', '2020')
    type('Nombre del vehículo', 'La camioneta')
    type('Placa', '2345abc')
    type('Km actual', '44.600')
    save()

    expect(await screen.findByText(/^Detalle de /)).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Vehículo agregado')
    const stored = localStorage.getItem('service-track:data') ?? ''
    expect(stored).toContain('"plate":"2345ABC"')
    expect(stored).toContain('"currentKm":44600')

    unmount()
    const reloaded = renderApp()
    await reloaded.router.navigate('/')
    expect(await screen.findByRole('link', { name: /La camioneta/ })).toBeTruthy()
  })

  it('resets the model and year when the brand changes', () => {
    renderApp()
    select('Marca', 'toyota')
    select('Modelo', 'hilux')
    select('Año', '2020')

    select('Marca', 'suzuki')

    expect(selectNamed('Modelo').value).toBe('')
    expect(selectNamed('Año').value).toBe('')
  })

  it('offers only the years of the chosen model', () => {
    renderApp()
    select('Marca', 'mazda')
    select('Modelo', 'cx-5')

    const years = [...selectNamed('Año').options].map((option) => option.value)

    expect(years).toContain('2012')
    expect(years).not.toContain('2011')
  })

  it('does not save without brand, model, year or km, and says what is missing', async () => {
    renderApp()

    save()

    expect(await screen.findByText('Elige la marca', { selector: 'p' })).toBeTruthy()
    expect(screen.getByText('Elige el modelo', { selector: 'p' })).toBeTruthy()
    expect(screen.getByText('Elige el año', { selector: 'p' })).toBeTruthy()
    expect(screen.getByText('Ingresa el km actual')).toBeTruthy()
    expect(localStorage.getItem('service-track:data')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Guardar' }).hasAttribute('disabled')).toBe(false),
    )
  })
})
