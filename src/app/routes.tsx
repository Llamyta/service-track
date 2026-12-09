import type { RouteObject } from 'react-router'
import {
  ServiceFormPage,
  VehicleHistoryPage,
} from '../features/history/index.ts'
import { NotificationsPage } from '../features/notifications/index.ts'
import {
  VehicleDetailPage,
  VehicleFormPage,
  VehicleListPage,
} from '../features/vehicles/index.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { Layout } from './Layout.tsx'
import { NotFoundPage } from './NotFoundPage.tsx'

// Routes from docs/architecture.md → Vistas y rutas. The optional `?task=`
// of the service form is read by the page with useSearchParams.
// The inner errorElement keeps the header visible when a page fails; the
// outer one covers errors in the layout itself.
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        errorElement: <ErrorBoundary />,
        children: [
          { index: true, element: <VehicleListPage /> },
          { path: 'vehicles/new', element: <VehicleFormPage /> },
          { path: 'vehicles/:id', element: <VehicleDetailPage /> },
          { path: 'vehicles/:id/edit', element: <VehicleFormPage /> },
          { path: 'vehicles/:id/history', element: <VehicleHistoryPage /> },
          { path: 'vehicles/:id/services/new', element: <ServiceFormPage /> },
          {
            path: 'vehicles/:id/services/:serviceId/edit',
            element: <ServiceFormPage />,
          },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
