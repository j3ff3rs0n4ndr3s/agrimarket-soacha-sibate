export type RolUsuario =
  | 'consumidor'
  | 'productor'
  | 'administrador'

export type RolRegistro = Exclude<RolUsuario, 'administrador'>

export interface Usuario {
  id: string
  nombre: string
  email: string
  municipio: string
  rol: RolUsuario
  creadoEn?: string
  bloqueado?: boolean
  sistema?: boolean
}

export interface Sesion {
  id: string
  nombre: string
  email: string
  municipio: string
  rol: RolUsuario
  iniciadaEn: string
}

export interface DatosLogin {
  email: string
  password: string
}

export interface DatosRegistro {
  nombre: string
  email: string
  municipio: string
  rol: RolRegistro
  password: string
}

export interface ResultadoAuth {
  exito: boolean
  mensaje: string
  sesion?: Sesion
}
