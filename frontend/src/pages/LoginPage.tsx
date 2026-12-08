import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router'

import { useAuth } from '../hooks/useAuth'

import {
  AuthService,
  ADMIN_DEMO,
  ADMIN_DEMO_PASSWORD,
} from '../services/authService'

import type { RolUsuario } from '../types/auth'

function AuthBrand() {
  return (
    <>
      <svg
        className="figma-leaf"
        viewBox="54 50 20 22"
        aria-hidden="true"
      >
        <path
          d="M73.1988 53.4265C71.0938 51.7445 67.8535 50.74 64.5307 50.74C60.4218 50.74 57.0733 52.2526 55.3455 54.8905C54.534 56.1284 54.085 57.5962 54.0108 59.25C53.9451 60.7228 54.1798 62.3522 54.708 64.1048C56.5111 58.4032 61.5484 53.9398 67.356 53.9398C67.356 53.9398 61.9221 55.4473 58.5054 60.1186C57.7252 61.1774 57.0994 62.3533 56.6487 63.607C55.6842 66.0302 55.1877 68.632 55.1886 71.26H57.622C57.622 71.26 57.2521 68.8094 57.8946 65.9921C58.8448 66.134 59.8029 66.2098 60.7624 66.2192C63 66.2192 64.5903 65.7086 65.7694 64.6129C66.8256 63.6314 67.4083 62.3113 68.0251 60.9154C68.967 58.7816 70.0339 56.3645 73.1331 54.4978C73.2205 54.4453 73.2942 54.3706 73.3476 54.2806C73.4008 54.1906 73.4322 54.088 73.4386 53.9821C73.4452 53.8762 73.4266 53.7703 73.3848 53.6737C73.3429 53.5772 73.279 53.4933 73.1988 53.4291V53.4265Z"
          fill="#2E7D32"
        />
      </svg>

      <span>
        <b>Agri</b>
        <strong>Market</strong>
      </span>
    </>
  )
}

function destinoSeguro(
  origen: unknown,
  rol: RolUsuario,
): string {
  const destino = AuthService.destinoPorRol(rol)

  if (typeof origen !== 'string') {
    return destino
  }

  const rutasPermitidas: Record<RolUsuario, string[]> = {
    consumidor: [
      '/consumidor',
      '/favoritos',
      '/solicitud-compra',
      '/solicitudes',
      '/confirmacion-solicitud',
    ],
    productor: [
      '/productor',
      '/publicar-producto',
      '/mis-productos',
      '/solicitudes-recibidas',
    ],
    administrador: ['/admin'],
  }

  const rutasCompartidas = [
    '/',
    '/perfil',
    '/catalogo',
    '/categorias',
    '/producto',
  ]

  const ruta = origen.split(/[?#]/)[0]

  const permitidas = [
    ...rutasCompartidas,
    ...rutasPermitidas[rol],
  ]

  return permitidas.includes(ruta)
    ? origen
    : destino
}

export default function LoginPage() {
  const { login } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [cargando, setCargando] = useState(false)

  const [mensaje, setMensaje] = useState<{
    texto: string
    tipo: 'error' | 'info'
  } | null>(null)

  useEffect(() => {
    const claseAnterior = document.body.className
    const tituloAnterior = document.title

    document.body.className = 'auth-page ag-login'
    document.title = 'Iniciar sesión | AgriMarket'

    const estilosInicio = Array.from(
      document.querySelectorAll<HTMLLinkElement>(
        'link[rel="stylesheet"]',
      ),
    )
      .filter((link) =>
        link.href.endsWith('/css/styles.css') ||
        link.href.endsWith('/css/inicio-movil.css'),
      )
      .map((link) => ({
  link,
  media: link.media,
}))

estilosInicio.forEach(({ link, media }) => {
  link.media = media
})

    const archivosCSS = [
      'css/auth.css',
      'css/login-movil.css',
    ]

    const estilos = archivosCSS.map((archivo) => {
      const link = document.createElement('link')

      link.rel = 'stylesheet'
      link.href = `${import.meta.env.BASE_URL}${archivo}`

      document.head.appendChild(link)

      return link
    })

    return () => {
      estilos.forEach((link) => link.remove())

      estilosInicio.forEach(({ link, media }) => {
  link.media = media
})

      document.body.className = claseAnterior
      document.title = tituloAnterior
    }
  }, [])

  async function manejarLogin(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (cargando) return

    setMensaje(null)
    setCargando(true)

    try {
      const resultado = await login({
        email,
        password,
      })

      if (!resultado.exito || !resultado.sesion) {
        setMensaje({
          texto: resultado.mensaje,
          tipo: 'error',
        })

        return
      }

      const estado = location.state as {
        from?: unknown
      } | null

      const origen =
        estado?.from ??
        new URLSearchParams(location.search).get('next')

      navigate(
        destinoSeguro(origen, resultado.sesion.rol),
        { replace: true },
      )
    } finally {
      setCargando(false)
    }
  }

  function cargarAdministrador() {
    setEmail(ADMIN_DEMO.email)
    setPassword(ADMIN_DEMO_PASSWORD)

    setMensaje({
      texto:
        'Acceso administrador de demostración cargado. Pulsa “Iniciar sesión”.',
      tipo: 'info',
    })
  }

  function recuperarPassword() {
    setMensaje({
      texto:
        'En este MVP local aún no se envían correos de recuperación. Puedes crear una nueva cuenta para continuar.',
      tipo: 'info',
    })
  }

  return (
    <>
      <header className="auth-topbar">
        <Link
          className="auth-brand"
          to="/"
          aria-label="AgriMarket - Inicio"
        >
          <AuthBrand />
        </Link>

        <span className="auth-location">
          Soacha · Sibaté
        </span>

        <details className="login-mobile-menu">
          <summary aria-label="Menú de navegación">
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M5 6h14M5 12h14M5 18h14" />
            </svg>
          </summary>

          <nav
            className="login-mobile-links"
            aria-label="Navegación móvil"
          >
            <Link to="/">Inicio</Link>
            <Link to="/catalogo">Productos</Link>

            <Link to="/login" aria-current="page">
              Iniciar sesión
            </Link>

            <Link to="/registro">Registrarse</Link>
          </nav>
        </details>
      </header>

      <main className="login-layout">
        <section
          className="login-panel"
          aria-labelledby="login-title"
        >
          <div className="login-card">
            <div className="auth-card-brand">
              <AuthBrand />
            </div>

            <h1 id="login-title">
              <span className="login-desktop-copy">
                Bienvenido a AgriMarket
              </span>

              <span className="login-mobile-copy">
                Iniciar sesión
              </span>
            </h1>

            <p className="auth-subtitle">
              <span className="login-desktop-copy">
                Ingresa a tu cuenta
              </span>

              <span className="login-mobile-copy">
                Accede a tu cuenta.
              </span>
            </p>

            <div
              id="login-message"
              className={`auth-message${mensaje ? ` ${mensaje.tipo}` : ''}`}
              hidden={!mensaje}
              role={mensaje?.tipo === 'error' ? 'alert' : 'status'}
            >
              {mensaje?.texto}
            </div>

            <form
              id="login-form"
              noValidate
              onSubmit={manejarLogin}
            >
              <label htmlFor="login-email">
                Correo electrónico
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                disabled={cargando}
                required
              />

              <label htmlFor="login-password">
                Contraseña
              </label>

              <div className="password-field">
                <input
                  id="login-password"
                  name="password"
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  disabled={cargando}
                  required
                />

                <button
                  className="password-toggle"
                  type="button"
                  aria-label={
                    passwordVisible
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  }
                  aria-pressed={passwordVisible}
                  onClick={() =>
                    setPasswordVisible((anterior) => !anterior)
                  }
                >
                  {passwordVisible ? '🙈' : '👁'}
                </button>
              </div>

              <button
                id="forgot-password"
                className="forgot-link"
                type="button"
                onClick={recuperarPassword}
                disabled={cargando}
              >
                ¿Olvidaste tu contraseña?
              </button>

              <button
                className="auth-primary"
                type="submit"
                disabled={cargando}
              >
                {cargando
                  ? 'Iniciando sesión...'
                  : 'Iniciar sesión'}
              </button>
            </form>

            <p className="register-copy">
              ¿No tienes una cuenta?{' '}
              <Link to="/registro">Regístrate</Link>
            </p>

            <button
              id="admin-access"
              className="admin-access admin-access-inside"
              type="button"
              onClick={cargarAdministrador}
              disabled={cargando}
            >
              Acceso administrador
            </button>
          </div>
        </section>

        <aside className="local-products-panel">
          <img
            src={`${import.meta.env.BASE_URL}assets/img/auth/campo-login.webp`}
            alt="Producción agrícola local de Soacha y Sibaté"
          />

          <h2>Productos locales</h2>

          <h3>para una comunidad más fuerte</h3>

          <p>
            Conecta directamente con productores de Soacha y Sibaté,
            <br />
            apoya la economía local y encuentra alimentos frescos.
          </p>

          <ul>
            <li>Compra directamente a productores</li>
            <li>Apoya la economía local</li>
            <li>Encuentra productos frescos y cercanos</li>
          </ul>
        </aside>
      </main>

      <footer className="auth-footer">
        AgriMarket · Inicio de sesión
      </footer>
    </>
  )
}
