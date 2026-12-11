import { Navigate, Outlet, useLocation } from 'react-router-dom'
import SessionStatus from '../components/layout/SessionStatus'
import useAuth from '../hooks/useAuth'
import type { Role } from '../types/api'

export default function RequireSession({ role }: { role: Role }) {
  const { session } = useAuth()
  const { pathname } = useLocation()
  if (session.status === 'checking' || session.status === 'unavailable') return <SessionStatus />
  if (session.status === 'anonymous') return <Navigate to="/login" replace state={{ from: pathname }} />
  return session.user.rol === role ? <Outlet /> : <Navigate to="/403" replace />
}
