import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'

interface ProducerHeaderProps {
  variant?: 'producer' | 'publish'
}

export default function ProducerHeader({ variant = 'producer' }: ProducerHeaderProps) {
  const { sesion, cerrarSesion } = useAuth()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()

  const prefijo = variant === 'publish' ? 'publish' : 'producer'

  useEffect(() => {
    function manejarClickFuera(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuAbierto(false)
      }
    }
    document.addEventListener('mousedown', manejarClickFuera)
    return () => document.removeEventListener('mousedown', manejarClickFuera)
  }, [])

  const manejarCerrarSesion = () => {
    cerrarSesion()
    navigate('/login')
  }

  const esRutaActiva = (ruta: string) => location.pathname === ruta

  return (
    <header className={`${prefijo}-header`}>
      <Link className={`${prefijo}-brand`} to="/productor" aria-label="AgriMarket - Inicio productor">
        <svg className="brand-leaf" viewBox="54 50 20 22" aria-hidden="true">
          <path
            d="M73.1988 53.4265C71.0938 51.7445 67.8535 50.74 64.5307 50.74C60.4218 50.74 57.0733 52.2526 55.3455 54.8905C54.534 56.1284 54.085 57.5962 54.0108 59.25C53.9451 60.7228 54.1798 62.3522 54.708 64.1048C56.5111 58.4032 61.5484 53.9398 67.356 53.9398C67.356 53.9398 61.9221 55.4473 58.5054 60.1186C57.7252 61.1774 57.0994 62.3533 56.6487 63.607C55.6842 66.0302 55.1877 68.632 55.1886 71.26H57.622C57.622 71.26 57.2521 68.8094 57.8946 65.9921C58.8448 66.134 59.8029 66.2098 60.7624 66.2192C63 66.2192 64.5903 65.7086 65.7694 64.6129C66.8256 63.6314 67.4083 62.3113 68.0251 60.9154C68.967 58.7816 70.0339 56.3645 73.1331 54.4978C73.2205 54.4453 73.2942 54.3706 73.3476 54.2806C73.4008 54.1906 73.4322 54.088 73.4386 53.9821C73.4452 53.8762 73.4266 53.7703 73.3848 53.6737C73.3429 53.5772 73.279 53.4933 73.1988 53.4291V53.4265Z"
            fill="#2E7D32"
          />
        </svg>
        <span>
          <b>Agri</b>
          <strong>Market</strong>
        </span>
      </Link>

      <nav className={`${prefijo}-nav`}>
        <Link className={esRutaActiva('/productor') ? 'active' : ''} to="/productor">
          Inicio
        </Link>
        <Link
          className={
            esRutaActiva('/mis-productos') || esRutaActiva('/publicar-producto') ? 'active' : ''
          }
          to="/mis-productos"
        >
          Mis productos
        </Link>
        <Link
          className={esRutaActiva('/solicitudes-recibidas') ? 'active' : ''}
          to="/solicitudes-recibidas"
        >
          Solicitudes
        </Link>
        <Link className={esRutaActiva('/perfil') ? 'active' : ''} to="/perfil">
          Perfil
        </Link>
      </nav>

      <div className={`${prefijo}-user-icon ag-account`} ref={menuRef}>
        <button
          className="ag-account-trigger"
          type="button"
          aria-label="Menú de cuenta y navegación"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((prev) => !prev)}
        >
          <svg aria-hidden="true" viewBox="0 0 32 32">
            <circle cx="16" cy="10" r="5.6"></circle>
            <path d="M6.5 27c.5-5.2 4.3-8.1 9.5-8.1S25 21.8 25.5 27"></path>
          </svg>
          <svg className="ag-mobile-menu-icon" aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {menuAbierto && (
          <div className="ag-account-panel">
            <div className="ag-account-info">
              <strong>{sesion?.nombre || 'Mi cuenta'}</strong>
              <small>Productor</small>
            </div>
            <div className="ag-mobile-navigation" role="group" aria-label="Navegación del productor">
              <Link
                className="ag-account-option"
                to="/productor"
                onClick={() => setMenuAbierto(false)}
              >
                Inicio
              </Link>
              <Link
                className="ag-account-option"
                to="/mis-productos"
                onClick={() => setMenuAbierto(false)}
              >
                Mis productos
              </Link>
              <Link
                className="ag-account-option"
                to="/publicar-producto"
                onClick={() => setMenuAbierto(false)}
              >
                Publicar producto
              </Link>
              <Link
                className="ag-account-option"
                to="/solicitudes-recibidas"
                onClick={() => setMenuAbierto(false)}
              >
                Solicitudes recibidas
              </Link>
            </div>
            <Link
              to="/perfil"
              className="ag-account-option"
              onClick={() => setMenuAbierto(false)}
            >
              <span aria-hidden="true">⚙</span> Mi perfil y configuración
            </Link>
            <button
              className="ag-account-option ag-account-logout"
              type="button"
              onClick={manejarCerrarSesion}
            >
              <span aria-hidden="true">↪</span> Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  )
}