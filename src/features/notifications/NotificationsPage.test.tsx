import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { NotificationsPage } from './NotificationsPage.tsx'

function makeVehicle(id: string, km: number, overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id,
    brandId: 'toyota',
    modelId: id,
    year: 2020,
    initialKm: km,
    currentKm: km,
    createdAt: '2026-12-01',
    // Only oil and tire rotation, to keep the list short and predictable.
    disabledTaskIds: [
      'engineAirFilter',
      'cabinAirFilter',
      'brakeFluid',
      'coolant',
      'sparkPlugs',
      'timingBelt',
      'batteryCheck',
    ],
    ...overrides,
  }
}

function makeService(vehicleId: string, taskId: string, date: string, km: number): ServiceRecord {
  return {
    id: `${vehicleId}-${taskId}`,
    vehicleId,
    date,
    km,
    costCents: 35000,
    workshop: 'Taller Rodríguez',
    taskIds: [taskId],
    customTasks: [],
  }
}

// Hilux: oil urgent (400 km left), tire rotation upcoming (1,400 km left).
// Corolla: oil overdue (due on 2026-11-08), tire rotation done.
const sampleData: UserData = {
  version: 1,
  vehicles: [
    makeVehicle('hilux', 44600, { nickname: 'La camioneta' }),
    makeVehicle('corolla', 20000, { nickname: 'El auto' }),
  ],
  services: [
    makeService('hilux', 'oil', '2026-10-15', 40000),
    makeService('hilux', 'tireRotation', '2026-10-15', 36000),
    makeService('corolla', 'oil', '2026-05-08', 19000),
    makeService('corolla', 'tireRotation', '2026-12-01', 20000),
  ],
}

function renderNotifications(path = '/notifications', data: UserData = sampleData) {
  localStorage.setItem('service-track:data', JSON.stringify(data))
  const router = createMemoryRouter([{ path: '/notifications', element: <NotificationsPage /> }], {
    initialEntries: [path],
  })
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
  return router
}

function cardTitles(): string[] {
  return screen.getAllByRole('heading', { level: 2 }).map((heading) => {
    const card = heading.closest('li')
    return `${heading.textContent} ${within(card ?? heading).getByText(/La camioneta|El auto/).textContent}`
  })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('notifications filters', () => {
  it('counts the notifications of each status, each with its text', () => {
    renderNotifications()

    for (const name of ['Todas 4', 'Vencido 1', 'Urgente 1', 'Próximo 1', 'Al día 1']) {
      expect(screen.getByRole('button', { name })).toBeTruthy()
    }
  })

  it('shows only the urgent ones when filtering by "Urgente", and keeps it after reloading', () => {
    const router = renderNotifications()

    fireEvent.click(screen.getByRole('button', { name: 'Urgente 1' }))

    expect(cardTitles()).toEqual(['Cambio de aceite y filtro de aceite La camioneta'])
    expect(router.state.location.search).toBe('?status=urgent')
  })

  it('reads the filter from the address, as after a reload', () => {
    renderNotifications('/notifications?status=urgent')

    expect(screen.getByRole('button', { name: 'Urgente 1' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(cardTitles()).toHaveLength(1)
  })

  it('filters by vehicle and updates the counts to that vehicle', () => {
    renderNotifications()

    fireEvent.change(screen.getByLabelText('Vehículo'), { target: { value: 'corolla' } })

    expect(screen.getByRole('button', { name: 'Todas 2' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Urgente 0' })).toBeTruthy()
    expect(cardTitles()).toEqual([
      'Cambio de aceite y filtro de aceite El auto',
      'Rotación de llantas El auto',
    ])
  })

  it('offers to clear the filters when nothing matches', () => {
    renderNotifications('/notifications?status=urgent&vehicle=corolla')

    expect(screen.getByText('No hay notificaciones con estos filtros')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))

    expect(cardTitles()).toHaveLength(4)
  })
})

describe('notification cards', () => {
  it('lets the user mark a pending task as done, coming back to the notifications', () => {
    renderNotifications('/notifications?status=overdue')

    const link = screen.getByRole('link', {
      name: 'Marcar como realizado: Cambio de aceite y filtro de aceite',
    })
    expect(link.getAttribute('href')).toBe(
      '/vehicles/corolla/services/new?task=oil&from=notifications',
    )
    expect(screen.getByRole('link', { name: 'Ir al vehículo' }).getAttribute('href')).toBe(
      '/vehicles/corolla',
    )
  })

  it('says when and at what km a done task was done, without "Marcar como realizado"', () => {
    renderNotifications('/notifications?status=done')

    expect(screen.getByText('Hecho el 01/12/2026 a los 20.000 km')).toBeTruthy()
    expect(screen.queryByRole('link', { name: /Marcar como realizado/ })).toBeNull()
  })

  it('invites to add a vehicle when there is none', () => {
    renderNotifications('/notifications', { version: 1, vehicles: [], services: [] })

    expect(screen.getByText('Todavía no hay notificaciones')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Agregar vehículo' })).toBeTruthy()
  })
})
