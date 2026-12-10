import { fireEvent, render, screen, within } from '@testing-library/react'
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { readNavigationNotice } from '../../shared/navigationNotice.ts'
import { VehicleDetailPage } from './VehicleDetailPage.tsx'

// The example of docs/requirements.md: today 2026-12-08, a Hilux at 44,600 km
// whose last oil change was on 2026-10-15 at 40,000 km.
const hilux: Vehicle = {
  id: 'hilux',
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  plate: '2345ABC',
  initialKm: 40000,
  currentKm: 44600,
  createdAt: '2026-01-10',
  disabledTaskIds: [],
}

const oilChange: ServiceRecord = {
  id: 'visit',
  vehicleId: 'hilux',
  date: '2026-10-15',
  km: 40000,
  costCents: 65000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil'],
  customTasks: [],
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

function renderDetail(data: UserData, vehicleId = 'hilux') {
  localStorage.setItem('service-track:data', JSON.stringify(data))
  const router = createMemoryRouter(
    [
      {
        element: <NoticeLayout />,
        children: [{ path: '/vehicles/:id', element: <VehicleDetailPage /> }],
      },
    ],
    { initialEntries: [`/vehicles/${vehicleId}`] },
  )
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

function taskCard(name: RegExp): HTMLElement {
  const heading = screen.getByRole('heading', { level: 3, name })
  const card = heading.closest('li')
  if (!card) {
    throw new Error('Task card not found')
  }
  return card
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('vehicle detail', () => {
  it('shows the oil change of the example as urgent with 400 km left', () => {
    renderDetail({ version: 1, vehicles: [hilux], services: [oilChange] })

    const oil = taskCard(/Cambio de aceite/)
    expect(within(oil).getByText('Urgente')).toBeTruthy()
    expect(within(oil).getByText('Faltan 400 km')).toBeTruthy()
    expect(within(oil).getByText('Faltan 128 días')).toBeTruthy()

    const sticker = screen.getByRole('heading', { name: 'Próximo servicio' }).closest('section')
    expect(sticker?.textContent).toContain('Cambio de aceite y filtro de aceite')
    expect(sticker?.textContent).toContain('45.000 km')
    expect(sticker?.textContent).toContain('Faltan 400 km')
  })

  it('confirms the new km and recalculates the statuses right away', async () => {
    renderDetail({ version: 1, vehicles: [hilux], services: [oilChange] })

    fireEvent.click(screen.getByRole('button', { name: 'Actualizar' }))
    fireEvent.change(screen.getByLabelText('Km actual'), { target: { value: '45.100' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar km' }))

    expect(await screen.findByText('45.100 km')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Km actualizado')
    const oil = taskCard(/Cambio de aceite/)
    expect(within(oil).getByText('Vencido')).toBeTruthy()
    expect(within(oil).getByText('Atrasado por 100 km')).toBeTruthy()
  })

  it('shows the error and keeps the km when it is lower than allowed', async () => {
    renderDetail({ version: 1, vehicles: [hilux], services: [oilChange] })

    fireEvent.click(screen.getByRole('button', { name: 'Actualizar' }))
    fireEvent.change(screen.getByLabelText('Km actual'), { target: { value: '39000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar km' }))

    expect(await screen.findByText(/No puede ser menor que el km al registrar/)).toBeTruthy()
    const stored = JSON.parse(localStorage.getItem('service-track:data') ?? '{}')
    expect(stored.vehicles[0].currentKm).toBe(44600)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('does not list the tasks the user turned off', () => {
    renderDetail({
      version: 1,
      vehicles: [{ ...hilux, disabledTaskIds: ['sparkPlugs'] }],
      services: [oilChange],
    })

    expect(screen.queryByRole('heading', { level: 3, name: 'Bujías' })).toBeNull()
    expect(screen.getByRole('heading', { level: 3, name: /Rotación de llantas/ })).toBeTruthy()
  })

  it('links each task to the service form with that task marked', () => {
    renderDetail({ version: 1, vehicles: [hilux], services: [oilChange] })

    const link = screen.getByRole('link', {
      name: 'Marcar como realizado: Cambio de aceite y filtro de aceite',
    })
    expect(link.getAttribute('href')).toBe('/vehicles/hilux/services/new?task=oil')
  })

  it('has a single primary button: Registrar mantenimiento', () => {
    renderDetail({ version: 1, vehicles: [hilux], services: [oilChange] })

    const primaryActions = document.querySelectorAll('a.bg-primary, button.bg-primary')
    expect([...primaryActions].map((action) => action.textContent)).toEqual([
      'Registrar mantenimiento',
    ])
  })

  it('invites to edit the tasks when every task is turned off', () => {
    const allTasks = [
      'oil',
      'tireRotation',
      'engineAirFilter',
      'cabinAirFilter',
      'brakeFluid',
      'coolant',
      'sparkPlugs',
      'timingBelt',
      'batteryCheck',
    ]
    renderDetail({
      version: 1,
      vehicles: [{ ...hilux, disabledTaskIds: allTasks }],
      services: [],
    })

    expect(screen.getByText('No hay tareas activas para este vehículo.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Editar tareas' }).getAttribute('href')).toBe(
      '/vehicles/hilux/edit',
    )
  })

  it('says so when the vehicle does not exist', () => {
    renderDetail({ version: 1, vehicles: [], services: [] }, 'unknown')

    expect(screen.getByText('No encontramos este vehículo')).toBeTruthy()
  })
})
