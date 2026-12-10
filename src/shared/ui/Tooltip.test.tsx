import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Tooltip } from './Tooltip.tsx'

function renderCloseButton() {
  const handleClick = vi.fn()
  render(
    <Tooltip label="Cerrar aviso">
      <button type="button" onClick={handleClick}>
        <span aria-hidden="true">✕</span>
        <span className="sr-only">Cerrar aviso</span>
      </button>
    </Tooltip>,
  )
  return { button: screen.getByRole('button', { name: 'Cerrar aviso' }), handleClick }
}

// The tooltip is the visible copy of the name, hidden from screen readers.
function tooltip(): HTMLElement | null {
  return screen.queryByText('Cerrar aviso', { selector: '[aria-hidden="true"]' })
}

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('tooltip of an icon-only button', () => {
  it('shows the description after resting the mouse on the icon, and hides it when the mouse leaves', () => {
    const { button } = renderCloseButton()

    fireEvent.pointerEnter(button, { pointerType: 'mouse' })
    wait(100)
    expect(tooltip()).toBeNull()
    wait(300)
    expect(tooltip()).not.toBeNull()

    fireEvent.pointerLeave(button, { pointerType: 'mouse' })
    expect(tooltip()).toBeNull()
  })

  it('shows the description with the keyboard focus and hides it with Esc', () => {
    const { button } = renderCloseButton()

    act(() => button.focus())
    expect(tooltip()).not.toBeNull()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(tooltip()).toBeNull()
  })

  it('shows the description on a long press without running the action', () => {
    const { button, handleClick } = renderCloseButton()

    fireEvent.pointerDown(button, { pointerType: 'touch' })
    wait(500)
    expect(tooltip()).not.toBeNull()

    fireEvent.pointerUp(button, { pointerType: 'touch' })
    fireEvent.click(button)

    expect(tooltip()).toBeNull()
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('runs the action on a short tap without showing the description', () => {
    const { button, handleClick } = renderCloseButton()

    fireEvent.pointerDown(button, { pointerType: 'touch' })
    wait(100)
    fireEvent.pointerUp(button, { pointerType: 'touch' })
    fireEvent.click(button)
    wait(500)

    expect(handleClick).toHaveBeenCalledOnce()
    expect(tooltip()).toBeNull()
  })
})
