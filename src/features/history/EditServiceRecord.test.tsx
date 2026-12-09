import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { ServiceFormPage } from './ServiceFormPage.tsx'
import { VehicleHistoryPage } from './VehicleHistoryPage.tsx'

const STORAGE_KEY = 'service-track:data'

const hilux: Vehicle = {
  id: 'hilux',
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  initialKm: 30000,
  currentKm: 46000,
  createdAt: '2026-01-10',
  // Turned off after being recorded: the record must keep it when edited.
  disabledTaskIds: ['sparkPlugs', 'batteryCheck'],
}

const visit: ServiceRecord = {
  id: 'visit',
  vehicleId: 'hilux',
  date: '2026-10-15',
  km: 46000,
  costCents: 115000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil', 'sparkPlugs'],
  customTasks: ['Cambio de plumillas'],
  notes: 'Aceite sintético',
}

function renderAt(path: string, services: ServiceRecord[] = [visit]) {
  const data: UserData = { version: 1, vehicles: [hilux], services }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  const router = createMemoryRouter(
    [
      { path: '/vehicles/:id/history', element: <VehicleHistoryPage /> },
      { path: '/vehicles/:id/services/:serviceId/edit', element: <ServiceFormPage /> },
    ],
    { initialEntries: [path] },
  )
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

function stored(): UserData {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
}

function inputValue(label: string): string {
  const element = screen.getByLabelText(label)
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`${label} is not an input`)
  }
  return element.value
}

function isChecked(name: RegExp): boolean {
  const element = screen.getByRole('checkbox', { name })
  return element instanceof HTMLInputElement && element.checked
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('edit a record', () => {
  it('opens with the record data and the cost in bolivianos', () => {
    renderAt('/vehicles/hilux/services/visit/edit?from=history')

    expect(inputValue('Fecha')).toBe('2026-10-15')
    expect(inputValue('Costo total (Bs)')).toBe('1.150,00')
    expect(inputValue('Taller')).toBe('Taller Rodríguez')
    expect(inputValue('Otro mantenimiento')).toBe('Cambio de plumillas')
  })

  it('keeps a task that left the plan, without offering other tasks outside it', () => {
    renderAt('/vehicles/hilux/services/visit/edit?from=history')

    expect(isChecked(/Bujías/)).toBe(true)
    expect(screen.queryByRole('checkbox', { name: /Revisión de batería/ })).toBeNull()
  })

  it('saves the changes on the same record and goes back to the history', async () => {
    renderAt('/vehicles/hilux/services/visit/edit?from=history')

    fireEvent.change(screen.getByLabelText('Taller'), { target: { value: 'Taller Central' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByRole('heading', { name: 'Historial del vehículo' })).toBeTruthy()
    expect(stored().services).toEqual([
      expect.objectContaining({
        id: 'visit',
        vehicleId: 'hilux',
        workshop: 'Taller Central',
        taskIds: ['oil', 'sparkPlugs'],
      }),
    ])
  })

  it('never lowers the vehicle km when the record km goes down', async () => {
    renderAt('/vehicles/hilux/services/visit/edit?from=history')

    fireEvent.change(screen.getByLabelText('Km'), { target: { value: '45.000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await screen.findByRole('heading', { name: 'Historial del vehículo' })
    expect(stored().services[0].km).toBe(45000)
    expect(stored().vehicles[0].currentKm).toBe(46000)
  })

  it('says so, with a link to the history, when the record does not exist', () => {
    renderAt('/vehicles/hilux/services/unknown/edit')

    expect(screen.getByText('No encontramos este mantenimiento')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ir al historial' }).getAttribute('href')).toBe(
      '/vehicles/hilux/history',
    )
  })
})

describe('delete a record', () => {
  function openDeleteDialog() {
    renderAt('/vehicles/hilux/history')
    fireEvent.click(screen.getByText('Ver detalle'))
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    return screen.getByRole('dialog', { name: '¿Eliminar este mantenimiento?' })
  }

  it('asks for confirmation; cancelling deletes nothing', () => {
    const dialog = openDeleteDialog()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

    expect(stored().services).toHaveLength(1)
    expect(screen.getByText('Ver detalle')).toBeTruthy()
  })

  it('deletes the record after confirming and keeps the vehicle km', async () => {
    const dialog = openDeleteDialog()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Todavía no hay mantenimientos')).toBeTruthy()
    expect(stored().services).toEqual([])
    expect(stored().vehicles[0].currentKm).toBe(46000)
  })
})
