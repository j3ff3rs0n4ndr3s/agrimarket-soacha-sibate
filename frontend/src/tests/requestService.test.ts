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

import type { DatosProducto } from '../types/product'

describe('RequestService - Creación de solicitudes', () => {
  const productor = {
    id: 'productor-test-01',
    nombre: 'Productor de prueba',
    email: 'productor@example.com',
    rol: 'productor',
  } as NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >

  const consumidor = {
    id: 'consumidor-test-01',
    nombre: 'Consumidor de prueba',
    email: 'consumidor@example.com',
    rol: 'consumidor',
  } as NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >

  const datosProducto: DatosProducto = {
    nombre: 'Manzana verde',
    precio: 7000,
    unidad: 'kg',
    categoria: 'frutas',
    disponible: true,
    imagen: 'assets/img/manzana.jpg',
    descripcion: 'Producto agrícola de prueba.',
  }

  let productoId: number

  beforeEach(() => {
    localStorage.clear()

    vi.spyOn(AuthService, 'leerSesion')
      .mockReturnValue(productor)

    const resultado =
      ProductService.crearProducto(datosProducto)

    expect(resultado.exito).toBe(true)

    if (!resultado.producto) {
      throw new Error(
        'No fue posible crear el producto de prueba.',
      )
    }

    productoId = resultado.producto.id

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(consumidor)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  function crearSolicitudPrueba() {
    const resultado = RequestService.crearSolicitud({
      productoId,
      cantidad: 5,
      mensaje: 'Necesito cinco kilogramos.',
    })

    expect(resultado.exito).toBe(true)

    if (!resultado.solicitud) {
      throw new Error(
        'No fue posible crear la solicitud de prueba.',
      )
    }

    return resultado.solicitud
  }

  it('debe crear una solicitud pendiente', () => {
    const solicitud = crearSolicitudPrueba()

    expect(solicitud.estado).toBe('Pendiente')
    expect(solicitud.productoId).toBe(productoId)
    expect(solicitud.producto).toBe('Manzana verde')
    expect(solicitud.cantidad).toBe(5)
    expect(solicitud.unidad).toBe('kg')
    expect(solicitud.mensaje).toBe(
      'Necesito cinco kilogramos.',
    )

    expect(
      Number.isNaN(Date.parse(solicitud.fecha)),
    ).toBe(false)
  })

  it('debe identificar al comprador y al productor', () => {
    const solicitud = crearSolicitudPrueba()

    expect(solicitud.compradorId).toBe(consumidor.id)
    expect(solicitud.comprador).toBe(consumidor.nombre)
    expect(solicitud.compradorEmail).toBe(consumidor.email)

    expect(solicitud.productorId).toBe(productor.id)
    expect(solicitud.productor).toBe(productor.nombre)
  })

  it('debe calcular correctamente el total estimado', () => {
    const solicitud = crearSolicitudPrueba()

    expect(solicitud.precioUnitario).toBe(7000)
    expect(solicitud.totalEstimado).toBe(35000)
  })

  it('debe conservar el precio histórico del producto', () => {
    const solicitud = crearSolicitudPrueba()

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(productor)

    const resultado = ProductService.editarProducto(
      productoId,
      {
        ...datosProducto,
        precio: 9000,
      },
    )

    expect(resultado.exito).toBe(true)

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(consumidor)

    const guardada = RequestService
      .listarMisSolicitudes()
      .find((item) => item.id === solicitud.id)

    expect(guardada?.precioUnitario).toBe(7000)
    expect(guardada?.totalEstimado).toBe(35000)
  })

  it('debe generar identificadores diferentes', () => {
    const primera = crearSolicitudPrueba()
    const segunda = crearSolicitudPrueba()

    expect(primera.id).not.toBe(segunda.id)
    expect(segunda.id).toBeGreaterThan(primera.id)

    expect(
      RequestService.listarMisSolicitudes(),
    ).toHaveLength(2)
  })

  it('debe recuperar la última solicitud del consumidor', () => {
    crearSolicitudPrueba()

    const segunda = crearSolicitudPrueba()

    expect(
      RequestService.obtenerUltimaSolicitud()?.id,
    ).toBe(segunda.id)

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue({
        ...consumidor,
        id: 'consumidor-test-02',
        email: 'otro@example.com',
      })

    expect(
      RequestService.obtenerUltimaSolicitud(),
    ).toBeNull()
  })

  it('debe rechazar cantidades inválidas', () => {
    for (const cantidad of [0, -1, NaN, Infinity]) {
      const resultado = RequestService.crearSolicitud({
        productoId,
        cantidad,
      })

      expect(resultado.exito).toBe(false)
    }

    expect(
      RequestService.listarMisSolicitudes(),
    ).toHaveLength(0)
  })

  it('debe rechazar productos inexistentes o sin propietario', () => {
    expect(
      RequestService.crearSolicitud({
        productoId: 999999,
        cantidad: 5,
      }).exito,
    ).toBe(false)

    expect(
      RequestService.crearSolicitud({
        productoId: 1,
        cantidad: 5,
      }).exito,
    ).toBe(false)

    expect(
      RequestService.listarMisSolicitudes(),
    ).toHaveLength(0)
  })

  it('debe rechazar solicitudes de productos agotados', () => {
    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(productor)

    expect(
      ProductService.cambiarDisponibilidad(
        productoId,
      ).exito,
    ).toBe(true)

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(consumidor)

    expect(
      RequestService.crearSolicitud({
        productoId,
        cantidad: 5,
      }).exito,
    ).toBe(false)
  })

  it('debe impedir solicitudes sin sesión o con otro rol', () => {
    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(null)

    expect(
      RequestService.crearSolicitud({
        productoId,
        cantidad: 5,
      }).exito,
    ).toBe(false)

    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(productor)

    expect(
      RequestService.crearSolicitud({
        productoId,
        cantidad: 5,
      }).exito,
    ).toBe(false)
  })
  describe('Ciclo de vida de las solicitudes', () => {
    it('debe permitir al productor aceptar una solicitud pendiente', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      const resultado = RequestService.aceptarSolicitud(
        solicitud.id,
      )

      expect(resultado.exito).toBe(true)
      expect(resultado.solicitud?.estado).toBe('Aceptada')

      expect(
        RequestService.listarSolicitudesRecibidas()[0]?.estado,
      ).toBe('Aceptada')

      expect(
        resultado.solicitud?.fechaActualizacion,
      ).toBeTruthy()
    })

    it('debe permitir al productor rechazar una solicitud pendiente', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      const resultado = RequestService.rechazarSolicitud(
        solicitud.id,
      )

      expect(resultado.exito).toBe(true)
      expect(resultado.solicitud?.estado).toBe('Rechazada')

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(consumidor)

      expect(
        RequestService.listarMisSolicitudes()[0]?.estado,
      ).toBe('Rechazada')
    })

    it('debe permitir al consumidor cancelar su solicitud pendiente', () => {
      const solicitud = crearSolicitudPrueba()

      const resultado = RequestService.cancelarSolicitud(
        solicitud.id,
      )

      expect(resultado.exito).toBe(true)
      expect(resultado.solicitud?.estado).toBe('Cancelada')

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.listarSolicitudesRecibidas()[0]?.estado,
      ).toBe('Cancelada')
    })

    it('debe completar el ciclo desde pendiente hasta finalizada', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.aceptarSolicitud(solicitud.id).exito,
      ).toBe(true)

      const resultado = RequestService.finalizarSolicitud(
        solicitud.id,
      )

      expect(resultado.exito).toBe(true)
      expect(resultado.solicitud?.estado).toBe('Finalizada')
      expect(resultado.solicitud?.totalEstimado).toBe(35000)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(consumidor)

      expect(
        RequestService.listarMisSolicitudes()[0]?.estado,
      ).toBe('Finalizada')
    })

    it('no debe finalizar una solicitud pendiente', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.finalizarSolicitud(solicitud.id).exito,
      ).toBe(false)

      expect(
        RequestService.listarSolicitudesRecibidas()[0]?.estado,
      ).toBe('Pendiente')
    })

    it('no debe cancelar una solicitud previamente aceptada', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.aceptarSolicitud(solicitud.id).exito,
      ).toBe(true)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(consumidor)

      expect(
        RequestService.cancelarSolicitud(solicitud.id).exito,
      ).toBe(false)

      expect(
        RequestService.listarMisSolicitudes()[0]?.estado,
      ).toBe('Aceptada')
    })

    it('no debe aceptar solicitudes canceladas o rechazadas', () => {
      const primera = crearSolicitudPrueba()
      const segunda = crearSolicitudPrueba()

      expect(
        RequestService.cancelarSolicitud(primera.id).exito,
      ).toBe(true)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.rechazarSolicitud(segunda.id).exito,
      ).toBe(true)

      expect(
        RequestService.aceptarSolicitud(primera.id).exito,
      ).toBe(false)

      expect(
        RequestService.aceptarSolicitud(segunda.id).exito,
      ).toBe(false)
    })

    it('no debe permitir cancelar solicitudes de otro consumidor', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue({
          ...consumidor,
          id: 'otro-consumidor',
          email: 'otro@example.com',
        })

      expect(
        RequestService.cancelarSolicitud(solicitud.id).exito,
      ).toBe(false)

      expect(
        RequestService.listarMisSolicitudes(),
      ).toHaveLength(0)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(consumidor)

      expect(
        RequestService.listarMisSolicitudes()[0]?.estado,
      ).toBe('Pendiente')
    })

    it('no debe permitir operaciones de otro productor con el mismo nombre', () => {
      const solicitud = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue({
          ...productor,
          id: 'otro-productor',
          email: 'otro-productor@example.com',
        })

      expect(
        RequestService.listarSolicitudesRecibidas(),
      ).toHaveLength(0)

      expect(
        RequestService.aceptarSolicitud(solicitud.id).exito,
      ).toBe(false)

      expect(
        RequestService.rechazarSolicitud(solicitud.id).exito,
      ).toBe(false)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.listarSolicitudesRecibidas()[0]?.estado,
      ).toBe('Pendiente')
    })

    it('no debe permitir cambios de estado sin sesión o con roles incorrectos', () => {
      const solicitud = crearSolicitudPrueba()

      expect(
        RequestService.aceptarSolicitud(solicitud.id).exito,
      ).toBe(false)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.cancelarSolicitud(solicitud.id).exito,
      ).toBe(false)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue({
          ...productor,
          rol: 'administrador',
        })

      expect(
        RequestService.aceptarSolicitud(solicitud.id).exito,
      ).toBe(false)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(null)

      expect(
        RequestService.rechazarSolicitud(solicitud.id).exito,
      ).toBe(false)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(consumidor)

      expect(
        RequestService.listarMisSolicitudes()[0]?.estado,
      ).toBe('Pendiente')
    })
  })
  describe('Consultas e indicadores por roles', () => {
    const administrador = {
      ...productor,
      id: 'administrador-test-01',
      nombre: 'Administrador de prueba',
      email: 'admin@example.com',
      rol: 'administrador' as const,
    }

    function iniciarAdministrador(bloqueado = false) {
      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(administrador)

      vi.spyOn(AuthService, 'leerUsuarios')
        .mockReturnValue([
          {
            ...administrador,
            bloqueado,
          } as ReturnType<
            typeof AuthService.leerUsuarios
          >[number],
        ])
    }

    it('debe filtrar las solicitudes por estado', () => {
      const primera = crearSolicitudPrueba()
      const segunda = crearSolicitudPrueba()

      expect(
        RequestService.cancelarSolicitud(primera.id).exito,
      ).toBe(true)

      const pendientes = RequestService.listarMisSolicitudes({
        estado: 'Pendiente',
      })

      const canceladas = RequestService.listarMisSolicitudes({
        estado: 'Cancelada',
      })

      expect(pendientes).toHaveLength(1)
      expect(canceladas).toHaveLength(1)

      expect(pendientes[0]?.id).toBe(segunda.id)
      expect(canceladas[0]?.id).toBe(primera.id)
    })

    it('debe filtrar por producto y buscar sin distinguir tildes', () => {
      const solicitud = crearSolicitudPrueba()

      expect(
        RequestService.listarMisSolicitudes({
          productoId,
        })[0]?.id,
      ).toBe(solicitud.id)

      expect(
        RequestService.listarMisSolicitudes({
          productoId: 999999,
        }),
      ).toHaveLength(0)

      expect(
        RequestService.listarMisSolicitudes({
          texto: 'KILÓGRAMOS',
        }),
      ).toHaveLength(1)

      expect(
        RequestService.listarMisSolicitudes({
          texto: 'producto inexistente',
        }),
      ).toHaveLength(0)
    })

    it('debe resumir las solicitudes propias del consumidor', () => {
      const primera = crearSolicitudPrueba()

      crearSolicitudPrueba()

      expect(
        RequestService.cancelarSolicitud(primera.id).exito,
      ).toBe(true)

      expect(
        RequestService.resumirSolicitudes(),
      ).toEqual({
        total: 2,
        pendientes: 1,
        aceptadas: 0,
        rechazadas: 0,
        canceladas: 1,
        finalizadas: 0,
      })
    })

    it('debe resumir las solicitudes recibidas por el productor', () => {
      const primera = crearSolicitudPrueba()
      const segunda = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.aceptarSolicitud(primera.id).exito,
      ).toBe(true)

      expect(
        RequestService.rechazarSolicitud(segunda.id).exito,
      ).toBe(true)

      expect(
        RequestService.resumirSolicitudes(),
      ).toEqual({
        total: 2,
        pendientes: 0,
        aceptadas: 1,
        rechazadas: 1,
        canceladas: 0,
        finalizadas: 0,
      })
    })

    it('debe permitir al administrador consultar solicitudes de diferentes compradores', () => {
      const primera = crearSolicitudPrueba()

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue({
          ...consumidor,
          id: 'consumidor-test-02',
          email: 'otro-consumidor@example.com',
        })

      const segunda = crearSolicitudPrueba()

      iniciarAdministrador()

      const solicitudes =
        RequestService.listarSolicitudesAdministradas()

      expect(solicitudes).toHaveLength(2)

      expect(
        solicitudes.map((item) => item.id),
      ).toEqual(
        expect.arrayContaining([
          primera.id,
          segunda.id,
        ]),
      )
    })

    it('debe calcular los cinco estados para el administrador', () => {
      crearSolicitudPrueba()

      const aceptada = crearSolicitudPrueba()
      const rechazada = crearSolicitudPrueba()
      const cancelada = crearSolicitudPrueba()
      const finalizada = crearSolicitudPrueba()

      expect(
        RequestService.cancelarSolicitud(cancelada.id).exito,
      ).toBe(true)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.aceptarSolicitud(aceptada.id).exito,
      ).toBe(true)

      expect(
        RequestService.rechazarSolicitud(rechazada.id).exito,
      ).toBe(true)

      expect(
        RequestService.aceptarSolicitud(finalizada.id).exito,
      ).toBe(true)

      expect(
        RequestService.finalizarSolicitud(finalizada.id).exito,
      ).toBe(true)

      iniciarAdministrador()

      const resumen = RequestService.resumirSolicitudes()

      expect(resumen).toEqual({
        total: 5,
        pendientes: 1,
        aceptadas: 1,
        rechazadas: 1,
        canceladas: 1,
        finalizadas: 1,
      })

      expect(
        resumen.pendientes + resumen.aceptadas,
      ).toBe(2)
    })

    it('no debe permitir consultas administrativas a otros roles', () => {
      crearSolicitudPrueba()

      expect(
        RequestService.listarSolicitudesAdministradas(),
      ).toHaveLength(0)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.listarSolicitudesAdministradas(),
      ).toHaveLength(0)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(null)

      expect(
        RequestService.listarSolicitudesAdministradas(),
      ).toHaveLength(0)
    })

    it('no debe permitir consultas a un administrador bloqueado', () => {
      crearSolicitudPrueba()

      iniciarAdministrador(true)

      expect(
        RequestService.listarSolicitudesAdministradas(),
      ).toHaveLength(0)

      expect(
        RequestService.resumirSolicitudes().total,
      ).toBe(0)
    })
  })
  describe('Robustez del almacenamiento', () => {
    const clave = 'agrimarket_solicitudes'

    it('debe ignorar registros incompletos o inválidos', () => {
      const solicitud = crearSolicitudPrueba()

      localStorage.setItem(
        clave,
        JSON.stringify([
          solicitud,
          null,
          {},
          'registro incorrecto',
          {
            ...solicitud,
            id: solicitud.id + 1,
            cantidad: -5,
          },
          {
            ...solicitud,
            id: solicitud.id + 2,
            estado: 'Estado inválido',
          },
        ]),
      )

      const solicitudes =
        RequestService.listarMisSolicitudes()

      expect(solicitudes).toHaveLength(1)
      expect(solicitudes[0]?.id).toBe(solicitud.id)
    })

    it('debe manejar almacenamiento dañado sin sobrescribirlo', () => {
      const contenidoDanado = '{json incorrecto'

      localStorage.setItem(clave, contenidoDanado)

      expect(
        RequestService.listarMisSolicitudes(),
      ).toHaveLength(0)

      expect(
        RequestService.crearSolicitud({
          productoId,
          cantidad: 5,
        }).exito,
      ).toBe(false)

      expect(
        localStorage.getItem(clave),
      ).toBe(contenidoDanado)
    })

    it('debe conservar los registros anteriores al crear solicitudes', () => {
      const registroAnterior = {
        id: 100,
        informacion: 'Registro antiguo',
      }

      localStorage.setItem(
        clave,
        JSON.stringify([registroAnterior]),
      )

      const solicitud = crearSolicitudPrueba()

      const registros = JSON.parse(
        localStorage.getItem(clave) || '[]',
      )

      expect(registros).toHaveLength(2)
      expect(registros).toContainEqual(registroAnterior)
      expect(registros).toContainEqual(solicitud)
    })

    it('no debe modificar solicitudes con identificadores duplicados', () => {
      const solicitud = crearSolicitudPrueba()

      const contenido = JSON.stringify([
        solicitud,
        {
          ...solicitud,
          mensaje: 'Registro duplicado',
        },
      ])

      localStorage.setItem(clave, contenido)

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.aceptarSolicitud(
          solicitud.id,
        ).exito,
      ).toBe(false)

      expect(
        localStorage.getItem(clave),
      ).toBe(contenido)
    })

    it('debe recuperar solicitudes antiguas del comprador mediante su correo', () => {
      const solicitud = crearSolicitudPrueba()

      localStorage.setItem(
        clave,
        JSON.stringify([
          {
            ...solicitud,
            compradorId: undefined,
            compradorEmail: consumidor.email.toUpperCase(),
            estado: 'aceptado',
          },
        ]),
      )

      const solicitudes =
        RequestService.listarMisSolicitudes()

      expect(solicitudes).toHaveLength(1)
      expect(solicitudes[0]?.estado).toBe('Aceptada')
    })

    it('no debe asignar solicitudes antiguas al productor solo por su nombre', () => {
      const solicitud = crearSolicitudPrueba()

      localStorage.setItem(
        clave,
        JSON.stringify([
          {
            ...solicitud,
            productorId: undefined,
          },
        ]),
      )

      vi.mocked(AuthService.leerSesion)
        .mockReturnValue(productor)

      expect(
        RequestService.listarSolicitudesRecibidas(),
      ).toHaveLength(0)

      expect(
        RequestService.aceptarSolicitud(
          solicitud.id,
        ).exito,
      ).toBe(false)
    })
  })
})
