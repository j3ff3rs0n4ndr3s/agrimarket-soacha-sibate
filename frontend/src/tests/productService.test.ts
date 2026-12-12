// @vitest-environment jsdom

// @vitest-environment jsdom

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest'

import { ProductService } from '../services/productService'
import { AuthService } from '../services/authService'
import type { DatosProducto } from '../types/product'

describe('ProductService - Catálogo público', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('debe recuperar los 24 productos originales', () => {
    const productos = ProductService.listarCatalogo()

    expect(productos).toHaveLength(24)

    expect(
      new Set(productos.map((producto) => producto.id)).size,
    ).toBe(24)
  })

  it('debe encontrar un producto por su ID', () => {
    const producto = ProductService.obtenerPorId(1)

    expect(producto).not.toBeNull()
    expect(producto?.nombre).toBe('Papa criolla')
    expect(producto?.precio).toBe(4500)
    expect(ProductService.obtenerPorId(9999)).toBeNull()
  })

  it('debe buscar productos sin distinguir tildes', () => {
    const productos = ProductService.buscarProductos({
      texto: 'PLATANO',
    })

    expect(productos).toHaveLength(1)
    expect(productos[0].nombre).toBe('Plátano')
  })

  it('debe filtrar por categoría, precio y disponibilidad', () => {
    const productos = ProductService.buscarProductos({
      categoria: 'verduras',
      disponible: true,
      precioMaximo: 5000,
    })

    expect(productos.length).toBeGreaterThan(0)

    expect(
      productos.every(
        (producto) =>
          producto.categoria === 'verduras' &&
          producto.disponible &&
          producto.precio <= 5000,
      ),
    ).toBe(true)
  })

  it('debe excluir productos ocultos y en revisión', () => {
    localStorage.setItem(
      'agrimarket_moderacion_productos',
      JSON.stringify({
        1: 'oculto',
        2: 'revision',
      }),
    )

    const productos = ProductService.listarCatalogo()

    expect(productos).toHaveLength(22)
    expect(ProductService.obtenerPorId(1)).toBeNull()
    expect(ProductService.obtenerPorId(2)).toBeNull()
  })

  it('debe excluir productos eliminados', () => {
    localStorage.setItem(
      'agrimarket_productos_eliminados',
      JSON.stringify([1, 2, 3]),
    )

    const productos = ProductService.listarCatalogo()

    expect(productos).toHaveLength(21)
    expect(ProductService.obtenerPorId(1)).toBeNull()
  })

  it('debe recuperar modificaciones de productos existentes', () => {
    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        {
          id: 1,
          precio: 6000,
        },
      ]),
    )

    const producto = ProductService.obtenerPorId(1)

    expect(producto?.precio).toBe(6000)
    expect(producto?.nombre).toBe('Papa criolla')
    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe incorporar nuevas publicaciones al catálogo', () => {
    const nuevoProducto = {
      id: 25,
      nombre: 'Manzana verde',
      precio: 7000,
      unidad: 'kg',
      productor: 'Productor de prueba',
      productorId: 'productor-test',
      categoria: 'frutas',
      disponible: true,
      imagen: 'assets/img/manzana.jpg',
      fecha: Date.now(),
    }

    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([nuevoProducto]),
    )

    expect(ProductService.listarCatalogo()).toHaveLength(25)

    expect(
      ProductService.obtenerPorId(25)?.nombre,
    ).toBe('Manzana verde')
  })
})
describe('ProductService - Productor', () => {
  const productor = {
    id: 'productor-test-01',
    nombre: 'Productor de prueba',
    email: 'productor@example.com',
    rol: 'productor',
  } as NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >

  const datos: DatosProducto = {
    nombre: 'Manzana verde',
    precio: 7000,
    unidad: 'kg',
    categoria: 'frutas',
    disponible: true,
    imagen: 'assets/img/manzana.jpg',
    descripcion: 'Producto agrícola de prueba.',
  }

  beforeEach(() => {
    localStorage.clear()

    vi.spyOn(AuthService, 'leerSesion')
      .mockReturnValue(productor)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  function crearProductoPrueba() {
    const resultado = ProductService.crearProducto(datos)

    expect(resultado.exito).toBe(true)

    if (!resultado.producto) {
      throw new Error('No se creó el producto de prueba.')
    }

    return resultado.producto
  }

  it('debe publicar un producto con su propietario', () => {
    const producto = crearProductoPrueba()

    expect(producto.id).toBe(25)
    expect(producto.nombre).toBe('Manzana verde')
    expect(producto.productorId).toBe(productor.id)
    expect(producto.productor).toBe(productor.nombre)

    expect(ProductService.listarCatalogo()).toHaveLength(25)
  })

  it('debe listar únicamente los productos propios', () => {
    const producto = crearProductoPrueba()

    const productos = ProductService.listarMisProductos()

    expect(productos).toHaveLength(1)
    expect(productos[0].id).toBe(producto.id)
  })

  it('debe editar un producto conservando su propietario', () => {
    const producto = crearProductoPrueba()

    const resultado = ProductService.editarProducto(
      producto.id,
      {
        ...datos,
        nombre: 'Manzana roja',
        precio: 8500,
      },
    )

    expect(resultado.exito).toBe(true)
    expect(resultado.producto?.id).toBe(producto.id)
    expect(resultado.producto?.nombre).toBe('Manzana roja')
    expect(resultado.producto?.precio).toBe(8500)
    expect(resultado.producto?.productorId).toBe(productor.id)

    expect(
      ProductService.obtenerPorId(producto.id)?.precio,
    ).toBe(8500)
  })

  it('debe cambiar la disponibilidad del producto', () => {
    const producto = crearProductoPrueba()

    const resultado = ProductService.cambiarDisponibilidad(
      producto.id,
    )

    expect(resultado.exito).toBe(true)
    expect(resultado.producto?.disponible).toBe(false)

    expect(
      ProductService.obtenerPorId(producto.id)?.disponible,
    ).toBe(false)

    const segundoCambio =
      ProductService.cambiarDisponibilidad(producto.id)

    expect(segundoCambio.producto?.disponible).toBe(true)
  })

  it('debe resumir los productos activos y agotados', () => {
    const producto = crearProductoPrueba()

    crearProductoPrueba()

    ProductService.cambiarDisponibilidad(producto.id)

    expect(ProductService.resumirMisProductos()).toEqual({
      total: 2,
      activos: 1,
      agotados: 1,
    })
  })

  it('debe eliminar un producto propio', () => {
    const producto = crearProductoPrueba()

    const resultado = ProductService.eliminarProducto(
      producto.id,
    )

    expect(resultado.exito).toBe(true)
    expect(ProductService.obtenerPorId(producto.id)).toBeNull()
    expect(ProductService.listarMisProductos()).toHaveLength(0)
    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('no debe reutilizar identificadores eliminados', () => {
    const primero = crearProductoPrueba()

    ProductService.eliminarProducto(primero.id)

    const segundo = crearProductoPrueba()

    expect(segundo.id).toBeGreaterThan(primero.id)
    expect(segundo.id).not.toBe(primero.id)
  })

  it('no debe modificar productos de otro propietario', () => {
    const producto = crearProductoPrueba()

    vi.mocked(AuthService.leerSesion).mockReturnValue({
      ...productor,
      id: 'productor-test-02',
    })

    expect(ProductService.listarMisProductos()).toHaveLength(0)

    expect(
      ProductService.editarProducto(producto.id, datos).exito,
    ).toBe(false)

    expect(
      ProductService.cambiarDisponibilidad(producto.id).exito,
    ).toBe(false)

    expect(
      ProductService.eliminarProducto(producto.id).exito,
    ).toBe(false)

    expect(ProductService.obtenerPorId(producto.id)).not.toBeNull()
  })
})
describe('ProductService - Administrador', () => {
  const administrador = {
    id: 'admin-test-01',
    nombre: 'Administrador de prueba',
    email: 'admin@example.com',
    rol: 'administrador',
  } as NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >

  const usuarioAdministrador = {
    ...administrador,
    bloqueado: false,
  } as ReturnType<typeof AuthService.leerUsuarios>[number]

  beforeEach(() => {
    localStorage.clear()

    vi.spyOn(AuthService, 'leerSesion')
      .mockReturnValue(administrador)

    vi.spyOn(AuthService, 'leerUsuarios')
      .mockReturnValue([usuarioAdministrador])
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('debe consultar el inventario administrativo completo', () => {
    const productos = ProductService.listarAdministrados()

    expect(productos).toHaveLength(24)

    expect(
      productos.every(
        (producto) =>
          producto.estadoModeracion === 'publicado',
      ),
    ).toBe(true)
  })

  it('debe identificar los estados de moderación', () => {
    localStorage.setItem(
      'agrimarket_moderacion_productos',
      JSON.stringify({
        1: 'oculto',
        2: 'revision',
      }),
    )

    const productos = ProductService.listarAdministrados()

    expect(productos).toHaveLength(24)

    expect(
      productos.find(
        (producto) => producto.id === 1,
      )?.estadoModeracion,
    ).toBe('oculto')

    expect(
      productos.find(
        (producto) => producto.id === 2,
      )?.estadoModeracion,
    ).toBe('revision')
  })

  it('debe ocultar un producto del catálogo público', () => {
    const resultado = ProductService.moderarProducto(
      1,
      'oculto',
    )

    expect(resultado.exito).toBe(true)
    expect(ProductService.obtenerPorId(1)).toBeNull()
    expect(ProductService.listarCatalogo()).toHaveLength(23)

    expect(
      ProductService.listarAdministrados().find(
        (producto) => producto.id === 1,
      )?.estadoModeracion,
    ).toBe('oculto')
  })

  it('debe enviar un producto a revisión', () => {
    const resultado = ProductService.moderarProducto(
      2,
      'revision',
    )

    expect(resultado.exito).toBe(true)
    expect(ProductService.obtenerPorId(2)).toBeNull()

    expect(
      ProductService.listarAdministrados().find(
        (producto) => producto.id === 2,
      )?.estadoModeracion,
    ).toBe('revision')
  })

  it('debe aprobar y restaurar la visibilidad de un producto', () => {
    expect(
      ProductService.moderarProducto(1, 'oculto').exito,
    ).toBe(true)

    expect(
      ProductService.moderarProducto(2, 'revision').exito,
    ).toBe(true)

    expect(ProductService.listarCatalogo()).toHaveLength(22)

    expect(
      ProductService.moderarProducto(1, 'publicado').exito,
    ).toBe(true)

    expect(
      ProductService.moderarProducto(2, 'publicado').exito,
    ).toBe(true)

    expect(ProductService.obtenerPorId(1)).not.toBeNull()
    expect(ProductService.obtenerPorId(2)).not.toBeNull()
    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('no debe moderar un producto inexistente', () => {
    const resultado = ProductService.moderarProducto(
      9999,
      'oculto',
    )

    expect(resultado.exito).toBe(false)

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('no debe permitir moderación a un administrador bloqueado', () => {
    vi.mocked(AuthService.leerUsuarios).mockReturnValue([
      {
        ...usuarioAdministrador,
        bloqueado: true,
      },
    ])

    const resultado = ProductService.moderarProducto(
      1,
      'oculto',
    )

    expect(resultado.exito).toBe(false)
    expect(ProductService.obtenerPorId(1)).not.toBeNull()
  })

  it('no debe permitir acciones administrativas a un consumidor', () => {
    vi.mocked(AuthService.leerSesion).mockReturnValue({
      ...administrador,
      id: 'consumidor-test-01',
      rol: 'consumidor',
    })

    expect(
      ProductService.listarAdministrados(),
    ).toHaveLength(0)

    expect(
      ProductService.moderarProducto(1, 'oculto').exito,
    ).toBe(false)

    expect(ProductService.obtenerPorId(1)).not.toBeNull()
  })
})
describe('ProductService - Permisos y validaciones', () => {
  const productor = {
    id: 'productor-validacion-01',
    nombre: 'Productor de prueba',
    email: 'validacion@example.com',
    rol: 'productor',
  } as NonNullable<
    ReturnType<typeof AuthService.leerSesion>
  >

  const datos: DatosProducto = {
    nombre: 'Manzana verde',
    precio: 7000,
    unidad: 'kg',
    categoria: 'frutas',
    disponible: true,
    imagen: 'assets/img/manzana.jpg',
    descripcion: 'Producto de prueba.',
  }

  beforeEach(() => {
    localStorage.clear()

    vi.spyOn(AuthService, 'leerSesion')
      .mockReturnValue(productor)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('no debe permitir publicaciones sin iniciar sesión', () => {
    vi.mocked(AuthService.leerSesion)
      .mockReturnValue(null)

    const resultado = ProductService.crearProducto(datos)

    expect(resultado.exito).toBe(false)
    expect(ProductService.listarCatalogo()).toHaveLength(24)
    expect(ProductService.listarMisProductos()).toHaveLength(0)
  })

  it('no debe permitir publicaciones a un consumidor', () => {
    vi.mocked(AuthService.leerSesion).mockReturnValue({
      ...productor,
      rol: 'consumidor',
    })

    expect(
      ProductService.crearProducto(datos).exito,
    ).toBe(false)

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe rechazar nombres vacíos o demasiado cortos', () => {
    for (const nombre of ['', '   ', 'AB']) {
      const resultado = ProductService.crearProducto({
        ...datos,
        nombre,
      })

      expect(resultado.exito).toBe(false)
    }

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe rechazar precios inválidos', () => {
    for (const precio of [0, -5000, NaN, Infinity]) {
      const resultado = ProductService.crearProducto({
        ...datos,
        precio,
      })

      expect(resultado.exito).toBe(false)
    }

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe rechazar categorías no reconocidas', () => {
    const resultado = ProductService.crearProducto({
      ...datos,
      categoria: 'invalida' as DatosProducto['categoria'],
    })

    expect(resultado.exito).toBe(false)
    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe rechazar productos sin unidad o imagen', () => {
    expect(
      ProductService.crearProducto({
        ...datos,
        unidad: '',
      }).exito,
    ).toBe(false)

    expect(
      ProductService.crearProducto({
        ...datos,
        imagen: '',
      }).exito,
    ).toBe(false)

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('no debe editar ni eliminar productos inexistentes', () => {
    expect(
      ProductService.editarProducto(9999, datos).exito,
    ).toBe(false)

    expect(
      ProductService.cambiarDisponibilidad(9999).exito,
    ).toBe(false)

    expect(
      ProductService.eliminarProducto(9999).exito,
    ).toBe(false)

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })

  it('debe recuperar el catálogo ante almacenamiento dañado', () => {
    localStorage.setItem(
      'agrimarket_productos_publicados',
      'JSON invalido',
    )

    localStorage.setItem(
      'agrimarket_productos_eliminados',
      'JSON invalido',
    )

    localStorage.setItem(
      'agrimarket_moderacion_productos',
      'JSON invalido',
    )

    expect(
      () => ProductService.listarCatalogo(),
    ).not.toThrow()

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })
})
describe('ProductService - Robustez del almacenamiento', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('debe ignorar publicaciones incompletas', () => {
    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        {
          id: 25,
          imagen: 'assets/img/producto.jpg',
        },
      ]),
    )

    expect(ProductService.listarCatalogo()).toHaveLength(24)
    expect(ProductService.obtenerPorId(25)).toBeNull()
  })

  it('debe conservar el producto original ante cambios inválidos', () => {
    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        {
          id: 1,
          precio: -5000,
        },
      ]),
    )

    const producto = ProductService.obtenerPorId(1)

    expect(producto?.precio).toBe(4500)
    expect(producto?.nombre).toBe('Papa criolla')
  })

  it('debe ignorar registros con estructuras incorrectas', () => {
    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        null,
        false,
        'producto incorrecto',
        {},
      ]),
    )

    expect(
      () => ProductService.listarCatalogo(),
    ).not.toThrow()

    expect(ProductService.listarCatalogo()).toHaveLength(24)
  })
})

describe('ProductService - Propiedad estricta por productorId', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('debe filtrar productos propios por productorId aunque otro productor tenga el mismo nombre', () => {
    localStorage.setItem(
      'agrimarket_usuarios',
      JSON.stringify([
        {
          id: 'prod-homonimo-1',
          nombre: 'Laura Gómez',
          email: 'laura1@example.com',
          municipio: 'Soacha',
          rol: 'productor',
          bloqueado: false,
        },
        {
          id: 'prod-homonimo-2',
          nombre: 'Laura Gómez',
          email: 'laura2@example.com',
          municipio: 'Sibaté',
          rol: 'productor',
          bloqueado: false,
        },
      ]),
    )

    localStorage.setItem(
      'agrimarket_productos_publicados',
      JSON.stringify([
        {
          id: 901,
          nombre: 'Tomate chonto',
          precio: 3800,
          unidad: 'kg',
          productor: 'Laura Gómez',
          productorId: 'prod-homonimo-1',
          categoria: 'verduras',
          disponible: true,
          imagen: 'assets/tomate.jpg',
          fecha: Date.now(),
        },
        {
          id: 902,
          nombre: 'Cebolla cabezona',
          precio: 2900,
          unidad: 'kg',
          productor: 'Laura Gómez',
          productorId: 'prod-homonimo-2',
          categoria: 'verduras',
          disponible: true,
          imagen: 'assets/cebolla.jpg',
          fecha: Date.now(),
        },
      ]),
    )

    localStorage.setItem(
      'agrimarket_sesion',
      JSON.stringify({
        id: 'prod-homonimo-1',
        nombre: 'Laura Gómez',
        email: 'laura1@example.com',
        municipio: 'Soacha',
        rol: 'productor',
        iniciadaEn: new Date().toISOString(),
      }),
    )

    const propios = ProductService.listarMisProductos()
    expect(propios).toHaveLength(1)
    expect(propios[0].id).toBe(901)

    const edicionAjena = ProductService.editarProducto(902, {
      nombre: 'Cebolla alterada',
      precio: 1000,
      unidad: 'kg',
      categoria: 'verduras',
      disponible: true,
      imagen: 'assets/cebolla.jpg',
    })

    expect(edicionAjena.exito).toBe(false)
    expect(ProductService.obtenerEstadoModeracion(901)).toBe('publicado')
  })
})
