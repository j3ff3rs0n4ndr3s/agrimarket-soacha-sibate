import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { useAuth } from '../hooks/useAuth'
import { AuthService } from '../services/authService'

import type {
  RolRegistro,
  Sesion,
} from '../types/auth'

function RegisterBrand() {
  return (
    <>
      <svg
        className="brand-leaf"
        viewBox="54 50 20 22"
        aria-hidden="true"
      >
        <path
          d="M73.1988 53.4267C71.0938 51.7448 67.8535 50.7402 64.5307 50.7402C60.4218 50.7402 57.0733 52.2528 55.3455 54.8907C54.534 56.1287 54.085 57.5964 54.0108 59.2502C53.9451 60.723 54.1798 62.3525 54.708 64.1051C56.5111 58.4034 61.5484 53.94 67.356 53.94C67.356 53.94 61.9221 55.4475 58.5054 60.1188C57.7252 61.1777 57.0994 62.3535 56.6487 63.6072C55.6842 66.0305 55.1877 68.6322 55.1886 71.2602H57.622C57.622 71.2602 57.2521 68.8097 57.8946 65.9924C58.8448 66.1343 59.8029 66.21 60.7624 66.2195C63 66.2195 64.5903 65.7089 65.7694 64.6131C66.8256 63.6317 67.4083 62.3115 68.0251 60.9156C68.967 58.7819 70.0339 56.3648 73.1331 54.498C73.2205 54.4455 73.2942 54.3708 73.3476 54.2808C73.4008 54.1908 73.4322 54.0882 73.4386 53.9823C73.4452 53.8764 73.4266 53.7705 73.3848 53.6739C73.3429 53.5775 73.279 53.4935 73.1988 53.4293V53.4267Z"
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

export default function RegisterPage() {
  const { registrar } = useAuth()
  const navigate = useNavigate()

  const [rol, setRol] =
    useState<RolRegistro>('productor')

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [municipio, setMunicipio] = useState('Sibaté')
  const [password, setPassword] = useState('')

  const [passwordVisible, setPasswordVisible] =
    useState(false)

  const [paso, setPaso] = useState(1)
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const [cuentaCreada, setCuentaCreada] =
    useState<Sesion | null>(null)

  const formularioBloqueado =
    cargando || cuentaCreada !== null

  useEffect(() => {
    const claseAnterior = document.body.className
    const tituloAnterior = document.title

    document.body.className = 'ag-register'
    document.title = 'Crear cuenta | AgriMarket'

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

estilosInicio.forEach(({ link }) => {
  link.media = 'not all'
})

    const archivosCSS = [
      'css/registro.css',
      'css/registro-movil.css',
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
  useEffect(() => {
  if (cuentaCreada) {
    document
      .getElementById('registration-success')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
  }
}, [cuentaCreada])

  function seleccionarRol(nuevoRol: RolRegistro) {
    if (formularioBloqueado) return

    setRol(nuevoRol)
    setPaso(2)
    setMensaje('')
  }

  function marcarInformacion() {
    if (!cuentaCreada) {
      setPaso(2)
    }
  }

  async function manejarRegistro(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (cargando) return

    if (cuentaCreada) {
      navigate(
        AuthService.destinoPorRol(cuentaCreada.rol),
        { replace: true },
      )

      return
    }

    setMensaje('')
    setPaso(2)
    setCargando(true)

    try {
      const resultado = await registrar({
        nombre,
        email,
        municipio,
        rol,
        password,
      })

      if (!resultado.exito || !resultado.sesion) {
        setMensaje(resultado.mensaje)
        return
      }

      setCuentaCreada(resultado.sesion)
      setPassword('')
      setPasswordVisible(false)
      setPaso(3)
    } finally {
      setCargando(false)
    }
  }

  function clasePaso(numero: number): string {
    if (numero === paso) return 'active'
    if (numero < paso) return 'complete'

    return ''
  }

  function textoBoton(): string {
  if (cargando) {
    return 'Creando cuenta...'
  }

  if (cuentaCreada) {
    return cuentaCreada.rol === 'productor'
      ? 'Ir al panel del productor'
      : 'Ir al panel del consumidor'
  }

  return 'Crear cuenta'
}

  return (
    <>
      <header className="register-topbar">
        <Link
          className="register-brand"
          to="/"
          aria-label="AgriMarket - Inicio"
        >
          <RegisterBrand />
        </Link>

        <span className="topbar-label">
          Registro de usuario
        </span>

        <details className="register-mobile-menu">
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

          <nav aria-label="Navegación móvil">
            <Link to="/">Inicio</Link>
            <Link to="/catalogo">Productos</Link>
            <Link to="/login">Iniciar sesión</Link>

            <Link to="/registro" aria-current="page">
              Registrarse
            </Link>
          </nav>
        </details>
      </header>

      <main className="register-page">
        <section className="register-heading">
          <h1>
            <span className="register-desktop-copy">
              Crear una cuenta
            </span>

            <span className="register-mobile-copy">
              Crear cuenta
            </span>
          </h1>

          <p>
            <span className="register-desktop-copy">
              Únete a AgriMarket y elige cómo quieres participar.
            </span>

            <span className="register-mobile-copy">
              Elige tu rol y completa tus datos.
            </span>
          </p>
        </section>

        <div
          id="registration-success"
          className="registration-success"
          role="status"
          hidden={!cuentaCreada}
        >
          <div>
            <strong>
              Cuenta creada correctamente
            </strong>

            <span>
              El usuario puede continuar al panel
              correspondiente según el rol seleccionado.
            </span>
          </div>

          <b>Registro completado</b>
        </div>

        <ol
          className="register-progress"
          aria-label="Progreso del registro"
        >
          <li
            className={clasePaso(1)}
            data-step="1"
            aria-current={paso === 1 ? 'step' : undefined}
          >
            <span>1</span>
            <b>Tipo de usuario</b>
          </li>

          <li
            className={clasePaso(2)}
            data-step="2"
            aria-current={paso === 2 ? 'step' : undefined}
          >
            <span>2</span>
            <b>Información</b>
          </li>

          <li
            className={clasePaso(3)}
            data-step="3"
            aria-current={paso === 3 ? 'step' : undefined}
          >
            <span>3</span>
            <b>Confirmación</b>
          </li>
        </ol>

        <div className="register-layout">
          <section className="role-panel">
            <h2>Selecciona tu tipo de usuario</h2>

            <p>
              Podrás cambiar tus datos de perfil más adelante.
            </p>

            <div className="role-cards">
              <button
                className={`role-card${rol === 'productor' ? ' selected' : ''}`}
                type="button"
                data-role="productor"
                aria-pressed={rol === 'productor'}
                onClick={() => seleccionarRol('productor')}
                disabled={formularioBloqueado}
              >
                <span className="role-circle role-circle-solid">
                  P
                </span>

                <strong>Productor</strong>

                <small>
                  <span className="register-desktop-copy">
                    Publica tus productos agrícolas y
                    recibe solicitudes de compra.
                  </span>

                  <span className="register-mobile-copy">
                    Publicar productos
                  </span>
                </small>

                <span className="role-radio" />
              </button>

              <button
                className={`role-card${rol === 'consumidor' ? ' selected' : ''}`}
                type="button"
                data-role="consumidor"
                aria-pressed={rol === 'consumidor'}
                onClick={() => seleccionarRol('consumidor')}
                disabled={formularioBloqueado}
              >
                <span className="role-circle">
                  C
                </span>

                <strong>Consumidor</strong>

                <small>
                  <span className="register-desktop-copy">
                    Consulta productos locales y
                    realiza solicitudes de compra.
                  </span>

                  <span className="register-mobile-copy">
                    Comprar productos
                  </span>
                </small>

                <span className="role-radio" />
              </button>
            </div>
          </section>

          <section className="form-card">
            <div className="form-brand">
              <RegisterBrand />
            </div>

            <h2>Crea tu cuenta</h2>

            <p>Únete a nuestra comunidad agrícola</p>

            <div
              id="register-error"
              className="register-error"
              role="alert"
              hidden={!mensaje}
            >
              {mensaje}
            </div>

            <form
              id="register-form"
              noValidate
              onSubmit={manejarRegistro}
            >
              <label htmlFor="register-role">
                Tipo de usuario
              </label>

              <select
                id="register-role"
                value={rol}
                onChange={(event) =>
                  seleccionarRol(
                    event.target.value as RolRegistro,
                  )
                }
                disabled={formularioBloqueado}
              >
                <option value="productor">
                  Productor
                </option>

                <option value="consumidor">
                  Consumidor
                </option>
              </select>

              <label htmlFor="register-name">
                <span className="register-desktop-copy">
                  Nombre
                </span>

                <span className="register-mobile-copy">
                  Nombre completo
                </span>
              </label>

              <input
                id="register-name"
                type="text"
                placeholder="Marta Lucía Rojas"
                autoComplete="name"
                value={nombre}
                onFocus={marcarInformacion}
                onChange={(event) =>
                  setNombre(event.target.value)
                }
                disabled={formularioBloqueado}
                required
              />

              <label htmlFor="register-email">
                Correo electrónico
              </label>

              <input
                id="register-email"
                type="email"
                placeholder="correo@ejemplo.com"
                autoComplete="email"
                value={email}
                onFocus={marcarInformacion}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                disabled={formularioBloqueado}
                required
              />

              <label htmlFor="register-city">
                Municipio
              </label>

              <select
                id="register-city"
                value={municipio}
                onFocus={marcarInformacion}
                onChange={(event) =>
                  setMunicipio(event.target.value)
                }
                disabled={formularioBloqueado}
              >
                <option value="Sibaté">
                  Sibaté
                </option>

                <option value="Soacha">
                  Soacha
                </option>
              </select>

              <label htmlFor="register-password">
                Contraseña
              </label>

              <div className="password-field">
                <input
                  id="register-password"
                  type={passwordVisible ? 'text' : 'password'}
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onFocus={marcarInformacion}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  disabled={formularioBloqueado}
                  required
                />

                <button
                  id="toggle-password"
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
                  disabled={formularioBloqueado}
                >
                  {passwordVisible ? '🙈' : '👁'}
                </button>
              </div>

              <button
  id="register-submit"
  className={`create-account-button${cuentaCreada ? ' success' : ''}`}
  type="submit"
  disabled={cargando}
>
  {textoBoton()}
</button>
            </form>
          </section>
        </div>

        <p className="register-mobile-login">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login">Inicia sesión</Link>
        </p>

        <p className="register-note">
          La experiencia cambia según el tipo de usuario
          seleccionado.
        </p>
      </main>
    </>
  )
}
