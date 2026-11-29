import { createBrowserRouter } from 'react-router'
import { AppLayout } from './AppLayout'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { DestinationsPage } from '../features/destinations/pages/DestinationsPage'
import { SavedPage } from '../features/saved/pages/SavedPage'
import { ItineraryPage } from '../features/itinerary/pages/ItineraryPage'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'destinations', Component: DestinationsPage },
      { path: 'saved', Component: SavedPage },
      { path: 'itinerary', Component: ItineraryPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])
