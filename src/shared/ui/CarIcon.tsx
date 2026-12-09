type CarIconProps = {
  className?: string
}

export function CarIcon({ className }: CarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 17H4a1 1 0 0 1-1-1v-3.2l1.9-5.1a2 2 0 0 1 1.9-1.3h10.4a2 2 0 0 1 1.9 1.3l1.9 5.1V16a1 1 0 0 1-1 1h-1" />
      <path d="M9.5 17h5" />
      <path d="M3.5 12.5h17" />
      <circle cx="7.5" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
    </svg>
  )
}
