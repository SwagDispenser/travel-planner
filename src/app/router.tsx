import { createBrowserRouter, createHashRouter } from 'react-router'
import { AppLayout } from './AppLayout'
import { RouteErrorPage } from '../pages/RouteErrorPage'
import { PageLoading } from '../shared/ui/PageLoading'

// GitHub Pages serves static files; hash routes also work on a direct reload.
const createRouter = import.meta.env.PROD ? createHashRouter : createBrowserRouter

export const router = createRouter([
  {
    path: '/',
    Component: AppLayout,
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: PageLoading,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('../pages/HomePage')).HomePage }) },
      { path: 'destinations', lazy: async () => ({ Component: (await import('../features/destinations/pages/DestinationsPage')).DestinationsPage }) },
      { path: 'destinations/:destinationId', lazy: async () => ({ Component: (await import('../features/destinations/pages/DestinationDetailsPage')).DestinationDetailsPage }) },
      { path: 'saved', lazy: async () => ({ Component: (await import('../features/saved/pages/SavedPage')).SavedPage }) },
      { path: 'itinerary', lazy: async () => ({ Component: (await import('../features/itinerary/pages/ItineraryPage')).ItineraryPage }) },
      { path: 'itinerary/new', lazy: async () => ({ Component: (await import('../features/itinerary/pages/StopFormPage')).StopFormPage }) },
      { path: 'itinerary/:stopId/edit', lazy: async () => ({ Component: (await import('../features/itinerary/pages/StopFormPage')).StopFormPage }) },
      { path: '*', lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).NotFoundPage }) },
    ],
  },
])
