import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { PageHeading } from '../../../shared/ui/PageHeading'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { useDestination } from '../../destinations/hooks/useDestination'
import { parseDestinationId } from '../../destinations/model/destination-id'
import { StopForm } from '../components/StopForm'
import { useItineraryStore } from '../model/itinerary-store'
import { useItineraryMutation } from '../hooks/useItineraryMutation'

export function StopFormPage() {
  const { stopId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const stop = useItineraryStore((state) => state.stops.find((stop) => stop.id === stopId))
  const destinationId = stopId ? stop?.destinationId ?? null : parseDestinationId(params.get('destination') ?? undefined)
  const destination = useDestination(destinationId)
  const mutation = useItineraryMutation()
  const isMissing = Boolean(stopId && !stop) || destinationId === null
  const canShowForm = !isMissing && (Boolean(stop) || Boolean(destination.data) || mutation.isPending || mutation.isError)

  return (
    <>
      <p><Link to="/itinerary">До мого маршруту</Link></p>
      <PageHeading title={stopId ? 'Редагувати зупинку' : 'Додати зупинку'} description="Вкажіть дати та плани для вибраного міста. Поля із * обов’язкові." />
      {isMissing ? (
        <p className="notice">{stopId ? 'Зупинку не знайдено.' : 'Спочатку виберіть місто.'} <Link to="/destinations">Знайти напрямки</Link></p>
      ) : (
        <>
          {destination.isPaused && <p className="notice" role="status">Ви офлайн. Дані міста завантажаться після відновлення з’єднання.</p>}
          {destination.isPending && !destination.isPaused && <p role="status">Завантажуємо місто…</p>}
          {destination.isError && <ErrorState message={destination.error.message} onRetry={() => void destination.refetch()} isRetrying={destination.isFetching} />}
          {destination.data === null && <p className="notice">Місто більше недоступне в джерелі. <Link to="/destinations">Знайти інше місто</Link></p>}
          {canShowForm && destinationId !== null && (
            <>
              <p className="itinerary__city">Місто: <Link to={`/destinations/${destinationId}?from=itinerary`}>{destination.data?.name ?? `#${destinationId}`}</Link>{destination.data?.country ? ` · ${destination.data.country}` : ''}</p>
              <StopForm
                key={stop?.id ?? destinationId}
                initialValues={stop}
                isPending={mutation.isPending}
                error={mutation.error}
                onCancel={() => navigate('/itinerary')}
                onSubmit={(values) => mutation.mutate(stop
                  ? { type: 'update', id: stop.id, values }
                  : { type: 'create', destinationId, values },
                { onSuccess: () => navigate('/itinerary') })}
              />
            </>
          )}
        </>
      )}
    </>
  )
}
