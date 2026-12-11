import { createContext } from 'react'

import type {
  Sesion,
  DatosLogin,
  DatosRegistro,
  ResultadoAuth,
} from '../types/auth'

export interface AuthContextType {
  sesion: Sesion | null

  autenticado: boolean

  login: (datos: DatosLogin) => Promise<ResultadoAuth>

  registrar: (datos: DatosRegistro) => Promise<ResultadoAuth>

  cerrarSesion: () => void

  refrescarSesion: () => void
}

export const AuthContext = createContext<AuthContextType | null>(
  null,
)
