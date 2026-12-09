import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VehicleFormValues } from '../domain/types.ts'
import { STORAGE_KEY } from '../storage/storage.ts'
import { StoreProvider } from './StoreProvider.tsx'
import { useHeaderAlertCount } from './useNotifications.ts'
import { useStore } from './useStore.ts'

const hiluxValues: VehicleFormValues = {
  brandId: 'toyota',
  modelId: 'hilux',
  year: 2020,
  nickname: 'La camioneta',
  plate: '',
  currentKm: 44600,
}

/** Shows what the store holds and offers the actions as buttons, like a screen would. */
function StoreProbe() {
  const store = useStore()
  const alertCount = useHeaderAlertCount()
  const vehicle = store.vehicles[0]
  return (
    <div>
      <p>Vehículos: {store.vehicles.length}</p>
      <p>Hoy: {store.today}</p>
      <p>Avisos: {alertCount}</p>
      <p>Error: {store.saveError ?? 'ninguno'}</p>
      <button type="button" onClick={() => store.addVehicle(hiluxValues)}>
        Agregar
      </button>
      {vehicle && (
        <button
          type="button"
          onClick={() =>
            store.addService(vehicle.id, {
              date: '2026-12-01',
              km: 44600,
              costCents: 35000,
              workshop: 'Taller Rodríguez',
              taskIds: ['oil'],
              customTasks: [],
              notes: '',
            })
          }
        >
          Registrar
        </button>
      )}
    </div>
  )
}

function renderStore() {
  return render(
    <StoreProvider>
      <StoreProbe />
    </StoreProvider>,
  )
}

beforeEach(() => {
  // A fixed "today": the date of the example in docs/requirements.md.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8, 10, 0))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('StoreProvider', () => {
  it('passes today as a local calendar date', () => {
    renderStore()

    expect(screen.getByText('Hoy: 2026-12-08')).toBeTruthy()
  })

  it('keeps the vehicles after reloading the page', () => {
    const { unmount } = renderStore()
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }))
    expect(screen.getByText('Vehículos: 1')).toBeTruthy()

    unmount()
    renderStore()

    expect(screen.getByText('Vehículos: 1')).toBeTruthy()
    expect(localStorage.getItem(STORAGE_KEY)).toContain('La camioneta')
  })

  it('keeps the change on screen and reports it when the storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    renderStore()

    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(screen.getByText('Vehículos: 1')).toBeTruthy()
    expect(screen.getByText('Error: quota')).toBeTruthy()
  })

  it('updates the header counter when the data changes', () => {
    renderStore()
    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }))
    // Added at 44,600 km: the first oil change is due at 45,000, 400 km away.
    expect(screen.getByText('Avisos: 1')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }))

    expect(screen.getByText('Avisos: 0')).toBeTruthy()
  })
})
