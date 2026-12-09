type FieldMessagesProps = {
  hintId: string
  errorId: string
  hint?: string
  error?: string
}

/** Hint and error under a field; the error says what to fix, next to the field. */
export function FieldMessages({ hintId, errorId, hint, error }: FieldMessagesProps) {
  return (
    <>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </>
  )
}
