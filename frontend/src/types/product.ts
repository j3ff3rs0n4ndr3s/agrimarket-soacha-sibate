export type CategoriaProducto =
  | 'frutas'
  | 'verduras'
  | 'tuberculos'
  | 'granos'
  | 'otros'

export interface Producto {
  id: number
  nombre: string
  precio: number
  unidad: string
  productor: string
  productorId?: string
  categoria: CategoriaProducto
  disponible: boolean
  imagen: string
  fecha: number
  descripcion?: string
}

export interface DatosProducto {
  nombre: string
  precio: number
  unidad: string
  categoria: CategoriaProducto
  disponible: boolean
  imagen: string
  descripcion?: string
}

export interface ResumenProductos {
  total: number
  activos: number
  agotados: number
}

export interface ResultadoProducto {
  exito: boolean
  mensaje: string
  producto?: Producto
}
export type EstadoModeracion =
  | 'publicado'
  | 'revision'
  | 'oculto'

export type ModeracionProductos = Partial<
  Record<string, 'revision' | 'oculto'>
>

export interface ProductoAdministrado extends Producto {
  estadoModeracion: EstadoModeracion
}export interface FiltrosProductos {
  texto?: string
  categoria?: CategoriaProducto
  disponible?: boolean
  precioMinimo?: number
  precioMaximo?: number
}