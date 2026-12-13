import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router'

import Header from '../components/Header'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import FavoritoButton from '../components/FavoritoButton'
import { useAuth } from '../hooks/useAuth'
import { ProductService } from '../services/productService'
import type { CategoriaProducto } from '../types/product'

const categorias: { valor: CategoriaProducto; nombre: string }[] = [
  { valor: 'frutas', nombre: 'Frutas' },
  { valor: 'verduras', nombre: 'Verduras y hortalizas' },
  { valor: 'tuberculos', nombre: 'Tubérculos' },
  { valor: 'granos', nombre: 'Granos' },
  { valor: 'otros', nombre: 'Otros productos' },
]

type Orden = 'recientes' | 'precio-asc' | 'precio-desc' | 'nombre'

interface Filtros {
  texto: string
  categorias: CategoriaProducto[]
  minimo: string
  maximo: string
  disponibles: boolean
  agotados: boolean
}

const productosPorPagina = 6
const formatoPrecio = new Intl.NumberFormat('es-CO')

function filtrosIniciales(query: string): Filtros {
  const parametros = new URLSearchParams(query)
  const categoria = categorias.find(
    (item) => item.valor === parametros.get('categoria'),
  )

  return {
    texto: parametros.get('q') ?? '',
    categorias: categoria ? [categoria.valor] : [],
    minimo: '',
    maximo: '',
    disponibles: true,
    agotados: false,
  }
}

function resolverImagen(ruta: string) {
  if (/^(https?:|data:|blob:)/i.test(ruta) || ruta.startsWith('/')) {
    return ruta
  }
  return `${import.meta.env.BASE_URL}${ruta.replace(/^(\.\.\/|\.\/)+/, '')}`
}

function IconoBusqueda() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m21 20-5.2-5.2a7.5 7.5 0 1 0-1 1L20 21l1-1Zm-11.5-5A5.5 5.5 0 1 1 9.5 4a5.5 5.5 0 0 1 0 11Z" />
    </svg>
  )
}

// Ajustes exclusivos del catálogo React: no alteran los CSS compartidos.
const estilosCatalogo = `
  body .catalog-shell .catalog-product-grid {
    row-gap: 24px;
    grid-auto-rows: auto;
    align-content: start;
    align-items: start;
  }
  body .catalog-shell .catalog-product-card .product-actions {
    grid-template-columns: minmax(0, 1fr);
  }
  body .catalog-shell .catalog-product-card .product-actions:has(.favorite-button) {
    display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center;
  }
  body .catalog-shell .catalog-product-card .product-button {
    width: 100%;
  }
  body .catalog-shell .catalog-filter-actions {
    display: grid;
    gap: 10px;
  }
  body .catalog-shell .catalog-filter-actions button {
    width: 100%;
    min-height: 44px;
    margin: 0;
    border-radius: 8px;
  }
  body .catalog-shell .catalog-filter-error {
    color: #a51d24;
    background: #fff2f2;
    border: 1px solid #efb2b6;
    border-radius: 8px;
    padding: 10px;
    margin: 0 0 12px;
    font-size: 13px;
    line-height: 1.4;
  }
  body .catalog-shell .catalog-pagination button:disabled {
    opacity: .5;
    cursor: not-allowed;
  }
  @media (max-width: 600px) {
    body .catalog-shell .catalog-product-grid { row-gap: 12px; }

    /* La tarjeta móvil mantiene la imagen a la izquierda y el texto
       agrupado a la derecha, incluso si los estilos antiguos usan grid. */
    body .catalog-shell #catalog-product-grid .catalog-product-card {
      display: grid;
      grid-template-columns: 68px minmax(0, 1fr);
      grid-template-rows: auto;
      grid-template-areas: none;
      align-items: center;
      gap: 12px;
      padding: 12px;
      min-width: 0;
      min-height: 0;
      height: auto;
    }
    body .catalog-shell #catalog-product-grid .catalog-product-card > img {
      grid-area: 1 / 1 / 2 / 2;
      position: static;
      inset: auto;
      transform: none;
      width: 68px;
      height: 68px;
      margin: 0;
      object-fit: cover;
      border-radius: 8px;
    }
    body .catalog-shell #catalog-product-grid .catalog-product-card > .product-content {
      grid-area: 1 / 2 / 2 / 3;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
      position: static;
      inset: auto;
      transform: none;
      min-width: 0;
      width: auto;
      height: auto;
      margin: 0;
      padding: 0;
    }
    body .catalog-shell #catalog-product-grid .product-content > :is(h3, strong, p, .product-actions) {
      position: static;
      inset: auto;
      transform: none;
      grid-area: auto;
      width: auto;
      height: auto;
      margin: 0;
      min-width: 0;
      line-height: 1.35;
      overflow-wrap: anywhere;
    }
    body .catalog-shell #catalog-product-grid .product-content > p {
      display: block;
      white-space: normal;
    }
    body .catalog-shell #catalog-product-grid .product-content > .product-actions {
      display: block;
      margin-top: 4px;
    }
    body .catalog-shell #catalog-product-grid .product-actions .product-button {
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      height: auto;
      margin: 0;
    }
  }
`

function CatalogoContenido() {
  const { search, hash } = useLocation()
  const [filtros, setFiltros] = useState(() => filtrosIniciales(search))
  const [aplicados, setAplicados] = useState(() => filtrosIniciales(search))
  const [orden, setOrden] = useState<Orden>('recientes')
  const [pagina, setPagina] = useState(1)
  const [error, setError] = useState('')
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(hash === '#categorias')
  const botonFiltros = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const enlace = document.createElement('link')
    enlace.rel = 'stylesheet'
    enlace.href = `${import.meta.env.BASE_URL}css/catalogo-movil.css`
    document.head.appendChild(enlace)
    return () => enlace.remove()
  }, [])

  const productos = ProductService.buscarProductos({
    texto: aplicados.texto,
    precioMinimo: aplicados.minimo === '' ? undefined : Number(aplicados.minimo),
    precioMaximo: aplicados.maximo === '' ? undefined : Number(aplicados.maximo),
  }).filter((producto) => {
    const coincideCategoria = aplicados.categorias.length === 0 ||
      aplicados.categorias.includes(producto.categoria)
    const coincideDisponibilidad = producto.disponible
      ? aplicados.disponibles
      : aplicados.agotados
    return coincideCategoria && coincideDisponibilidad
  })

  productos.sort((a, b) => {
    switch (orden) {
      case 'precio-asc': return a.precio - b.precio
      case 'precio-desc': return b.precio - a.precio
      case 'nombre': return a.nombre.localeCompare(b.nombre, 'es')
      default: return b.fecha - a.fecha
    }
  })

  const totalPaginas = Math.max(1, Math.ceil(productos.length / productosPorPagina))
  const paginaActual = Math.min(pagina, totalPaginas)
  const productosVisibles = productos.slice(
    (paginaActual - 1) * productosPorPagina,
    paginaActual * productosPorPagina,
  )

  function cambiarCategoria(valor: CategoriaProducto) {
    setFiltros((anterior) => ({
      ...anterior,
      categorias: anterior.categorias.includes(valor)
        ? anterior.categorias.filter((item) => item !== valor)
        : [...anterior.categorias, valor],
    }))
  }

  function aplicarFiltros(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const minimo = filtros.minimo === '' ? undefined : Number(filtros.minimo)
    const maximo = filtros.maximo === '' ? undefined : Number(filtros.maximo)
    const entradaInvalida = Array.from(
      event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="number"]'),
    ).some((entrada) => entrada.validity.badInput)

    if (entradaInvalida ||
      (minimo !== undefined && (!Number.isFinite(minimo) || minimo < 0)) ||
      (maximo !== undefined && (!Number.isFinite(maximo) || maximo < 0))) {
      setError('Introduce precios válidos y no negativos.')
      return
    }
    if (minimo !== undefined && maximo !== undefined && minimo > maximo) {
      setError('El precio mínimo no puede superar al máximo.')
      return
    }
    setError('')
    setAplicados({ ...filtros })
    setPagina(1)
    setFiltrosAbiertos(false)
    if (window.matchMedia('(max-width: 600px)').matches) {
      botonFiltros.current?.focus({ preventScroll: true })
    }
  }

  function cambiarBusqueda(texto: string) {
    setFiltros((anterior) => ({ ...anterior, texto }))
    setAplicados((anterior) => ({ ...anterior, texto }))
    setPagina(1)
  }

  function limpiarFiltros() {
    const iniciales = filtrosIniciales('')
    setFiltros(iniciales)
    setAplicados(iniciales)
    setOrden('recientes')
    setPagina(1)
    setError('')
  }

  return (
    <main className="catalog-shell">
      <style>{estilosCatalogo}</style>
      <section className="catalog-intro" aria-labelledby="catalog-title">
        <h1 id="catalog-title">Catálogo de productos</h1>
        <p>Explora productos agrícolas locales de Soacha y Sibaté.</p>
      </section>

      <div className="catalog-layout">
        <button
          ref={botonFiltros}
          type="button"
          className="catalog-mobile-filter"
          aria-expanded={filtrosAbiertos}
          aria-controls="catalog-filters"
          onClick={() => setFiltrosAbiertos((valor) => !valor)}
        >
          <span>Filtros: categoría · disponibilidad · precio</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>

        <aside
          id="catalog-filters"
          className={`filters-panel${filtrosAbiertos ? ' is-open' : ''}`}
          aria-label="Filtros del catálogo"
        >
          <form onSubmit={aplicarFiltros} noValidate>
            <h2>Filtros</h2>
            <div className="filter-group">
              <label htmlFor="sidebar-search">Buscar</label>
              <div className="search-control search-control-small">
                <IconoBusqueda />
                <input id="sidebar-search" type="search"
                  placeholder="Buscar productos agrícolas" value={filtros.texto}
                  onChange={(event) => setFiltros({ ...filtros, texto: event.target.value })}
                />
              </div>
            </div>

            <div className="filter-group" id="categorias">
              <h3>Categorías</h3>
              {categorias.map((categoria) => (
                <label className="check-row" key={categoria.valor}>
                  <input type="checkbox" name="categoria" value={categoria.valor}
                    checked={filtros.categorias.includes(categoria.valor)}
                    onChange={() => cambiarCategoria(categoria.valor)}
                  />
                  <span>{categoria.nombre}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h3>Rango de precio</h3>
              <div className="price-row">
                <input id="precio-min" type="number" min="0" step="100"
                  placeholder="Mínimo" aria-label="Precio mínimo" value={filtros.minimo}
                  aria-describedby={error ? 'catalog-filter-error' : undefined}
                  aria-invalid={Boolean(error)}
                  onChange={(event) => setFiltros({ ...filtros, minimo: event.target.value })}
                />
                <input id="precio-max" type="number" min="0" step="100"
                  placeholder="Máximo" aria-label="Precio máximo" value={filtros.maximo}
                  aria-describedby={error ? 'catalog-filter-error' : undefined}
                  aria-invalid={Boolean(error)}
                  onChange={(event) => setFiltros({ ...filtros, maximo: event.target.value })}
                />
              </div>
            </div>

            <div className="filter-group">
              <h3>Disponibilidad</h3>
              <label className="check-row">
                <input id="disponibles" type="checkbox" checked={filtros.disponibles}
                  onChange={(event) => setFiltros({ ...filtros, disponibles: event.target.checked })}
                />
                <span>Disponibles</span>
              </label>
              <label className="check-row">
                <input id="agotados" type="checkbox" checked={filtros.agotados}
                  onChange={(event) => setFiltros({ ...filtros, agotados: event.target.checked })}
                />
                <span>Agotados</span>
              </label>
            </div>

            {error && <p id="catalog-filter-error" className="catalog-filter-error" role="alert">{error}</p>}
            <div className="catalog-filter-actions">
              <button id="aplicar-filtros" type="submit" className="btn btn-primary apply-filters">
                Aplicar filtros
              </button>
              <button type="button" className="btn btn-outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            </div>
          </form>
        </aside>

        <section className="catalog-content" aria-label="Listado de productos">
          <div className="catalog-toolbar">
            <div className="search-control catalog-search">
              <IconoBusqueda />
              <input id="catalog-search" type="search" placeholder="Buscar productos agrícolas"
                aria-label="Buscar productos" value={filtros.texto}
                onChange={(event) => cambiarBusqueda(event.target.value)}
              />
            </div>
            <select id="ordenar-productos" className="sort-select" aria-label="Ordenar productos"
              value={orden} onChange={(event) => { setOrden(event.target.value as Orden); setPagina(1) }}
            >
              <option value="recientes">Ordenar: Más recientes</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
          </div>

          <div className="catalog-results-heading" aria-live="polite">
            <h2>Productos (<span id="product-count">{productos.length}</span>)</h2>
          </div>

          <div id="catalog-product-grid" className="catalog-product-grid">
            {productosVisibles.map((producto) => (
              <article className="catalog-product-card" key={producto.id}>
                <img src={resolverImagen(producto.imagen)} alt={producto.nombre} loading="lazy" />
                <div className="product-content">
                  <h3>{producto.nombre}</h3>
                  <strong>${formatoPrecio.format(producto.precio)}/{producto.unidad}</strong>
                  <p>Productor: {producto.productor}</p>
                  <p>{producto.disponible ? 'Disponible' : 'Agotado'}</p>
                  <div className="product-actions">
                    <Link className="btn btn-primary product-button" to={`/producto?producto=${producto.id}`}>
                      Ver producto
                    </Link>
                    <FavoritoButton producto={producto} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {productos.length === 0 && (
            <div id="empty-state" className="catalog-empty" role="status">
              No encontramos productos con esos filtros.
            </div>
          )}

          {totalPaginas > 1 && (
            <nav id="catalog-pagination" className="catalog-pagination" aria-label="Paginación del catálogo">
              <button type="button" className="page-next" disabled={paginaActual === 1}
                onClick={() => setPagina(paginaActual - 1)}>
                Anterior
              </button>
              {Array.from({ length: totalPaginas }, (_, indice) => indice + 1).map((numero) => (
                <button type="button" key={numero}
                  className={`page-number${numero === paginaActual ? ' active' : ''}`}
                  aria-current={numero === paginaActual ? 'page' : undefined}
                  onClick={() => setPagina(numero)}>
                  {numero}
                </button>
              ))}
              <button type="button" className="page-next" disabled={paginaActual === totalPaginas}
                onClick={() => setPagina(paginaActual + 1)}>
                Siguiente →
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  )
}

export default function CatalogoPage() {
  const { sesion } = useAuth()
  const { search, hash } = useLocation()
  const clave = `${search}${hash}`

  if (sesion?.rol === 'consumidor') {
    return (
      <ConsumidorLayout>
        <CatalogoContenido key={clave} />
      </ConsumidorLayout>
    )
  }

  return (
    <>
      <Header />
      <CatalogoContenido key={clave} />
    </>
  )
}
