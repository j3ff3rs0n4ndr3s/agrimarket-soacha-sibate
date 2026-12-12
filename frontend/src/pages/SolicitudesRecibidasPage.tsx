import { useEffect, useMemo, useState } from 'react'
import ProducerHeader from '../components/ProducerHeader'
import { ProductService } from '../services/productService'
import { RequestService } from '../services/requestService'
import type { EstadoSolicitud, ResumenSolicitudes, Solicitud } from '../types/request'

type FiltroSolicitud = 'Todas' | EstadoSolicitud

function normalizar(texto: string): string {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function estadoClase(estado: string): string {
  return `status-${normalizar(estado).replace(/\s+/g, '-')}`
}

function formatearFecha(fecha?: string): string {
  if (!fecha) return 'Sin fecha'

  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return String(fecha)

  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(valor)
    .replace('.', '')
}

function formatearPrecio(valor?: number): string {
  return new Intl.NumberFormat('es-CO').format(Number(valor) || 0)
}

export default function SolicitudesRecibidasPage() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(() =>
    RequestService.listarSolicitudesRecibidas(),
  )
  const [resumen, setResumen] = useState<ResumenSolicitudes>(() =>
    RequestService.resumirSolicitudes(),
  )
  const [filtroActual, setFiltroActual] = useState<FiltroSolicitud>('Pendiente')
  const [solicitudActiva, setSolicitudActiva] = useState<Solicitud | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const hojas = [
      `${base}css/solicitudes-recibidas.css`,
      `${base}css/menu-cuenta.css`,
      `${base}css/solicitudes-recibidas-movil.css`,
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
    const manejarStorage = (evento: StorageEvent) => {
      if (evento.key === 'agrimarket_solicitudes' || evento.key === null) {
        const actualizadas = RequestService.listarSolicitudesRecibidas()
        setSolicitudes(actualizadas)
        setResumen(RequestService.resumirSolicitudes())

        setSolicitudActiva((actual) => {
          if (!actual) return null
          const vigente = actualizadas.find((item) => item.id === actual.id)
          if (!vigente || vigente.estado !== actual.estado) {
            setToast('La solicitud cambió de estado. Revisa la lista actualizada.')
            return null
          }
          return vigente
        })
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

  const refrescarSolicitudes = () => {
    setSolicitudes(RequestService.listarSolicitudesRecibidas())
    setResumen(RequestService.resumirSolicitudes())
  }

  const solicitudesFiltradas = useMemo(() => {
    if (filtroActual === 'Todas') return solicitudes
    return solicitudes.filter(
      (solicitud) => normalizar(solicitud.estado) === normalizar(filtroActual),
    )
  }, [solicitudes, filtroActual])

  const manejarCambioEstado = (nuevoEstado: 'Aceptada' | 'Rechazada' | 'Finalizada') => {
    if (!solicitudActiva) return

    const nombreProducto = solicitudActiva.producto || 'producto'
    const resultado =
      nuevoEstado === 'Aceptada'
        ? RequestService.aceptarSolicitud(solicitudActiva.id)
        : nuevoEstado === 'Rechazada'
          ? RequestService.rechazarSolicitud(solicitudActiva.id)
          : RequestService.finalizarSolicitud(solicitudActiva.id)

    setSolicitudActiva(null)
    refrescarSolicitudes()

    if (!resultado.exito) {
      setToast(resultado.mensaje)
      return
    }

    setFiltroActual(nuevoEstado)
    setToast(`Solicitud de ${nombreProducto}: ${nuevoEstado}.`)
  }

  const productoDetalle = solicitudActiva
    ? ProductService.obtenerPorId(solicitudActiva.productoId)
    : null

  return (
    <>
      <ProducerHeader variant="requests" />

      <main className="requests-shell">
        <section className="requests-heading">
          <h1>Solicitudes recibidas</h1>
          <p>Revisa y gestiona las solicitudes de compra enviadas por los consumidores.</p>
        </section>

        <section className="requests-overview">
          <div className="stats-row">
            <article className="stat-card pending-stat">
              <strong>{resumen.pendientes}</strong>
              <span>Pendientes</span>
            </article>

            <article className="stat-card accepted-stat">
              <strong>{resumen.aceptadas}</strong>
              <span>Aceptadas</span>
            </article>

            <article className="stat-card finished-stat">
              <strong>{resumen.finalizadas}</strong>
              <span>Finalizadas</span>
            </article>
          </div>

          <label className="filter-card">
            <span>Filtrar por</span>
            <select
              value={filtroActual}
              onChange={(e) => setFiltroActual(e.target.value as FiltroSolicitud)}
            >
              <option value="Todas">Todas</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Aceptada">Aceptadas</option>
              <option value="Rechazada">Rechazadas</option>
              <option value="Finalizada">Finalizadas</option>
              <option value="Cancelada">Canceladas</option>
            </select>
          </label>
        </section>

        <section className="requests-board">
          <div className="request-list-panel">
            <div className="request-tabs" role="tablist">
              <button
                className={`request-tab ${filtroActual === 'Pendiente' ? 'active' : ''}`}
                type="button"
                onClick={() => setFiltroActual('Pendiente')}
              >
                Pendientes (<span>{resumen.pendientes}</span>)
              </button>
              <button
                className={`request-tab ${filtroActual === 'Aceptada' ? 'active' : ''}`}
                type="button"
                onClick={() => setFiltroActual('Aceptada')}
              >
                Aceptadas (<span>{resumen.aceptadas}</span>)
              </button>
              <button
                className={`request-tab ${filtroActual === 'Finalizada' ? 'active' : ''}`}
                type="button"
                onClick={() => setFiltroActual('Finalizada')}
              >
                Finalizadas (<span>{resumen.finalizadas}</span>)
              </button>
            </div>

            {solicitudesFiltradas.length > 0 ? (
              <div className="request-card-list">
                {solicitudesFiltradas.map((solicitud) => {
                  const producto = ProductService.obtenerPorId(solicitud.productoId)
                  const imagen = producto?.imagen || ''
                  const estado = solicitud.estado || 'Pendiente'

                  return (
                    <button
                      key={solicitud.id}
                      className="request-item"
                      type="button"
                      aria-label={`Abrir solicitud de ${solicitud.producto || 'producto'}`}
                      onClick={() => setSolicitudActiva(solicitud)}
                    >
                      {imagen ? (
                        <img
                          src={imagen}
                          alt={solicitud.producto || producto?.nombre || 'Producto'}
                        />
                      ) : (
                        <div />
                      )}

                      <span className="request-item-copy">
                        <strong>{solicitud.producto || producto?.nombre || 'Producto'}</strong>
                        <span>{solicitud.comprador || 'Consumidor'}</span>
                        <span className="request-meta">
                          {solicitud.cantidad || 1} {solicitud.unidad || 'und'} ·{' '}
                          {formatearFecha(solicitud.fecha)}
                        </span>
                      </span>

                      <span className={`status-pill ${estadoClase(estado)}`}>{estado}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="requests-empty">
                <strong>No hay solicitudes para mostrar.</strong>
                <span>Cuando un consumidor solicite uno de tus productos aparecerá aquí.</span>
              </div>
            )}
          </div>
        </section>

        <section className="requests-tip">
          <strong>Consejo</strong>
          <span>Abre una solicitud para revisar detalles antes de aceptarla o finalizarla.</span>
        </section>
      </main>

      {solicitudActiva && (
        <div
          className="request-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSolicitudActiva(null)
          }}
        >
          <div
            className="request-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-detail-title"
          >
            <button
              className="modal-close"
              type="button"
              aria-label="Cerrar"
              onClick={() => setSolicitudActiva(null)}
            >
              ×
            </button>
            <h2 id="request-detail-title">Detalle de la solicitud</h2>

            <div className="detail-product">
              <img
                src={productoDetalle?.imagen || ''}
                alt={solicitudActiva.producto || productoDetalle?.nombre || 'Producto'}
              />
              <div>
                <strong>
                  {solicitudActiva.producto || productoDetalle?.nombre || 'Producto'}
                </strong>
                <span className={`detail-status status-pill ${estadoClase(solicitudActiva.estado)}`}>
                  {solicitudActiva.estado}
                </span>
              </div>
            </div>

            <dl className="detail-list">
              <div>
                <dt>Comprador</dt>
                <dd>{solicitudActiva.comprador || 'Consumidor'}</dd>
              </div>
              <div>
                <dt>Cantidad</dt>
                <dd>
                  {solicitudActiva.cantidad || 1} {solicitudActiva.unidad || 'und'}
                </dd>
              </div>
              <div>
                <dt>Fecha</dt>
                <dd>{formatearFecha(solicitudActiva.fecha)}</dd>
              </div>
              <div>
                <dt>Total estimado</dt>
                <dd>${formatearPrecio(solicitudActiva.totalEstimado)}</dd>
              </div>
            </dl>

            <div className="detail-message">
              <strong>Mensaje del comprador</strong>
              <p>{solicitudActiva.mensaje || 'El comprador no agregó un mensaje adicional.'}</p>
            </div>

            <div className="detail-actions">
              {solicitudActiva.estado === 'Pendiente' && (
                <>
                  <button
                    className="btn-reject"
                    type="button"
                    onClick={() => manejarCambioEstado('Rechazada')}
                  >
                    Rechazar
                  </button>
                  <button
                    className="btn-accept"
                    type="button"
                    onClick={() => manejarCambioEstado('Aceptada')}
                  >
                    Aceptar solicitud
                  </button>
                </>
              )}

              {solicitudActiva.estado === 'Aceptada' && (
                <button
                  className="btn-finish"
                  type="button"
                  onClick={() => manejarCambioEstado('Finalizada')}
                >
                  Marcar finalizada
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="requests-toast">{toast}</div>}
    </>
  )
}