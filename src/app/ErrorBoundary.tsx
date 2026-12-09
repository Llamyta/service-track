import { Link } from 'react-router'
import {
  PageTitle,
  primaryButtonClasses,
  secondaryButtonClasses,
} from '../shared/ui/index.ts'

// Rendered by React Router as `errorElement` when a route throws while
// rendering, so the user never sees a blank screen.
export function ErrorBoundary() {
  function handleReload() {
    window.location.reload()
  }

  return (
    <section className="max-w-xl">
      <PageTitle>No se pudo mostrar esta página</PageTitle>
      <p className="mt-2 text-muted">
        Ocurrió un error inesperado. Tus datos guardados no se perdieron.
        Recarga la página para intentarlo de nuevo o vuelve a tus vehículos.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleReload}
          className={primaryButtonClasses}
        >
          Recargar página
        </button>
        <Link to="/" className={secondaryButtonClasses}>
          Ir a Mis vehículos
        </Link>
      </div>
    </section>
  )
}
