import Header from '../components/Header'
import Hero from '../components/Hero'
import Benefits from '../components/Benefits'
import FeaturedProducts from '../components/FeaturedProducts'

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="page-shell">
        <Hero />

        <Benefits />

        <FeaturedProducts />

        <section
          id="sobre-nosotros"
          className="sr-only"
          aria-label="Sobre nosotros"
        >
          AgriMarket conecta productores agrícolas locales
          con consumidores de Soacha y Sibaté.
        </section>
      </main>
    </>
  )
}
