import { BrowserRouter, Routes, Route, Link } from 'react-router'
import HomePage from './pages/HomePage'

function PendingPage({ title }: { title: string }) {
  return (
    <main className="page-shell">
      <h1>{title}</h1>

      <p>Módulo en desarrollo.</p>

      <Link className="btn btn-primary" to="/">
        Volver al inicio
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Página principal */}
        <Route path="/" element={<HomePage />} />

        {/* Autenticación */}
        <Route path="/login" element={<PendingPage title="Iniciar sesión" />} />
        <Route path="/registro" element={<PendingPage title="Registro de usuarios" />} />

        {/* Módulo consumidor */}
        <Route path="/catalogo" element={<PendingPage title="Catálogo de productos" />} />
        <Route path="/categorias" element={<PendingPage title="Categorías" />} />
        <Route path="/producto" element={<PendingPage title="Detalle del producto" />} />
        <Route path="/consumidor" element={<PendingPage title="Panel del consumidor" />} />
        <Route path="/favoritos" element={<PendingPage title="Productos favoritos" />} />
        <Route path="/solicitud-compra" element={<PendingPage title="Solicitud de compra" />} />
        <Route path="/solicitudes" element={<PendingPage title="Mis solicitudes" />} />

        {/* Módulo productor */}
        <Route path="/productor" element={<PendingPage title="Panel del productor" />} />
        <Route path="/publicar-producto" element={<PendingPage title="Publicar producto" />} />
        <Route path="/mis-productos" element={<PendingPage title="Mis productos" />} />
        <Route path="/solicitudes-recibidas" element={<PendingPage title="Solicitudes recibidas" />} />

        {/* Módulo administrador */}
        <Route path="/admin" element={<PendingPage title="Panel administrativo" />} />

        {/* Pantallas compartidas */}
        <Route path="/perfil" element={<PendingPage title="Mi perfil" />} />
        <Route path="/confirmacion-solicitud" element={<PendingPage title="Confirmación de solicitud" />} />

        {/* Ruta no encontrada */}
        <Route path="*" element={<PendingPage title="Página no encontrada" />} />
      </Routes>
    </BrowserRouter>
  )
}
