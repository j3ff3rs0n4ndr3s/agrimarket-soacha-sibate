import { Link } from 'react-router'

export default function Header() {
  return (
    <header className="site-header">
      <Link
        className="brand"
        to="/"
        aria-label="AgriMarket - Inicio"
      >
        <span className="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M19.7 4.3C14.7 4 9.9 5.2 7 8.1c-2.6 2.6-2.7 6.1-2.5 8.1 2.2-4.2 5.8-6.7 10.9-8.4-4.3 2.2-7.5 5.3-9.2 9.6-.6 1.5-.9 2.8-1 3.8h2.1c.2-1.2.5-2.4 1-3.6 5.7.2 9.8-2.5 11.2-7.7.6-2.2.4-4.3.2-5.6Z" />
          </svg>
        </span>

        <span className="brand-name">
          <span className="brand-dark">Agri</span>
          <span className="brand-green">Market</span>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Navegación principal">
        <Link className="active" to="/" aria-current="page">
          Inicio
        </Link>

        <Link to="/catalogo">Productos</Link>

        <Link to="/catalogo#categorias">Categorías</Link>

        <a href="#sobre-nosotros">Sobre nosotros</a>
      </nav>

      <div className="header-actions">
        <Link className="btn btn-outline btn-small" to="/login">
          Iniciar sesión
        </Link>

        <Link className="btn btn-primary btn-small" to="/registro">
          Registrarse
        </Link>
      </div>

      <details className="home-mobile-menu">
        <summary aria-label="Menú de navegación">
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 6h14M5 12h14M5 18h14" />
          </svg>
        </summary>

        <nav
          className="home-mobile-links"
          aria-label="Navegación móvil"
        >
          <Link to="/" aria-current="page">Inicio</Link>
          <Link to="/catalogo">Productos</Link>
          <Link to="/categorias">Categorías</Link>
          <a href="#beneficios">Sobre nosotros</a>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/registro">Registrarse</Link>
        </nav>
      </details>
    </header>
  )
}
