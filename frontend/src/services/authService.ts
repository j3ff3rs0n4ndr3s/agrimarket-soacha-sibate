import { Storage } from './storage'

import type {
  Usuario,
  Sesion,
  DatosLogin,
  DatosRegistro,
  ResultadoAuth,
  RolUsuario,
} from '../types/auth'

const USERS_KEY = 'agrimarket_usuarios'
const SESSION_KEY = 'agrimarket_sesion'
const NAME_KEY = 'agrimarket_usuario_nombre'
const ROLE_KEY = 'agrimarket_usuario_rol'

interface UsuarioAlmacenado extends Usuario {
  password?: string
  passwordHash?: string
  salt?: string
}

// Cuenta exclusivamente para demostración académica.
export const ADMIN_DEMO = {
  id: 'admin-agrimarket',
  nombre: 'Administrador AgriMarket',
  email: 'admin@agrimarket.co',
  municipio: 'Soacha–Sibaté',
  rol: 'administrador' as const,
  sistema: true,
}

export const ADMIN_DEMO_PASSWORD = 'Admin2026!'

// Generar una representación derivada de la contraseña.
async function generarHash(
  password: string,
  salt: string,
): Promise<string> {
  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 600000,
      hash: 'SHA-256',
    },
    key,
    256,
  )

  return Array.from(new Uint8Array(bits))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function leerUsuariosAlmacenados(): UsuarioAlmacenado[] {
  const usuarios = Storage.obtener<UsuarioAlmacenado[]>(
    USERS_KEY,
    [],
  )

  return Array.isArray(usuarios) ? usuarios : []
}

function guardarUsuarios(
  usuarios: UsuarioAlmacenado[],
): void {
  Storage.guardar(USERS_KEY, usuarios)
}

function leerUsuarios(): Usuario[] {
  return leerUsuariosAlmacenados().map((usuario) => ({
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    municipio: usuario.municipio,
    rol: usuario.rol,
    creadoEn: usuario.creadoEn,
    bloqueado: usuario.bloqueado,
    sistema: usuario.sistema,
  }))
}

async function asegurarAdministrador(): Promise<void> {
  const usuarios = leerUsuariosAlmacenados()

  const existe = usuarios.some(
    (usuario) =>
      usuario.email.toLowerCase() === ADMIN_DEMO.email,
  )

  if (existe) return

  const salt = crypto.randomUUID()

  const passwordHash = await generarHash(
    ADMIN_DEMO_PASSWORD,
    salt,
  )

  const actuales = leerUsuariosAlmacenados()

  if (
    actuales.some(
      (usuario) =>
        usuario.email.toLowerCase() === ADMIN_DEMO.email,
    )
  ) {
    return
  }

  actuales.push({
    ...ADMIN_DEMO,
    salt,
    passwordHash,
  })

  guardarUsuarios(actuales)
}

function leerSesion(): Sesion | null {
  return Storage.obtener<Sesion>(SESSION_KEY)
}

function iniciarSesion(usuario: Usuario): Sesion {
  const sesion: Sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    municipio: usuario.municipio,
    rol: usuario.rol,
    iniciadaEn: new Date().toISOString(),
  }

  Storage.guardar(SESSION_KEY, sesion)

  localStorage.setItem(NAME_KEY, usuario.nombre)
  localStorage.setItem(ROLE_KEY, usuario.rol)

  return sesion
}

function cerrarSesion(): void {
  Storage.eliminar(SESSION_KEY)
  Storage.eliminar(NAME_KEY)
  Storage.eliminar(ROLE_KEY)
}

function destinoPorRol(rol: RolUsuario): string {
  switch (rol) {
    case 'productor':
      return '/productor'

    case 'administrador':
      return '/admin'

    default:
      return '/consumidor'
  }
}

async function login(
  datos: DatosLogin,
): Promise<ResultadoAuth> {
  await asegurarAdministrador()

  const correo = datos.email.trim().toLowerCase()

  if (!correo || !datos.password) {
    return {
      exito: false,
      mensaje: 'Ingresa tu correo electrónico y contraseña.',
    }
  }

  const usuarios = leerUsuariosAlmacenados()

  const usuario = usuarios.find(
    (item) => item.email.toLowerCase() === correo,
  )

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Correo o contraseña incorrectos.',
    }
  }

let passwordValida: boolean

  if (usuario.passwordHash && usuario.salt) {
    const hash = await generarHash(
      datos.password,
      usuario.salt,
    )

    passwordValida = hash === usuario.passwordHash
  } else {
    // Compatibilidad con cuentas del MVP anterior.
    passwordValida = usuario.password === datos.password
  }

  if (!passwordValida) {
    return {
      exito: false,
      mensaje: 'Correo o contraseña incorrectos.',
    }
  }

  if (usuario.bloqueado === true) {
    return {
      exito: false,
      mensaje: 'Esta cuenta está bloqueada.',
    }
  }

  // Actualizar una contraseña antigua en texto plano.
  if (!usuario.passwordHash || !usuario.salt) {
    const salt = crypto.randomUUID()

    usuario.passwordHash = await generarHash(
      datos.password,
      salt,
    )

    usuario.salt = salt

    delete usuario.password

    guardarUsuarios(usuarios)
  }

  return {
    exito: true,
    mensaje: 'Inicio de sesión exitoso.',
    sesion: iniciarSesion(usuario),
  }
}

async function registrar(
  datos: DatosRegistro,
): Promise<ResultadoAuth> {
  await asegurarAdministrador()

  const nombre = datos.nombre.trim().replace(/\s+/g, ' ')
  const email = datos.email.trim().toLowerCase()

  if (!['consumidor', 'productor'].includes(datos.rol)) {
    return {
      exito: false,
      mensaje: 'Selecciona un rol válido.',
    }
  }

  if (nombre.length < 3) {
    return {
      exito: false,
      mensaje: 'Escribe tu nombre completo.',
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      exito: false,
      mensaje: 'Escribe un correo electrónico válido.',
    }
  }

  if (!datos.municipio.trim()) {
    return {
      exito: false,
      mensaje: 'Selecciona tu municipio.',
    }
  }

  if (datos.password.length < 6) {
    return {
      exito: false,
      mensaje: 'La contraseña debe tener al menos 6 caracteres.',
    }
  }

  const salt = crypto.randomUUID()

  const passwordHash = await generarHash(
    datos.password,
    salt,
  )

  const usuarios = leerUsuariosAlmacenados()

  if (
    usuarios.some(
      (usuario) => usuario.email.toLowerCase() === email,
    )
  ) {
    return {
      exito: false,
      mensaje: 'Ya existe una cuenta con ese correo.',
    }
  }

  const usuario: UsuarioAlmacenado = {
    id: `usr-${crypto.randomUUID()}`,
    nombre,
    email,
    municipio: datos.municipio,
    rol: datos.rol,
    salt,
    passwordHash,
    creadoEn: new Date().toISOString(),
    bloqueado: false,
  }

  usuarios.push(usuario)

  guardarUsuarios(usuarios)

  return {
    exito: true,
    mensaje: 'Cuenta creada correctamente.',
    sesion: iniciarSesion(usuario),
  }
}
function cambiarEstadoUsuario(
  id: string,
  bloqueado: boolean,
): { exito: boolean; mensaje: string } {
  const sesion = leerSesion()

  if (!sesion || sesion.rol !== 'administrador') {
    return {
      exito: false,
      mensaje: 'No tienes permisos para realizar esta acción.',
    }
  }

  const usuarios = leerUsuariosAlmacenados()

  const usuario = usuarios.find(item => item.id === id)

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'No se encontró el usuario.',
    }
  }

  if (usuario.rol === 'administrador' || usuario.sistema) {
    return {
      exito: false,
      mensaje: 'No puedes bloquear una cuenta administrativa.',
    }
  }

  usuario.bloqueado = bloqueado

  guardarUsuarios(usuarios)

  return {
    exito: true,
    mensaje: bloqueado
      ? 'Usuario bloqueado correctamente.'
      : 'Usuario desbloqueado correctamente.',
  }
}
export const AuthService = {
  asegurarAdministrador,
  leerUsuarios,
  leerSesion,
  cerrarSesion,
  destinoPorRol,
  cambiarEstadoUsuario,
  login,
  registrar,
}