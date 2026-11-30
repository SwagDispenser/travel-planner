import { Link } from 'react-router'

export function AddToItineraryLink({ id, name }: { id: number; name: string }) {
  return <Link className="button" to={`/itinerary/new?destination=${id}`} aria-label={`Додати ${name} до маршруту`}>Додати до маршруту</Link>
}
