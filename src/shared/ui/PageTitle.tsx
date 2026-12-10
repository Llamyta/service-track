import { DocumentTitle } from './DocumentTitle.tsx'

type PageTitleProps = {
  /** Plain text, because the same words become the browser tab title. */
  children: string
}

export function PageTitle({ children }: PageTitleProps) {
  return (
    <>
      <DocumentTitle title={children} />
      <h1 className="text-display font-semibold text-balance break-words">{children}</h1>
    </>
  )
}
