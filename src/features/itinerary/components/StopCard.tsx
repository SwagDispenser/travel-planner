import { Link } from 'react-router'
import { useDestination } from '../../destinations/hooks/useDestination'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { formatStopDate } from '../model/stop'
import type { ItineraryStop } from '../model/stop'

type StopCardProps = {
  stop: ItineraryStop
  index: number
  count: number
  isPending: boolean
  onEdit: () => void
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
}

export function StopCard({ stop, index, count, isPending, onEdit, onDelete, onMove }: StopCardProps) {
  const destination = useDestination(stop.destinationId)

  return (
    <article className="stop-card">
      <p className="stop-card__position">Зупинка {index + 1}</p>
      <h2 className="stop-card__title">{stop.title}</h2>
      <p className="stop-card__city"><Link to={`/destinations/${stop.destinationId}?from=itinerary`}>{destination.data?.name ?? `Місто #${stop.destinationId}`}</Link>{destination.data?.country ? ` · ${destination.data.country}` : ''}</p>
      {destination.isPaused && <p role="status">Ви офлайн. План доступний, дані міста оновляться після відновлення з’єднання.</p>}
      {destination.isPending && !destination.isPaused && <p role="status">Завантажуємо назву міста…</p>}
      {destination.isError && <ErrorState message={destination.error.message} onRetry={() => void destination.refetch()} isRetrying={destination.isFetching} />}
      {destination.data === null && <p>Місто більше недоступне в джерелі, але ваші плани збережені.</p>}
      <p><time dateTime={stop.startDate}>{formatStopDate(stop.startDate)}</time> — <time dateTime={stop.endDate}>{formatStopDate(stop.endDate)}</time></p>
      {stop.notes && <p className="stop-card__notes">{stop.notes}</p>}
      <div className="stop-card__actions">
        <button className="button button--secondary" type="button" onClick={onEdit} disabled={isPending}>Редагувати</button>
        <button className="button button--secondary" type="button" onClick={onDelete} disabled={isPending}>Видалити</button>
        <button className="button button--secondary" type="button" onClick={() => onMove(-1)} disabled={isPending || index === 0} aria-label={`Перемістити «${stop.title}» вище`}>Вище</button>
        <button className="button button--secondary" type="button" onClick={() => onMove(1)} disabled={isPending || index === count - 1} aria-label={`Перемістити «${stop.title}» нижче`}>Нижче</button>
      </div>
    </article>
  )
}
