import { useEffect, useId, useRef } from 'react'
import type { SyntheticEvent } from 'react'
import { Button } from './Button.tsx'

type ConfirmDialogProps = {
  isOpen: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  /** Shows the confirm button as destructive, for "Eliminar". */
  isDestructive?: boolean
  isConfirming?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Asks before a destructive action (CLAUDE.md → Formularios). A native modal
 * <dialog> traps focus, starts on its first button ("Cancelar", the safe
 * choice) and closes with Esc.
 */
export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  isDestructive = false,
  isConfirming = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  // The parent owns `isOpen`; the dialog only mirrors it.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Esc fires `cancel`; the parent decides, so the dialog never closes on its own.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault()
    onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={handleCancel}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-card bg-surface p-6 text-ink shadow-card backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-xl font-semibold text-balance">
        {title}
      </h2>
      <p id={descriptionId} className="mt-2 text-muted">
        {description}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          variant={isDestructive ? 'danger' : 'primary'}
          isLoading={isConfirming}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
