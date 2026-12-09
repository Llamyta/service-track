import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog.tsx'

function renderDialog(isOpen = true) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      isOpen={isOpen}
      title="¿Eliminar este vehículo?"
      description="También se elimina su historial de mantenimientos."
      confirmLabel="Eliminar"
      isDestructive
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  )
  return { onConfirm, onCancel }
}

describe('ConfirmDialog', () => {
  it('asks for confirmation with its title and explanation', () => {
    renderDialog()

    const dialog = screen.getByRole('dialog', { name: '¿Eliminar este vehículo?' })
    expect(dialog.textContent).toContain('También se elimina su historial')
  })

  it('confirms only when the user chooses the action', () => {
    const { onConfirm, onCancel } = renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('cancels with its button or with Esc', () => {
    const { onCancel } = renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    // Esc on a modal <dialog> fires `cancel`.
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('stays hidden while it is not open', () => {
    renderDialog(false)

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
