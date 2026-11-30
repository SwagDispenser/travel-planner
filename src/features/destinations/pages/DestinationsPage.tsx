import { Link, useSearchParams } from 'react-router'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { PageHeading } from '../../../shared/ui/PageHeading'
import { Pagination } from '../../../shared/ui/Pagination'
import { SaveDestinationButton } from '../../saved/components/SaveDestinationButton'
import { AddToItineraryLink } from '../../itinerary/components/AddToItineraryLink'
import { DestinationCard } from '../components/DestinationCard'
import { DestinationSearchForm } from '../components/DestinationSearchForm'
import { useDestinationSearch } from '../hooks/useDestinationSearch'
import { PAGE_SIZE, readSearchParams, sortDestinations } from '../model/search'

export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { query, sort, page, isValid, error } = readSearchParams(searchParams)
  const search = useDestinationSearch(query)
  const destinations = sortDestinations(search.data ?? [], sort)
  const pageCount = Math.ceil(destinations.length / PAGE_SIZE)
  const visibleDestinations = destinations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function changeParams(changes: Record<string, string>) {
    const nextParams = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) nextParams.set(key, value)
    setSearchParams(nextParams)
  }

  return (
    <>
      <PageHeading title="Напрямки" description="Знайдіть місто для вашої наступної подорожі." />
      <DestinationSearchForm
        key={query}
        query={query}
        onSearch={(query) => changeParams({ q: query, page: '1' })}
      />

      {!query && (
        <EmptyState title="Куди хочете поїхати?" description="Введіть назву міста або почніть з одного із прикладів.">
          <div className="destinations__examples">
            {['Київ', 'Paris', 'Berlin'].map((name) => (
              <Link key={name} to={`?${new URLSearchParams({ q: name })}`}>{name}</Link>
            ))}
          </div>
        </EmptyState>
      )}
      {error && <p className="notice notice--error" role="alert">Некоректний пошуковий запит в адресі. {error}</p>}

      {isValid && (
        <section className="destinations" aria-label="Результати пошуку" aria-busy={search.isFetching}>
          <p className="destinations__note">
            API повертає до 100 збігів. Показуємо населені пункти; сортування та сторінки працюють у межах цієї вибірки.
          </p>
          {search.isPaused && <p className="notice" role="status">Ви офлайн. Пошук продовжиться після відновлення з’єднання.</p>}
          {search.isPending && !search.isPaused && <p className="notice" role="status">Шукаємо міста…</p>}
          {search.isFetching && !search.isPending && <p className="notice" role="status">Оновлюємо результати…</p>}
          {search.isError && (
            <ErrorState message={search.error.message} onRetry={() => void search.refetch()} isRetrying={search.isFetching} />
          )}
          {search.data && destinations.length === 0 && (
            <EmptyState title="Міст не знайдено" description="Спробуйте іншу назву, латинське написання або довший пошуковий запит." />
          )}
          {destinations.length > 0 && (
            <>
              <div className="destinations__toolbar">
                <p className="destinations__count" role="status">Знайдено міст: {destinations.length}</p>
                <label className="destinations__sort">
                  Сортування
                  <select value={sort} onChange={(event) => changeParams({ sort: event.target.value, page: '1' })}>
                    <option value="relevance">За відповідністю</option>
                    <option value="name">За назвою (А–Я)</option>
                    <option value="population">За населенням (від більшого)</option>
                  </select>
                </label>
              </div>
              {page > pageCount ? (
                <EmptyState title="Такої сторінки немає" description="Перейдіть на першу сторінку результатів.">
                  <button className="button" type="button" onClick={() => changeParams({ page: '1' })}>Перша сторінка</button>
                </EmptyState>
              ) : (
                <>
                  <div className="destinations__grid">
                    {visibleDestinations.map((destination) => (
                      <DestinationCard key={destination.id} destination={destination} search={searchParams.toString()}>
                        <SaveDestinationButton id={destination.id} name={destination.name} />
                        <AddToItineraryLink id={destination.id} name={destination.name} />
                      </DestinationCard>
                    ))}
                  </div>
                  <Pagination page={page} pageCount={pageCount} onPageChange={(page) => changeParams({ page: String(page) })} />
                </>
              )}
            </>
          )}
        </section>
      )}
      {query && <p><Link to="/destinations">Очистити пошук</Link></p>}
    </>
  )
}
