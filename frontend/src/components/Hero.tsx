import { Link } from 'react-router'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">
          Conectando <br />
          el campo con <br />
          <span>tu hogar</span>
        </h1>

        <p>
          <span className="home-desktop-intro">
            Productos agrícolas frescos de Soacha y Sibaté,
            <br />
            directamente de nuestros productores locales.
          </span>

          <span className="home-mobile-intro">
            Productos locales de Soacha y Sibaté.
          </span>
        </p>

        <div className="hero-actions">
          <Link className="btn btn-primary" to="/catalogo">
            <span className="home-desktop-intro">
              Ver productos
            </span>

            <span className="home-mobile-intro">
              Explorar productos
            </span>
          </Link>

          <Link className="btn btn-outline" to="/registro">
            Registrarse
          </Link>
        </div>
      </div>

      <div
        className="hero-media"
        aria-label="Productor agrícola trabajando en un cultivo"
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/img/hero-agricultor.jpg`}
          alt="Productor agrícola trabajando entre cultivos en la región de Soacha y Sibaté"
        />
      </div>
    </section>
  )
}
