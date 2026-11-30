import { PageHeading } from '../shared/ui/PageHeading'

export function RouteErrorPage() {
  return (
    <main className="app__main">
      <PageHeading title="Не вдалося відкрити сторінку" description="Перевірте з’єднання та оновіть сторінку, щоб спробувати ще раз." />
      <p><button className="button" type="button" onClick={() => window.location.reload()}>Повторити спробу</button></p>
      <a href={import.meta.env.BASE_URL}>На головну</a>
    </main>
  )
}
