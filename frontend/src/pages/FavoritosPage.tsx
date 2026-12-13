import { useEffect } from 'react'
import { Link } from 'react-router'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import FavoritoButton from '../components/FavoritoButton'
import { useFavoritos } from '../hooks/useFavoritos'
import { ProductService } from '../services/productService'

function resolverImagen(ruta: string) {
  if (/^(https?:|data:|blob:)/i.test(ruta) || ruta.startsWith('/')) return ruta
  return `${import.meta.env.BASE_URL}${ruta.replace(/^(\.\.\/|\.\/)+/, '')}`
}

export default function FavoritosPage() {
  const ids = useFavoritos()
  const productos = ProductService.listarCatalogo().filter(p => ids.includes(p.id))
  const ocultos = ids.length - productos.length
  useEffect(() => {
    const enlace = document.createElement('link')
    enlace.rel = 'stylesheet'
    enlace.href = `${import.meta.env.BASE_URL}css/favoritos-movil.css`
    document.head.appendChild(enlace)
    return () => enlace.remove()
  }, [])
  return (
    <ConsumidorLayout>
      <main className="consumer-main favoritos-react">
        <section className="consumer-welcome"><h1>Mis favoritos</h1><p>Consulta los productos que has guardado para más adelante.</p></section>
        <section className="recommendations-section" style={{ marginTop: 24 }}>
          <div className="section-heading"><h2>Mis favoritos ({productos.length})</h2><Link to="/catalogo">Ver catálogo →</Link></div>
          {ocultos > 0 && <p role="status">{ocultos} favorito(s) ya no aparecen en el catálogo.</p>}
          {productos.length ? <div className={`recommendations-grid${productos.length > 4 ? ' has-many-products' : ''}`} aria-live="polite">
            {productos.map(producto => <article key={producto.id} className="product-card">
              <img src={resolverImagen(producto.imagen)} alt={producto.nombre} loading="lazy" />
              <div className="product-copy">
                <h3>{producto.nombre}</h3><strong>${new Intl.NumberFormat('es-CO').format(producto.precio)}/{producto.unidad}</strong>
                <small>Productor: {producto.productor}</small><small>{producto.disponible ? 'Disponible' : 'Agotado'}</small>
                <div className="product-actions"><Link to={`/producto?producto=${producto.id}`}>Ver producto</Link><FavoritoButton producto={producto} /></div>
              </div>
            </article>)}
          </div> : <div className="consumer-products-empty" role="status"><strong>Aún no tienes productos favoritos disponibles.</strong><span>Pulsa el corazón de una tarjeta para guardarla en tu lista personal.</span><Link to="/catalogo">Explorar catálogo</Link></div>}
        </section>
        <aside className="consumer-tip"><strong>Consejo</strong><span>Puedes quitar un favorito pulsando de nuevo su corazón.</span></aside>
      </main>
    </ConsumidorLayout>
  )
}
