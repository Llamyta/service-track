import { RouterProvider, createBrowserRouter } from 'react-router'
import { routes } from './routes.tsx'

const router = createBrowserRouter(routes)

// The StoreProvider from state/ will wrap the router once it exists.
export function AppProviders() {
  return <RouterProvider router={router} />
}
