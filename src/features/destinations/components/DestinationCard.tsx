import { Link } from 'react-router'
import type { ReactNode } from 'react'
import type { Destination } from '../model/destination'

type DestinationCardProps = { destination: Destination; search?: string; children?: ReactNode }

export function DestinationCard({ destination, search = '', children }: DestinationCardProps) {
  return (
    <article className="destination-card">
      <h2 className="destination-card__title">{destination.name}</h2>
      <p className="destination-card__location">
        {[destination.country, destination.region].filter(Boolean).join(' · ') || 'Розташування не вказано'}
      </p>
      <dl className="destination-card__facts">
        <div>
          <dt>Населення</dt>
          <dd>{destination.population === null ? 'Немає даних' : destination.population.toLocaleString('uk-UA')}</dd>
        </div>
        <div>
          <dt>Часовий пояс</dt>
          <dd>{destination.timezone ?? 'Немає даних'}</dd>
        </div>
      </dl>
      <Link className="destination-card__details" to={{ pathname: `/destinations/${destination.id}`, search }}>Детальніше про {destination.name}</Link>
      {children && <div className="destination-card__actions">{children}</div>}
    </article>
  )
}
