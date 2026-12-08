import { Navigate, useLocation } from 'react-router'
import type { ReactNode } from 'react'

import { useAuth } from '../hooks/useAuth'
import type { RolUsuario } from '../types/auth'

interface ProtectedRouteProps {
  children: ReactNode
  roles?: RolUsuario[]
}

export default function ProtectedRoute({
  children,
  roles,
}: ProtectedRouteProps) {
  const { sesion, autenticado } = useAuth()
  const location = useLocation()

  if (!autenticado || !sesion) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
        }}
      />
    )
  }

  if (roles && !roles.includes(sesion.rol)) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
