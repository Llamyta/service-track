import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { VehicleHistoryPage } from './VehicleHistoryPage.tsx'

const hilux: Vehicle = {
  id: 'hilux',
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  initialKm: 30000,
  currentKm: 44600,
  createdAt: '2026-01-10',
  // Spark plugs were turned off after being recorded in April.
  disabledTaskIds: ['sparkPlugs'],
}

const april: ServiceRecord = {
  id: 'april',
  vehicleId: 'hilux',
  date: '2026-04-15',
  km: 35000,
  costCents: 35050,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil', 'sparkPlugs', 'retiredTask'],
  customTasks: [],
}

const october: ServiceRecord = {
  id: 'october',
  vehicleId: 'hilux',
  date: '2026-10-15',
  km: 40000,
  costCents: 115000,
  workshop: 'Llantería Central',
  taskIds: ['tireRotation'],
  customTasks: ['Cambio de una llanta'],
  notes: 'Llanta delantera derecha',
}

function renderHistory(services: ServiceRecord[], vehicleId = 'hilux') {
  const data: UserData = { version: 1, vehicles: [hilux], services }
  localStorage.setItem('service-track:data', JSON.stringify(data))
  const router = createMemoryRouter(
    [{ path: '/vehicles/:id/history', element: <VehicleHistoryPage /> }],
    { initialEntries: [`/vehicles/${vehicleId}/history`] },
  )
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

function recordItems(): HTMLElement[] {
  return screen.getAllByRole('listitem').filter((item) => item.querySelector('details'))
}

describe('vehicle history', () => {
  it('sums the cents and shows the total, visits and last visit in es-BO', () => {
    renderHistory([april, october])

    expect(screen.getByText('Total gastado').nextElementSibling?.textContent).toBe('Bs 1.500,50')
    expect(screen.getByText('Visitas al taller').nextElementSibling?.textContent).toBe('2')
    expect(screen.getByText('Última visita').nextElementSibling?.textContent).toBe('15/10/2026')
  })

  it('lists the records from the most recent to the oldest', () => {
    renderHistory([april, october])

    const dates = recordItems().map((item) => item.textContent ?? '')
    expect(dates[0]).toContain('15/10/2026')
    expect(dates[1]).toContain('15/04/2026')
  })

  it('shows "Otro" tasks together with the plan tasks', () => {
    renderHistory([october])

    expect(recordItems()[0].textContent).toContain('Rotación de llantas, Cambio de una llanta')
  })

  it('keeps showing tasks that were turned off or left the catalog', () => {
    renderHistory([april])

    const text = recordItems()[0].textContent ?? ''
    expect(text).toContain('Bujías')
    expect(text).toContain('retiredTask')
  })

  it('expands the detail with the keyboard to show the notes', () => {
    renderHistory([october])

    const summary = within(recordItems()[0]).getByText('Ver detalle').closest('summary')
    if (!summary) {
      throw new Error('Summary not found')
    }
    // <summary> is focusable and toggles its <details> with Enter or Space.
    summary.focus()
    expect(document.activeElement).toBe(summary)
    fireEvent.click(summary)

    expect(summary.closest('details')?.open).toBe(true)
    expect(screen.getByText('Llanta delantera derecha')).toBeTruthy()
  })

  it('invites to record the first service when there is none', () => {
    renderHistory([])

    expect(screen.getByText('Todavía no hay mantenimientos')).toBeTruthy()
    const links = screen.getAllByRole('link', { name: 'Registrar mantenimiento' })
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('/vehicles/hilux/services/new?from=history')
  })

  it('says so when the vehicle does not exist', () => {
    renderHistory([], 'unknown')

    expect(screen.getByText('No encontramos este vehículo')).toBeTruthy()
  })
})
