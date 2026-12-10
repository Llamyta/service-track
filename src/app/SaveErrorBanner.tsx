import { useStore } from '../state/index.ts'
import type { SaveFailureReason } from '../state/index.ts'
import { CloseIcon, Tooltip } from '../shared/ui/index.ts'

// What happened and what it means for the user, without apologies
// (docs/design.md → Textos). The changes stay on screen until a reload (RNF-08).
const SAVE_ERROR_MESSAGES: Record<SaveFailureReason, string> = {
  quota:
    'No se pudo guardar: el almacenamiento del navegador está lleno. Tus cambios se ven hasta que recargues la página.',
  unavailable:
    'No se pudo guardar: el navegador no permite guardar datos. Tus cambios se ven hasta que recargues la página.',
  invalid:
    'No se pudo guardar: los datos no son válidos. Tus cambios se ven hasta que recargues la página.',
}

/** Shows that the last change could not be saved. */
export function SaveErrorBanner() {
  const { saveError, dismissSaveError } = useStore()
  if (!saveError) {
    return null
  }

  return (
    <div role="alert" className="bg-danger-soft text-danger">
      <div className="mx-auto flex max-w-content items-start gap-3 px-4 py-2">
        <p className="flex-1 py-2.5 font-medium text-pretty">{SAVE_ERROR_MESSAGES[saveError]}</p>
        <Tooltip label="Cerrar aviso" className="shrink-0">
          <button
            type="button"
            onClick={dismissSaveError}
            className="inline-flex size-11 items-center justify-center rounded-control hover:bg-surface/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            <CloseIcon className="size-5" />
            <span className="sr-only">Cerrar aviso</span>
          </button>
        </Tooltip>
      </div>
    </div>
  )
}
