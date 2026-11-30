import { Link, useNavigate } from 'react-router'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageHeading } from '../../../shared/ui/PageHeading'
import { StopCard } from '../components/StopCard'
import { useItineraryStore } from '../model/itinerary-store'
import { useItineraryMutation } from '../hooks/useItineraryMutation'

export function ItineraryPage() {
  const stops = useItineraryStore((state) => state.stops)
  const deleteId = useItineraryStore((state) => state.deleteId)
  const requestDelete = useItineraryStore((state) => state.requestDelete)
  const mutation = useItineraryMutation()
  const navigate = useNavigate()
  const deleteTarget = stops.find((stop) => stop.id === deleteId)

  return (
    <>
      <PageHeading title="Мій маршрут" description="Зупинки, дати та нотатки до подорожі." />
      {stops.length === 0 ? (
        <EmptyState title="Маршрут ще не створено" description="Виберіть місто й натисніть «Додати до маршруту», щоб спланувати першу зупинку.">
          <div className="itinerary__actions">
            <Link className="button" to="/destinations">Знайти місто</Link>
            <Link className="button button--secondary" to="/saved">Збережені місця</Link>
          </div>
        </EmptyState>
      ) : (
        <>
          <div className="itinerary__toolbar">
            <p>Зупинок: {stops.length}. Порядок маршруту можна змінювати.</p>
            <Link className="button" to="/destinations">Додати місто</Link>
          </div>
          {deleteTarget && (
            <section className="itinerary__confirmation" aria-label="Підтвердження видалення">
              <p>Видалити зупинку «{deleteTarget.title}»?</p>
              <div className="itinerary__actions">
                <button className="button" type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ type: 'remove', id: deleteTarget.id })}>{mutation.isPending ? 'Видаляємо…' : 'Так, видалити'}</button>
                <button className="button button--secondary" type="button" disabled={mutation.isPending} onClick={() => { requestDelete(null); mutation.reset() }}>Залишити зупинку</button>
              </div>
            </section>
          )}
          {mutation.isPending && <p role="status">Застосовуємо зміни…</p>}
          {mutation.isError && (
            <div className="notice notice--error" role="alert">
              <p>{mutation.error.message}</p>
              <button className="button" type="button" onClick={() => { if (mutation.variables) mutation.mutate(mutation.variables) }}>Повторити операцію</button>
            </div>
          )}
          <ol className="itinerary__list">
            {stops.map((stop, index) => (
              <li key={stop.id}>
                <StopCard
                  stop={stop} index={index} count={stops.length} isPending={mutation.isPending}
                  onEdit={() => navigate(`/itinerary/${stop.id}/edit`)}
                  onDelete={() => { mutation.reset(); requestDelete(stop.id) }}
                  onMove={(direction) => { requestDelete(null); mutation.mutate({ type: 'move', id: stop.id, direction }) }}
                />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  )
}
