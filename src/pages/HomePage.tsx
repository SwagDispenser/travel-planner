import { Link } from 'react-router'
import { PageHeading } from '../shared/ui/PageHeading'

export function HomePage() {
  return (
    <>
      <PageHeading
        title="Сплануйте свою подорож"
        description="Знайдіть цікаве місто, перегляньте погоду та складіть власний маршрут."
      />
      <section className="home">
        <h2 className="home__title">З чого почати?</h2>
        <ol className="home__steps">
          <li>Знайдіть місто у розділі «Напрямки».</li>
          <li>Перегляньте деталі та збережіть місця, які сподобалися.</li>
          <li>Додайте зупинки, дати та нотатки до свого маршруту.</li>
        </ol>
        <Link className="button" to="/destinations">Перейти до напрямків</Link>
      </section>
    </>
  )
}
