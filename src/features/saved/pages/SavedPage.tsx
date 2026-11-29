import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageHeading } from '../../../shared/ui/PageHeading'

export function SavedPage() {
  return (
    <>
      <PageHeading title="Збережені місця" description="Напрямки, до яких хочеться повернутися." />
      <EmptyState
        title="Збережених місць поки немає"
        description="Збереження міст буде доступне після підключення даних і локального сховища."
      />
    </>
  )
}
