import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthService } from '../services/authService'
import { ProductService } from '../services/productService'
import { FavoriteService } from '../services/favoriteService'

vi.mock('../services/authService', () => ({ AuthService: { leerSesion: vi.fn() } }))
vi.mock('../services/productService', () => ({ ProductService: { listarCatalogo: vi.fn() } }))

const sesion = (id: string, rol = 'consumidor') => ({ id, rol }) as NonNullable<ReturnType<typeof AuthService.leerSesion>>

describe('FavoriteService', () => {
  beforeEach(() => {
    const datos = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (clave: string) => datos.get(clave) ?? null,
      setItem: (clave: string, valor: string) => { datos.set(clave, String(valor)) },
      removeItem: (clave: string) => { datos.delete(clave) },
      clear: () => datos.clear(),
    })
    vi.stubGlobal('window', { dispatchEvent: vi.fn(() => true) })
    vi.mocked(AuthService.leerSesion).mockReturnValue(sesion('a'))
    vi.mocked(ProductService.listarCatalogo).mockReturnValue([{ id: 1 }] as ReturnType<typeof ProductService.listarCatalogo>)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('agrega y quita sin duplicados', () => {
    expect(FavoriteService.alternar(1)).toBe(true)
    expect(FavoriteService.listar()).toEqual([1])
    expect(FavoriteService.alternar(1)).toBe(false)
    expect(FavoriteService.listar()).toEqual([])
  })
  it('aísla favoritos entre cuentas', () => {
    FavoriteService.alternar(1)
    vi.mocked(AuthService.leerSesion).mockReturnValue(sesion('b'))
    expect(FavoriteService.listar()).toEqual([])
    vi.mocked(AuthService.leerSesion).mockReturnValue(sesion('a'))
    expect(FavoriteService.listar()).toEqual([1])
  })
  it('impide cambios sin sesión o con otro rol', () => {
    vi.mocked(AuthService.leerSesion).mockReturnValue(null)
    expect(() => FavoriteService.alternar(1)).toThrow()
    vi.mocked(AuthService.leerSesion).mockReturnValue(sesion('p', 'productor'))
    expect(() => FavoriteService.alternar(1)).toThrow()
  })
  it('rechaza productos que no están en el catálogo', () => {
    expect(() => FavoriteService.alternar(99)).toThrow()
    expect(FavoriteService.listar()).toEqual([])
  })
  it('no importa favoritos globales de dueño desconocido', () => {
    localStorage.setItem('agrimarket_favoritos', '[1]')
    expect(FavoriteService.listar()).toEqual([])
  })
})
