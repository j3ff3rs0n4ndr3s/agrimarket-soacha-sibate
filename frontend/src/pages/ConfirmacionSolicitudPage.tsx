import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import { RequestService } from '../services/requestService'
import type { Solicitud } from '../types/request'

const dinero = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})
const cantidadFormato = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 10 })

// Un ID explícito inválido nunca debe sustituirse por otra solicitud.
function buscarSolicitud(search: string): Solicitud | null {
  const params = new URLSearchParams(search)
  const valores = params.getAll('solicitud')
  if (valores.length === 0) return RequestService.obtenerUltimaSolicitud()
  if (valores.length !== 1 || !/^\d+$/.test(valores[0])) return null
  const id = Number(valores[0])
  if (!Number.isSafeInteger(id) || id <= 0) return null
  // El servicio limita la consulta al consumidor autenticado.
  return RequestService.listarMisSolicitudes().find(item => item.id === id) ?? null
}

const ajustes = `
  body .confirmation-shell .confirmation-card { min-width: 0; overflow-wrap: anywhere; }
  body .confirmation-shell .success-icon path { fill: none; }
  body .confirmation-shell .confirmation-summary { display: grid; gap: 12px; text-align: left; }
  body .confirmation-shell .confirmation-summary dl { margin: 0; display: grid; gap: 8px; }
  body .confirmation-shell .confirmation-summary dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: 10px; }
  body .confirmation-shell .confirmation-summary dt { color: var(--muted); }
  body .confirmation-shell .confirmation-summary dd { margin: 0; color: var(--text); text-align: right; font-weight: 600; min-width: 0; }
  body .confirmation-shell .confirmation-summary .confirmation-total { padding-top: 9px; border-top: 1px solid var(--border); }
  body .confirmation-shell .confirmation-total dd { color: var(--green); }
  body .confirmation-shell .confirmation-actions a:focus-visible { outline: 2px solid #1b5e20; outline-offset: 3px; }
  body .confirmation-shell .confirmation-actions .primary-action { max-width: 100%; }
  @media (max-width: 600px) {
    body .confirmation-shell .success-icon { margin-top: 28px; }
    body .confirmation-shell .confirmation-mobile-note { margin-top: 18px; }
    body .confirmation-shell .confirmation-summary { align-items: stretch; }
    body .confirmation-shell .confirmation-actions :is(.primary-action,.secondary-action) { justify-content: center; }
  }
`

export default function ConfirmacionSolicitudPage() {
  const { search } = useLocation()
  const [, actualizar] = useState(0)
  const solicitud = buscarSolicitud(search)
  const tieneId = new URLSearchParams(search).has('solicitud')

  useEffect(() => {
    const anterior = document.title
    document.title = 'Confirmación de solicitud | AgriMarket'
    const enlaces = ['confirmacion-solicitud.css', 'confirmacion-solicitud-movil.css'].map(archivo => {
      const enlace = document.createElement('link')
      enlace.rel = 'stylesheet'
      enlace.href = `${import.meta.env.BASE_URL}css/${archivo}`
      document.head.appendChild(enlace)
      return enlace
    })
    const refrescar = () => actualizar(valor => valor + 1)
    // Volver a consultar el servicio si cambia el almacenamiento en otra pestaña.
    window.addEventListener('storage', refrescar)
    window.addEventListener('focus', refrescar)
    return () => {
      enlaces.forEach(enlace => enlace.remove())
      window.removeEventListener('storage', refrescar)
      window.removeEventListener('focus', refrescar)
      document.title = anterior
    }
  }, [])

  return (
    <ConsumidorLayout>
      <main className="confirmation-shell">
        <style>{ajustes}</style>
        <section className="confirmation-card" aria-labelledby="confirmation-title">
          {solicitud ? (
            <>
              <div className="success-icon" aria-hidden="true">
                <svg viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="42" />
                  <path d="M28 49.5 41.5 63 69 34" />
                </svg>
              </div>
              <h1 id="confirmation-title">{!tieneId ? 'Última solicitud registrada' : solicitud.estado === 'Pendiente' ? '¡Solicitud enviada!' : 'Solicitud registrada'}</h1>
              <p className="confirmation-message">
                {solicitud.estado === 'Pendiente'
                  ? 'Tu solicitud de compra quedó registrada y está pendiente de respuesta del productor.'
                  : 'Consulta a continuación los datos y el estado actual de tu solicitud.'}
                <br />{' '}Puedes consultar su evolución en Mis solicitudes.
              </p>
              <div id="confirmation-summary" className="confirmation-summary" aria-label="Resumen de la solicitud">
                <strong id="confirmation-product">{solicitud.producto}</strong>
                <dl>
                  <div><dt>Número de solicitud</dt><dd>{solicitud.id}</dd></div>
                  <div><dt>Productor</dt><dd>{solicitud.productor}</dd></div>
                  <div><dt>Cantidad</dt><dd id="confirmation-quantity">{cantidadFormato.format(solicitud.cantidad)} {solicitud.unidad}</dd></div>
                  <div><dt>Precio unitario</dt><dd>{dinero.format(solicitud.precioUnitario)}/{solicitud.unidad}</dd></div>
                  <div className="confirmation-total"><dt>Total estimado</dt><dd>{dinero.format(solicitud.totalEstimado)}</dd></div>
                  <div><dt>Estado</dt><dd aria-live="polite">{solicitud.estado}</dd></div>
                </dl>
              </div>
              <p className="confirmation-mobile-note">Consulta el estado en Mis solicitudes.</p>
            </>
          ) : (
            <>
              <h1 id="confirmation-title">Solicitud no disponible</h1>
              <p className="confirmation-message">No encontramos una solicitud válida para tu cuenta. Puedes revisar Mis solicitudes o regresar al catálogo.</p>
            </>
          )}
          <div className="confirmation-actions">
            <Link className="primary-action" to="/solicitudes">Ver mis solicitudes</Link>
            <Link className="secondary-action confirmation-desktop-return" to="/catalogo">Volver al catálogo</Link>
            <Link className="secondary-action confirmation-mobile-return" to="/consumidor">Volver al inicio</Link>
          </div>
        </section>
      </main>
    </ConsumidorLayout>
  )
}
