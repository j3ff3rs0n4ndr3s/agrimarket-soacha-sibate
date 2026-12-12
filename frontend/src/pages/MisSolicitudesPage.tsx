import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import { useAuth } from '../hooks/useAuth'
import { ProductService } from '../services/productService'
import { RequestService } from '../services/requestService'
import type { EstadoSolicitud, FiltrosSolicitudes, Solicitud } from '../types/request'

const filtros: { valor: 'Todas' | EstadoSolicitud; etiqueta: string }[] = [
  { valor: 'Todas', etiqueta: 'Todas' },
  { valor: 'Pendiente', etiqueta: 'Pendientes' },
  { valor: 'Aceptada', etiqueta: 'Aceptadas' },
  { valor: 'Rechazada', etiqueta: 'Rechazadas' },
  { valor: 'Finalizada', etiqueta: 'Finalizadas' },
  { valor: 'Cancelada', etiqueta: 'Canceladas' },
]
const dinero = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 2 })
const cantidadFormato = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 10 })
const fechaFormato = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function fechaLegible(fecha: string) {
  const valor = new Date(fecha)
  return Number.isNaN(valor.getTime()) ? 'Fecha no disponible' : fechaFormato.format(valor)
}

function imagen(ruta: string) {
  if (/^(https?:|data:|blob:)/i.test(ruta) || ruta.startsWith('/')) return ruta
  return `${import.meta.env.BASE_URL}${ruta.replace(/^(\.\.\/|\.\/)+/, '')}`
}

const ajustes = `
  body .requests-shell { --green: var(--ag-green, #2e7d32); --muted: var(--ag-muted, #60706a); --border: var(--ag-border, #dfe4e1); --green-soft: #e5f3e6; --radius-lg: 18px; }
  body .requests-shell :is(.requests-heading,.requests-panel,.request-card,.stat-card) { min-width: 0; overflow-wrap: anywhere; }
  body .requests-shell .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 700; }
  body .requests-shell .btn-primary { background: var(--green); color: white; }
  body .requests-shell .requests-search { display: grid; gap: 6px; margin-top: 18px; }
  body .requests-shell .requests-search label { font-size: 13px; font-weight: 700; }
  body .requests-shell .requests-search input { width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid var(--border); border-radius: 8px; background: white; color: var(--ag-text, #21312a); font: inherit; }
  body .requests-shell .requests-feedback { margin-top: 16px; padding: 12px; border: 1px solid var(--border); border-radius: 8px; color: var(--green); background: #f4faf4; }
  body .requests-shell .requests-feedback.is-error { color: #9c3030; background: #fdecec; }
  body .requests-shell .request-image { display: block; }
  body .requests-shell .request-details { grid-template-columns: repeat(4,minmax(0,1fr)); }
  body .requests-shell .request-details > div { min-width: 0; overflow-wrap: anywhere; }
  body .requests-shell .request-footer { flex-wrap: wrap; }
  body .requests-shell .request-extra { margin-top: 12px; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
  body .requests-shell .request-extra summary { cursor: pointer; color: var(--green); font-weight: 700; }
  body .requests-shell .request-extra p { white-space: pre-wrap; margin: 8px 0 0; }
  body .requests-shell :is(a,button,input,summary):focus-visible { outline: 2px solid #1b5e20; outline-offset: 2px; }
  @media (max-width: 960px) { body .requests-shell .request-details { grid-template-columns: repeat(2,minmax(0,1fr)); } }
  @media (max-width: 600px) {
    body .requests-shell .request-extra { grid-column: 1/-1; margin: 0; }
    body .requests-shell .request-extra summary { min-height: 44px; padding: 12px 0; }
    body .requests-shell .requests-search { margin-top: 12px; }
    body .requests-shell .requests-search input { font-size: 16px; }
  }
`

function FotoSolicitud({ ruta, nombre }: { ruta: string; nombre: string }) {
  const [fallo, setFallo] = useState(false)
  return ruta && !fallo
    ? <img src={imagen(ruta)} alt={nombre} loading="lazy" onError={() => setFallo(true)} />
    : <span className="request-image-fallback">Sin fotografía</span>
}

function TarjetaSolicitud({ solicitud, cancelar }: { solicitud: Solicitud; cancelar: (id: number) => void }) {
  const producto = ProductService.obtenerPorId(solicitud.productoId)
  const destino = `/producto?producto=${solicitud.productoId}`
  const foto = <FotoSolicitud key={producto?.imagen || ''} ruta={producto?.imagen || ''} nombre={solicitud.producto} />
  return (
    <article className="request-card">
      {producto ? <Link className="request-image" to={destino} aria-label={`Ver ${solicitud.producto}`}>{foto}</Link> : <div className="request-image">{foto}</div>}
      <div className="request-main">
        <div className="request-title-row">
          <div>
            <span className="request-code" title={`Solicitud #${solicitud.id}`}>Solicitud #{String(solicitud.id).slice(-6)}</span>
            <h3>{solicitud.producto}</h3>
            <p>Productor: {solicitud.productor}</p>
          </div>
          <span className={`request-status status-${solicitud.estado.toLowerCase()}`}>{solicitud.estado}</span>
        </div>
        <div className="request-details">
          <div><span>Cantidad</span><strong>{cantidadFormato.format(solicitud.cantidad)} {solicitud.unidad}</strong></div>
          <div><span>Precio unitario</span><strong>{dinero.format(solicitud.precioUnitario)}</strong></div>
          <div><span>Total estimado</span><strong>{dinero.format(solicitud.totalEstimado)}</strong></div>
          <div><span>Enviada</span><strong>{fechaLegible(solicitud.fecha)}</strong></div>
        </div>
        <details className="request-extra">
          <summary>Detalles de la solicitud</summary>
          <p>Número: {solicitud.id}</p>
          <p>Mensaje: {solicitud.mensaje || 'Sin mensaje'}</p>
          {(solicitud.fechaActualizacion || solicitud.actualizadoEn) && <p>Última actualización: {fechaLegible(solicitud.fechaActualizacion || solicitud.actualizadoEn || '')}</p>}
        </details>
        <div className="request-footer">
          {producto ? <Link to={destino}>Ver producto</Link> : <span>Producto no disponible en catálogo</span>}
          {solicitud.estado === 'Pendiente' && <button type="button" className="request-cancel" onClick={() => cancelar(solicitud.id)}>Cancelar solicitud</button>}
        </div>
      </div>
    </article>
  )
}

function Historial() {
  const [filtro, setFiltro] = useState<'Todas' | EstadoSolicitud>('Todas')
  const [texto, setTexto] = useState('')
  const [, refrescar] = useState(0)
  const [aviso, setAviso] = useState<{ mensaje: string; error: boolean } | null>(null)

  useEffect(() => {
    const titulo = document.title
    document.title = 'Mis solicitudes | AgriMarket'
    const enlaces = ['solicitudes.css', 'solicitudes-movil.css'].map(archivo => {
      const enlace = document.createElement('link')
      enlace.rel = 'stylesheet'
      enlace.href = `${import.meta.env.BASE_URL}css/${archivo}`
      document.head.appendChild(enlace)
      return enlace
    })
    const actualizar = () => refrescar(n => n + 1)
    window.addEventListener('storage', actualizar)
    window.addEventListener('focus', actualizar)
    window.addEventListener('pageshow', actualizar)
    return () => {
      enlaces.forEach(enlace => enlace.remove())
      window.removeEventListener('storage', actualizar)
      window.removeEventListener('focus', actualizar)
      window.removeEventListener('pageshow', actualizar)
      document.title = titulo
    }
  }, [])

  // Los contadores representan todas las solicitudes propias, no solo las filtradas.
  const resumen = RequestService.resumirSolicitudes()
  const criterios: FiltrosSolicitudes = { texto: texto.trim() }
  if (filtro !== 'Todas') criterios.estado = filtro
  const solicitudes = RequestService.listarMisSolicitudes(criterios)
  const indicadores = [
    ['Total', 'total', resumen.total], ['Pendientes', 'pendientes', resumen.pendientes],
    ['Aceptadas', 'aceptadas', resumen.aceptadas], ['Rechazadas', 'rechazadas', resumen.rechazadas],
    ['Finalizadas', 'finalizadas', resumen.finalizadas], ['Canceladas', 'canceladas', resumen.canceladas],
  ] as const

  function cancelar(id: number) {
    if (!window.confirm('¿Cancelar esta solicitud? El productor verá el cambio y no podrá aceptarla.')) return
    // El servicio vuelve a comprobar la cuenta, el propietario y el estado antes de escribir.
    const resultado = RequestService.cancelarSolicitud(id)
    setAviso({ mensaje: resultado.mensaje, error: !resultado.exito })
    if (resultado.exito) setFiltro('Cancelada')
    refrescar(n => n + 1)
  }

  return (
    <main className="requests-shell">
      <style>{ajustes}</style>
      <section className="requests-heading">
        <div><span className="eyebrow">Seguimiento de compras</span><h1>Mis solicitudes</h1><p>Consulta las compras que has enviado y revisa la respuesta de cada productor.</p></div>
        <Link className="btn btn-primary" to="/catalogo">Explorar productos</Link>
      </section>
      <section className="request-stats" aria-label="Resumen de solicitudes">
        {indicadores.map(([etiqueta, clave, valor]) => <article className="stat-card" key={clave}><span>{etiqueta}</span><strong id={`stat-${clave}`}>{valor}</strong></article>)}
      </section>
      <section className="requests-panel" aria-labelledby="requests-history-title">
        <div className="requests-toolbar">
          <div><h2 id="requests-history-title">Historial</h2><p id="requests-count-copy" aria-live="polite">{resumen.total === 0 ? 'No tienes solicitudes registradas.' : `${solicitudes.length} de ${resumen.total} solicitudes registradas.`}</p></div>
          <div className="status-filters" role="group" aria-label="Filtrar solicitudes por estado">
            {filtros.map(item => <button key={item.valor} className={`filter-chip${filtro === item.valor ? ' active' : ''}`} type="button" aria-pressed={filtro === item.valor} onClick={() => { setFiltro(item.valor); setAviso(null) }}>{item.etiqueta}</button>)}
          </div>
        </div>
        <div className="requests-search"><label htmlFor="requests-search">Buscar solicitudes</label><input id="requests-search" type="search" placeholder="Producto, productor o mensaje" value={texto} onChange={event => { setTexto(event.target.value); setAviso(null) }} /></div>
        {aviso && <p className={`requests-feedback${aviso.error ? ' is-error' : ''}`} role={aviso.error ? 'alert' : 'status'}>{aviso.mensaje}</p>}
        {solicitudes.length > 0 ? (
          <div id="requests-list" className="requests-list">{solicitudes.map(solicitud => <TarjetaSolicitud key={solicitud.id} solicitud={solicitud} cancelar={cancelar} />)}</div>
        ) : resumen.total === 0 ? (
          <div id="requests-empty" className="requests-empty"><div className="empty-icon" aria-hidden="true">🌱</div><h2>Aún no hay solicitudes</h2><p>Cuando solicites un producto, aquí podrás seguir su estado.</p><Link className="btn btn-primary" to="/catalogo">Ir al catálogo</Link></div>
        ) : (
          <div className="filtered-empty">No hay solicitudes que coincidan con los filtros. <button type="button" className="filter-chip" onClick={() => { setFiltro('Todas'); setTexto(''); setAviso(null) }}>Limpiar filtros</button></div>
        )}
      </section>
    </main>
  )
}

export default function MisSolicitudesPage() {
  const { sesion } = useAuth()
  return <ConsumidorLayout><Historial key={sesion?.id || 'sin-sesion'} /></ConsumidorLayout>
}
