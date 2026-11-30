import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageHeading } from '../../../shared/ui/PageHeading'

export function ItineraryPage() {
  return (
    <>
      <PageHeading title="Мій маршрут" description="Зупинки, дати та нотатки до подорожі." />
      <EmptyState
        title="Маршрут ще не створено"
        description="Форму додавання і редагування зупинок реалізуємо на етапі роботи з власним маршрутом."
      />
    </>
  )
}
