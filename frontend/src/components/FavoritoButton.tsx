import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useFavoritos } from '../hooks/useFavoritos'
import { FavoriteService } from '../services/favoriteService'
import type { Producto } from '../types/product'

export default function FavoritoButton({ producto }: { producto: Producto }) {
  const { sesion } = useAuth()
  const ids = useFavoritos()
  const [error, setError] = useState('')
  if (sesion?.rol !== 'consumidor') return null
  const activo = ids.includes(producto.id)
  const etiqueta = activo ? `Quitar ${producto.nombre} de favoritos` : `Agregar ${producto.nombre} a favoritos`
  function alternar() {
    try {
      FavoriteService.alternar(producto.id)
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el favorito.')
    }
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
      <button type="button" className={`favorite-button${activo ? ' active' : ''}`}
        aria-label={etiqueta} title={etiqueta} aria-pressed={activo} onClick={alternar}
        style={{ minWidth: 44, minHeight: 44, border: '1px solid #c9dccb', borderRadius: 8,
          background: activo ? '#fce9e9' : '#fff', color: activo ? '#a52838' : '#2e7d32',
          fontSize: 25, cursor: 'pointer' }}>
        <span aria-hidden="true">{activo ? '♥' : '♡'}</span>
      </button>
      {error && <small role="alert" style={{ color: '#a52838', overflowWrap: 'anywhere' }}>{error}</small>}
    </div>
  )
}
