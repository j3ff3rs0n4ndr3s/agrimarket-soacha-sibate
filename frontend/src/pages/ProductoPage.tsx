import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'

import Header from '../components/Header'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import FavoritoButton from '../components/FavoritoButton'
import { useAuth } from '../hooks/useAuth'
import { ProductService } from '../services/productService'
import type { CategoriaProducto, Producto } from '../types/product'
import { datosDetalleOriginal } from '../data/detalleProductoOriginal'
import type { FotoDetalle } from '../data/detalleProductoOriginal'

const categorias: Record<CategoriaProducto, string> = {
  frutas: 'Frutas',
  verduras: 'Verduras y hortalizas',
  tuberculos: 'Tubérculos',
  granos: 'Granos',
  otros: 'Otros productos',
}

const formatoPrecio = new Intl.NumberFormat('es-CO')

function resolverImagen(ruta: string) {
  if (/^(https?:|data:|blob:)/i.test(ruta) || ruta.startsWith('/')) return ruta
  return `${import.meta.env.BASE_URL}${ruta.replace(/^(\.\.\/|\.\/)+/, '')}`
}

function ImagenDetalle({ ruta, alternativa, alt, id }: {
  ruta: string
  alternativa?: string
  alt: string
  id?: string
}) {
  const [fallos, setFallos] = useState(0)
  const actual = fallos === 0 ? ruta : alternativa
  if (!actual || fallos > 1 || (fallos > 0 && actual === ruta)) {
    return <span className="detalle-imagen-ausente" role="img" aria-label={alt}>Imagen no disponible</span>
  }
  return <img id={id} src={resolverImagen(actual)} alt={alt} onError={() => setFallos((valor) => valor + 1)} />
}

// Ajustes limitados a la pantalla de detalle; no modifican los CSS compartidos.
const ajustesDetalle = `
  body .product-detail-shell .detalle-imagen-ausente {
    display: grid; place-items: center; width: 100%; height: 100%;
    min-height: 44px; background: #f3f5f3; color: #52625b;
    font-size: 12px; text-align: center;
  }
  body .product-detail-shell .breadcrumbs { flex-wrap: wrap; }
  body .product-detail-shell .product-title-row > div,
  body .product-detail-shell .producer-copy { min-width: 0; overflow-wrap: anywhere; }
  body .product-detail-shell .producer-profile-button { max-width: 100%; }
  body .product-detail-shell .producer-profile-button:disabled {
    opacity: .65; cursor: not-allowed;
  }
  body .product-detail-shell .product-thumbnails { flex-wrap: wrap; }
  body .product-detail-shell .detail-request-button:focus-visible,
  body .product-detail-shell .thumb:focus-visible,
  body .product-detail-shell .quantity-control button:focus-visible {
    outline: 2px solid #1b5e20; outline-offset: 2px;
  }
  @media (max-width: 600px) {
    body .product-detail-shell { width: calc(100% - 28px); min-width: 0; }
    body .product-detail-shell .product-detail-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
    body .product-detail-shell :is(.product-gallery-card, .product-info-card) { min-width: 0; min-height: 0; height: auto; }
    body .product-detail-shell .main-product-image { height: auto; aspect-ratio: 4 / 3; }
    body .product-detail-shell .product-thumbnails { gap: 8px; }
    body .product-detail-shell .thumb { width: 68px; height: 56px; }
    body .product-detail-shell .detail-actions { flex-direction: column; align-items: stretch; }
    body .product-detail-shell .detail-actions > * { box-sizing: border-box; width: 100%; min-width: 0; }
  }
`

function DetalleContenido({ producto }: { producto: Producto }) {
  const { sesion } = useAuth()
  const navigate = useNavigate()
  const [cantidad, setCantidad] = useState(1)
  const [fotoActiva, setFotoActiva] = useState(0)
  const [feedback, setFeedback] = useState('')

  const id = String(producto.id)
  const galeriaOriginal = datosDetalleOriginal.galerias[id]
  const fotoBase: FotoDetalle = { imagen: producto.imagen, alt: producto.nombre }
  const galeria = galeriaOriginal?.length ? galeriaOriginal : [fotoBase]
  const foto = galeria[fotoActiva] ?? galeria[0] ?? fotoBase
  const categoria = categorias[producto.categoria] ?? 'Otros productos'
  const descripcion = producto.descripcion?.trim() || datosDetalleOriginal.descripciones[id] ||
    'Producto agrícola local publicado directamente por el productor.'

  // Los datos de muestra no se atribuyen a nuevas cuentas con nombres iguales.
  const productorOriginal = producto.productorId
    ? undefined
    : datosDetalleOriginal.productores[producto.productor]
  const nombreProductor = productorOriginal?.nombreCompleto || producto.productor
  const ubicacion = productorOriginal?.ubicacion || 'Ubicación específica no registrada'
  const avatar = productorOriginal?.foto || 'assets/img/productores/perfil-generico.webp'
  const esProductora = productorOriginal?.genero === 'f'
  const agotado = !producto.disponible

  useEffect(() => {
    const tituloAnterior = document.title
    document.title = `${producto.nombre} | AgriMarket`
    const enlaces = ['detalle-producto.css', 'detalle-producto-movil.css'].map((archivo) => {
      const enlace = document.createElement('link')
      enlace.rel = 'stylesheet'
      enlace.href = `${import.meta.env.BASE_URL}css/${archivo}`
      document.head.appendChild(enlace)
      return enlace
    })
    return () => {
      enlaces.forEach((enlace) => enlace.remove())
      document.title = tituloAnterior
    }
  }, [producto.nombre])

  function solicitarCompra() {
    // El servicio vuelve a comprobar visibilidad y disponibilidad.
    const actual = ProductService.obtenerPorId(producto.id)
    if (!actual || !actual.disponible) {
      setFeedback('Este producto ya no está disponible para solicitar compra.')
      return
    }
    if (agotado || !Number.isSafeInteger(cantidad) || cantidad < 1) return
    const destino = `/solicitud-compra?producto=${producto.id}&cantidad=${cantidad}`
    if (!sesion) {
      navigate(`/login?next=${encodeURIComponent(destino)}`)
      return
    }
    if (sesion.rol !== 'consumidor') {
      setFeedback('Para realizar una solicitud debes iniciar sesión con una cuenta de consumidor.')
      return
    }
    // La solicitud se creará en su propia pantalla, no desde el detalle.
    navigate(destino)
  }

  return (
    <main className="product-detail-shell">
      <style>{ajustesDetalle}</style>
      <nav className="breadcrumbs" aria-label="Ruta de navegación">
        <Link to={sesion?.rol === 'consumidor' ? '/consumidor' : '/'}>Inicio</Link>
        <span aria-hidden="true">›</span>
        <Link to="/catalogo">Productos</Link>
        <span aria-hidden="true">›</span>
        <Link id="breadcrumb-category" to={`/catalogo?categoria=${producto.categoria}`}>{categoria}</Link>
        <span aria-hidden="true">›</span>
        <span id="breadcrumb-product" aria-current="page">{producto.nombre}</span>
      </nav>

      <div className="product-detail-grid">
        <section className="product-gallery-card" aria-label="Galería del producto">
          <div className="main-product-image" id="main-product-image-container">
            <ImagenDetalle id="main-product-image" key={foto.imagen} ruta={foto.imagen} alternativa={producto.imagen} alt={foto.alt} />
          </div>
          <div className="product-thumbnails">
            {galeria.map((item, indice) => (
              <button key={`${item.imagen}-${indice}`} type="button"
                className={`thumb${indice === fotoActiva ? ' active' : ''}`}
                aria-label={`Ver ${item.alt}`} aria-pressed={indice === fotoActiva}
                onClick={() => setFotoActiva(indice)}>
                <ImagenDetalle ruta={item.imagen} alternativa={producto.imagen} alt={item.alt} />
              </button>
            ))}
          </div>
          <p className="local-product-note">Productos agrícolas locales de Soacha y Sibaté.</p>
        </section>

        <section className="product-info-card" aria-labelledby="detail-product-name">
          <div className="product-title-row">
            <div>
              <h1 id="detail-product-name">{producto.nombre}</h1>
              <div className="detail-price" id="detail-product-price">
                ${formatoPrecio.format(producto.precio)}/{producto.unidad}
              </div>
              <p className="detail-category" id="detail-product-category">{categoria}</p>
            </div>
            <span id="availability-badge" className={`availability-badge${agotado ? ' is-unavailable' : ''}`}>
              {agotado ? 'Agotado' : 'Disponible'}
            </span>
          </div>

          <div className="detail-description">
            <h2>Descripción</h2>
            <p id="detail-product-description">{descripcion}</p>
          </div>

          <div className="producer-card">
            <img id="producer-avatar" src={resolverImagen(avatar)} alt={nombreProductor}
              onError={(event) => {
                const imagen = event.currentTarget
                if (imagen.dataset.fallback !== 'true') {
                  imagen.dataset.fallback = 'true'
                  imagen.src = resolverImagen('assets/img/productores/perfil-generico.webp')
                }
              }} />
            <div className="producer-copy">
              <h2 id="producer-name">{nombreProductor}</h2>
              <p id="producer-role">{esProductora ? 'Productora agrícola' : 'Productor agrícola'}</p>
              <span id="producer-location" className="producer-location">{ubicacion}</span>
              <span className="local-producer-badge">{esProductora ? 'Productora Local' : 'Productor Local'}</span>
              {/* La ruta /productor es privada y pertenece al módulo de Juan Pablo. */}
              <button type="button" id="producer-profile-link" className="producer-profile-button" disabled
                title="Perfil público pendiente de integración">
                <span aria-hidden="true">♙</span><span>Ver perfil del productor</span><span aria-hidden="true">›</span>
              </button>
            </div>
          </div>

          <div className="quantity-block">
            <label htmlFor="quantity-value">Cantidad (<span id="quantity-unit-label">{producto.unidad}</span>)</label>
            <div className="quantity-control">
              <button type="button" id="decrease-quantity" aria-label="Disminuir cantidad" disabled={agotado || cantidad <= 1}
                onClick={() => setCantidad((valor) => Math.max(1, valor - 1))}>−</button>
              <output id="quantity-value" aria-live="polite">{cantidad}</output>
              <button type="button" id="increase-quantity" aria-label="Aumentar cantidad" disabled={agotado || cantidad >= Number.MAX_SAFE_INTEGER}
                onClick={() => setCantidad((valor) => Math.min(Number.MAX_SAFE_INTEGER, valor + 1))}>+</button>
            </div>
          </div>

          <div className="detail-actions">
            <button type="button" id="request-purchase" className="btn btn-primary detail-request-button"
              disabled={agotado} onClick={solicitarCompra}>
              {agotado ? 'Producto agotado' : 'Solicitar compra'}
            </button>
            <Link to="/catalogo" className="btn detail-back-button">Volver</Link>
            <FavoritoButton producto={producto} />
          </div>
          {feedback && <p id="purchase-feedback" className="purchase-feedback" role="alert">{feedback}</p>}
        </section>
      </div>
    </main>
  )
}

export default function ProductoPage() {
  const { sesion } = useAuth()
  const { search } = useLocation()
  const valor = new URLSearchParams(search).get('producto') ?? ''
  const id = /^\d+$/.test(valor) ? Number(valor) : NaN
  const producto = Number.isSafeInteger(id) && id > 0 ? ProductService.obtenerPorId(id) : null

  if (!producto) return <Navigate to="/catalogo" replace />

  if (sesion?.rol === 'consumidor') {
    return <ConsumidorLayout><DetalleContenido key={producto.id} producto={producto} /></ConsumidorLayout>
  }
  return <><Header /><DetalleContenido key={producto.id} producto={producto} /></>
}
