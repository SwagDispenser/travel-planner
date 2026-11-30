import { Link } from 'react-router'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageHeading } from '../../../shared/ui/PageHeading'
import { SavedDestination } from '../components/SavedDestination'
import { useSavedStore } from '../hooks/useSavedStore'

export function SavedPage() {
  const ids = useSavedStore((state) => state.ids)

  return (
    <>
      <PageHeading title="Збережені місця" description="Напрямки, до яких хочеться повернутися." />
      {ids.length === 0 ? (
        <EmptyState title="Збережених місць поки немає" description="Знайдіть місто й натисніть «Зберегти місце» у списку або деталях.">
          <Link className="button saved__browse" to="/destinations">Знайти напрямки</Link>
        </EmptyState>
      ) : (
        <>
          <p className="saved__summary" role="status">Збережено місць: {ids.length}. У порядку додавання.</p>
          <div className="saved__grid">{ids.map((id) => <SavedDestination key={id} id={id} />)}</div>
        </>
      )}
    </>
  )
}
