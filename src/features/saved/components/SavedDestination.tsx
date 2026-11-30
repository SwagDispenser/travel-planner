import { DestinationCard } from '../../destinations/components/DestinationCard'
import { useDestination } from '../../destinations/hooks/useDestination'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { SaveDestinationButton } from './SaveDestinationButton'
import { AddToItineraryLink } from '../../itinerary/components/AddToItineraryLink'

export function SavedDestination({ id }: { id: number }) {
  const destination = useDestination(id)
  const city = destination.data

  if (city) {
    return (
      <DestinationCard destination={city} search="from=saved">
        {destination.isPaused && <p role="status">Ви офлайн. Показано раніше завантажені дані.</p>}
        {destination.isFetching && <p role="status">Оновлюємо дані міста…</p>}
        {destination.isError && <ErrorState message={destination.error.message} onRetry={() => void destination.refetch()} isRetrying={destination.isFetching} />}
        <SaveDestinationButton id={id} name={city.name} />
        <AddToItineraryLink id={id} name={city.name} />
      </DestinationCard>
    )
  }

  return (
    <section className="saved__unavailable">
      <h2 className="saved__title">Місце #{id}</h2>
      {destination.isPaused && <p role="status">Ви офлайн. Дані завантажаться після відновлення з’єднання.</p>}
      {destination.isPending && !destination.isPaused && <p role="status">Завантажуємо місто…</p>}
      {destination.isError && <ErrorState message={destination.error.message} onRetry={() => void destination.refetch()} isRetrying={destination.isFetching} />}
      {city === null && <p>Це місто більше недоступне в джерелі даних. Його можна видалити зі списку.</p>}
      <SaveDestinationButton id={id} name={`місце #${id}`} />
    </section>
  )
}
