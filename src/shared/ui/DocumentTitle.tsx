const APP_NAME = 'ServiceTrack'

type DocumentTitleProps = {
  title: string
}

/**
 * Sets the browser tab title of the current view (WCAG 2.4.2,
 * docs/design.md → Textos). React 19 hoists `<title>` into `<head>` and puts
 * it before the one in index.html, so it wins while the view is mounted.
 */
export function DocumentTitle({ title }: DocumentTitleProps) {
  // React needs a single string child in <title>, not several text nodes.
  return <title>{`${title} · ${APP_NAME}`}</title>
}
