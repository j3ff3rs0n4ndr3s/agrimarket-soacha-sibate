import { Storage } from './storage'
import { AuthService } from './authService'
import { productosIniciales } from '../data/productosIniciales'

import type {
  Producto,
  EstadoModeracion,
  ModeracionProductos,
  ProductoAdministrado,
  ResumenProductos,
  FiltrosProductos,
  DatosProducto,
  ResultadoProducto,
  CategoriaProducto,
} from '../types/product'

const PUBLICADOS_KEY = 'agrimarket_productos_publicados'

const ELIMINADOS_KEY = 'agrimarket_productos_eliminados'

const MODERACION_KEY = 'agrimarket_moderacion_productos'

function normalizarImagen(imagen: string): string {
  if (imagen.startsWith('../assets/')) {
    return `${import.meta.env.BASE_URL}${imagen.slice(3)}`
  }

  if (imagen.startsWith('assets/')) {
    return `${import.meta.env.BASE_URL}${imagen}`
  }

  return imagen
}

function leerPublicados(): Producto[] {
  const productos = Storage.obtener<Producto[]>(
    PUBLICADOS_KEY,
    [],
  )

  return Array.isArray(productos) ? productos : []
}

function leerEliminados(): number[] {
  const ids = Storage.obtener<number[]>(
    ELIMINADOS_KEY,
    [],
  )

  if (!Array.isArray(ids)) {
    return []
  }

  return [
    ...new Set(
      ids
        .map(Number)
        .filter((id) => Number.isSafeInteger(id) && id > 0),
    ),
  ]
}

function leerModeracion(): ModeracionProductos {
  const datos = Storage.obtener<ModeracionProductos>(
    MODERACION_KEY,
    {},
  )

  if (
    !datos ||
    typeof datos !== 'object' ||
    Array.isArray(datos)
  ) {
    return {}
  }

  return datos
}

function obtenerEstadoModeracion(
  id: number,
): EstadoModeracion {
  const estado = leerModeracion()[String(id)]

  if (estado === 'revision' || estado === 'oculto') {
    return estado
  }

  return 'publicado'
}

function obtenerInventario(): Producto[] {
  const mapa = new Map<number, Producto>()

  productosIniciales.forEach((producto) => {
    mapa.set(producto.id, { ...producto })
  })

  leerPublicados().forEach((producto) => {
    if (!producto || typeof producto !== 'object') {
      return
    }

    const id = Number(producto.id)

    if (!Number.isSafeInteger(id) || id <= 0) {
      return
    }

    const anterior = mapa.get(id)

    const actualizado: Producto = {
      ...anterior,
      ...producto,
      id,
    }

    if (
  validarDatosProducto(actualizado) !== null ||
  typeof actualizado.productor !== 'string' ||
  !actualizado.productor.trim() ||
  !Number.isFinite(actualizado.fecha) ||
  (
    actualizado.productorId !== undefined &&
    (
      typeof actualizado.productorId !== 'string' ||
      !actualizado.productorId.trim()
    )
  )
) {
  return
}

    actualizado.imagen = normalizarImagen(
      actualizado.imagen,
    )

    mapa.set(id, actualizado)
  })

  const eliminados = new Set(leerEliminados())

  return Array.from(mapa.values())
    .filter((producto) => !eliminados.has(producto.id))
    .sort((a, b) => b.fecha - a.fecha)
}

function listarCatalogo(): Producto[] {
  return obtenerInventario().filter(
    (producto) =>
      obtenerEstadoModeracion(producto.id) === 'publicado',
  )
}

function obtenerPorId(id: number): Producto | null {
  return (
    listarCatalogo().find(
      (producto) => producto.id === id,
    ) ?? null
  )
}
function listarMisProductos(): Producto[] {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return []
  }

  return obtenerInventario().filter(
    (producto) => producto.productorId === sesion.id,
  )
}

function listarAdministrados(): ProductoAdministrado[] {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'administrador') {
    return []
  }

  return obtenerInventario().map((producto) => ({
    ...producto,
    estadoModeracion: obtenerEstadoModeracion(
      producto.id,
    ),
  }))
}

function resumirMisProductos(): ResumenProductos {
  const productos = listarMisProductos()

  return {
    total: productos.length,

    activos: productos.filter(
      (producto) => producto.disponible,
    ).length,

    agotados: productos.filter(
      (producto) => !producto.disponible,
    ).length,
  }
}function normalizarTexto(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function buscarProductos(
  filtros: FiltrosProductos = {},
): Producto[] {
  const texto = normalizarTexto(filtros.texto ?? '')

  return listarCatalogo().filter((producto) => {
    const contenido = normalizarTexto(
      `${producto.nombre} ${producto.productor} ${producto.descripcion ?? ''}`,
    )

    const coincideTexto =
      !texto || contenido.includes(texto)

    const coincideCategoria =
      filtros.categoria === undefined ||
      producto.categoria === filtros.categoria

    const coincideDisponibilidad =
      filtros.disponible === undefined ||
      producto.disponible === filtros.disponible

    const coincidePrecioMinimo =
      filtros.precioMinimo === undefined ||
      producto.precio >= filtros.precioMinimo

    const coincidePrecioMaximo =
      filtros.precioMaximo === undefined ||
      producto.precio <= filtros.precioMaximo

    return (
      coincideTexto &&
      coincideCategoria &&
      coincideDisponibilidad &&
      coincidePrecioMinimo &&
      coincidePrecioMaximo
    )
  })
}
function validarDatosProducto(
  datos: DatosProducto,
): string | null {
  const categorias: CategoriaProducto[] = [
    'frutas',
    'verduras',
    'tuberculos',
    'granos',
    'otros',
  ]

  if (
    typeof datos.nombre !== 'string' ||
    datos.nombre.trim().length < 3
  ) {
    return 'Escribe un nombre válido para el producto.'
  }

  if (
    !Number.isFinite(datos.precio) ||
    datos.precio <= 0
  ) {
    return 'El precio debe ser mayor que cero.'
  }

  if (
    typeof datos.unidad !== 'string' ||
    !datos.unidad.trim()
  ) {
    return 'Selecciona una unidad de venta.'
  }

  if (!categorias.includes(datos.categoria)) {
    return 'Selecciona una categoría válida.'
  }

  if (typeof datos.disponible !== 'boolean') {
    return 'Selecciona la disponibilidad del producto.'
  }

  if (
    typeof datos.imagen !== 'string' ||
    !datos.imagen.trim()
  ) {
    return 'Agrega una imagen del producto.'
  }

  if (
    datos.descripcion !== undefined &&
    typeof datos.descripcion !== 'string'
  ) {
    return 'La descripción del producto no es válida.'
  }

  return null
}

function generarIdProducto(): number {
  const ids = [
    ...productosIniciales.map((producto) => producto.id),
    ...leerPublicados().map((producto) => Number(producto?.id)),
    ...leerEliminados(),
    ...Object.keys(leerModeracion()).map(Number),
  ].filter(
    (id) => Number.isSafeInteger(id) && id > 0,
  )

  const nuevoId = Math.max(0, ...ids) + 1

  if (!Number.isSafeInteger(nuevoId)) {
    throw new Error('No fue posible generar un identificador.')
  }

  return nuevoId
}

function crearProducto(
  datos: DatosProducto,
): ResultadoProducto {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return {
      exito: false,
      mensaje: 'Solo los productores pueden publicar productos.',
    }
  }

  const error = validarDatosProducto(datos)

  if (error) {
    return {
      exito: false,
      mensaje: error,
    }
  }

  try {
    const producto: Producto = {
      id: generarIdProducto(),
      nombre: datos.nombre.trim().replace(/\s+/g, ' '),
      precio: datos.precio,
      unidad: datos.unidad.trim(),
      productor: sesion.nombre,
      productorId: sesion.id,
      categoria: datos.categoria,
      disponible: datos.disponible,
      imagen: datos.imagen.trim(),
      descripcion: datos.descripcion?.trim() ?? '',
      fecha: Date.now(),
    }

    const publicados = leerPublicados()

    publicados.push(producto)

    Storage.guardar(PUBLICADOS_KEY, publicados)

    return {
      exito: true,
      mensaje: 'Producto publicado correctamente.',
      producto,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible guardar el producto.',
    }
  }
}
function guardarProductoActualizado(
  producto: Producto,
): ResultadoProducto {
  try {
    const publicados = leerPublicados().filter(
      (item) => Number(item?.id) !== producto.id,
    )

    publicados.push(producto)

    Storage.guardar(PUBLICADOS_KEY, publicados)

    return {
      exito: true,
      mensaje: 'Producto actualizado correctamente.',
      producto,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible actualizar el producto.',
    }
  }
}

function editarProducto(
  id: number,
  datos: DatosProducto,
): ResultadoProducto {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return {
      exito: false,
      mensaje: 'Solo los productores pueden editar productos.',
    }
  }

  const producto = obtenerInventario().find(
    (item) => item.id === id,
  )

  if (!producto) {
    return {
      exito: false,
      mensaje: 'El producto no existe.',
    }
  }

  if (producto.productorId !== sesion.id) {
    return {
      exito: false,
      mensaje: 'No tienes permiso para editar este producto.',
    }
  }

  const error = validarDatosProducto(datos)

  if (error) {
    return {
      exito: false,
      mensaje: error,
    }
  }

  const actualizado: Producto = {
    ...producto,
    nombre: datos.nombre.trim().replace(/\s+/g, ' '),
    precio: datos.precio,
    unidad: datos.unidad.trim(),
    categoria: datos.categoria,
    disponible: datos.disponible,
    imagen: datos.imagen.trim(),
    descripcion: datos.descripcion?.trim() ?? '',
    fecha: Date.now(),
  }

  return guardarProductoActualizado(actualizado)
}

function cambiarDisponibilidad(
  id: number,
): ResultadoProducto {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return {
      exito: false,
      mensaje: 'Solo los productores pueden cambiar la disponibilidad.',
    }
  }

  const producto = obtenerInventario().find(
    (item) => item.id === id,
  )

  if (!producto) {
    return {
      exito: false,
      mensaje: 'El producto no existe.',
    }
  }

  if (producto.productorId !== sesion.id) {
    return {
      exito: false,
      mensaje: 'No tienes permiso para modificar este producto.',
    }
  }

  const actualizado: Producto = {
    ...producto,
    disponible: !producto.disponible,
    fecha: Date.now(),
  }

  const resultado = guardarProductoActualizado(actualizado)

  if (!resultado.exito) {
    return resultado
  }

  return {
    ...resultado,
    mensaje: actualizado.disponible
      ? 'El producto ahora está disponible.'
      : 'El producto ahora está agotado.',
  }
}
function eliminarProducto(
  id: number,
): ResultadoProducto {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'productor') {
    return {
      exito: false,
      mensaje: 'Solo los productores pueden eliminar productos.',
    }
  }

  const producto = obtenerInventario().find(
    (item) => item.id === id,
  )

  if (!producto) {
    return {
      exito: false,
      mensaje: 'El producto no existe.',
    }
  }

  if (producto.productorId !== sesion.id) {
    return {
      exito: false,
      mensaje: 'No tienes permiso para eliminar este producto.',
    }
  }

  try {
    const eliminados = new Set(leerEliminados())

    eliminados.add(id)

    Storage.guardar(
      ELIMINADOS_KEY,
      Array.from(eliminados),
    )

    return {
      exito: true,
      mensaje: 'Producto eliminado correctamente.',
      producto,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible eliminar el producto.',
    }
  }
}

function moderarProducto(
  id: number,
  estado: EstadoModeracion,
): ResultadoProducto {
  const sesion = AuthService.leerSesion()

  if (!sesion || sesion.rol !== 'administrador') {
    return {
      exito: false,
      mensaje: 'Solo el administrador puede moderar productos.',
    }
  }

  const administrador = AuthService.leerUsuarios().find(
    (usuario) =>
      usuario.id === sesion.id &&
      usuario.rol === 'administrador' &&
      usuario.bloqueado !== true,
  )

  if (!administrador) {
    return {
      exito: false,
      mensaje: 'La cuenta administrativa no está autorizada.',
    }
  }

  const producto = obtenerInventario().find(
    (item) => item.id === id,
  )

  if (!producto) {
    return {
      exito: false,
      mensaje: 'El producto no existe.',
    }
  }

  if (
    !['publicado', 'revision', 'oculto'].includes(estado)
  ) {
    return {
      exito: false,
      mensaje: 'El estado de moderación no es válido.',
    }
  }

  try {
    const moderacion = leerModeracion()

    if (estado === 'publicado') {
      delete moderacion[String(id)]
    } else {
      moderacion[String(id)] = estado
    }

    Storage.guardar(MODERACION_KEY, moderacion)

    const mensajes: Record<EstadoModeracion, string> = {
      publicado: 'Producto aprobado y visible en el catálogo.',
      revision: 'Producto enviado a revisión.',
      oculto: 'Producto ocultado correctamente.',
    }

    return {
      exito: true,
      mensaje: mensajes[estado],
      producto,
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No fue posible moderar el producto.',
    }
  }
}
export const ProductService = {
  listarCatalogo,
  obtenerPorId,
  listarMisProductos,
  listarAdministrados,
  obtenerEstadoModeracion,
  resumirMisProductos,
  buscarProductos,
  crearProducto,
  editarProducto,
  cambiarDisponibilidad,
  eliminarProducto,
  moderarProducto,
}