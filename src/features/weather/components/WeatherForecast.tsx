import { EmptyState } from '../../../shared/ui/EmptyState'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { useForecast } from '../hooks/useForecast'
import type { Coordinates } from '../model/forecast'

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})

function formatTemperature(value: number | null) {
  if (value === null) return 'Немає даних'
  const normalized = value === 0 ? 0 : value
  return `${normalized.toLocaleString('uk-UA', { maximumFractionDigits: 1 })} °C`
}

export function WeatherForecast(coordinates: Coordinates) {
  const forecast = useForecast(coordinates)

  return (
    <section className="weather" aria-labelledby="weather-heading" aria-busy={forecast.isFetching}>
      <h2 className="weather__title" id="weather-heading">Прогноз на 7 днів</h2>
      {forecast.isPaused && <p className="notice" role="status">Ви офлайн. Прогноз завантажиться після відновлення з’єднання.</p>}
      {forecast.isPending && !forecast.isPaused && <p className="notice" role="status">Завантажуємо прогноз…</p>}
      {forecast.isFetching && !forecast.isPending && <p className="notice" role="status">Оновлюємо прогноз…</p>}
      {forecast.isError && <ErrorState message={forecast.error.message} onRetry={() => void forecast.refetch()} isRetrying={forecast.isFetching} />}
      {forecast.data && (
        <>
          <p className="weather__note">Дати за місцевим часом: {forecast.data.timezone}. Прогноз стосується найближчих днів.</p>
          {forecast.data.days.length === 0 ? (
            <EmptyState title="Прогноз поки відсутній" description="Сервер не надав прогноз для цього місця.">
              <button className="button" type="button" disabled={forecast.isFetching} onClick={() => void forecast.refetch()}>Оновити прогноз</button>
            </EmptyState>
          ) : (
            <ul className="weather__days">
              {forecast.data.days.map((day) => (
                <li className="weather__day" key={day.date}>
                  <h3 className="weather__date"><time dateTime={day.date}>{dateFormatter.format(new Date(`${day.date}T12:00:00Z`))}</time></h3>
                  <p className="weather__condition">{day.condition}</p>
                  <dl className="weather__facts">
                    <div><dt>Мінімум</dt><dd>{formatTemperature(day.temperatureMin)}</dd></div>
                    <div><dt>Максимум</dt><dd>{formatTemperature(day.temperatureMax)}</dd></div>
                    <div><dt>Ймовірність опадів</dt><dd>{day.precipitationProbability === null ? 'Немає даних' : `${day.precipitationProbability} %`}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
