import { fireEvent, render, screen, within } from '@testing-library/react'
import { Outlet, RouterProvider, createMemoryRouter, useLocation, useParams } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ServiceRecord, UserData, Vehicle } from '../../domain/types.ts'
import { StoreProvider } from '../../state/index.ts'
import { readNavigationNotice } from '../../shared/navigationNotice.ts'
import { VehicleFormPage } from './VehicleFormPage.tsx'

const STORAGE_KEY = 'service-track:data'

const hilux: Vehicle = {
  id: 'hilux',
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  initialKm: 40000,
  currentKm: 44600,
  createdAt: '2026-01-10',
  disabledTaskIds: [],
}

const oilRecord: ServiceRecord = {
  id: 'visit',
  vehicleId: 'hilux',
  date: '2026-10-15',
  km: 42000,
  costCents: 65000,
  workshop: 'Taller Rodríguez',
  taskIds: ['oil'],
  customTasks: [],
}

type StubProps = {
  name: string
}

function Stub({ name }: StubProps) {
  const { id } = useParams()
  return <p>{id ? `${name} ${id}` : name}</p>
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

function renderEdit(data: UserData, vehicleId = 'hilux') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  const router = createMemoryRouter(
    [
      {
        element: <NoticeLayout />,
        children: [
          { path: '/', element: <Stub name="Mis vehículos" /> },
          { path: '/vehicles/:id', element: <Stub name="Detalle de" /> },
          { path: '/vehicles/:id/edit', element: <VehicleFormPage /> },
        ],
      },
    ],
    { initialEntries: [`/vehicles/${vehicleId}/edit`] },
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

function inputNamed(label: string): HTMLInputElement {
  const element = screen.getByLabelText(label)
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`${label} is not an input`)
  }
  return element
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

describe('edit a vehicle', () => {
  it('saves the changes and the tasks turned off, then opens the detail and confirms it', async () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [] })

    fireEvent.change(screen.getByLabelText('Nombre del vehículo'), { target: { value: 'La roja' } })
    fireEvent.click(screen.getByRole('checkbox', { name: /Bujías/ }))
    save()

    expect(await screen.findByText('Detalle de hilux')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Vehículo actualizado')
    expect(stored().vehicles[0]).toMatchObject({
      nickname: 'La roja',
      disabledTaskIds: ['sparkPlugs'],
    })
  })

  it('lets the user correct the km at registration while there are no records', async () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [] })

    fireEvent.change(screen.getByLabelText('Km al registrar en la app'), {
      target: { value: '41.000' },
    })
    save()

    await screen.findByText('Detalle de hilux')
    expect(stored().vehicles[0].initialKm).toBe(41000)
  })

  it('locks the km at registration once the vehicle has records', () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [oilRecord] })

    expect(inputNamed('Km al registrar en la app').disabled).toBe(true)
    expect(
      screen.getByText('No se puede cambiar porque el vehículo ya tiene mantenimientos registrados.'),
    ).toBeTruthy()
  })

  it('applies the same km rules as the detail: never below the last record', async () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [oilRecord] })

    fireEvent.change(screen.getByLabelText('Km actual'), { target: { value: '41000' } })
    save()

    expect(
      await screen.findByText('No puede ser menor que el km del último mantenimiento registrado'),
    ).toBeTruthy()
    expect(stored().vehicles[0].currentKm).toBe(44600)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('asks to choose another model when the saved one left the catalog', async () => {
    renderEdit({
      version: 1,
      vehicles: [{ ...hilux, brandId: 'lada', modelId: 'niva' }],
      services: [],
    })

    expect(screen.getByText(/ya no está en el catálogo/)).toBeTruthy()
    save()

    expect(await screen.findByText('Elige la marca', { selector: 'p' })).toBeTruthy()
  })

  it('says so when the vehicle does not exist', () => {
    renderEdit({ version: 1, vehicles: [], services: [] }, 'unknown')

    expect(screen.getByText('No encontramos este vehículo')).toBeTruthy()
  })
})

describe('delete a vehicle', () => {
  it('asks for confirmation; cancelling deletes nothing', () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [oilRecord] })

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar vehículo' }))
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar este vehículo?' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(stored().vehicles).toHaveLength(1)
  })

  it('deletes the vehicle and its history after confirming, and says so', async () => {
    renderEdit({ version: 1, vehicles: [hilux], services: [oilRecord] })

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar vehículo' }))
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar este vehículo?' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Mis vehículos')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Vehículo eliminado')
    expect(stored()).toMatchObject({ vehicles: [], services: [] })
  })
})
