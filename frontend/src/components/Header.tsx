export default function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="AgriMarket - Inicio">
        <span className="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M19.7 4.3C14.7 4 9.9 5.2 7 8.1c-2.6 2.6-2.7 6.1-2.5 8.1 2.2-4.2 5.8-6.7 10.9-8.4-4.3 2.2-7.5 5.3-9.2 9.6-.6 1.5-.9 2.8-1 3.8h2.1c.2-1.2.5-2.4 1-3.6 5.7.2 9.8-2.5 11.2-7.7.6-2.2.4-4.3.2-5.6Z" />
          </svg>
        </span>

        <span className="brand-name">
          <span className="brand-dark">Agri</span>
          <span className="brand-green">Market</span>
        </span>
      </a>

      <nav className="main-nav" aria-label="Navegación principal">
        <a className="active" href="/" aria-current="page">
          Inicio
        </a>
        <a href="/catalogo">Productos</a>
        <a href="/catalogo#categorias">Categorías</a>
        <a href="#sobre-nosotros">Sobre nosotros</a>
      </nav>

      <div className="header-actions">
        <a className="btn btn-outline btn-small" href="/login">
          Iniciar sesión
        </a>

        <a className="btn btn-primary btn-small" href="/registro">
          Registrarse
        </a>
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
          <a href="/" aria-current="page">Inicio</a>
          <a href="/catalogo">Productos</a>
          <a href="/categorias">Categorías</a>
          <a href="#beneficios">Sobre nosotros</a>
          <a href="/login">Iniciar sesión</a>
          <a href="/registro">Registrarse</a>
        </nav>
      </details>
    </header>
  )
}
