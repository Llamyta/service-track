import { RouterProvider, createBrowserRouter } from 'react-router'
import { StoreProvider } from '../state/index.ts'
import { routes } from './routes.tsx'

const router = createBrowserRouter(routes)

// The store wraps the router so every screen, and the header, read the same
// data. Loading the store never throws (RNF-03), so it needs no error screen.
export function AppProviders() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}
