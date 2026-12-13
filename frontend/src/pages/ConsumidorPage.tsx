
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'

import ConsumidorLayout from '../layouts/ConsumidorLayout'
import FavoritoButton from '../components/FavoritoButton'
import { useAuth } from '../hooks/useAuth'
import { ProductService } from '../services/productService'
import type { CategoriaProducto } from '../types/product'

const categorias: {
  nombre: string
  valor: CategoriaProducto
  icono: string
}[] = [
  { nombre: 'Frutas', valor: 'frutas', icono: '🍎' },
  { nombre: 'Verduras y hortalizas', valor: 'verduras', icono: '🥬' },
  { nombre: 'Tubérculos', valor: 'tuberculos', icono: '🥔' },
  { nombre: 'Granos', valor: 'granos', icono: '🌾' },
  { nombre: 'Otros', valor: 'otros', icono: '📦' },
]

const recomendacionesIniciales = [1, 3, 5, 6]

const imagenesRecomendadas: Record<number, string> = {
  1: 'assets/img/consumidor/recomendado-papa.webp',
  3: 'assets/img/consumidor/recomendado-tomate.webp',
  5: 'assets/img/consumidor/recomendado-zanahoria.webp',
  6: 'assets/img/consumidor/recomendado-lechuga.webp',
}

function resolverImagen(ruta: string) {
  if (/^https?:\/\//i.test(ruta)) {
    return ruta
  }

  const rutaLimpia = ruta.replace(/^(\.\.\/|\.\/|\/)+/, '')

  return `${import.meta.env.BASE_URL}${rutaLimpia}`
}

export default function ConsumidorPage() {
  const { sesion } = useAuth()

  const [busqueda, setBusqueda] = useState('')
  const [termino, setTermino] = useState('')

  const [categoria, setCategoria] =
    useState<CategoriaProducto | null>(null)

  const mostrandoRecomendados = !termino && !categoria

  const productos = mostrandoRecomendados
    ? recomendacionesIniciales.flatMap((id) => {
        const producto = ProductService.obtenerPorId(id)
        return producto ? [producto] : []
      })
    : ProductService.buscarProductos({
        texto: termino || undefined,
        categoria: categoria || undefined,
      })

  const titulo = termino
    ? productos.length
      ? `Resultados para "${termino}"`
      : `Sin resultados para "${termino}"`
    : categoria
      ? categorias.find((item) => item.valor === categoria)?.nombre
      : 'Productos recomendados'

  function manejarBusqueda(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setCategoria(null)
    setTermino(busqueda.trim())
  }

  function seleccionarCategoria(valor: CategoriaProducto) {
    setCategoria(valor)
    setBusqueda('')
    setTermino('')
  }

  function restablecerFiltros() {
    setCategoria(null)
    setBusqueda('')
    setTermino('')
  }

  return (
    <ConsumidorLayout>
      <main className="consumer-main">

        <section className="consumer-welcome">
          <h1>
            Hola, <span>{sesion?.nombre || 'Usuario'}</span>
          </h1>

          <p>
            Encuentra productos agrícolas frescos de
            Soacha y Sibaté
          </p>
        </section>

        <form
          className="consumer-search"
          onSubmit={manejarBusqueda}
        >
          <label
            className="consumer-search-field"
            htmlFor="consumer-search-input"
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="17" cy="17" r="11.5" />
              <path d="M25.5 25.5L35 35" />
            </svg>

            <input
              id="consumer-search-input"
              type="search"
              placeholder="Buscar productos agrícolas"
              aria-label="Buscar productos agrícolas"
              value={busqueda}
              onChange={(event) =>
                setBusqueda(event.target.value)
              }
            />
          </label>

          <button type="submit">Buscar</button>
        </form>

        <section className="category-section" id="categorias">
          <div className="section-heading">
            <h2>Categorías</h2>

            <Link to="/categorias">
              Ver todas <span>→</span>
            </Link>
          </div>

          <div className="category-list">
            {categorias.map((item) => (
              <button
                key={item.valor}
                type="button"
                className={
                  categoria === item.valor
                    ? 'category-card active'
                    : 'category-card'
                }
                aria-pressed={categoria === item.valor}
                onClick={() =>
                  seleccionarCategoria(item.valor)
                }
              >
                <span
                  aria-hidden="true"
                  style={{ fontSize: '28px' }}
                >
                  {item.icono}
                </span>

                <span>{item.nombre}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="recommendations-section">
          <div className="section-heading">
            <h2>{titulo}</h2>

            <Link to="/catalogo">
              Ver todos <span>→</span>
            </Link>
          </div>

          {!mostrandoRecomendados && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={restablecerFiltros}
            >
              Restablecer filtros
            </button>
          )}

          <div
            className={
              productos.length > 4
                ? 'recommendations-grid has-many-products'
                : 'recommendations-grid'
            }
            aria-live="polite"
          >
            {productos.map((producto) => {
              const imagen = mostrandoRecomendados
                ? imagenesRecomendadas[producto.id]
                  || producto.imagen
                : producto.imagen

              return (
                <article
                  className="product-card"
                  key={producto.id}
                >
                  <img
                    src={resolverImagen(imagen)}
                    alt={producto.nombre}
                    loading="lazy"
                    onError={(event) => {
                      const alternativa =
                        resolverImagen(producto.imagen)

                      if (
                        event.currentTarget.getAttribute('src')
                        !== alternativa
                      ) {
                        event.currentTarget.src = alternativa
                      }
                    }}
                  />

                  <div className="product-copy">
                    <h3>{producto.nombre}</h3>

                    <strong>
                      ${new Intl.NumberFormat('es-CO')
                        .format(producto.precio)}
                      /{producto.unidad}
                    </strong>

                    <small>
                      Productor: {producto.productor}
                    </small>

                    <small>
                      {producto.disponible
                        ? 'Disponible'
                        : 'No disponible'}
                    </small>

                    <div className="product-actions">
                      <Link
                        to={`/producto?producto=${producto.id}`}
                      >
                        Ver productos
                      </Link>
                      <FavoritoButton producto={producto} />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {productos.length === 0 && (
            <div
              className="consumer-products-empty"
              role="status"
            >
              <strong>No se encontraron productos.</strong>

              <span>
                Puedes consultar el catálogo completo
                para ver las demás opciones.
              </span>

              <Link to="/catalogo">Ver catálogo</Link>
            </div>
          )}
        </section>

        <aside className="consumer-tip">
          <strong>Consejo</strong>

          <span>
            Puedes revisar tus solicitudes desde el
            menú superior y consultar el estado de
            cada compra.
          </span>
        </aside>

      </main>
    </ConsumidorLayout>
  )
}
