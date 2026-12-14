import {
  HashRouter,
  Routes,
  Route,
  Link,
} from 'react-router'

import LogoutButton from './components/LogoutButton'
import RegisterPage from './pages/RegisterPage'
import ProductorDashboardPage from './pages/ProductorDashboardPage'
import PublicarProductoPage from './pages/PublicarProductoPage'
import MisProductosPage from './pages/MisProductosPage'
import SolicitudesRecibidasPage from './pages/SolicitudesRecibidasPage'
import PerfilPage from './pages/PerfilPage'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import ConsumidorPage from './pages/ConsumidorPage'
import CatalogoPage from './pages/CatalogoPage'
import ProductoPage from './pages/ProductoPage'
import SolicitudCompraPage from './pages/SolicitudCompraPage'
import ConfirmacionSolicitudPage from './pages/ConfirmacionSolicitudPage'
import MisSolicitudesPage from './pages/MisSolicitudesPage'
import CategoriasPage from './pages/CategoriasPage'
import FavoritosPage from './pages/FavoritosPage'
import ProtectedRoute from './components/ProtectedRoute'
import AdminPage from './pages/AdminPage'
function PendingPage({
  title,
  mostrarCerrarSesion = false,
}: {
  title: string
  mostrarCerrarSesion?: boolean
}) {
  return (
    <main className="page-shell">
      <h1>{title}</h1>

      <p>Módulo en desarrollo.</p>

      <div style={{
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
      }}>
        <Link className="btn btn-primary" to="/">
          Volver al inicio
        </Link>

        {mostrarCerrarSesion && <LogoutButton />}
      </div>
    </main>
  )
}


export default function App() {
  return (
    <HashRouter>
      <Routes>

        {/* Rutas públicas */}

        <Route path="/" element={<HomePage />} />

        <Route
  path="/login"
  element={<LoginPage />}
/>
       

        <Route
  path="/registro"
  element={<RegisterPage />}
/>

        <Route
          path="/catalogo"
          element={<CatalogoPage />}
        />

        <Route
          path="/categorias"
          element={<CategoriasPage />}
        />

              <Route
        path="/producto"
        element={<ProductoPage />}
      />  

        {/* Módulo consumidor — Carlos */}

    <Route
  path="/consumidor"
  element={
    <ProtectedRoute roles={['consumidor']}>
      <ConsumidorPage />
    </ProtectedRoute>
  }
/>

        <Route
          path="/favoritos"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <FavoritosPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/solicitud-compra"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <SolicitudCompraPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/solicitudes"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <MisSolicitudesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/confirmacion-solicitud"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <ConfirmacionSolicitudPage />
            </ProtectedRoute>
          }
        />

        {/* Módulo productor — Juan Pablo */}

        <Route
          path="/productor"
          element={
            <ProtectedRoute roles={['productor']}>
              <ProductorDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
       path="/publicar-producto"
       element={
         <ProtectedRoute roles={['productor']}>
           <PublicarProductoPage />
         </ProtectedRoute>
       }
        />

        <Route
       path="/mis-productos"
       element={
         <ProtectedRoute roles={['productor']}>
           <MisProductosPage />
         </ProtectedRoute>
       }
        />

        <Route
       path="/solicitudes-recibidas"
       element={
         <ProtectedRoute roles={['productor']}>
           <SolicitudesRecibidasPage />
         </ProtectedRoute>
       }
        />

        {/* Módulo administrador — Lina */}

       <Route
  path="/admin"
  element={
    <ProtectedRoute roles={['administrador']}>
      <AdminPage />
    </ProtectedRoute>
  }
/>

        {/* Pantallas compartidas */}

        <Route
       path="/perfil"
       element={
         <ProtectedRoute>
           <PerfilPage />
         </ProtectedRoute>
       }
      />
<Route
  path="/sobre-nosotros"
  element={
    <main className="page-shell">
      <h1>Sobre nosotros</h1>

      <p>
        AgriMarket conecta productores agrícolas locales
        con consumidores de Soacha y Sibaté.
      </p>

      <p>
        Promovemos el comercio directo, los precios justos
        y el desarrollo sostenible de nuestra comunidad.
      </p>

      <Link className="btn btn-primary" to="/">
        Volver al inicio
      </Link>
    </main>
  }
/>
        {/* Ruta no encontrada */}

        <Route
          path="*"
          element={<PendingPage title="Página no encontrada" />}
        />

      </Routes>
    </HashRouter>
  )
}
