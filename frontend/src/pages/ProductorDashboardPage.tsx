import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ProducerHeader from '../components/ProducerHeader'
import { useAuth } from '../hooks/useAuth'
import { ProductService } from '../services/productService'
import { RequestService } from '../services/requestService'

export default function ProductorDashboardPage() {
  const { sesion } = useAuth()
  const navigate = useNavigate()

  const [resumen, setResumen] = useState(() => ProductService.resumirMisProductos())
  const [resumenSolicitudes, setResumenSolicitudes] = useState(() =>
    RequestService.resumirSolicitudes(),
  )

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const hojas = [
      `${base}css/productor-inicio.css`,
      `${base}css/menu-cuenta.css`,
      `${base}css/productor-movil.css`,
    ]

    const links = hojas.map((href) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      document.head.appendChild(link)
      return link
    })

    return () => {
      links.forEach((link) => link.remove())
    }
  }, [])

  useEffect(() => {
    const clavesRelevantes = new Set([
      'agrimarket_productos_publicados',
      'agrimarket_productos_eliminados',
      'agrimarket_moderacion_productos',
      'agrimarket_solicitudes',
    ])

    const manejarStorage = (evento: StorageEvent) => {
      if (evento.key === null || clavesRelevantes.has(evento.key)) {
        setResumen(ProductService.resumirMisProductos())
        setResumenSolicitudes(RequestService.resumirSolicitudes())
      }
    }

    window.addEventListener('storage', manejarStorage)
    return () => window.removeEventListener('storage', manejarStorage)
  }, [])

  const nombreCompleto = sesion?.nombre || 'Productor'
  const primerNombre = nombreCompleto.trim().split(/\s+/)[0] || 'Productor'

  return (
    <>
      <ProducerHeader />

      <main className="producer-page">
        <section className="producer-title-row">
          <div>
            <h1>Hola, {nombreCompleto}</h1>
            <p>Gestiona tus productos, solicitudes y disponibilidad desde un solo lugar.</p>
          </div>

          <button
            className="publish-product-button"
            type="button"
            onClick={() => navigate('/publicar-producto')}
          >
            Publicar producto
          </button>
        </section>

        <div className="producer-dashboard-grid">
          <aside className="producer-side-panel">
            <div className="side-menu">
              <div className="side-brand">
                <svg className="brand-leaf" viewBox="54 50 20 22" aria-hidden="true">
                  <path
                    d="M73.1988 53.4265C71.0938 51.7445 67.8535 50.74 64.5307 50.74C60.4218 50.74 57.0733 52.2526 55.3455 54.8905C54.534 56.1284 54.085 57.5962 54.0108 59.25C53.9451 60.7228 54.1798 62.3522 54.708 64.1048C56.5111 58.4032 61.5484 53.9398 67.356 53.9398C67.356 53.9398 61.9221 55.4473 58.5054 60.1186C57.7252 61.1774 57.0994 62.3533 56.6487 63.607C55.6842 66.0302 55.1877 68.632 55.1886 71.26H57.622C57.622 71.26 57.2521 68.8094 57.8946 65.9921C58.8448 66.134 59.8029 66.2098 60.7624 66.2192C63 66.2192 64.5903 65.7086 65.7694 64.6129C66.8256 63.6314 67.4083 62.3113 68.0251 60.9154C68.967 58.7816 70.0339 56.3645 73.1331 54.4978C73.2205 54.4453 73.2942 54.3706 73.3476 54.2806C73.4008 54.1906 73.4322 54.088 73.4386 53.9821C73.4452 53.8762 73.4266 53.7703 73.3848 53.6737C73.3429 53.5772 73.279 53.4933 73.1988 53.4291V53.4265Z"
                    fill="#2E7D32"
                  />
                </svg>
                <div>
                  <strong>
                    Agri<span>Market</span>
                  </strong>
                  <small>Soacha–Sibaté</small>
                </div>
              </div>

              <nav className="side-links">
                <Link className="active" to="/productor">
                  <span className="side-icon">
                    <svg viewBox="0 0 32 32">
                      <path d="M5 14 16 5l11 9v13h-8v-8h-6v8H5V14Z"></path>
                    </svg>
                  </span>
                  <b>Inicio</b>
                </Link>

                <Link to="/solicitudes-recibidas">
                  <span className="side-icon muted">
                    <svg viewBox="0 0 32 32">
                      <rect x="8" y="5" width="16" height="22" rx="2"></rect>
                      <path d="M12 11h8M12 16h8M12 21h6"></path>
                    </svg>
                  </span>
                  <span>Mis solicitudes</span>
                </Link>

                <Link to="/perfil">
                  <span className="side-icon muted">
                    <svg viewBox="0 0 32 32">
                      <circle cx="16" cy="10" r="5.5"></circle>
                      <path d="M6 27c.5-5.2 4.4-8.3 10-8.3S25.5 21.8 26 27"></path>
                    </svg>
                  </span>
                  <span>Mi perfil</span>
                </Link>
              </nav>
            </div>

            <div className="side-welcome">
              <h2>¡Hola, {primerNombre}!</h2>
              <p>
                Aquí puedes gestionar
                <br />
                tus productos y solicitudes.
              </p>

              <div className="side-action-card active">
                <span className="mini-icon green">
                  <svg viewBox="0 0 32 32">
                    <rect x="9" y="5" width="14" height="22" rx="2"></rect>
                    <path d="M13 11h6M13 16h6M13 21h5"></path>
                  </svg>
                </span>
                <b>Inicio</b>
              </div>

              <button
                className="side-action-card"
                type="button"
                onClick={() => navigate('/solicitudes-recibidas')}
              >
                <span className="mini-icon orange">
                  <svg viewBox="0 0 32 32">
                    <rect x="9" y="5" width="14" height="22" rx="2"></rect>
                    <circle cx="16" cy="14" r="2"></circle>
                  </svg>
                </span>
                <b>Solicitudes</b>
              </button>

              <button
                className="side-action-card"
                type="button"
                onClick={() => navigate('/perfil')}
              >
                <span className="mini-icon blue">
                  <svg viewBox="0 0 32 32">
                    <circle cx="16" cy="10" r="5.5"></circle>
                    <path d="M6 27c.5-5.2 4.4-8.3 10-8.3S25.5 21.8 26 27"></path>
                  </svg>
                </span>
                <b>Mi perfil</b>
              </button>
            </div>
          </aside>

          <section className="producer-main-area">
            <div className="stats-grid">
              <article className="stat-card">
                <span className="stat-icon">
                  <svg viewBox="0 0 32 32">
                    <path d="M8 11h16l2 16H6l2-16Z"></path>
                    <path d="M12 11V8a4 4 0 0 1 8 0v3"></path>
                  </svg>
                </span>
                <div>
                  <strong className="green-number">{resumen.activos}</strong>
                  <p>Productos activos</p>
                </div>
              </article>

              <article className="stat-card">
                <span className="stat-icon">
                  <svg viewBox="0 0 32 32">
                    <path d="M6 7h3l2 13h13l3-9H10"></path>
                    <circle cx="13" cy="25" r="1.8"></circle>
                    <circle cx="23" cy="25" r="1.8"></circle>
                  </svg>
                </span>
                <div>
                  <strong className="blue-number">{resumenSolicitudes.total}</strong>
                  <p>Solicitudes recibidas</p>
                </div>
              </article>

              <article className="stat-card">
                <span className="stat-icon">
                  <svg viewBox="0 0 32 32">
                    <circle cx="16" cy="16" r="11"></circle>
                    <path d="M11 16h10"></path>
                  </svg>
                </span>
                <div>
                  <strong className="red-number">{resumen.agotados}</strong>
                  <p>Productos agotados</p>
                </div>
              </article>

              <article className="stat-card">
                <span className="stat-icon">
                  <svg viewBox="0 0 32 32">
                    <circle cx="16" cy="16" r="11"></circle>
                    <path d="M16 9v8l5 3"></path>
                  </svg>
                </span>
                <div>
                  <strong className="orange-number">{resumenSolicitudes.pendientes}</strong>
                  <p>Solicitudes pendientes</p>
                </div>
              </article>
            </div>

            <section className="quick-actions-section">
              <h2>Acciones rápidas</h2>

              <div className="quick-actions-grid">
                <button
                  className="quick-action"
                  type="button"
                  onClick={() => navigate('/publicar-producto')}
                >
                  <span className="quick-icon">
                    <svg viewBox="0 0 32 32">
                      <circle cx="16" cy="16" r="10"></circle>
                      <path d="M16 11v10M11 16h10"></path>
                    </svg>
                  </span>
                  <div>
                    <b>Publicar producto</b>
                    <small>Abrir</small>
                  </div>
                </button>

                <button
                  className="quick-action"
                  type="button"
                  onClick={() => navigate('/mis-productos')}
                >
                  <span className="quick-icon">
                    <svg viewBox="0 0 32 32">
                      <path d="m7 24 2-7L21 5l6 6-12 12-8 1Z"></path>
                    </svg>
                  </span>
                  <div>
                    <b>Gestionar productos</b>
                    <small>Abrir</small>
                  </div>
                </button>

                <button
                  className="quick-action"
                  type="button"
                  onClick={() => navigate('/solicitudes-recibidas')}
                >
                  <span className="quick-icon">
                    <svg viewBox="0 0 32 32">
                      <path d="M6 7h3l2 13h13l3-9H10"></path>
                      <circle cx="13" cy="25" r="1.8"></circle>
                      <circle cx="23" cy="25" r="1.8"></circle>
                    </svg>
                  </span>
                  <div>
                    <b>Ver solicitudes</b>
                    <small>Abrir</small>
                  </div>
                </button>

                <button
                  className="quick-action"
                  type="button"
                  onClick={() => navigate('/perfil')}
                >
                  <span className="quick-icon">
                    <svg viewBox="0 0 32 32">
                      <circle cx="16" cy="10" r="5.5"></circle>
                      <path d="M6 27c.5-5.2 4.4-8.3 10-8.3S25.5 21.8 26 27"></path>
                    </svg>
                  </span>
                  <div>
                    <b>Mi perfil</b>
                    <small>Abrir</small>
                  </div>
                </button>
              </div>
            </section>
          </section>
        </div>
      </main>
    </>
  )
}