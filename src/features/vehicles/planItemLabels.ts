import type { PlanItem } from '../../domain/types.ts'
import { formatKm } from '../../shared/format.ts'

function formatMonths(months: number): string {
  return months === 1 ? '1 mes' : `${months} meses`
}

/** How often a task is due, whichever comes first: "Cada 5.000 km o 6 meses". */
export function describeInterval(item: PlanItem): string {
  const parts = [
    item.everyKm !== undefined ? formatKm(item.everyKm) : undefined,
    item.everyMonths !== undefined ? formatMonths(item.everyMonths) : undefined,
  ].filter((part) => part !== undefined)
  return `Cada ${parts.join(' o ')}`
}
