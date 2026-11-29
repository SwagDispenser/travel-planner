import { Link, NavLink, Outlet } from 'react-router'

const navigation = [
  { to: '/', label: 'Головна' },
  { to: '/destinations', label: 'Напрямки' },
  { to: '/saved', label: 'Збережені місця' },
  { to: '/itinerary', label: 'Мій маршрут' },
]

export function AppLayout() {
  return (
    <div className="app">
      <a className="app__skip-link" href="#main">Перейти до вмісту</a>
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
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="app__main" id="main" tabIndex={-1}><Outlet /></main>
      <footer className="footer">
        <p>Travel Planner · Навчальний проєкт з React</p>
        <p>Дані: <a href="https://open-meteo.com/">Open-Meteo</a> та <a href="https://www.geonames.org/">GeoNames</a></p>
      </footer>
    </div>
  )
}
