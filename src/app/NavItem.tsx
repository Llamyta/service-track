import type { ReactNode } from 'react'
import { Link } from 'react-router'

type NavItemProps = {
  to: string
  label: string
  icon: ReactNode
  isActive: boolean
  badge?: ReactNode
  onNavigate?: () => void
}

export function NavItem({
  to,
  label,
  icon,
  isActive,
  badge,
  onNavigate,
}: NavItemProps) {
  const stateClasses = isActive
    ? 'bg-primary-soft text-primary'
    : 'text-muted hover:text-ink'

  return (
    <li>
      <Link
        to={to}
        onClick={onNavigate}
        aria-current={isActive ? 'page' : undefined}
        className={`flex min-h-11 min-w-11 items-center gap-2 rounded-control px-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${stateClasses}`}
      >
        {icon}
        <span>{label}</span>
        {badge}
      </Link>
    </li>
  )
}
