import { Link, useParams } from 'react-router'
import { sortServicesByRecency, summarizeHistory } from '../../domain/history.ts'
import { VehicleNotFound, getVehicleTitle } from '../vehicles/index.ts'
import { useStore } from '../../state/index.ts'
import { EmptyState, PageTitle, WrenchIcon, primaryButtonClasses } from '../../shared/ui/index.ts'
import { HistorySummary } from './HistorySummary.tsx'
import { ServiceRecordItem } from './ServiceRecordItem.tsx'

/** A vehicle's history: summary and records, newest first (RF-14, RF-15). */
export function VehicleHistoryPage() {
  const { id } = useParams()
  const { vehicles, services, catalog } = useStore()
  const vehicle = vehicles.find((candidate) => candidate.id === id)

  if (!vehicle) {
    return <VehicleNotFound />
  }

  const records = sortServicesByRecency(services, vehicle.id)
  const recordLink = (
    <Link
      to={`/vehicles/${vehicle.id}/services/new?from=history`}
      className={primaryButtonClasses}
    >
      Registrar mantenimiento
    </Link>
  )

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <PageTitle>Historial del vehículo</PageTitle>
          <Link
            to={`/vehicles/${vehicle.id}`}
            className="-ml-2 inline-flex min-h-11 items-center self-start rounded-control px-2 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            {getVehicleTitle(catalog, vehicle)}
          </Link>
        </div>
        {/* The empty state has its own button: one primary button per screen. */}
        {records.length > 0 && recordLink}
      </div>

      {records.length > 0 ? (
        <>
          <HistorySummary summary={summarizeHistory(services, vehicle.id)} />
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {records.map((service) => (
              <li key={service.id} className="min-w-0">
                <ServiceRecordItem service={service} catalog={catalog} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState
          icon={<WrenchIcon className="size-7" />}
          title="Todavía no hay mantenimientos"
          description="Registra el primero para llevar la cuenta de lo que se hizo, dónde y cuánto costó."
          action={recordLink}
        />
      )}
    </section>
  )
}
