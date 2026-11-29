type ErrorStateProps = {
  message: string
  onRetry: () => void
  isRetrying?: boolean
}

export function ErrorState({ message, onRetry, isRetrying = false }: ErrorStateProps) {
  return (
    <section className="error-state" role="alert">
      <h2 className="error-state__title">Не вдалося завантажити дані</h2>
      <p>{message}</p>
      <button className="button" type="button" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Повторюємо запит…' : 'Повторити спробу'}
      </button>
    </section>
  )
}
