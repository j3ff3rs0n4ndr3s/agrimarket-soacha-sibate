import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import { ProductService } from '../services/productService'
import { RequestService } from '../services/requestService'
import { datosDetalleOriginal } from '../data/detalleProductoOriginal'
import type { CategoriaProducto, Producto } from '../types/product'

const categorias: Record<CategoriaProducto, string> = {
  frutas: 'Frutas', verduras: 'Verduras y hortalizas', tuberculos: 'Tubérculos',
  granos: 'Granos', otros: 'Otros productos',
}
const formato = new Intl.NumberFormat('es-CO')
const avatarGenerico = 'assets/img/productores/perfil-generico.webp'

function imagen(ruta: string) {
  if (/^(https?:|data:|blob:)/i.test(ruta) || ruta.startsWith('/')) return ruta
  return `${import.meta.env.BASE_URL}${ruta.replace(/^(\.\.\/|\.\/)+/, '')}`
}

function leerCantidad(valor: string | null) {
  const numero = valor && /^\d+$/.test(valor) ? Number(valor) : 1
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : 1
}

const ajustes = `
  body .request-shell .product-summary-copy,
  body .request-shell .producer-summary > div { min-width: 0; overflow-wrap: anywhere; }
  body .request-shell .quantity-control { max-width: 100%; }
  body .request-shell button:disabled { opacity: .6; cursor: not-allowed; }
  body .request-shell button:focus-visible, body .request-shell a:focus-visible {
    outline: 2px solid #1b5e20; outline-offset: 2px;
  }
  body .request-shell .producer-profile-link { background: white; }
  body .request-shell .request-total-box span { overflow-wrap: anywhere; }
  body .request-shell .request-actions { gap: 16px; }
  body .request-shell .request-actions button { min-width: 0; }
  body .request-shell .request-layout > * { min-width: 0; }
  body .request-shell .request-availability-note { margin-top: 12px; font-size: 13px; color: #52625b; }
  @media (max-width: 600px) {
    body .request-shell .request-actions { gap: 12px; }
    body .request-shell .request-actions button { text-align: center; }
  }
`

function FormularioSolicitud({ producto, cantidadInicial }: { producto: Producto; cantidadInicial: number }) {
  const navigate = useNavigate()
  const [cantidad, setCantidad] = useState(cantidadInicial)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviada, setEnviada] = useState(false)
  const enviando = useRef(false)
  const productorOriginal = producto.productorId ? undefined : datosDetalleOriginal.productores[producto.productor]
  const nombre = productorOriginal?.nombreCompleto || producto.productor
  const ubicacion = productorOriginal?.ubicacion || 'Ubicación específica no registrada'
  const esProductora = productorOriginal?.genero === 'f'
  const avatar = productorOriginal?.foto || avatarGenerico
  const total = producto.precio * cantidad
  const totalValido = Number.isFinite(total) && total > 0
  const agotado = !producto.disponible

  useEffect(() => {
    const anterior = document.title
    document.title = `Solicitar ${producto.nombre} | AgriMarket`
    const enlaces = ['solicitud-compra.css', 'solicitud-compra-movil.css'].map(archivo => {
      const enlace = document.createElement('link')
      enlace.rel = 'stylesheet'
      enlace.href = `${import.meta.env.BASE_URL}css/${archivo}`
      document.head.appendChild(enlace)
      return enlace
    })
    return () => {
      enlaces.forEach(enlace => enlace.remove())
      document.title = anterior
    }
  }, [producto.nombre])

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando.current || enviada) return
    setError('')
    if (!Number.isSafeInteger(cantidad) || cantidad < 1 || !totalValido || mensaje.length > 500) {
      setError('Revisa la cantidad, el total y el mensaje (máximo 500 caracteres).')
      return
    }
    // No persistir directamente: el servicio valida sesión, producto, propietario y precio actual.
    enviando.current = true
    try {
      const actual = ProductService.obtenerPorId(producto.id)
      if (!actual || !actual.disponible) {
        setError('El producto ya no está disponible. Regresa al catálogo.')
        return
      }
      if (actual.precio !== producto.precio || actual.unidad !== producto.unidad || actual.productorId !== producto.productorId) {
        setError('Los datos del producto cambiaron. Actualiza la página y revisa el resumen antes de enviar.')
        return
      }
      const resultado = RequestService.crearSolicitud({ productoId: producto.id, cantidad, mensaje: mensaje.trim() })
      if (!resultado.exito || !resultado.solicitud) {
        setError(resultado.mensaje)
        return
      }
      setEnviada(true)
      navigate(`/confirmacion-solicitud?solicitud=${resultado.solicitud.id}`, { replace: true })
    } catch {
      setError('No fue posible completar la operación. Consulta Mis solicitudes antes de volver a intentar.')
    } finally {
      enviando.current = false
    }
  }

  return (
    <main className="request-shell">
      <style>{ajustes}</style>
      <section className="request-heading">
        <h1>Realizar solicitud de compra</h1>
        <p>Confirma producto, cantidad y mensaje antes de enviarla.</p>
      </section>
      <div className="request-layout">
        <aside className="product-summary-card" aria-label="Resumen del producto">
          <img id="request-product-image" className="request-product-image" src={imagen(producto.imagen)} alt={producto.nombre} />
          <div className="product-summary-copy">
            <h2 id="request-product-name">{producto.nombre}</h2>
            <strong id="request-product-price">${formato.format(producto.precio)}/{producto.unidad}</strong>
            <p id="request-product-meta">{categorias[producto.categoria]} · {agotado ? 'Agotado' : 'Disponible'}</p>
          </div>
          <div className="producer-summary">
            <img id="request-producer-avatar" src={imagen(avatar)} alt={nombre} onError={event => {
              const elemento = event.currentTarget
              if (!elemento.dataset.fallback) {
                elemento.dataset.fallback = '1'
                elemento.src = imagen(avatarGenerico)
              }
            }} />
            <div>
              <h3 id="request-producer-name">{nombre}</h3>
              <p id="request-producer-role">{esProductora ? 'Productora agrícola' : 'Productor agrícola'}</p>
              <span id="request-producer-location">{ubicacion}</span>
              {productorOriginal && <b id="request-producer-badge">{esProductora ? 'Productora Local' : 'Productor Local'}</b>}
            </div>
          </div>
          <button id="request-producer-profile" className="producer-profile-link" type="button" disabled title="Perfil público pendiente de integración">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="5.6"/><path d="M6.5 27c.5-5.2 4.3-8.1 9.5-8.1S25 21.8 25.5 27"/></svg>
            <span>Ver perfil</span><b aria-hidden="true">›</b>
          </button>
        </aside>
        <section className="request-form-card" aria-labelledby="request-form-title">
          <h2 id="request-form-title">Datos de la solicitud</h2>
          <form id="purchase-request-form" onSubmit={enviar}>
            <div className="field-group quantity-group">
              <label id="request-quantity-label">Cantidad ({producto.unidad})</label>
              <div className="quantity-control" role="group" aria-labelledby="request-quantity-label">
                <button id="request-minus" type="button" aria-label="Disminuir cantidad" disabled={agotado || enviada || cantidad <= 1} onClick={() => { setCantidad(v => Math.max(1, v - 1)); setError('') }}>−</button>
                <strong id="request-quantity" aria-live="polite">{cantidad}</strong>
                <button id="request-plus" type="button" aria-label="Aumentar cantidad" disabled={agotado || enviada || cantidad >= Number.MAX_SAFE_INTEGER} onClick={() => { setCantidad(v => Math.min(Number.MAX_SAFE_INTEGER, v + 1)); setError('') }}>+</button>
              </div>
            </div>
            <div className="field-group message-group">
              <label htmlFor="request-message">Mensaje para {esProductora ? 'la productora' : 'el productor'} (opcional)</label>
              <textarea id="request-message" maxLength={500} value={mensaje} disabled={agotado || enviada}
                placeholder={`Hola ${nombre.split(' ')[0]}, me interesa este producto. ¿Está disponible para esta semana?`}
                onChange={event => { setMensaje(event.target.value); setError('') }} />
              <small>{mensaje.length}/500 caracteres</small>
            </div>
            <div className="request-total-box">
              <strong>Resumen</strong>
              <span id="request-total-summary" aria-live="polite">{producto.nombre} · {cantidad} {producto.unidad} · Total estimado: {totalValido ? `$${formato.format(total)}` : 'No válido'}</span>
            </div>
            {agotado && <p className="request-error" role="alert">El producto se encuentra agotado.</p>}
            {!producto.productorId && !agotado && <p className="request-availability-note">Este producto de muestra todavía no tiene un productor asociado. No se podrá registrar la solicitud hasta que se asocie una cuenta.</p>}
            {error && <div id="request-error" className="request-error" role="alert">{error}</div>}
            <div className="request-actions">
              <button id="request-cancel" className="btn-cancel" type="button" onClick={() => navigate(`/producto?producto=${producto.id}`)}>Cancelar</button>
              <button className="btn-send" type="submit" disabled={agotado || enviada || !totalValido}>{enviada ? 'Solicitud enviada' : 'Enviar solicitud'}</button>
            </div>
            {enviada && <Link to="/solicitudes">Consultar mis solicitudes</Link>}
          </form>
        </section>
      </div>
    </main>
  )
}

export default function SolicitudCompraPage() {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const valor = params.get('producto') ?? ''
  const id = /^\d+$/.test(valor) ? Number(valor) : NaN
  const producto = Number.isSafeInteger(id) && id > 0 ? ProductService.obtenerPorId(id) : null
  if (!producto) return <Navigate to="/catalogo" replace />
  return <ConsumidorLayout><FormularioSolicitud key={`${producto.id}:${search}`} producto={producto} cantidadInicial={leerCantidad(params.get('cantidad'))} /></ConsumidorLayout>
}
