import {
  BrowserRouter,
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
import ProtectedRoute from './components/ProtectedRoute'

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
    <BrowserRouter>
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
          element={<PendingPage title="Catálogo de productos" />}
        />

        <Route
          path="/categorias"
          element={<PendingPage title="Categorías" />}
        />

        <Route
          path="/producto"
          element={<PendingPage title="Detalle del producto" />}
        />

        {/* Módulo consumidor — Carlos */}

        <Route
          path="/consumidor"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <PendingPage
  title="Panel del consumidor"
  mostrarCerrarSesion
/>
            </ProtectedRoute>
          }
        />

        <Route
          path="/favoritos"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <PendingPage title="Productos favoritos" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/solicitud-compra"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <PendingPage title="Solicitud de compra" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/solicitudes"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <PendingPage title="Mis solicitudes" />
            </ProtectedRoute>
          }
        />

        <Route
          path="/confirmacion-solicitud"
          element={
            <ProtectedRoute roles={['consumidor']}>
              <PendingPage title="Confirmación de solicitud" />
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
             <PendingPage
  title="Panel administrativo"
  mostrarCerrarSesion
/>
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

        {/* Ruta no encontrada */}

        <Route
          path="*"
          element={<PendingPage title="Página no encontrada" />}
        />

      </Routes>
    </BrowserRouter>
  )
}
