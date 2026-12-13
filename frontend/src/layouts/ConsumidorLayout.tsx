
import { useEffect } from 'react'
import type { ReactNode } from 'react'

import ConsumidorHeader from '../components/ConsumidorHeader'

interface ConsumidorLayoutProps {
  children: ReactNode
}

export default function ConsumidorLayout({
  children,
}: ConsumidorLayoutProps) {

  useEffect(() => {
    const estilos = [
      'consumidor.css',
      'menu-cuenta.css',
      'consumidor-movil.css',
    ]

    const enlacesCreados: HTMLLinkElement[] = []

    estilos.forEach((archivo) => {
      const enlace = document.createElement('link')

      enlace.rel = 'stylesheet'
      enlace.href = `${import.meta.env.BASE_URL}css/${archivo}`

      document.head.appendChild(enlace)

      enlacesCreados.push(enlace)
    })

    return () => {
      enlacesCreados.forEach((enlace) => enlace.remove())
    }
  }, [])

  return (
    <>
      <ConsumidorHeader />

      {children}
    </>
  )
}
