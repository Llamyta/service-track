import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { VehicleDetailPage } from '../vehicles/index.ts'
import { ServiceFormPage } from './ServiceFormPage.tsx'

const STORAGE_KEY = 'service-track:data'

// The example of docs/requirements.md: today 2026-12-08, a Hilux at 44,600 km
// whose last oil change was on 2026-10-15 at 40,000 km (urgent).
const hilux: Vehicle = {
  id: 'hilux',
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  initialKm: 40000,
  currentKm: 44600,
  createdAt: '2026-01-10',
  disabledTaskIds: ['sparkPlugs'],
}

const lastOilChange: ServiceRecord = {
  id: 'october',
  vehicleId: 'hilux',
  date: '2026-10-15',
  km: 40000,
  costCents: 65000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil'],
  customTasks: [],
}

function renderForm(
  path: string,
  services: ServiceRecord[] = [lastOilChange],
  vehicle: Vehicle = hilux,
) {
  const data: UserData = { version: 1, vehicles: [vehicle], services }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  const router = createMemoryRouter(
    [
      { path: '/vehicles/:id', element: <VehicleDetailPage /> },
      { path: '/vehicles/:id/history', element: <p>Historial</p> },
      { path: '/vehicles/:id/services/new', element: <ServiceFormPage /> },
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

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function asInput(element: HTMLElement): HTMLInputElement {
  if (!(element instanceof HTMLInputElement)) {
    throw new Error('Not an input')
  }
  return element
}

function checkbox(name: RegExp): HTMLInputElement {
  return asInput(screen.getByRole('checkbox', { name }))
}

function save() {
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
}

async function taskCardOnDetail(name: RegExp): Promise<HTMLElement> {
  const heading = await screen.findByRole('heading', { level: 3, name })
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

describe('record a service', () => {
  it('records an oil change: it turns done and its next due date starts from this record', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil')

    expect(checkbox(/Cambio de aceite/).checked).toBe(true)
    expect(asInput(screen.getByLabelText('Fecha')).value).toBe('2026-12-08')
    fill('Costo total (Bs)', '350,50')
    fill('Taller', 'Taller Rodríguez')
    save()

    const oil = await taskCardOnDetail(/Cambio de aceite/)
    expect(within(oil).getByText('Al día')).toBeTruthy()
    expect(within(oil).getByText('49.600 km')).toBeTruthy()
    expect(within(oil).getByText('08/06/2027')).toBeTruthy()
    expect(stored().services).toContainEqual(
      expect.objectContaining({ date: '2026-12-08', km: 44600, costCents: 35050 }),
    )
  })

  it('marks every plan task of a visit as done', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil')

    fireEvent.click(checkbox(/Rotación de llantas/))
    fill('Costo total (Bs)', '500')
    fill('Taller', 'Taller Rodríguez')
    save()

    expect(within(await taskCardOnDetail(/Cambio de aceite/)).getByText('Al día')).toBeTruthy()
    expect(within(await taskCardOnDetail(/Rotación de llantas/)).getByText('Al día')).toBeTruthy()
  })

  it('saves an "Otro" task without changing any task status', async () => {
    renderForm('/vehicles/hilux/services/new')

    fireEvent.click(screen.getByRole('button', { name: 'Agregar otro mantenimiento' }))
    fill('Otro mantenimiento', 'Cambio de una llanta')
    fill('Costo total (Bs)', '120')
    fill('Taller', 'Llantería Central')
    save()

    expect(within(await taskCardOnDetail(/Cambio de aceite/)).getByText('Urgente')).toBeTruthy()
    expect(stored().services).toContainEqual(
      expect.objectContaining({ taskIds: [], customTasks: ['Cambio de una llanta'] }),
    )
  })

  it('raises the vehicle km when the record has more', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil')

    fill('Km', '46.000')
    fill('Costo total (Bs)', '350')
    fill('Taller', 'Taller Rodríguez')
    save()

    await taskCardOnDetail(/Cambio de aceite/)
    expect(stored().vehicles[0].currentKm).toBe(46000)
  })

  it('does not offer the tasks turned off for the vehicle', () => {
    renderForm('/vehicles/hilux/services/new')

    expect(screen.queryByRole('checkbox', { name: /Bujías/ })).toBeNull()
  })

  it('does not save with a future date, no cost, no workshop or no tasks', async () => {
    renderForm('/vehicles/hilux/services/new')

    fill('Fecha', '2026-12-09')
    save()

    expect(await screen.findByText('La fecha no puede ser futura')).toBeTruthy()
    expect(screen.getByText('Ingresa el costo total')).toBeTruthy()
    expect(screen.getByText('Ingresa el taller')).toBeTruthy()
    expect(screen.getByText(/Elige al menos una tarea/)).toBeTruthy()
    expect(stored().services).toHaveLength(1)
  })

  it('scrolls smoothly to the first error and focuses it when saving fails', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    renderForm('/vehicles/hilux/services/new?task=oil')

    save()

    const cost = await screen.findByLabelText('Costo total (Bs)')
    await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1))
    expect(scrollIntoView.mock.contexts[0]).toBe(cost)
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' })
    expect(document.activeElement).toBe(cost)
    scrollIntoView.mockRestore()
  })

  it('jumps to the first error without animation when the user prefers reduced motion', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        Object.assign(new EventTarget(), {
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
        }),
    )
    renderForm('/vehicles/hilux/services/new?task=oil')

    save()

    await vi.waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'center' }),
    )
    matchMedia.mockRestore()
    scrollIntoView.mockRestore()
  })

  it('saves an "Otro" task after a failed try when every plan task is turned off', async () => {
    const allTaskIds = [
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
    renderForm('/vehicles/hilux/services/new', [], { ...hilux, disabledTaskIds: allTaskIds })

    fill('Costo total (Bs)', '120')
    fill('Taller', 'Llantería Central')
    save()
    expect(await screen.findByText(/Elige al menos una tarea/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Agregar otro mantenimiento' }))
    fill('Otro mantenimiento', 'Cambio de una llanta')
    save()

    expect(await screen.findByRole('heading', { name: 'Mantenimientos' })).toBeTruthy()
    expect(stored().services).toContainEqual(
      expect.objectContaining({ taskIds: [], customTasks: ['Cambio de una llanta'] }),
    )
  })

  it('warns about a km lower than an earlier record, and still saves', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil')

    fill('Km', '39.000')

    expect(screen.getByText(/menor que el de un mantenimiento anterior/)).toBeTruthy()
    fill('Costo total (Bs)', '350')
    fill('Taller', 'Taller Rodríguez')
    save()
    await taskCardOnDetail(/Cambio de aceite/)
    expect(stored().services).toHaveLength(2)
  })

  it('opens with nothing marked, and says why, when the task is not in the plan', () => {
    renderForm('/vehicles/hilux/services/new?task=sparkPlugs')

    expect(screen.getByText(/Esa tarea no está en el plan de este vehículo/)).toBeTruthy()
    expect(screen.getAllByRole('checkbox').some((box) => asInput(box).checked)).toBe(false)
  })

  it('goes back to the screen it was opened from', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil&from=history')

    fill('Costo total (Bs)', '350')
    fill('Taller', 'Taller Rodríguez')
    save()

    expect(await screen.findByText('Historial')).toBeTruthy()
  })

  it('suggests the workshops already entered, and still takes a new one', async () => {
    renderForm('/vehicles/hilux/services/new?task=oil')

    const workshop = asInput(screen.getByLabelText('Taller'))
    const suggestions = document.getElementById(workshop.getAttribute('list') ?? '')
    expect(suggestions?.querySelector('option')?.getAttribute('value')).toBe('Taller Rodríguez')

    fill('Costo total (Bs)', '350')
    fill('Taller', 'Mecánica Sur')
    save()
    await taskCardOnDetail(/Cambio de aceite/)
    expect(stored().services).toContainEqual(expect.objectContaining({ workshop: 'Mecánica Sur' }))
  })

  it('says so when the vehicle does not exist', () => {
    renderForm('/vehicles/unknown/services/new')

    expect(screen.getByText('No encontramos este vehículo')).toBeTruthy()
  })
})
