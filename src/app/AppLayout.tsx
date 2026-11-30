import { Link, NavLink, Outlet } from 'react-router'
import { Notification } from '../shared/ui/Notification'
import { useSavedStore } from '../features/saved/hooks/useSavedStore'
import { useItineraryStore } from '../features/itinerary/model/itinerary-store'

const navigation = [
  { to: '/', label: 'Головна' },
  { to: '/destinations', label: 'Напрямки' },
  { to: '/saved', label: 'Збережені місця' },
  { to: '/itinerary', label: 'Мій маршрут' },
]

export function AppLayout() {
  const savedCount = useSavedStore((state) => state.ids.length)
  const stopCount = useItineraryStore((state) => state.stops.length)

  return (
    <div className="app">
      <a className="app__skip-link" href="#main" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main')?.focus()
      }}>Перейти до вмісту</a>
      <header className="header">
        <div className="header__inner">
          <Link className="header__brand" to="/">Travel Planner</Link>
          <nav className="header__nav" aria-label="Основна навігація">
            {navigation.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `header__link${isActive ? ' header__link--active' : ''}`
                }
              >
                {label}{to === '/saved' ? ` (${savedCount})` : to === '/itinerary' ? ` (${stopCount})` : ''}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="app__main" id="main" tabIndex={-1}>
        <Notification />
        <Outlet />
      </main>
      <footer className="footer">
        <p>Travel Planner · Навчальний проєкт з React</p>
        <p>Дані: <a href="https://open-meteo.com/">Open-Meteo</a> та <a href="https://www.geonames.org/">GeoNames</a></p>
      </footer>
    </div>
  )
}
