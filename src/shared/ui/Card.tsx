import type { ReactNode } from 'react'
import type { TaskStatus } from '../../domain/types.ts'
import { STATUS_STYLES } from './statusStyles.ts'

type CardProps = {
  children: ReactNode
  /** Draws the status side bar; the card must also show a StatusBadge with its text. */
  status?: TaskStatus
  className?: string
}

/** White card on the app background, no border, very soft shadow. */
export function Card({ children, status, className = '' }: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-card bg-surface p-4 shadow-card ${status ? 'pl-5' : ''} ${className}`}
    >
      {status && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1.5 ${STATUS_STYLES[status].barClass}`}
        />
      )}
      {children}
    </div>
  )
}
