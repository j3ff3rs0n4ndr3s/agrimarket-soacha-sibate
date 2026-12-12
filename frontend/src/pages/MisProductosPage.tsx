import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ProducerHeader from '../components/ProducerHeader'
import { ProductService } from '../services/productService'
import type { EstadoModeracion, Producto } from '../types/product'

const MODERACION_TEXTO: Record<EstadoModeracion, { etiqueta: string; color: string }> = {
  publicado: { etiqueta: 'Moderación: Publicado', color: '#2e7d32' },
  revision: { etiqueta: 'Moderación: En revisión', color: '#b45309' },
  oculto: { etiqueta: 'Moderación: Oculto por administración', color: '#b91c1c' },
}

function formatearUltimaActualizacion(productos: Producto[]): string {
  const marcas = productos
    .map((p) => Number(p.fecha) || 0)
    .filter((f) => f > 0)

  if (!marcas.length) return 'Sin publicaciones'

  const reciente = new Date(Math.max(...marcas))
  if (Number.isNaN(reciente.getTime())) return 'Sin publicaciones'

  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(reciente)
    .replace('.', '')
}

export default function MisProductosPage() {
  const navigate = useNavigate()

  const [productos, setProductos] = useState<Producto[]>(() => ProductService.listarMisProductos())
  const [resumen, setResumen] = useState(() => ProductService.resumirMisProductos())
  const [, setVersionStorage] = useState(0)
  const [productoAEliminar, setProductoAEliminar] = useState<Producto | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const hojas = [
      `${base}css/mis-productos.css`,
      `${base}css/menu-cuenta.css`,
      `${base}css/mis-productos-movil.css`,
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
    ])

    const manejarStorage = (evento: StorageEvent) => {
      if (evento.key === null || clavesRelevantes.has(evento.key)) {
        setProductos(ProductService.listarMisProductos())
        setResumen(ProductService.resumirMisProductos())
        setVersionStorage((v) => v + 1)
      }
    }

    window.addEventListener('storage', manejarStorage)
    return () => window.removeEventListener('storage', manejarStorage)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const refrescarInventario = () => {
    setProductos(ProductService.listarMisProductos())
    setResumen(ProductService.resumirMisProductos())
    setVersionStorage((v) => v + 1)
  }

  const ultimaActualizacion = useMemo(
    () => formatearUltimaActualizacion(productos),
    [productos],
  )

  const manejarCambiarDisponibilidad = (producto: Producto) => {
    const resultado = ProductService.cambiarDisponibilidad(producto.id)
    if (!resultado.exito) {
      setToast(resultado.mensaje)
      return
    }

    refrescarInventario()
    setToast(
      `${producto.nombre} ahora está ${resultado.producto?.disponible ? 'disponible' : 'agotado'}.`,
    )
  }

  const manejarConfirmarEliminacion = () => {
    if (!productoAEliminar) return

    const nombreEliminado = productoAEliminar.nombre
    const resultado = ProductService.eliminarProducto(productoAEliminar.id)
    setProductoAEliminar(null)

    if (!resultado.exito) {
      setToast(resultado.mensaje)
      return
    }

    refrescarInventario()
    setToast(`${nombreEliminado} fue eliminado de tus publicaciones.`)
  }

  return (
    <>
      <ProducerHeader variant="products" />

      <main className="products-shell">
        <section className="products-heading">
          <div>
            <h1>Mis productos</h1>
            <p>Administra tus publicaciones, disponibilidad y acciones.</p>
          </div>

          <Link className="new-product-top" to="/publicar-producto">
            Nuevo producto
          </Link>
        </section>

        <section className="products-stage">
          <div className="products-table-card">
            <div className="table-title-row">
              <h2>Mis productos</h2>
              <Link to="/publicar-producto" className="new-product-button">
                <span>+</span> Nuevo producto
              </Link>
            </div>

            <div className="products-table">
              <div className="products-table-head">
                <span>Foto</span>
                <span>Nombre</span>
                <span>Estado</span>
                <span>Acc.</span>
              </div>

              {productos.length > 0 ? (
                <div>
                  {productos.map((producto) => {
                    const estadoMod = ProductService.obtenerEstadoModeracion(producto.id)
                    const infoMod = MODERACION_TEXTO[estadoMod]

                    return (
                      <article className="product-row" key={producto.id}>
                        <img
                          className="product-thumb"
                          src={producto.imagen}
                          alt={producto.nombre}
                        />
                        <div className="product-name">
                          <div>{producto.nombre}</div>
                          <small
                            style={{
                              display: 'block',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              color: infoMod.color,
                              marginTop: '2px',
                            }}
                          >
                            {infoMod.etiqueta}
                          </small>
                        </div>

                        <button
                          className={`status-button ${producto.disponible ? 'available' : 'soldout'}`}
                          type="button"
                          title="Cambiar disponibilidad"
                          onClick={() => manejarCambiarDisponibilidad(producto)}
                        >
                          {producto.disponible ? 'Disponible' : 'Agotado'}
                        </button>

                        <div className="actions-cell">
                          <button
                            className="icon-action edit"
                            type="button"
                            aria-label={`Editar ${producto.nombre}`}
                            title="Editar"
                            onClick={() => navigate(`/publicar-producto?editar=${producto.id}`)}
                          >
                            <svg viewBox="0 0 32 32" aria-hidden="true">
                              <path d="M7 25l2-7L21 6l5 5-12 12-7 2Z"></path>
                              <path d="m18.5 8.5 5 5"></path>
                            </svg>
                          </button>

                          <button
                            className="icon-action delete"
                            type="button"
                            aria-label={`Eliminar ${producto.nombre}`}
                            title="Eliminar"
                            onClick={() => setProductoAEliminar(producto)}
                          >
                            <svg viewBox="0 0 32 32" aria-hidden="true">
                              <path d="M9 10v17h14V10"></path>
                              <path d="M6 10h20M12 10V6h8v4M13 14v9M19 14v9"></path>
                            </svg>
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <div className="products-empty">
                  <strong>Aún no tienes productos publicados.</strong>
                  <span>
                    Publica tu primer producto para comenzar a ofrecerlo en AgriMarket.
                  </span>
                  <Link to="/publicar-producto">Publicar producto</Link>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="products-summary">
          <strong>Resumen</strong>
          <span>
            {resumen.activos} {resumen.activos === 1 ? 'producto activo' : 'productos activos'}
          </span>
          <i>·</i>
          <span>
            {resumen.agotados} {resumen.agotados === 1 ? 'agotado' : 'agotados'}
          </span>
          <i>·</i>
          <span>Última actualización: {ultimaActualizacion}</span>
        </section>
      </main>

      {productoAEliminar && (
        <div
          className="delete-dialog"
          onClick={(e) => {
            if (e.target === e.currentTarget) setProductoAEliminar(null)
          }}
        >
          <div
            className="delete-dialog-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <h2 id="delete-title">Eliminar producto</h2>
            <p>
              ¿Deseas eliminar <strong>{productoAEliminar.nombre}</strong> de tus publicaciones?
            </p>
            <div className="delete-dialog-actions">
              <button
                className="delete-cancel"
                type="button"
                onClick={() => setProductoAEliminar(null)}
              >
                Cancelar
              </button>
              <button
                className="delete-confirm"
                type="button"
                onClick={manejarConfirmarEliminacion}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="products-toast">{toast}</div>}
    </>
  )
}