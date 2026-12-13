
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import LogoutButton from './LogoutButton'

export default function ConsumidorHeader() {
  const { sesion } = useAuth()
  const { pathname } = useLocation()

  const [menuAbierto, setMenuAbierto] = useState(false)

  const menuRef = useRef<HTMLDivElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)

  function cerrarMenu() {
    setMenuAbierto(false)
  }

  useEffect(() => {
    if (!menuAbierto) return

    function manejarClicExterior(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setMenuAbierto(false)
      }
    }

    function manejarTeclado(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuAbierto(false)
        botonRef.current?.focus()
      }
    }

    document.addEventListener(
      'pointerdown',
      manejarClicExterior,
    )

    document.addEventListener(
      'keydown',
      manejarTeclado,
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        manejarClicExterior,
      )

      document.removeEventListener(
        'keydown',
        manejarTeclado,
      )
    }
  }, [menuAbierto])

  return (
    <header className="consumer-header">

      <Link
        className="consumer-brand"
        to="/consumidor"
        aria-label="AgriMarket - Inicio"
        onClick={cerrarMenu}
      >
        <svg
          className="brand-leaf"
          viewBox="54 50 20 22"
          aria-hidden="true"
        >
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

      <nav
        className="consumer-nav"
        aria-label="Navegación del consumidor"
      >
        <NavLink to="/consumidor" end>
          Inicio
        </NavLink>

        <NavLink to="/catalogo">
          Productos
        </NavLink>

        {pathname === '/consumidor' ? (
          <a href="#categorias">Categorías</a>
        ) : (
          <NavLink to="/categorias">
            Categorías
          </NavLink>
        )}

        <NavLink to="/solicitudes">
          Mis solicitudes
        </NavLink>
      </nav>

      <div
        className="consumer-profile ag-account"
        ref={menuRef}
      >
        <button
          ref={botonRef}
          className="ag-account-trigger"
          type="button"
          aria-label="Menú de cuenta"
          aria-expanded={menuAbierto}
          aria-controls="ag-account-panel"
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="10.2" r="5.8" />
            <path d="M6.5 27c.4-5.2 4.3-8.3 9.5-8.3s9.1 3.1 9.5 8.3" />
          </svg>

          <svg
            className="ag-mobile-menu-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div
          id="ag-account-panel"
          className="ag-account-panel"
          hidden={!menuAbierto}
        >
          <div className="ag-account-info">
            <strong>
              {sesion?.nombre || 'Mi cuenta'}
            </strong>

            <small>Consumidor</small>
          </div>

          <div className="ag-mobile-navigation">
            <Link
              to="/consumidor"
              className="ag-account-option"
              onClick={cerrarMenu}
            >
              Inicio
            </Link>

            <Link
              to="/catalogo"
              className="ag-account-option"
              onClick={cerrarMenu}
            >
              Productos
            </Link>

            {pathname === '/consumidor' ? (
              <a
                href="#categorias"
                className="ag-account-option"
                onClick={cerrarMenu}
              >
                Categorías
              </a>
            ) : (
              <Link
                to="/categorias"
                className="ag-account-option"
                onClick={cerrarMenu}
              >
                Categorías
              </Link>
            )}

            <Link
              to="/solicitudes"
              className="ag-account-option"
              onClick={cerrarMenu}
            >
              Mis solicitudes
            </Link>
          </div>

          <Link
            to="/perfil"
            className="ag-account-option"
            onClick={cerrarMenu}
          >
            <span aria-hidden="true">⚙</span>
            Mi perfil y configuración
          </Link>

          <Link
            to="/favoritos"
            className="ag-account-option"
            onClick={cerrarMenu}
          >
            <span aria-hidden="true">♡</span>
            Mis favoritos
          </Link>

          <LogoutButton
            className="ag-account-option ag-account-logout"
          />
        </div>
      </div>
    </header>
  )
}
