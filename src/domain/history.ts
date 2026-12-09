import type { HistorySummary, ServiceRecord } from './types.ts'

// A vehicle's history (RF-14, RF-15): its records, newest first, and a summary.

/** Newest first; on the same date, the higher km first, as in RF-07. */
function compareByRecency(a: ServiceRecord, b: ServiceRecord): number {
  // YYYY-MM-DD strings sort in calendar order.
  if (a.date !== b.date) {
    return a.date < b.date ? 1 : -1
  }
  return b.km - a.km
}

/** The vehicle's records from the most recent to the oldest. Returns a new list. */
export function sortServicesByRecency(
  services: ServiceRecord[],
  vehicleId: string,
): ServiceRecord[] {
  return services.filter((service) => service.vehicleId === vehicleId).sort(compareByRecency)
}

/**
 * Total spent, number of visits and date of the last one. The total adds
 * cents, which are whole numbers, so it never drifts like decimals would.
 */
export function summarizeHistory(services: ServiceRecord[], vehicleId: string): HistorySummary {
  const records = sortServicesByRecency(services, vehicleId)
  const summary: HistorySummary = {
    totalCents: records.reduce((total, service) => total + service.costCents, 0),
    visitCount: records.length,
  }
  if (records.length > 0) {
    summary.lastVisitDate = records[0].date
  }
  return summary
}

/**
 * Workshops already entered, for suggestions (RF-13): once each, ignoring
 * upper and lower case, most recently used first. A name keeps the spelling
 * of its latest record.
 */
export function listWorkshops(services: ServiceRecord[]): string[] {
  const workshops = new Map<string, string>()
  for (const service of [...services].sort(compareByRecency)) {
    const name = service.workshop.trim()
    const key = name.toLocaleLowerCase('es')
    if (name !== '' && !workshops.has(key)) {
      workshops.set(key, name)
    }
  }
  return [...workshops.values()]
}
