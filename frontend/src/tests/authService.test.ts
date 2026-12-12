// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest'

import { AuthService } from '../services/authService'
import { ProductService } from '../services/productService'
import { RequestService } from '../services/requestService'

import type {
  Usuario,
  Sesion,
} from '../types/auth'

const USERS_KEY = 'agrimarket_usuarios'
const SESSION_KEY = 'agrimarket_sesion'
const NAME_KEY = 'agrimarket_usuario_nombre'
const ROLE_KEY = 'agrimarket_usuario_rol'

const consumidor: Usuario = {
  id: 'consumidor-auth-01',
  nombre: 'Consumidor de prueba',
  email: 'consumidor@example.com',
  municipio: 'Soacha',
  rol: 'consumidor',
  bloqueado: false,
}

const productor: Usuario = {
  id: 'productor-auth-01',
  nombre: 'Productor de prueba',
  email: 'productor@example.com',
  municipio: 'Sibaté',
  rol: 'productor',
  bloqueado: false,
}

const administrador: Usuario = {
  id: 'administrador-auth-01',
  nombre: 'Administrador de prueba',
  email: 'admin@example.com',
  municipio: 'Soacha',
  rol: 'administrador',
  bloqueado: false,
}

function leerUsuarios(): Usuario[] {
  return JSON.parse(
    localStorage.getItem(USERS_KEY) || '[]',
  ) as Usuario[]
}

function guardarUsuarios(usuarios: Usuario[]): void {
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify(usuarios),
  )
}

function activarSesion(usuario: Usuario): void {
  const sesion: Sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    municipio: usuario.municipio,
    rol: usuario.rol,
    iniciadaEn: new Date().toISOString(),
  }

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify(sesion),
  )

  localStorage.setItem(NAME_KEY, usuario.nombre)
  localStorage.setItem(ROLE_KEY, usuario.rol)
}

function bloquearUsuario(id: string): void {
  guardarUsuarios(
    leerUsuarios().map((usuario) =>
      usuario.id === id
        ? { ...usuario, bloqueado: true }
        : usuario,
    ),
  )
}

function prepararSolicitud() {
  activarSesion(productor)

  const publicacion = ProductService.crearProducto({
    nombre: 'Tomate de prueba',
    precio: 5000,
    unidad: 'kg',
    categoria: 'verduras',
    disponible: true,
    imagen: 'assets/img/tomate.jpg',
    descripcion: 'Producto para pruebas de integración.',
  })

  expect(publicacion.exito).toBe(true)

  if (!publicacion.producto) {
    throw new Error('No se pudo publicar el producto.')
  }

  activarSesion(consumidor)

  const resultado = RequestService.crearSolicitud({
    productoId: publicacion.producto.id,
    cantidad: 3,
    mensaje: 'Solicitud de integración.',
  })

  expect(resultado.exito).toBe(true)

  if (!resultado.solicitud) {
    throw new Error('No se pudo crear la solicitud.')
  }

  return resultado.solicitud
}

describe('AuthService - Validación de sesiones y bloqueos', () => {
  beforeEach(() => {
    localStorage.clear()

    guardarUsuarios([
      consumidor,
      productor,
      administrador,
    ])
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('debe recuperar una sesión de un usuario activo', () => {
    activarSesion(consumidor)

    const sesion = AuthService.leerSesion()

    expect(sesion).not.toBeNull()
    expect(sesion?.id).toBe(consumidor.id)
    expect(sesion?.rol).toBe('consumidor')
  })

  it('debe invalidar una sesión cuando se bloquea la cuenta', () => {
    activarSesion(consumidor)

    expect(AuthService.leerSesion()).not.toBeNull()

    bloquearUsuario(consumidor.id)

    expect(AuthService.leerSesion()).toBeNull()

    expect(
      localStorage.getItem(SESSION_KEY),
    ).toBeNull()

    expect(
      localStorage.getItem(NAME_KEY),
    ).toBeNull()

    expect(
      localStorage.getItem(ROLE_KEY),
    ).toBeNull()
  })

  it('debe invalidar la sesión de un usuario eliminado', () => {
    activarSesion(consumidor)

    guardarUsuarios(
      leerUsuarios().filter(
        (usuario) => usuario.id !== consumidor.id,
      ),
    )

    expect(AuthService.leerSesion()).toBeNull()

    expect(
      localStorage.getItem(SESSION_KEY),
    ).toBeNull()
  })

  it('debe invalidar una sesión cuyo rol ya no coincide', () => {
    activarSesion(consumidor)

    guardarUsuarios(
      leerUsuarios().map((usuario) =>
        usuario.id === consumidor.id
          ? { ...usuario, rol: 'productor' }
          : usuario,
      ),
    )

    expect(AuthService.leerSesion()).toBeNull()
  })

  it('debe recuperar los datos actualizados del usuario', () => {
    activarSesion(consumidor)

    guardarUsuarios(
      leerUsuarios().map((usuario) =>
        usuario.id === consumidor.id
          ? {
              ...usuario,
              nombre: 'Consumidor actualizado',
              municipio: 'Sibaté',
            }
          : usuario,
      ),
    )

    const sesion = AuthService.leerSesion()

    expect(sesion?.nombre).toBe(
      'Consumidor actualizado',
    )

    expect(sesion?.municipio).toBe('Sibaté')
  })

  it('debe impedir operaciones de un consumidor bloqueado', () => {
    const solicitud = prepararSolicitud()

    bloquearUsuario(consumidor.id)

    expect(
      RequestService.crearSolicitud({
        productoId: solicitud.productoId,
        cantidad: 2,
      }).exito,
    ).toBe(false)

    expect(
      RequestService.listarMisSolicitudes(),
    ).toHaveLength(0)

    expect(
      RequestService.cancelarSolicitud(
        solicitud.id,
      ).exito,
    ).toBe(false)

    expect(
      RequestService.obtenerUltimaSolicitud(),
    ).toBeNull()

    expect(
      RequestService.resumirSolicitudes().total,
    ).toBe(0)

    activarSesion(productor)

    expect(
      RequestService.listarSolicitudesRecibidas()[0]?.estado,
    ).toBe('Pendiente')
  })

  it('debe impedir operaciones de un productor bloqueado', () => {
    const solicitud = prepararSolicitud()

    const segunda = RequestService.crearSolicitud({
      productoId: solicitud.productoId,
      cantidad: 2,
    })

    expect(segunda.exito).toBe(true)

    if (!segunda.solicitud) {
      throw new Error('No se creó la segunda solicitud.')
    }

    activarSesion(productor)

    expect(
      RequestService.aceptarSolicitud(
        segunda.solicitud.id,
      ).exito,
    ).toBe(true)

    bloquearUsuario(productor.id)

    expect(
      RequestService.listarSolicitudesRecibidas(),
    ).toHaveLength(0)

    expect(
      RequestService.aceptarSolicitud(
        solicitud.id,
      ).exito,
    ).toBe(false)

    expect(
      RequestService.rechazarSolicitud(
        solicitud.id,
      ).exito,
    ).toBe(false)

    expect(
      RequestService.finalizarSolicitud(
        segunda.solicitud.id,
      ).exito,
    ).toBe(false)

    expect(
      ProductService.listarMisProductos(),
    ).toHaveLength(0)

    expect(
      RequestService.resumirSolicitudes().total,
    ).toBe(0)
  })

  it('debe impedir consultas de un administrador bloqueado', () => {
    prepararSolicitud()

    activarSesion(administrador)

    expect(
      RequestService.listarSolicitudesAdministradas(),
    ).toHaveLength(1)

    bloquearUsuario(administrador.id)

    expect(
      RequestService.listarSolicitudesAdministradas(),
    ).toHaveLength(0)

    expect(
      RequestService.resumirSolicitudes().total,
    ).toBe(0)

    expect(
      AuthService.leerSesion(),
    ).toBeNull()
  })
  it('debe actualizar el perfil por ID sin afectar productos ni solicitudes de otro productor con el mismo nombre', () => {
    const productorA: Usuario = {
      id: 'productor-homonimo-01',
      nombre: 'Carlos Mendoza',
      email: 'carlos1@example.com',
      municipio: 'Soacha',
      rol: 'productor',
      bloqueado: false,
    }

    const productorB: Usuario = {
      id: 'productor-homonimo-02',
      nombre: 'Carlos Mendoza',
      email: 'carlos2@example.com',
      municipio: 'Sibaté',
      rol: 'productor',
      bloqueado: false,
    }

    guardarUsuarios([consumidor, productorA, productorB])

    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        {
          id: 501,
          nombre: 'Papa pastusa',
          precio: 3000,
          unidad: 'kg',
          productor: 'Carlos Mendoza',
          productorId: productorA.id,
          categoria: 'tuberculos',
          disponible: true,
          imagen: 'assets/papa.jpg',
          fecha: Date.now(),
        },
        {
          id: 502,
          nombre: 'Fresa fresca',
          precio: 5000,
          unidad: 'kg',
          productor: 'Carlos Mendoza',
          productorId: productorB.id,
          categoria: 'frutas',
          disponible: true,
          imagen: 'assets/fresa.jpg',
          fecha: Date.now(),
        },
      ]),
    )

    localStorage.setItem(
      'agrimarket_solicitudes',
      JSON.stringify([
        {
          id: 701,
          productoId: 501,
          producto: 'Papa pastusa',
          productor: 'Carlos Mendoza',
          productorId: productorA.id,
          comprador: consumidor.nombre,
          compradorId: consumidor.id,
          cantidad: 2,
          unidad: 'kg',
          precioUnitario: 3000,
          totalEstimado: 6000,
          mensaje: '',
          estado: 'Pendiente',
          fecha: new Date().toISOString(),
        },
        {
          id: 702,
          productoId: 502,
          producto: 'Fresa fresca',
          productor: 'Carlos Mendoza',
          productorId: productorB.id,
          comprador: consumidor.nombre,
          compradorId: consumidor.id,
          cantidad: 1,
          unidad: 'kg',
          precioUnitario: 5000,
          totalEstimado: 5000,
          mensaje: '',
          estado: 'Pendiente',
          fecha: new Date().toISOString(),
        },
      ]),
    )

    activarSesion(productorA)

    const resultado = AuthService.actualizarPerfil({
      nombre: 'Carlos Alberto Mendoza',
      email: '  CARLOS1@EXAMPLE.COM ',
      telefono: '3101234567',
      municipio: 'Sibaté',
      extra: 'Cultivo de papa',
    })

    expect(resultado.exito).toBe(true)
    expect(resultado.sesion?.email).toBe('carlos1@example.com')
    expect(leerUsuarios()).toHaveLength(3)

    const perfilActual = AuthService.obtenerPerfilActual()
    expect(perfilActual?.id).toBe(productorA.id)
    expect(perfilActual?.nombre).toBe('Carlos Alberto Mendoza')
    expect(perfilActual?.telefono).toBe('3101234567')

    const productos = JSON.parse(
      localStorage.getItem('agrimarket_productos_publicados') || '[]',
    ) as Array<{ id: number; productor: string }>

    expect(productos.find((p) => p.id === 501)?.productor).toBe(
      'Carlos Alberto Mendoza',
    )
    expect(productos.find((p) => p.id === 502)?.productor).toBe(
      'Carlos Mendoza',
    )

    const solicitudes = JSON.parse(
      localStorage.getItem('agrimarket_solicitudes') || '[]',
    ) as Array<{ id: number; productor: string }>

    expect(solicitudes.find((s) => s.id === 701)?.productor).toBe(
      'Carlos Alberto Mendoza',
    )
    expect(solicitudes.find((s) => s.id === 702)?.productor).toBe(
      'Carlos Mendoza',
    )
  })

  it('debe rechazar correos duplicados y cuentas bloqueadas al actualizar perfil', () => {
    guardarUsuarios([consumidor, productor])
    activarSesion(productor)

    const duplicado = AuthService.actualizarPerfil({
      nombre: productor.nombre,
      email: 'CONSUMIDOR@example.com',
      municipio: 'Sibaté',
    })

    expect(duplicado.exito).toBe(false)

    bloquearUsuario(productor.id)

    const bloqueado = AuthService.actualizarPerfil({
      nombre: 'Nuevo Nombre',
      email: productor.email,
      municipio: 'Sibaté',
    })

    expect(bloqueado.exito).toBe(false)
    expect(AuthService.obtenerPerfilActual()).toBeNull()
  })

  it('debe actualizar la contraseña y evitar sobrescribir si la cuenta es bloqueada durante la operación', async () => {
    const registro = await AuthService.registrar({
      nombre: 'Productor Clave',
      email: 'clave@example.com',
      municipio: 'Soacha',
      rol: 'productor',
      password: 'Password123',
    })

    expect(registro.exito).toBe(true)
    const idUsuario = registro.sesion!.id

    const cambioOk = await AuthService.cambiarPassword(
      'Password123',
      'NuevaClave456',
      'NuevaClave456',
    )
    expect(cambioOk.exito).toBe(true)

    const originalDeriveBits = crypto.subtle.deriveBits.bind(crypto.subtle)
    let llamadas = 0
    const spy = vi
      .spyOn(crypto.subtle, 'deriveBits')
      .mockImplementation(async (...args) => {
        llamadas += 1
        if (llamadas === 2) {
          bloquearUsuario(idUsuario)
        }
        return originalDeriveBits(...args)
      })

    const cambioBloqueado = await AuthService.cambiarPassword(
      'NuevaClave456',
      'OtraClave789',
      'OtraClave789',
    )

    spy.mockRestore()

    expect(cambioBloqueado.exito).toBe(false)
    expect(
      leerUsuarios().find((u) => u.id === idUsuario)?.bloqueado,
    ).toBe(true)
    expect(AuthService.leerSesion()).toBeNull()
  })
})
