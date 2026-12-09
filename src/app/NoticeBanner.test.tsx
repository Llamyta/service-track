import { act, fireEvent, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StoreProvider } from '../state/index.ts'
import { routes } from './routes.tsx'

function renderWithNotice() {
  const router = createMemoryRouter(routes, {
    initialEntries: [
      { pathname: '/', state: { notice: 'Mantenimiento registrado', updatedTaskIds: [] } },
    ],
  })
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

afterEach(() => {
  vi.useRealTimers()
})

describe('NoticeBanner', () => {
  it('confirms what was saved, and can be closed', () => {
    renderWithNotice()

    expect(screen.getByText('Mantenimiento registrado')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))

    expect(screen.queryByText('Mantenimiento registrado')).toBeNull()
  })

  it('hides itself after a few seconds', () => {
    vi.useFakeTimers()
    renderWithNotice()

    act(() => {
      vi.advanceTimersByTime(5000)
    })

    expect(screen.queryByText('Mantenimiento registrado')).toBeNull()
  })
})
