import type { HistorySummary as Summary } from '../../domain/types.ts'
import { formatBs, formatDate, formatInteger } from '../../shared/format.ts'
import { Card } from '../../shared/ui/index.ts'

type HistorySummaryProps = {
  summary: Summary
}

/** Total spent, visits and last visit (RF-15). */
export function HistorySummary({ summary }: HistorySummaryProps) {
  const items = [
    { label: 'Total gastado', value: formatBs(summary.totalCents) },
    { label: 'Visitas al taller', value: formatInteger(summary.visitCount) },
    {
      label: 'Última visita',
      value: summary.lastVisitDate ? formatDate(summary.lastVisitDate) : 'Sin visitas',
    },
  ]

  return (
    <Card>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-0.5 first:col-span-2 sm:first:col-span-1">
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
