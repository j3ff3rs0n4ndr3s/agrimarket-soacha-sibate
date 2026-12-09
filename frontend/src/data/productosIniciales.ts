import type { Producto } from '../types/product'

const catalogoOriginal: Producto[] = [
  { id: 1, nombre: "Papa criolla", precio: 4500, unidad: "kg", productor: "Martha Rojas", categoria: "tuberculos", disponible: true, imagen: "../assets/img/papa-criolla.jpg", fecha: 24 },
  { id: 2, nombre: "Papa pastusa", precio: 3900, unidad: "kg", productor: "Jorge Ramírez", categoria: "tuberculos", disponible: true, imagen: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Potatoes.jpg", fecha: 23 },
  { id: 3, nombre: "Tomate chonto", precio: 5000, unidad: "kg", productor: "Carlos Méndez", categoria: "verduras", disponible: true, imagen: "../assets/img/tomate.jpg", fecha: 22 },
  { id: 4, nombre: "Tomate cherry", precio: 6800, unidad: "kg", productor: "Sandra Ruiz", categoria: "verduras", disponible: true, imagen: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Cherry_Tomatoes.jpg/960px-Cherry_Tomatoes.jpg", fecha: 21 },
  { id: 5, nombre: "Zanahoria", precio: 3800, unidad: "kg", productor: "Ana Torres", categoria: "verduras", disponible: true, imagen: "../assets/img/zanahoria.jpg", fecha: 20 },
  { id: 6, nombre: "Lechuga crespa", precio: 2500, unidad: "und", productor: "Luis Pérez", categoria: "verduras", disponible: true, imagen: "../assets/img/lechuga.jpg", fecha: 19 },

  { id: 7, nombre: "Lechuga batavia", precio: 2800, unidad: "und", productor: "Diana Vargas", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/lechuga-batavia.jpg", fecha: 18 },
  { id: 8, nombre: "Cebolla larga", precio: 4200, unidad: "kg", productor: "Pedro Cárdenas", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/cebolla-larga.webp", fecha: 17 },
  { id: 9, nombre: "Cebolla cabezona", precio: 4700, unidad: "kg", productor: "Gloria Sánchez", categoria: "verduras", disponible: true, imagen: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Onion.jpg/960px-Onion.jpg", fecha: 16 },
  { id: 10, nombre: "Cilantro", precio: 1800, unidad: "manojo", productor: "Hernando López", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/cilantro.jpg", fecha: 15 },
  { id: 11, nombre: "Espinaca", precio: 3200, unidad: "manojo", productor: "Diana Vargas", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/espinaca.jpg", fecha: 14 },
  { id: 12, nombre: "Pepino cohombro", precio: 3500, unidad: "kg", productor: "Óscar Medina", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/pepino-cohombro.jpg", fecha: 13 },

  { id: 13, nombre: "Habichuela", precio: 5400, unidad: "kg", productor: "Martha Rojas", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/habichuela.jpg", fecha: 12 },
  { id: 14, nombre: "Arveja verde", precio: 6500, unidad: "kg", productor: "Jorge Ramírez", categoria: "granos", disponible: true, imagen: "../assets/img/productos/arveja.jpg", fecha: 11 },
  { id: 15, nombre: "Pimentón rojo", precio: 6200, unidad: "kg", productor: "Carlos Méndez", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/pimenton.jpg", fecha: 10 },
  { id: 16, nombre: "Remolacha", precio: 4100, unidad: "kg", productor: "Ana Torres", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/remolacha.jpg", fecha: 9 },
  { id: 17, nombre: "Repollo", precio: 3600, unidad: "und", productor: "Pedro Cárdenas", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/repollo.jpg", fecha: 8 },
  { id: 18, nombre: "Rábano", precio: 2900, unidad: "manojo", productor: "Gloria Sánchez", categoria: "verduras", disponible: true, imagen: "../assets/img/productos/rabano.jpg", fecha: 7 },

  { id: 19, nombre: "Aguacate", precio: 7500, unidad: "kg", productor: "Hernando López", categoria: "frutas", disponible: true, imagen: "../assets/img/productos/aguacate.jpg", fecha: 6 },
  { id: 20, nombre: "Maíz tierno", precio: 4000, unidad: "kg", productor: "Óscar Medina", categoria: "granos", disponible: true, imagen: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/A_shot_of_Sweet_corn.jpg/960px-A_shot_of_Sweet_corn.jpg", fecha: 5 },
  { id: 21, nombre: "Yuca", precio: 3300, unidad: "kg", productor: "Sandra Ruiz", categoria: "tuberculos", disponible: true, imagen: "../assets/img/productos/yuca.webp", fecha: 4 },
  { id: 22, nombre: "Plátano", precio: 4200, unidad: "kg", productor: "Luis Pérez", categoria: "frutas", disponible: true, imagen: "../assets/img/productos/platano.jpg", fecha: 3 },
  { id: 23, nombre: "Fresa", precio: 9000, unidad: "kg", productor: "Diana Vargas", categoria: "frutas", disponible: true, imagen: "../assets/img/productos/fresas.jpg", fecha: 2 },
  { id: 24, nombre: "Mora", precio: 7800, unidad: "kg", productor: "Jorge Ramírez", categoria: "frutas", disponible: true, imagen: "../assets/img/productos/mora.jpg", fecha: 1 }
]

export const productosIniciales: Producto[] =
  catalogoOriginal.map((producto) => ({
    ...producto,
    imagen: producto.imagen.startsWith('../assets/')
      ? `${import.meta.env.BASE_URL}${producto.imagen.slice(3)}`
      : producto.imagen,
  }))
