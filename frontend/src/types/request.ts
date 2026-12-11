export type EstadoSolicitud =
  | 'Pendiente'
  | 'Aceptada'
  | 'Rechazada'
  | 'Cancelada'
  | 'Finalizada'

export interface Solicitud {
  id: number
  productoId: number
  producto: string
  productor: string
  productorId?: string
  comprador: string
  compradorId?: string
  compradorEmail?: string
  cantidad: number
  unidad: string
  precioUnitario: number
  totalEstimado: number
  mensaje: string
  estado: EstadoSolicitud
  fecha: string
  fechaActualizacion?: string
  actualizadoEn?: string
}

export interface DatosSolicitud {
  productoId: number
  cantidad: number
  mensaje?: string
}

export interface ResumenSolicitudes {
  total: number
  pendientes: number
  aceptadas: number
  rechazadas: number
  canceladas: number
  finalizadas: number
}

export interface FiltrosSolicitudes {
  estado?: EstadoSolicitud
  productoId?: number
  texto?: string
}

export interface ResultadoSolicitud {
  exito: boolean
  mensaje: string
  solicitud?: Solicitud
}
