import { AuthService } from './authService'
import { ProductService } from './productService'
import { Storage } from './storage'

const prefijo = 'agrimarket_favoritos_cuenta:'
const evento = 'agrimarket:favoritos'

function claveActual() {
  const sesion = AuthService.leerSesion()
  return sesion?.rol === 'consumidor' && sesion.id
    ? prefijo + encodeURIComponent(String(sesion.id)) : null
}

function leer(clave: string): number[] {
  const datos = Storage.obtener<unknown>(clave, [])
  if (!Array.isArray(datos)) return []
  return [...new Set(datos.filter((id): id is number =>
    typeof id === 'number' && Number.isSafeInteger(id) && id > 0))]
}

function listar(): number[] {
  const clave = claveActual()
  return clave ? leer(clave) : []
}

function alternar(id: number): boolean {
  const clave = claveActual()
  if (!clave) throw new Error('Inicia sesión como consumidor.')
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Producto inválido.')
  const ids = leer(clave)
  const existe = ids.includes(id)
  if (!existe && !ProductService.listarCatalogo().some((p) => p.id === id)) {
    throw new Error('Este producto ya no está disponible en el catálogo.')
  }
  Storage.guardar(clave, existe ? ids.filter((item) => item !== id) : [...ids, id])
  window.dispatchEvent(new Event(evento))
  return !existe
}

function suscribir(notificar: () => void) {
  const cambio = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith(prefijo) || e.key === 'agrimarket_sesion') notificar()
  }
  window.addEventListener(evento, notificar)
  window.addEventListener('storage', cambio)
  window.addEventListener('focus', notificar)
  return () => {
    window.removeEventListener(evento, notificar)
    window.removeEventListener('storage', cambio)
    window.removeEventListener('focus', notificar)
  }
}

export const FavoriteService = { listar, alternar, suscribir }
