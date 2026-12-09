import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon: ReactNode
  title: string
  description?: string
  /** The action the empty state invites to, usually a button (docs/design.md → Textos). */
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-surface px-6 py-10 text-center shadow-card">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon}
      </span>
      <h2 className="text-xl font-semibold text-balance">{title}</h2>
      {description && <p className="max-w-prose text-pretty text-muted">{description}</p>}
      {action && <div className="mt-2 w-full sm:w-auto">{action}</div>}
    </div>
  )
}
