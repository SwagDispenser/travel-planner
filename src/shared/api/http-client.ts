export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    const message = status === 429
      ? 'Забагато запитів. Зачекайте трохи та спробуйте ще раз.'
      : 'Не вдалося отримати дані із сервера. Спробуйте ще раз.'
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

export async function getJson(url: URL, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(15_000)
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout

  let response: Response
  try {
    response = await fetch(url, { signal: requestSignal })
  } catch (error) {
    // Preserve cancellation so TanStack Query can discard an obsolete request.
    if (signal?.aborted) throw error
    if (timeout.aborted) {
      throw new Error('Сервер не відповідає. Спробуйте ще раз.')
    }
    throw new Error('Немає зв’язку із сервером. Перевірте інтернет і повторіть запит.')
  }

  if (!response.ok) throw new HttpError(response.status)

  try {
    return await response.json()
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Сервер повернув некоректні дані. Спробуйте ще раз.')
  }
}
