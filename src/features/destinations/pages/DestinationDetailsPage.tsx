import { Link, useLocation, useParams } from 'react-router'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { PageHeading } from '../../../shared/ui/PageHeading'
import { WeatherForecast } from '../../weather/components/WeatherForecast'
import { useDestination } from '../hooks/useDestination'
import { parseDestinationId } from '../model/destination-id'

export function DestinationDetailsPage() {
  const { destinationId } = useParams()
  const { search } = useLocation()
  const id = parseDestinationId(destinationId)
  const destination = useDestination(id)
  const city = destination.data
  const isNotFound = id === null || city === null

  return (
    <>
      <p><Link to={{ pathname: '/destinations', search }}>До результатів пошуку</Link></p>
      <PageHeading
        title={isNotFound ? 'Місто не знайдено' : city?.name ?? 'Деталі міста'}
        description={isNotFound
          ? 'Перевірте адресу або виберіть інше місто в пошуку.'
          : city ? [city.country, city.region].filter(Boolean).join(' · ') : undefined}
      />
      {id !== null && (
        <>
          {destination.isPaused && <p className="notice" role="status">Ви офлайн. Дані завантажаться після відновлення з’єднання.</p>}
          {destination.isPending && !destination.isPaused && <p className="notice" role="status">Завантажуємо місто…</p>}
          {destination.isFetching && !destination.isPending && <p className="notice" role="status">Оновлюємо дані міста…</p>}
          {destination.isError && <ErrorState message={destination.error.message} onRetry={() => void destination.refetch()} isRetrying={destination.isFetching} />}
          {city && (
            <>
              <section className="destination-details" aria-labelledby="city-info-heading">
                <h2 className="destination-details__title" id="city-info-heading">Про місто</h2>
                <dl className="destination-details__facts">
                  <div><dt>Країна</dt><dd>{city.country ?? 'Немає даних'}</dd></div>
                  <div><dt>Регіон</dt><dd>{city.region ?? 'Немає даних'}</dd></div>
                  <div><dt>Населення</dt><dd>{city.population === null ? 'Немає даних' : city.population.toLocaleString('uk-UA')}</dd></div>
                  <div><dt>Часовий пояс</dt><dd>{city.timezone ?? 'Немає даних'}</dd></div>
                  <div><dt>Широта</dt><dd>{city.latitude.toLocaleString('uk-UA', { maximumFractionDigits: 5 })}</dd></div>
                  <div><dt>Довгота</dt><dd>{city.longitude.toLocaleString('uk-UA', { maximumFractionDigits: 5 })}</dd></div>
                </dl>
              </section>
              <WeatherForecast latitude={city.latitude} longitude={city.longitude} />
            </>
          )}
        </>
      )}
    </>
  )
}
