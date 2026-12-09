import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { StoreProvider } from '../state/index.ts'
import { routes } from './routes.tsx'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>,
  )
}

describe('mobile navigation drawer', () => {
  it('opens the menu and goes to the chosen section', () => {
    renderAt('/')

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const drawer = screen.getByRole('dialog', { name: 'Menú' })
    fireEvent.click(within(drawer).getByRole('link', { name: 'Notificaciones' }))

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Notificaciones',
    )
    expect(screen.queryByRole('dialog', { name: 'Menú' })).toBeNull()
  })

  it('closes the menu with its close button', () => {
    renderAt('/')

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar menú' }))

    expect(screen.queryByRole('dialog', { name: 'Menú' })).toBeNull()
  })
})
