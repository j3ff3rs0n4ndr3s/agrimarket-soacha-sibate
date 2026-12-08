export default function Benefits() {
  return (
    <section
      className="benefits"
      id="beneficios"
      aria-label="Beneficios de AgriMarket"
    >
      <article className="benefit-card">
        <span className="benefit-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="m12 2 8 4.5v9L12 20l-8-4.5v-9L12 2Zm0 2.3L6.1 7.6 12 11l5.9-3.4L12 4.3Zm-6 5v5.1l5 2.9v-5.1L6 9.3Zm7 8 5-2.9V9.3l-5 2.9v5.1Z" />
          </svg>
        </span>

        <div>
          <h2>Productos locales</h2>
          <p>
            Apoya a productores de <br />
            Soacha y Sibaté.
          </p>
        </div>
      </article>

      <article className="benefit-card">
        <span className="benefit-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M10.5 3a7.5 7.5 0 1 0 4.7 13.35L20.85 22 22 20.85l-5.65-5.65A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" />
          </svg>
        </span>

        <div>
          <h2>Precios justos</h2>
          <p>
            Sin intermediarios y <br />
            con trato directo.
          </p>
        </div>
      </article>

      <article className="benefit-card">
        <span className="benefit-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 8c-4.4 0-8 2.2-8 5v3h2v-3c0-1.4 2.6-3 6-3s6 1.6 6 3v3h2v-3c0-2.8-3.6-5-8-5Z" />
          </svg>
        </span>

        <div>
          <h2>Comunidad sostenible</h2>
          <p>
            Consumo responsable y <br />
            desarrollo local.
          </p>
        </div>
      </article>
    </section>
  )
}
