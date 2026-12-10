import { useEffect, useState } from 'react'
import { AuthService } from '../services/authService'
import { ProductService } from '../services/productService'
import type { Usuario } from '../types/auth'
import type { ProductoAdministrado } from '../types/product'
import './AdminPage.css'

type Seccion = 'dashboard' | 'usuarios' | 'productos' | 'categorias' | 'reportes'

export default function AdminPage() {
  const [seccion, setSeccion] = useState<Seccion>('dashboard')
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [productos, setProductos] = useState<ProductoAdministrado[]>([])

  const [categorias, setCategorias] = useState<string[]>(() => {
  const guardadas = localStorage.getItem('agrimarket_categorias')

  if (guardadas) {
    try {
      return JSON.parse(guardadas) as string[]
    } catch {
      // Si los datos guardados no son válidos, usamos las categorías iniciales.
    }
  }

  return ['Frutas', 'Verduras', 'Tubérculos', 'Granos', 'Otros']
}) 
  useEffect(() => {
    cargarDatos()
  }, [])

  function cargarDatos() {
    setUsuarios(AuthService.leerUsuarios())
    setProductos(ProductService.listarAdministrados())
  }

  const publicados = productos.filter(p => p.estadoModeracion === 'publicado').length
  const revision = productos.filter(p => p.estadoModeracion === 'revision').length
  const ocultos = productos.filter(p => p.estadoModeracion === 'oculto').length

  function cerrarSesion() {
    AuthService.cerrarSesion()
    window.location.href = '/login'
  }
  function guardarCategorias(nuevasCategorias: string[]) {
  setCategorias(nuevasCategorias)
  localStorage.setItem(
    'agrimarket_categorias',
    JSON.stringify(nuevasCategorias)
  )
}

function agregarCategoria() {
  const nombre = prompt('Escribe el nombre de la nueva categoría:')

  if (!nombre || !nombre.trim()) return

  const nueva = nombre.trim()

  if (categorias.some(c => c.toLowerCase() === nueva.toLowerCase())) {
    alert('Esta categoría ya existe.')
    return
  }

  guardarCategorias([...categorias, nueva])
  alert('Categoría agregada correctamente.')
}

function eliminarCategoria(nombre: string) {
  const confirmar = window.confirm(
    `¿Deseas eliminar la categoría ${nombre}?`
  )

  if (!confirmar) return

  guardarCategorias(categorias.filter(c => c !== nombre))
  alert('Categoría eliminada correctamente.')
} 
function editarCategoria(nombreActual: string) {
  const nuevoNombre = prompt(
    'Escribe el nuevo nombre de la categoría:',
    nombreActual
  )

  if (!nuevoNombre || !nuevoNombre.trim()) return

  const nuevo = nuevoNombre.trim()

  if (
    categorias.some(
      c => c.toLowerCase() === nuevo.toLowerCase() &&
      c !== nombreActual
    )
  ) {
    alert('Ya existe una categoría con ese nombre.')
    return
  }

  const actualizadas = categorias.map(c =>
    c === nombreActual ? nuevo : c
  )

  guardarCategorias(actualizadas)
  alert('Categoría actualizada correctamente.')
}

  function cambiarModeracion(id: number, estado: 'publicado' | 'revision' | 'oculto') {
    const resultado = ProductService.moderarProducto(id, estado)
    alert(resultado.mensaje)
    cargarDatos()
  }
  function cambiarEstadoUsuario(id: string, bloqueado: boolean) {
  const resultado = AuthService.cambiarEstadoUsuario(id, bloqueado)

  alert(resultado.mensaje)

  if (resultado.exito) {
    cargarDatos()
  }
}

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h2>🌱 AgriMarket</h2>
          <span>Administración</span>
        </div>

        <nav className="admin-nav">
          <button onClick={() => setSeccion('dashboard')}>📊 Dashboard</button>
          <button onClick={() => setSeccion('usuarios')}>👥 Usuarios</button>
          <button onClick={() => setSeccion('productos')}>📦 Productos</button>
          <button onClick={() => setSeccion('categorias')}>🏷️ Categorías</button>
          <button onClick={() => setSeccion('reportes')}>Reportes</button>
        </nav>
        

        <button className="admin-logout" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Panel administrativo</h1>
            <p>Bienvenido al centro de gestión de AgriMarket</p>
          </div>
          <span className="admin-badge">Administrador</span>
        </header>

        {seccion === 'dashboard' && (
          <section>
            <h2>Resumen general</h2>
            <div className="admin-stats">
              <article><span>Usuarios registrados</span><strong>{usuarios.length}</strong></article>
              <article><span>Productos publicados</span><strong>{publicados}</strong></article>
              <article><span>En revisión</span><strong>{revision}</strong></article>
              <article><span>Productos ocultos</span><strong>{ocultos}</strong></article>
            </div>
            <div className="admin-welcome">
              <h3>Gestión de AgriMarket</h3>
              <p>Desde este panel puedes supervisar usuarios y moderar los productos publicados por los productores.</p>
            </div>
          </section>
        )}

        {seccion === 'usuarios' && (
  <section>
    <h2>Usuarios registrados</h2>

    <div className="admin-table-container">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Municipio</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {usuarios.map(usuario => (
            <tr key={usuario.id}>
              <td>{usuario.nombre}</td>
              <td>{usuario.email}</td>
              <td>{usuario.municipio}</td>
              <td>{usuario.rol}</td>

              <td>
                {usuario.bloqueado ? 'Bloqueado' : 'Activo'}
              </td>

              <td>
                {usuario.rol === 'administrador' || usuario.sistema ? (
                  <span>Cuenta protegida</span>
                ) : (
                  <button
                    className={usuario.bloqueado ? 'admin-btn-unblock' : 'admin-btn-block'}
                    onClick={() =>
                      cambiarEstadoUsuario(
                        usuario.id,
                        !usuario.bloqueado
                      )
                    }
                  >
                    {usuario.bloqueado ? 'Desbloquear' : 'Bloquear'}
                  </button>
                )}
              </td>
            </tr>
          ))}

          {usuarios.length === 0 && (
            <tr>
              <td colSpan={6}>No hay usuarios registrados.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </section>
)} 

        {seccion === 'productos' && (
          <section>
            <h2>Moderación de productos</h2>
            <div className="admin-products">
              {productos.map(producto => (
                <article className="admin-product-card" key={producto.id}>
                  <img src={producto.imagen} alt={producto.nombre} />
                  <div>
                    <h3>{producto.nombre}</h3>
                    <p>Productor: {producto.productor}</p>
                    <p>Precio: ${producto.precio} / {producto.unidad}</p>
                    <p>Estado: <strong>{producto.estadoModeracion}</strong></p>
                    <div className="admin-actions">
                      <button onClick={() => cambiarModeracion(producto.id, 'publicado')}>Aprobar</button>
                      <button onClick={() => cambiarModeracion(producto.id, 'revision')}>Revisar</button>
                      <button onClick={() => cambiarModeracion(producto.id, 'oculto')}>Ocultar</button>
                    </div>
                  </div>
                </article>
              ))}
              {productos.length === 0 && <p>No hay productos registrados.</p>}
            </div>
          </section>
        )}
{seccion === 'categorias' && (
  <section>
    <div className="admin-header">
      <h2>Gestión de categorías</h2>

      <button onClick={agregarCategoria}>
        + Agregar categoría
      </button>
    </div>

    <div className="admin-categories">
      {categorias.map(categoria => (
        <article key={categoria}>
  <span>🏷️ {categoria}</span>

  <div className="admin-actions">
    <button
      onClick={() => editarCategoria(categoria)}
    >
      Editar
    </button>

    <button
      onClick={() => eliminarCategoria(categoria)}
    >
      Eliminar
    </button>
  </div>
</article>
      ))}

      {categorias.length === 0 && (
        <p>No hay categorías registradas.</p>
      )}
    </div>
  </section>
)}
{seccion === 'reportes' && (
  <section>
    <h2>Reportes y estadísticas</h2>

    <p>Resumen general de la actividad de AgriMarket.</p>

    <div className="admin-stats">
      <article>
        <span>Total de usuarios</span>
        <strong>{usuarios.length}</strong>
      </article>

      <article>
        <span>Consumidores</span>
        <strong>
          {usuarios.filter(u => u.rol === 'consumidor').length}
        </strong>
      </article>

      <article>
        <span>Productores</span>
        <strong>
          {usuarios.filter(u => u.rol === 'productor').length}
        </strong>
      </article>

      <article>
        <span>Total de productos</span>
        <strong>{productos.length}</strong>
      </article>

      <article>
        <span>Productos publicados</span>
        <strong>{publicados}</strong>
      </article>

      <article>
        <span>Productos en revisión</span>
        <strong>{revision}</strong>
      </article>

      <article>
        <span>Productos ocultos</span>
        <strong>{ocultos}</strong>
      </article>

      <article>
        <span>Categorías registradas</span>
        <strong>{categorias.length}</strong>
      </article>
    </div>
  </section>
)}
      </main>
    </div>
  )
}