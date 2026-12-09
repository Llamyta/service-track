import { render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { VehicleListPage } from './VehicleListPage.tsx'

function makeVehicle(overrides: Partial<Vehicle>): Vehicle {
  return {
    id: 'hilux',
    brandId: 'toyota',
    modelId: 'hilux',
    year: 2020,
    initialKm: 44600,
    currentKm: 44600,
    createdAt: '2026-12-01',
    disabledTaskIds: [],
    ...overrides,
  }
}

function renderListWith(data: UserData) {
  localStorage.setItem('service-track:data', JSON.stringify(data))
  const router = createMemoryRouter([{ path: '/', element: <VehicleListPage /> }])
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Mis vehículos', () => {
  it('invites to add the first vehicle when there is none', () => {
    renderListWith({ version: 1, vehicles: [], services: [] })

    expect(
      screen.getByText('Agrega tu primer vehículo para ver qué mantenimientos le tocan'),
    ).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'Agregar vehículo' })).toHaveLength(1)
  })

  it('shows a card per vehicle with its name, plate, km and pending tasks', () => {
    renderListWith({
      version: 1,
      vehicles: [makeVehicle({ nickname: 'La camioneta', plate: '2345ABC' })],
      services: [],
    })

    const card = screen.getByRole('link', { name: /La camioneta/ })
    expect(within(card).getByText('Toyota Hilux 2020')).toBeTruthy()
    expect(within(card).getByText('2345ABC')).toBeTruthy()
    expect(within(card).getByText('44.600 km')).toBeTruthy()
    // Added at 44,600 km: the first oil change is due at 45,000 (urgent).
    expect(within(card).getByText('1 urgente')).toBeTruthy()
    expect(card.getAttribute('href')).toBe('/vehicles/hilux')
  })

  it('shows "Modelo no disponible" for a model that left the catalog', () => {
    renderListWith({
      version: 1,
      vehicles: [makeVehicle({ id: 'old', brandId: 'lada', modelId: 'niva' })],
      services: [],
    })

    expect(screen.getByRole('link', { name: /Modelo no disponible/ })).toBeTruthy()
  })
})
