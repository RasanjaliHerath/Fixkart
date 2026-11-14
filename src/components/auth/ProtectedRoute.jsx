import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
export default function ProtectedRoute() {
  const { customer, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p role="status">Checking your session…</p>
  return customer ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}
