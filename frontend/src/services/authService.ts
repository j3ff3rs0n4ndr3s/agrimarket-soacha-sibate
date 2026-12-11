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
  const sesion = Storage.obtener<Sesion>(SESSION_KEY)

  if (!sesion) {
    return null
  }

  const usuario = leerUsuariosAlmacenados().find(
    (item) => item && item.id === sesion.id,
  )

  if (
    !usuario ||
    usuario.bloqueado === true ||
    usuario.rol !== sesion.rol
  ) {
    cerrarSesion()
    return null
  }

  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    municipio: usuario.municipio,
    rol: usuario.rol,
    iniciadaEn: sesion.iniciadaEn,
  }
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
export interface DatosActualizarPerfil {
  nombre: string
  email: string
  telefono?: string
  municipio: string
  extra?: string
}

export interface PerfilDetallado extends Usuario {
  telefono?: string
  extra?: string
  actividad?: string
  preferencias?: string
  tienePassword?: boolean
}

function normalizarTexto(texto: string): string {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function obtenerPerfilActual(): PerfilDetallado | null {
  const sesion = leerSesion()
  if (!sesion) return null

  const usuarios = leerUsuariosAlmacenados()
  const encontrado = usuarios.find(
    (item) =>
      (sesion.id && String(item.id) === String(sesion.id)) ||
      normalizarTexto(item.email) === normalizarTexto(sesion.email),
  )

  if (!encontrado) {
    return {
      id: sesion.id,
      nombre: sesion.nombre,
      email: sesion.email,
      municipio: sesion.municipio || 'Soacha',
      rol: sesion.rol,
      telefono: '',
      extra: '',
      tienePassword: false,
    }
  }

  return {
    id: encontrado.id,
    nombre: encontrado.nombre,
    email: encontrado.email,
    municipio: encontrado.municipio || sesion.municipio || 'Soacha',
    rol: encontrado.rol,
    creadoEn: encontrado.creadoEn,
    bloqueado: encontrado.bloqueado,
    sistema: encontrado.sistema,
    telefono: (encontrado as PerfilDetallado).telefono || '',
    extra:
      (encontrado as PerfilDetallado).extra ||
      (encontrado as PerfilDetallado).actividad ||
      (encontrado as PerfilDetallado).preferencias ||
      '',
    tienePassword: Boolean(encontrado.passwordHash || encontrado.password),
  }
}

function actualizarReferenciasProductor(
  nombreAnterior: string,
  nombreNuevo: string,
): void {
  if (normalizarTexto(nombreAnterior) === normalizarTexto(nombreNuevo)) return

  const productos = Storage.obtener<Array<Record<string, unknown>>>(
    'agrimarket_productos_publicados',
    [],
  )
  if (Array.isArray(productos)) {
    Storage.guardar(
      'agrimarket_productos_publicados',
      productos.map((producto) =>
        normalizarTexto(String(producto.productor || '')) ===
        normalizarTexto(nombreAnterior)
          ? { ...producto, productor: nombreNuevo }
          : producto,
      ),
    )
  }

  const solicitudes = Storage.obtener<Array<Record<string, unknown>>>(
    'agrimarket_solicitudes',
    [],
  )
  if (Array.isArray(solicitudes)) {
    Storage.guardar(
      'agrimarket_solicitudes',
      solicitudes.map((solicitud) =>
        normalizarTexto(String(solicitud.productor || '')) ===
        normalizarTexto(nombreAnterior)
          ? { ...solicitud, productor: nombreNuevo }
          : solicitud,
      ),
    )
  }
}

function actualizarPerfil(datos: DatosActualizarPerfil): ResultadoAuth {
  const sesion = leerSesion()
  if (!sesion) {
    return { exito: false, mensaje: 'Debes iniciar sesión para editar tu perfil.' }
  }

  const nombre = String(datos.nombre || '').trim().replace(/\s+/g, ' ')
  const email = String(datos.email || '').trim().toLowerCase()
  const telefono = String(datos.telefono || '').trim()
  const municipio = String(datos.municipio || 'Soacha').trim()
  const extra = String(datos.extra || '').trim()

  if (nombre.length < 3) {
    return { exito: false, mensaje: 'Escribe un nombre válido.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { exito: false, mensaje: 'Escribe un correo electrónico válido.' }
  }

  if (telefono && telefono.replace(/\D/g, '').length < 7) {
    return {
      exito: false,
      mensaje: 'Escribe un teléfono válido o déjalo vacío.',
    }
  }

  const usuarios = leerUsuariosAlmacenados()
  const indice = usuarios.findIndex(
    (item) =>
      String(item.id) === String(sesion.id) ||
      normalizarTexto(item.email) === normalizarTexto(sesion.email),
  )

  const idActual = indice >= 0 ? usuarios[indice].id : sesion.id
  const correoOcupado = usuarios.some(
    (item) =>
      normalizarTexto(item.email) === normalizarTexto(email) &&
      String(item.id) !== String(idActual),
  )

  if (correoOcupado) {
    return { exito: false, mensaje: 'Ese correo ya pertenece a otra cuenta.' }
  }

  const nombreAnterior =
    (indice >= 0 ? usuarios[indice].nombre : sesion.nombre) || ''

  const baseUsuario: UsuarioAlmacenado =
    indice >= 0
      ? usuarios[indice]
      : {
          id: sesion.id || `usr-${crypto.randomUUID()}`,
          nombre,
          email,
          municipio,
          rol: sesion.rol,
          creadoEn: new Date().toISOString(),
          bloqueado: false,
        }

  const actualizado: UsuarioAlmacenado & {
    telefono?: string
    extra?: string
    actualizadoEn?: string
  } = {
    ...baseUsuario,
    nombre,
    email,
    municipio,
    telefono,
    extra,
    rol: sesion.rol,
    actualizadoEn: new Date().toISOString(),
  }

  if (indice >= 0) {
    usuarios[indice] = actualizado
  } else {
    usuarios.push(actualizado)
  }

  guardarUsuarios(usuarios)

  if (sesion.rol === 'productor') {
    actualizarReferenciasProductor(nombreAnterior, nombre)
  }

  const nuevaSesion: Sesion = {
    ...sesion,
    id: actualizado.id,
    nombre,
    email,
    municipio,
  }

  Storage.guardar(SESSION_KEY, nuevaSesion)
  localStorage.setItem(NAME_KEY, nombre)
  localStorage.setItem(ROLE_KEY, nuevaSesion.rol)

  return {
    exito: true,
    mensaje: 'La información de tu perfil se actualizó correctamente.',
    sesion: nuevaSesion,
  }
}

async function cambiarPassword(
  passwordActual: string,
  nuevaPassword: string,
  confirmarPassword: string,
): Promise<ResultadoAuth> {
  const sesion = leerSesion()
  if (!sesion) {
    return { exito: false, mensaje: 'Debes iniciar sesión.' }
  }

  const usuarios = leerUsuariosAlmacenados()
  const indice = usuarios.findIndex(
    (item) =>
      String(item.id) === String(sesion.id) ||
      normalizarTexto(item.email) === normalizarTexto(sesion.email),
  )

  if (indice < 0) {
    return { exito: false, mensaje: 'No fue posible localizar la cuenta.' }
  }

  const usuario = usuarios[indice]

  if (!usuario.passwordHash && !usuario.password) {
    return {
      exito: false,
      mensaje:
        'Esta cuenta no tiene una contraseña editable registrada en este navegador.',
    }
  }

  let actualValida = false
  if (usuario.passwordHash && usuario.salt) {
    const hashIngresado = await generarHash(passwordActual, usuario.salt)
    actualValida = hashIngresado === usuario.passwordHash
  } else if (usuario.password) {
    actualValida = passwordActual === String(usuario.password)
  }

  if (!actualValida) {
    return { exito: false, mensaje: 'La contraseña actual no es correcta.' }
  }

  if (nuevaPassword.length < 6) {
    return {
      exito: false,
      mensaje: 'La nueva contraseña debe tener al menos 6 caracteres.',
    }
  }

  if (nuevaPassword !== confirmarPassword) {
    return { exito: false, mensaje: 'Las contraseñas nuevas no coinciden.' }
  }

  const nuevoSalt = crypto.randomUUID()
  const nuevoHash = await generarHash(nuevaPassword, nuevoSalt)

  usuarios[indice] = {
    ...usuario,
    salt: nuevoSalt,
    passwordHash: nuevoHash,
    password: '',
  }

  guardarUsuarios(usuarios)

  return {
    exito: true,
    mensaje: 'Contraseña actualizada correctamente.',
  }
}

export const AuthService = {
  asegurarAdministrador,
  leerUsuarios,
  leerSesion,
  cerrarSesion,
  destinoPorRol,
  login,
  registrar,
  obtenerPerfilActual,
  actualizarPerfil,
  cambiarPassword,
}
export const AuthService = {
  asegurarAdministrador,
  leerUsuarios,
  leerSesion,
  cerrarSesion,
  destinoPorRol,
  login,
  registrar,
}