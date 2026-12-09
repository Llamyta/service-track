import type { ReactNode } from 'react'

type PageTitleProps = {
  children: ReactNode
}

export function PageTitle({ children }: PageTitleProps) {
  return <h1 className="text-display font-semibold text-balance break-words">{children}</h1>
}
