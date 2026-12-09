import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StoreProvider, useStore } from '../state/index.ts'
import { SaveErrorBanner } from './SaveErrorBanner.tsx'

function AddVehicleButton() {
  const { addVehicle } = useStore()
  return (
    <button
      type="button"
      onClick={() =>
        addVehicle({
          brandId: 'toyota',
          modelId: 'hilux',
          year: 2020,
          nickname: '',
          plate: '',
          currentKm: 44600,
        })
      }
    >
      Agregar
    </button>
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SaveErrorBanner', () => {
  it('tells the user the browser storage is full and can be closed', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    render(
      <StoreProvider>
        <AddVehicleButton />
        <SaveErrorBanner />
      </StoreProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(screen.getByRole('alert').textContent).toContain(
      'No se pudo guardar: el almacenamiento del navegador está lleno',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))

    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows nothing while saving works', () => {
    render(
      <StoreProvider>
        <AddVehicleButton />
        <SaveErrorBanner />
      </StoreProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Agregar' }))

    expect(screen.queryByRole('alert')).toBeNull()
  })
})
