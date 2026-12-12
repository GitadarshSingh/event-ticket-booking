import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'

export function AdminRoute() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return user.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}