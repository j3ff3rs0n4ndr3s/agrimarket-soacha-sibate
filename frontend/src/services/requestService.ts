import { AuthService } from './authService'
import { ProductService } from './productService'

import type {
  Solicitud,
  EstadoSolicitud,
  ResumenSolicitudes,
  FiltrosSolicitudes,
  DatosSolicitud,
  ResultadoSolicitud,
} from '../types/request'

const SOLICITUDES_KEY = 'agrimarket_solicitudes'
const ULTIMA_SOLICITUD_KEY = 'agrimarket_ultima_solicitud'

function normalizar(texto: unknown): string {
  return String(texto ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function normalizarEstado(
  estado: unknown,
): EstadoSolicitud | null {
  switch (normalizar(estado)) {
    case 'pendiente':
      return 'Pendiente'

    case 'aceptada':
    case 'aceptado':
      return 'Aceptada'

    case 'rechazada':
    case 'rechazado':
      return 'Rechazada'

    case 'cancelada':
    case 'cancelado':
      return 'Cancelada'

    case 'finalizada':
    case 'finalizado':
      return 'Finalizada'

    default:
      return null
  }
}

function leerSolicitudes(): Solicitud[] {
  try {
    const datos: unknown = JSON.parse(
      localStorage.getItem(SOLICITUDES_KEY) || '[]',
    )

    if (!Array.isArray(datos)) {
      return []
    }

    const solicitudes: Solicitud[] = []

    for (const registro of datos) {
      if (
        !registro ||
        typeof registro !== 'object' ||
        Array.isArray(registro)
      ) {
        continue
      }

      const solicitud = registro as Partial<Solicitud>
      const estado = normalizarEstado(solicitud.estado)

      if (
        typeof solicitud.id !== 'number' ||
        !Number.isSafeInteger(solicitud.id) ||
        solicitud.id <= 0 ||
        typeof solicitud.productoId !== 'number' ||
        !Number.isSafeInteger(solicitud.productoId) ||
        solicitud.productoId <= 0 ||
        typeof solicitud.producto !== 'string' ||
        !solicitud.producto.trim() ||
        typeof solicitud.productor !== 'string' ||
        !solicitud.productor.trim() ||
        typeof solicitud.comprador !== 'string' ||
        !solicitud.comprador.trim() ||
        typeof solicitud.cantidad !== 'number' ||
        !Number.isFinite(solicitud.cantidad) ||
        solicitud.cantidad <= 0 ||
        typeof solicitud.unidad !== 'string' ||
        !solicitud.unidad.trim() ||
        typeof solicitud.precioUnitario !== 'number' ||
        !Number.isFinite(solicitud.precioUnitario) ||
        solicitud.precioUnitario <= 0 ||
        typeof solicitud.fecha !== 'string' ||
        Number.isNaN(Date.parse(solicitud.fecha)) ||
        estado === null
      ) {
        continue
      }

      const total =
        solicitud.totalEstimado ??
        solicitud.precioUnitario * solicitud.cantidad

      if (
        typeof total !== 'number' ||
        !Number.isFinite(total) ||
        total <= 0
      ) {
        continue
      }

      solicitudes.push({
        ...solicitud,
        id: solicitud.id,
        productoId: solicitud.productoId,
        producto: solicitud.producto,
        productor: solicitud.productor,
        comprador: solicitud.comprador,
        cantidad: solicitud.cantidad,
        unidad: solicitud.unidad,
        precioUnitario: solicitud.precioUnitario,
        totalEstimado: total,
        mensaje:
          typeof solicitud.mensaje === 'string'
            ? solicitud.mensaje
            : '',
        estado,
        fecha: solicitud.fecha,
      })
    }

    return solicitudes.sort(
      (a, b) =>
        Date.parse(b.fecha) - Date.parse(a.fecha) ||
        b.id - a.id,
    )
  } catch {
    return []
  }
}

function perteneceAlComprador(
  solicitud: Solicitud,
  sesion: NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >,
): boolean {
  if (solicitud.compradorId) {
    return solicitud.compradorId === sesion.id
  }

  if (solicitud.compradorEmail && sesion.email) {
    return (
      normalizar(solicitud.compradorEmail) ===
      normalizar(sesion.email)
    )
  }

  return false
}

function perteneceAlProductor(
  solicitud: Solicitud,
  sesion: NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >,
): boolean {
  return (
    typeof solicitud.productorId === 'string' &&
    solicitud.productorId !== '' &&
    solicitud.productorId === sesion.id
  )
}

function aplicarFiltros(
  solicitudes: Solicitud[],
  filtros: FiltrosSolicitudes = {},
): Solicitud[] {
  const texto = normalizar(filtros.texto)

  return solicitudes.filter((solicitud) => {
    if (
      filtros.estado &&
      solicitud.estado !== filtros.estado
    ) {
      return false
    }

    if (
      filtros.productoId !== undefined &&
      solicitud.productoId !== filtros.productoId
    ) {
      return false
    }

    if (texto) {
      const contenido = normalizar(
        [
          solicitud.producto,
          solicitud.productor,
          solicitud.comprador,
          solicitud.mensaje,
        ].join(' '),
      )

      if (!contenido.includes(texto)) {
        return false
      }
    }

    return true
  })
}

function listarMisSolicitudes(
  filtros: FiltrosSolicitudes = {},
): Solicitud[] {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'consumidor') {
    return []
  }

  return aplicarFiltros(
    leerSolicitudes().filter((solicitud) =>
      perteneceAlComprador(solicitud, sesion),
    ),
    filtros,
  )
}

function listarSolicitudesRecibidas(
  filtros: FiltrosSolicitudes = {},
): Solicitud[] {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return []
  }

  return aplicarFiltros(
    leerSolicitudes().filter((solicitud) =>
      perteneceAlProductor(solicitud, sesion),
    ),
    filtros,
  )
}

function listarSolicitudesAdministradas(
  filtros: FiltrosSolicitudes = {},
): Solicitud[] {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'administrador') {
    return []
  }

  const autorizado = AuthService.leerUsuarios().some(
    (usuario) =>
      usuario.id === sesion.id &&
      usuario.rol === 'administrador' &&
      usuario.bloqueado !== true,
  )

  if (!autorizado) {
    return []
  }

  return aplicarFiltros(
    leerSolicitudes(),
    filtros,
  )
}

function resumirSolicitudes(): ResumenSolicitudes {
  const sesion = AuthService.leerSesion()

  let solicitudes: Solicitud[] = []

  if (sesion?.rol === 'consumidor') {
    solicitudes = listarMisSolicitudes()
  } else if (sesion?.rol === 'productor') {
    solicitudes = listarSolicitudesRecibidas()
  } else if (sesion?.rol === 'administrador') {
    solicitudes = listarSolicitudesAdministradas()
  }

  return {
    total: solicitudes.length,

    pendientes: solicitudes.filter(
      (s) => s.estado === 'Pendiente',
    ).length,

    aceptadas: solicitudes.filter(
      (s) => s.estado === 'Aceptada',
    ).length,

    rechazadas: solicitudes.filter(
      (s) => s.estado === 'Rechazada',
    ).length,

    canceladas: solicitudes.filter(
      (s) => s.estado === 'Cancelada',
    ).length,

    finalizadas: solicitudes.filter(
      (s) => s.estado === 'Finalizada',
    ).length,
  }
}
function leerRegistrosOriginales(): unknown[] {
  const datos: unknown = JSON.parse(
    localStorage.getItem(SOLICITUDES_KEY) || '[]',
  )

  if (!Array.isArray(datos)) {
    throw new Error('El almacenamiento de solicitudes no es válido.')
  }

  return datos
}

function generarIdSolicitud(registros: unknown[]): number {
  let mayorId = 0

  for (const registro of registros) {
    if (
      registro !== null &&
      typeof registro === 'object' &&
      'id' in registro &&
      typeof registro.id === 'number' &&
      Number.isSafeInteger(registro.id)
    ) {
      mayorId = Math.max(mayorId, registro.id)
    }
  }

  const id = Math.max(Date.now(), mayorId + 1)

  if (!Number.isSafeInteger(id)) {
    throw new Error('No fue posible generar un identificador.')
  }

  return id
}

function crearSolicitud(
  datos: DatosSolicitud,
): ResultadoSolicitud {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'consumidor') {
    return {
      exito: false,
      mensaje: 'Solo los consumidores pueden crear solicitudes.',
    }
  }

  if (!sesion.id || !sesion.id.trim()) {
    return {
      exito: false,
      mensaje: 'No fue posible identificar al comprador.',
    }
  }

  if (
    !datos ||
    !Number.isSafeInteger(datos.productoId) ||
    datos.productoId <= 0
  ) {
    return {
      exito: false,
      mensaje: 'El identificador del producto no es válido.',
    }
  }

  if (
    !Number.isFinite(datos.cantidad) ||
    datos.cantidad <= 0
  ) {
    return {
      exito: false,
      mensaje: 'La cantidad debe ser mayor que cero.',
    }
  }

  if (
    datos.mensaje !== undefined &&
    typeof datos.mensaje !== 'string'
  ) {
    return {
      exito: false,
      mensaje: 'El mensaje de la solicitud no es válido.',
    }
  }

  const producto = ProductService.obtenerPorId(
    datos.productoId,
  )

  if (!producto) {
    return {
      exito: false,
      mensaje: 'El producto no existe o no está publicado.',
    }
  }

  if (!producto.disponible) {
    return {
      exito: false,
      mensaje: 'El producto se encuentra agotado.',
    }
  }

  if (
    typeof producto.productorId !== 'string' ||
    !producto.productorId.trim()
  ) {
    return {
      exito: false,
      mensaje: 'El producto todavía no tiene un productor asociado.',
    }
  }

  const totalEstimado = producto.precio * datos.cantidad

  if (
    !Number.isFinite(totalEstimado) ||
    totalEstimado <= 0
  ) {
    return {
      exito: false,
      mensaje: 'El valor total de la solicitud no es válido.',
    }
  }

  try {
    const registros = leerRegistrosOriginales()

    const nuevaSolicitud: Solicitud = {
      id: generarIdSolicitud(registros),

      productoId: producto.id,
      producto: producto.nombre,

      productor: producto.productor,
      productorId: producto.productorId,

      comprador: sesion.nombre,
      compradorId: sesion.id,
      compradorEmail: sesion.email || '',

      cantidad: datos.cantidad,
      unidad: producto.unidad,
      precioUnitario: producto.precio,
      totalEstimado,

      mensaje: datos.mensaje?.trim() ?? '',
      estado: 'Pendiente',
      fecha: new Date().toISOString(),
    }

    localStorage.setItem(
      SOLICITUDES_KEY,
      JSON.stringify([nuevaSolicitud, ...registros]),
    )

    try {
      localStorage.setItem(
        ULTIMA_SOLICITUD_KEY,
        JSON.stringify(nuevaSolicitud),
      )
    } catch {
      // La solicitud principal ya quedó almacenada.
      // La confirmación React consulta el historial propio.
    }

    return {
      exito: true,
      mensaje: 'Solicitud enviada correctamente.',
      solicitud: nuevaSolicitud,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible guardar la solicitud.',
    }
  }
}

function obtenerUltimaSolicitud(): Solicitud | null {
  return listarMisSolicitudes()[0] ?? null
}
function cambiarEstadoSolicitud(
  id: number,
  nuevoEstado: EstadoSolicitud,
): ResultadoSolicitud {
  const sesion = AuthService.leerSesion()

  if (!sesion) {
    return {
      exito: false,
      mensaje: 'Debes iniciar sesión.',
    }
  }

  if (
    !Number.isSafeInteger(id) ||
    id <= 0
  ) {
    return {
      exito: false,
      mensaje: 'El identificador de la solicitud no es válido.',
    }
  }

  const esCancelacion = nuevoEstado === 'Cancelada'

  if (
    (esCancelacion && sesion.rol !== 'consumidor') ||
    (!esCancelacion && sesion.rol !== 'productor')
  ) {
    return {
      exito: false,
      mensaje: 'No tienes permiso para realizar esta operación.',
    }
  }

  try {
    const registros = leerRegistrosOriginales()

    const coincidencias = registros.filter(
      (registro) =>
        registro !== null &&
        typeof registro === 'object' &&
        'id' in registro &&
        registro.id === id,
    )

    if (coincidencias.length !== 1) {
      return {
        exito: false,
        mensaje: 'La solicitud no existe o su identificador está duplicado.',
      }
    }

    const solicitud = leerSolicitudes().find(
      (item) => item.id === id,
    )

    if (!solicitud) {
      return {
        exito: false,
        mensaje: 'La solicitud no existe o contiene datos inválidos.',
      }
    }

    const propietario = esCancelacion
      ? perteneceAlComprador(solicitud, sesion)
      : perteneceAlProductor(solicitud, sesion)

    if (!propietario) {
      return {
        exito: false,
        mensaje: 'Esta solicitud no pertenece a tu cuenta.',
      }
    }

    const transicionValida =
      (
        solicitud.estado === 'Pendiente' &&
        (
          nuevoEstado === 'Aceptada' ||
          nuevoEstado === 'Rechazada' ||
          nuevoEstado === 'Cancelada'
        )
      ) ||
      (
        solicitud.estado === 'Aceptada' &&
        nuevoEstado === 'Finalizada'
      )

    if (!transicionValida) {
      return {
        exito: false,
        mensaje: `No es posible cambiar una solicitud ${solicitud.estado} a ${nuevoEstado}.`,
      }
    }

    const ahora = new Date().toISOString()

    const solicitudActualizada: Solicitud = {
      ...solicitud,
      estado: nuevoEstado,
      fechaActualizacion: ahora,
      actualizadoEn: ahora,
    }

    const actualizados = registros.map((registro) => {
      if (
        registro !== null &&
        typeof registro === 'object' &&
        'id' in registro &&
        registro.id === id
      ) {
        return {
          ...registro,
          ...solicitudActualizada,
        }
      }

      return registro
    })

    localStorage.setItem(
      SOLICITUDES_KEY,
      JSON.stringify(actualizados),
    )

    return {
      exito: true,
      mensaje: `Solicitud ${nuevoEstado.toLowerCase()} correctamente.`,
      solicitud: solicitudActualizada,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible actualizar la solicitud.',
    }
  }
}

function cancelarSolicitud(
  id: number,
): ResultadoSolicitud {
  return cambiarEstadoSolicitud(id, 'Cancelada')
}

function aceptarSolicitud(
  id: number,
): ResultadoSolicitud {
  return cambiarEstadoSolicitud(id, 'Aceptada')
}

function rechazarSolicitud(
  id: number,
): ResultadoSolicitud {
  return cambiarEstadoSolicitud(id, 'Rechazada')
}

function finalizarSolicitud(
  id: number,
): ResultadoSolicitud {
  return cambiarEstadoSolicitud(id, 'Finalizada')
}
export const RequestService = {
  listarMisSolicitudes,
  listarSolicitudesRecibidas,
  listarSolicitudesAdministradas,
  resumirSolicitudes,
  crearSolicitud,
  obtenerUltimaSolicitud,
  cancelarSolicitud,
  aceptarSolicitud,
  rechazarSolicitud,
  finalizarSolicitud,
}
