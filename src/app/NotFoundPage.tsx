import { Link } from 'react-router'
import { PageTitle, primaryButtonClasses } from '../shared/ui/index.ts'

export function NotFoundPage() {
  return (
    <section className="max-w-xl">
      <PageTitle>No encontramos esta página</PageTitle>
      <p className="mt-2 text-muted">
        La dirección no existe o cambió. Vuelve a tus vehículos para seguir.
      </p>
      <Link to="/" className={`mt-6 ${primaryButtonClasses}`}>
        Ir a Mis vehículos
      </Link>
    </section>
  )
}
