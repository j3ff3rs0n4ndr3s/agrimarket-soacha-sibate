import { useSyncExternalStore } from 'react'
import { FavoriteService } from '../services/favoriteService'

function snapshot() {
  try { return FavoriteService.listar().join(',') } catch { return '' }
}

export function useFavoritos() {
  const ids = useSyncExternalStore(FavoriteService.suscribir, snapshot, () => '')
  return ids ? ids.split(',').map(Number) : []
}
