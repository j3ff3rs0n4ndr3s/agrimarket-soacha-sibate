import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { AuthService } from '../services/authService'
import type { Sesion } from '../types/auth'

function iniciales(nombre: string): string {
  const partes = String(nombre || 'Usuario')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (!partes.length) return 'U'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase()
}

function PerfilContenido({ sesion }: { sesion: Sesion }) {
  const { cerrarSesion, refrescarSesion } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuAbierto, setMenuAbierto] = useState(false)

  const [perfilInicial] = useState(() => AuthService.obtenerPerfilActual())

  const [nombre, setNombre] = useState(perfilInicial?.nombre || sesion.nombre || '')
  const [email, setEmail] = useState(perfilInicial?.email || sesion.email || '')
  const [telefono, setTelefono] = useState(perfilInicial?.telefono || '')
  const [municipio, setMunicipio] = useState(
    String(perfilInicial?.municipio || sesion.municipio || '').includes('Sibaté')
      ? 'Sibaté'
      : 'Soacha',
  )
  const [extra, setExtra] = useState(perfilInicial?.extra || '')

  const [errorPerfil, setErrorPerfil] = useState<string | null>(null)
  const [mensajeExito, setMensajeExito] = useState<string | null>(null)

  const [modalPasswordAbierto, setModalPasswordAbierto] = useState(false)
  const [passwordActual, setPasswordActual] = useState('')
  const [nuevaPassword, setNuevaPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [errorPassword, setErrorPassword] = useState<string | null>(null)
  const [cambiandoPassword, setCambiandoPassword] = useState(false)

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const hojas = [
      `${base}css/perfil.css`,
      `${base}css/menu-cuenta.css`,
      `${base}css/perfil-movil.css`,
    ]

    const links = hojas.map((href) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      document.head.appendChild(link)
      return link
    })

    return () => {
      links.forEach((link) => link.remove())
    }
  }, [])

  useEffect(() => {
    function manejarClickFuera(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuAbierto(false)
      }
    }
    document.addEventListener('mousedown', manejarClickFuera)
    return () => document.removeEventListener('mousedown', manejarClickFuera)
  }, [])

  useEffect(() => {
    if (!mensajeExito) return
    const timer = window.setTimeout(() => setMensajeExito(null), 3500)
    return () => window.clearTimeout(timer)
  }, [mensajeExito])

  const esProductor = sesion.rol === 'productor'
  const rutaInicio = esProductor ? '/productor' : '/consumidor'

  const manejarGuardarPerfil = (e: FormEvent) => {
    e.preventDefault()
    setErrorPerfil(null)

    const resultado = AuthService.actualizarPerfil({
      nombre,
      email,
      telefono,
      municipio,
      extra,
    })

    if (!resultado.exito) {
      setErrorPerfil(resultado.mensaje)
      refrescarSesion()
      return
    }

    if (resultado.sesion) {
      setNombre(resultado.sesion.nombre)
      setEmail(resultado.sesion.email)
    }

    refrescarSesion()
    setMensajeExito(resultado.mensaje)
  }

  const abrirModalPassword = () => {
    setPasswordActual('')
    setNuevaPassword('')
    setConfirmarPassword('')
    setErrorPassword(null)
    setModalPasswordAbierto(true)
  }

  const manejarCambiarPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (cambiandoPassword) return

    setErrorPassword(null)
    setCambiandoPassword(true)

    try {
      const resultado = await AuthService.cambiarPassword(
        passwordActual,
        nuevaPassword,
        confirmarPassword,
      )

      if (!resultado.exito) {
        setErrorPassword(resultado.mensaje)
        refrescarSesion()
        return
      }

      setModalPasswordAbierto(false)
      setMensajeExito(resultado.mensaje)
    } finally {
      setCambiandoPassword(false)
    }
  }

  const manejarCerrarSesion = () => {
    cerrarSesion()
    navigate('/login')
  }

  return (
    <>
      <header className="profile-header">
        <Link className="profile-brand" to={rutaInicio}>
          <svg className="brand-leaf" viewBox="54 50 20 22" aria-hidden="true">
            <path
              d="M73.1988 53.4265C71.0938 51.7445 67.8535 50.74 64.5307 50.74C60.4218 50.74 57.0733 52.2526 55.3455 54.8905C54.534 56.1284 54.085 57.5962 54.0108 59.25C53.9451 60.7228 54.1798 62.3522 54.708 64.1048C56.5111 58.4032 61.5484 53.9398 67.356 53.9398C67.356 53.9398 61.9221 55.4473 58.5054 60.1186C57.7252 61.1774 57.0994 62.3533 56.6487 63.607C55.6842 66.0302 55.1877 68.632 55.1886 71.26H57.622C57.622 71.26 57.2521 68.8094 57.8946 65.9921C58.8448 66.134 59.8029 66.2098 60.7624 66.2192C63 66.2192 64.5903 65.7086 65.7694 64.6129C66.8256 63.6314 67.4083 62.3113 68.0251 60.9154C68.967 58.7816 70.0339 56.3645 73.1331 54.4978C73.2205 54.4453 73.2942 54.3706 73.3476 54.2806C73.4008 54.1906 73.4322 54.088 73.4386 53.9821C73.4452 53.8762 73.4266 53.7703 73.3848 53.6737C73.3429 53.5772 73.279 53.4933 73.1988 53.4291V53.4265Z"
              fill="#2E7D32"
            />
          </svg>
          <span>
            <b>Agri</b>
            <strong>Market</strong>
          </span>
        </Link>

        <nav className="profile-nav" aria-label="Navegación principal">
          {esProductor ? (
            <>
              <Link to="/productor">Inicio</Link>
              <Link to="/mis-productos">Mis productos</Link>
              <Link to="/solicitudes-recibidas">Solicitudes</Link>
              <Link className="active" to="/perfil">
                Perfil
              </Link>
            </>
          ) : (
            <>
              <Link to="/consumidor">Inicio</Link>
              <Link to="/catalogo">Productos</Link>
              <Link to="/catalogo#categorias">Categorías</Link>
              <Link to="/solicitudes">Mis solicitudes</Link>
              <Link className="active" to="/perfil">
                Perfil
              </Link>
            </>
          )}
        </nav>

        <div className="profile-mobile-account ag-account" ref={menuRef}>
          <button
            className="ag-account-trigger"
            type="button"
            aria-label="Menú de cuenta y navegación"
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <svg aria-hidden="true" viewBox="0 0 32 32">
              <circle cx="16" cy="10" r="5.6"></circle>
              <path d="M6.5 27c.5-5.2 4.3-8.1 9.5-8.1S25 21.8 25.5 27"></path>
            </svg>
            <svg className="ag-mobile-menu-icon" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>

          {menuAbierto && (
            <div className="ag-account-panel">
              <div className="ag-account-info">
                <strong>{sesion.nombre || 'Mi cuenta'}</strong>
                <small>{esProductor ? 'Productor' : 'Consumidor'}</small>
              </div>
              <div className="ag-mobile-navigation" role="group" aria-label="Navegación principal">
                {esProductor ? (
                  <>
                    <Link
                      className="ag-account-option"
                      to="/productor"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Inicio
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/mis-productos"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Mis productos
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/solicitudes-recibidas"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Solicitudes
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/publicar-producto"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Publicar producto
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      className="ag-account-option"
                      to="/consumidor"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Inicio
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/catalogo"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Productos
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/solicitudes"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Mis solicitudes
                    </Link>
                    <Link
                      className="ag-account-option"
                      to="/favoritos"
                      onClick={() => setMenuAbierto(false)}
                    >
                      Mis favoritos
                    </Link>
                  </>
                )}
              </div>
              <Link
                className="ag-account-option"
                to="/perfil"
                aria-current="page"
                onClick={() => setMenuAbierto(false)}
              >
                <span aria-hidden="true">⚙</span> Mi perfil y configuración
              </Link>
              <button
                className="ag-account-option ag-account-logout"
                type="button"
                onClick={manejarCerrarSesion}
              >
                <span aria-hidden="true">↪</span> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="profile-shell">
        <section className="profile-heading">
          <h1>Mi perfil</h1>
          <p>Consulta y actualiza tu información personal.</p>
        </section>

        {mensajeExito && (
          <div className="profile-success">
            <div>
              <strong>Cambios guardados</strong>
              <span>{mensajeExito}</span>
            </div>
          </div>
        )}

        <section className="profile-card">
          <div className="profile-identity">
            <div className="profile-avatar">{iniciales(nombre)}</div>

            <div className="identity-copy">
              <h2>{nombre || 'Usuario'}</h2>
              <p>{esProductor ? 'Productor agrícola' : 'Consumidor local'}</p>
              <span className="profile-role-badge">
                {esProductor ? 'Productor' : 'Consumidor'}
              </span>
            </div>
          </div>

          <div className="profile-divider"></div>

          <section className="profile-information">
            <h3>Información personal</h3>

            <form onSubmit={manejarGuardarPerfil} noValidate>
              <div className="profile-form-grid">
                <label>
                  Nombre completo
                  <input
                    type="text"
                    autoComplete="name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </label>

                <label>
                  Correo electrónico
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>

                <label>
                  Teléfono
                  <input
                    type="tel"
                    placeholder="Ej. 300 000 0000"
                    autoComplete="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </label>

                <label>
                  Municipio
                  <select value={municipio} onChange={(e) => setMunicipio(e.target.value)}>
                    <option value="Soacha">Soacha, Cundinamarca</option>
                    <option value="Sibaté">Sibaté, Cundinamarca</option>
                  </select>
                </label>

                <label>
                  Tipo de usuario
                  <input type="text" disabled value={esProductor ? 'Productor' : 'Consumidor'} />
                </label>

                <label>
                  <span>{esProductor ? 'Actividad / producción' : 'Preferencias de compra'}</span>
                  <input
                    type="text"
                    maxLength={120}
                    placeholder={
                      esProductor
                        ? 'Ej. Cultivo de frutas y hortalizas'
                        : 'Ej. Productos agrícolas locales'
                    }
                    value={extra}
                    onChange={(e) => setExtra(e.target.value)}
                  />
                </label>
              </div>

              {errorPerfil && <div className="profile-error">{errorPerfil}</div>}

              <div className="profile-actions">
                <button className="btn-save" type="submit">
                  Guardar cambios
                </button>
                <button className="btn-outline" type="button" onClick={abrirModalPassword}>
                  Cambiar contraseña
                </button>
                <button className="btn-outline" type="button" onClick={manejarCerrarSesion}>
                  Cerrar sesión
                </button>
              </div>
            </form>
          </section>

          <p className="profile-note">
            Los datos se utilizan únicamente para las funciones necesarias de AgriMarket.
          </p>
        </section>
      </main>

      {modalPasswordAbierto && (
        <div
          className="password-modal"
          onClick={(e) => {
            if (!cambiandoPassword && e.target === e.currentTarget) {
              setModalPasswordAbierto(false)
            }
          }}
        >
          <div
            className="password-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-title"
          >
            <button
              className="password-close"
              type="button"
              aria-label="Cerrar"
              disabled={cambiandoPassword}
              onClick={() => setModalPasswordAbierto(false)}
            >
              ×
            </button>

            <h2 id="password-title">Cambiar contraseña</h2>
            <p>Actualiza la contraseña de tu cuenta.</p>

            <form onSubmit={manejarCambiarPassword}>
              <label>
                Contraseña actual
                <input
                  type="password"
                  autoComplete="current-password"
                  disabled={cambiandoPassword}
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                />
              </label>

              <label>
                Nueva contraseña
                <input
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  disabled={cambiandoPassword}
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                />
              </label>

              <label>
                Confirmar nueva contraseña
                <input
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  disabled={cambiandoPassword}
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                />
              </label>

              {errorPassword && <div className="profile-error">{errorPassword}</div>}

              <div className="password-actions">
                <button
                  className="btn-outline"
                  type="button"
                  disabled={cambiandoPassword}
                  onClick={() => setModalPasswordAbierto(false)}
                >
                  Cancelar
                </button>
                <button className="btn-save" type="submit" disabled={cambiandoPassword}>
                  {cambiandoPassword ? 'Guardando...' : 'Guardar contraseña'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default function PerfilPage() {
  const { sesion } = useAuth()

  if (!sesion) {
    return <Navigate to="/login" replace />
  }

  if (sesion.rol === 'administrador') {
    return <Navigate to="/admin" replace />
  }

  return <PerfilContenido key={sesion.id} sesion={sesion} />
}