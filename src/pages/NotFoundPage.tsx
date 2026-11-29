import { Link } from 'react-router'
import { PageHeading } from '../shared/ui/PageHeading'

export function NotFoundPage() {
  return (
    <>
      <PageHeading title="Сторінку не знайдено" description="Перевірте адресу або перейдіть на головну сторінку." />
      <Link className="button" to="/">На головну</Link>
    </>
  )
}
