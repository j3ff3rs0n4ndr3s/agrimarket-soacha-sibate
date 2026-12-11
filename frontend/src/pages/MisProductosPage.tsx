import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ProducerHeader from '../components/ProducerHeader'
import { ProductService } from '../services/productService'
import type { Producto } from '../types/product'

export default function MisProductosPage() {
  const navigate = useNavigate()

  const [productos, setProductos] = useState<Producto[]>(() => ProductService.listarMisProductos())
  const [resumen, setResumen] = useState(() => ProductService.resumirMisProductos())
  const [productoAEliminar, setProductoAEliminar] = useState<Producto | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const hojas = [
      '/css/mis-productos.css',
      '/css/menu-cuenta.css',
      '/css/mis-productos-movil.css',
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
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const refrescarInventario = () => {
    setProductos(ProductService.listarMisProductos())
    setResumen(ProductService.resumirMisProductos())
  }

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
                  {productos.map((producto) => (
                    <article className="product-row" key={producto.id}>
                      <img
                        className="product-thumb"
                        src={producto.imagen}
                        alt={producto.nombre}
                      />
                      <div className="product-name">{producto.nombre}</div>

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
                  ))}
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
          <span>Última actualización: hoy</span>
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