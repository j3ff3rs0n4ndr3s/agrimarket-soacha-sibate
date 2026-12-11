import { useState } from 'react'
import type { ReactNode } from 'react'

import { AuthContext } from './authContextValue'
import { AuthService } from '../services/authService'

import type {
  Sesion,
  DatosLogin,
  DatosRegistro,
  ResultadoAuth,
} from '../types/auth'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [sesion, setSesion] = useState<Sesion | null>(
    () => AuthService.leerSesion(),
  )

  async function login(
    datos: DatosLogin,
  ): Promise<ResultadoAuth> {
    try {
      const resultado = await AuthService.login(datos)

      if (resultado.exito && resultado.sesion) {
        setSesion(resultado.sesion)
      }

      return resultado
    } catch {
      return {
        exito: false,
        mensaje: 'No fue posible iniciar sesión.',
      }
    }
  }

  async function registrar(
    datos: DatosRegistro,
  ): Promise<ResultadoAuth> {
    try {
      const resultado = await AuthService.registrar(datos)

      if (resultado.exito && resultado.sesion) {
        setSesion(resultado.sesion)
      }

      return resultado
    } catch {
      return {
        exito: false,
        mensaje: 'No fue posible crear la cuenta.',
      }
    }
  }

  function cerrarSesion(): void {
    AuthService.cerrarSesion()
    setSesion(null)
  }

  return (
    <AuthContext.Provider
      value={{
        sesion,
        autenticado: sesion !== null,
        login,
        registrar,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
  
  function refrescarSesion(): void {
    setSesion(AuthService.leerSesion())
  }

  return (
    <AuthContext.Provider
      value={{
        sesion,
        autenticado: sesion !== null,
        login,
        registrar,
        cerrarSesion,
        refrescarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
