import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    // remember where the user wanted to go, so we can send them back after login
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}