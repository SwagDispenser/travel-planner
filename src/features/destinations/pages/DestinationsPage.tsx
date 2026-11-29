import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageHeading } from '../../../shared/ui/PageHeading'

export function DestinationsPage() {
  return (
    <>
      <PageHeading title="Напрямки" description="Міста для вашої наступної подорожі." />
      <EmptyState
        title="Пошук міст готується"
        description="На наступному етапі тут з’явиться пошук через Open-Meteo, сортування та сторінки результатів."
      />
    </>
  )
}
