import { useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'

interface LogoutButtonProps {
  className?: string
}

export default function LogoutButton({
  className = 'btn btn-outline',
}: LogoutButtonProps) {
  const { autenticado, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  if (!autenticado) {
    return null
  }

  function manejarCierreSesion() {
    cerrarSesion()

    navigate('/login', {
      replace: true,
    })
  }

  return (
    <button
      type="button"
      className={className}
      onClick={manejarCierreSesion}
    >
      Cerrar sesión
    </button>
  )
}
