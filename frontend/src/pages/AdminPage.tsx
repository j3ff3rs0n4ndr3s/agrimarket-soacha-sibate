import { useEffect, useState } from "react";
import "./AdminPage.css";
import AdminUsersPage from "./AdminUsersPage";

import { ProductService } from "../services/productService";
import { RequestService } from "../services/requestService";

import type { ProductoAdministrado, EstadoModeracion } from "../types/product";
import type { Solicitud, ResumenSolicitudes } from "../types/request";

type Seccion =
  | "dashboard"
  | "usuarios"
  | "productos"
  | "solicitudes";

const formatoCOP = (valor: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

export default function AdminPage() {
  const [seccion, setSeccion] = useState<Seccion>("dashboard");

  const [productos, setProductos] = useState<ProductoAdministrado[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);

  const [resumen, setResumen] = useState<ResumenSolicitudes>({
    total: 0,
    pendientes: 0,
    aceptadas: 0,
    rechazadas: 0,
    canceladas: 0,
    finalizadas: 0,
  });

  const [mensaje, setMensaje] = useState("");

  function cargarProductos() {
    setProductos(ProductService.listarAdministrados());
  }

  function cargarSolicitudes() {
    setSolicitudes(
      RequestService.listarSolicitudesAdministradas()
    );

    setResumen(RequestService.resumirSolicitudes());
  }

  function cargarDatos() {
    cargarProductos();
    cargarSolicitudes();
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  function cambiarSeccion(nuevaSeccion: Seccion) {
    setSeccion(nuevaSeccion);
    setMensaje("");

    if (nuevaSeccion === "productos") {
      cargarProductos();
    }

    if (nuevaSeccion === "solicitudes") {
      cargarSolicitudes();
    }
  }

  function moderar(id: number, estado: EstadoModeracion) {
    const resultado = ProductService.moderarProducto(id, estado);

    setMensaje(resultado.mensaje);

    if (resultado.exito) {
      cargarProductos();
    }
  }

  function cerrarSesion() {
    localStorage.removeItem("demo_session");
    window.location.href = "/login";
  }

  const productosPublicados = productos.filter(
    (p) => p.estadoModeracion === "publicado"
  ).length;

  const productosRevision = productos.filter(
    (p) => p.estadoModeracion === "revision"
  ).length;

  const productosOcultos = productos.filter(
    (p) => p.estadoModeracion === "oculto"
  ).length;

  const estilosTabla = {
    width: "100%",
    borderCollapse: "collapse" as const,
    marginTop: "18px",
  };

  const estilosCelda = {
    padding: "13px 10px",
    borderBottom: "1px solid #e5e7eb",
    textAlign: "left" as const,
    fontSize: "14px",
  };

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2>AgriMarket</h2>

        <span className="admin-label">
          ADMINISTRACIÓN
        </span>

        <nav>
          <button onClick={() => cambiarSeccion("dashboard")}>
            📊 Panel principal
          </button>

          <button onClick={() => cambiarSeccion("usuarios")}>
            👥 Usuarios
          </button>

          <button onClick={() => cambiarSeccion("productos")}>
            🌱 Productos
          </button>

          <button onClick={() => cambiarSeccion("solicitudes")}>
            🛒 Solicitudes
          </button>
        </nav>

        <button
          className="admin-logout"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>
              {seccion === "dashboard" && "Panel administrativo"}
              {seccion === "usuarios" && "Gestión de usuarios"}
              {seccion === "productos" && "Gestión de productos"}
              {seccion === "solicitudes" && "Solicitudes de compra"}
            </h1>

            <p>Administración de AgriMarket</p>
          </div>

          <span className="admin-badge">
            Administrador
          </span>
        </header>

        {mensaje && (
          <div
            style={{
              padding: "14px",
              marginBottom: "18px",
              background: "#dcfce7",
              color: "#166534",
              borderRadius: "8px",
            }}
          >
            {mensaje}
            <button
              onClick={() => setMensaje("")}
              style={{ float: "right", cursor: "pointer" }}
            >
              ✕
            </button>
          </div>
        )}

        {/* PANEL PRINCIPAL */}

        {seccion === "dashboard" && (
          <section>

            <div className="admin-welcome">
              <h2>¡Bienvenido al panel administrativo!</h2>

              <p>
                Desde aquí puedes gestionar usuarios,
                publicaciones y solicitudes de compra.
              </p>
            </div>

            <div className="admin-stats">

              <article className="admin-card">
                <span>👥</span>
                <h3>Usuarios</h3>
                <strong>Gestión</strong>
                <p>Consultar y administrar cuentas.</p>
              </article>

              <article className="admin-card">
                <span>🌱</span>
                <h3>Productos</h3>
                <strong>{productos.length}</strong>
                <p>Productos registrados.</p>
              </article>

              <article className="admin-card">
                <span>🛒</span>
                <h3>Solicitudes</h3>
                <strong>{resumen.total}</strong>
                <p>Solicitudes registradas.</p>
              </article>

              <article className="admin-card">
                <span>⏳</span>
                <h3>Pendientes</h3>
                <strong>{resumen.pendientes}</strong>
                <p>Solicitudes por atender.</p>
              </article>

            </div>

            <div className="admin-content">
              <h2>Resumen de moderación</h2>

              <p>Productos publicados: <strong>{productosPublicados}</strong></p>
              <p>Productos en revisión: <strong>{productosRevision}</strong></p>
              <p>Productos ocultos: <strong>{productosOcultos}</strong></p>
            </div>

          </section>
        )}

        {/* GESTIÓN DE USUARIOS */}

        {seccion === "usuarios" && (
          <AdminUsersPage />
        )}

        {/* GESTIÓN DE PRODUCTOS */}

        {seccion === "productos" && (
          <section className="admin-content">

            <h2>Inventario de productos</h2>

            <p>
              Consulta y administra las publicaciones
              realizadas por los productores.
            </p>

            <div className="admin-stats">

              <article className="admin-card">
                <h3>Total</h3>
                <strong>{productos.length}</strong>
              </article>

              <article className="admin-card">
                <h3>Publicados</h3>
                <strong>{productosPublicados}</strong>
              </article>

              <article className="admin-card">
                <h3>En revisión</h3>
                <strong>{productosRevision}</strong>
              </article>

              <article className="admin-card">
                <h3>Ocultos</h3>
                <strong>{productosOcultos}</strong>
              </article>

            </div>

            <div style={{ overflowX: "auto" }}>

              <table style={estilosTabla}>

                <thead>
                  <tr>
                    <th style={estilosCelda}>Producto</th>
                    <th style={estilosCelda}>Productor</th>
                    <th style={estilosCelda}>Categoría</th>
                    <th style={estilosCelda}>Precio</th>
                    <th style={estilosCelda}>Disponibilidad</th>
                    <th style={estilosCelda}>Moderación</th>
                    <th style={estilosCelda}>Acciones</th>
                  </tr>
                </thead>

                <tbody>

                  {productos.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={estilosCelda}>
                        No hay productos registrados.
                      </td>
                    </tr>
                  ) : (

                    productos.map((producto) => (

                      <tr key={producto.id}>

                        <td style={estilosCelda}>
                          <strong>{producto.nombre}</strong>
                        </td>

                        <td style={estilosCelda}>
                          {producto.productor}
                        </td>

                        <td style={estilosCelda}>
                          {producto.categoria}
                        </td>

                        <td style={estilosCelda}>
                          {formatoCOP(producto.precio)} / {producto.unidad}
                        </td>

                        <td style={estilosCelda}>
                          {producto.disponible ? "Disponible" : "Agotado"}
                        </td>

                        <td style={estilosCelda}>
                          {producto.estadoModeracion === "publicado" && "🟢 Publicado"}
                          {producto.estadoModeracion === "revision" && "🟡 En revisión"}
                          {producto.estadoModeracion === "oculto" && "🔴 Oculto"}
                        </td>

                        <td style={estilosCelda}>

                          <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "6px",
                          }}>

                            <button
                              onClick={() => moderar(producto.id, "publicado")}
                              disabled={producto.estadoModeracion === "publicado"}
                            >
                              Aprobar
                            </button>

                            <button
                              onClick={() => moderar(producto.id, "revision")}
                              disabled={producto.estadoModeracion === "revision"}
                            >
                              Enviar a revisión
                            </button>

                            <button
                              onClick={() => moderar(producto.id, "oculto")}
                              disabled={producto.estadoModeracion === "oculto"}
                            >
                              Ocultar
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </section>
        )}

        {/* GESTIÓN DE SOLICITUDES */}

        {seccion === "solicitudes" && (
          <section className="admin-content">

            <h2>Historial de solicitudes de compra</h2>

            <p>
              Consulta todas las solicitudes realizadas
              en AgriMarket.
            </p>

            <div className="admin-stats">

              <article className="admin-card">
                <h3>Total</h3>
                <strong>{resumen.total}</strong>
              </article>

              <article className="admin-card">
                <h3>Pendientes</h3>
                <strong>{resumen.pendientes}</strong>
              </article>

              <article className="admin-card">
                <h3>Aceptadas</h3>
                <strong>{resumen.aceptadas}</strong>
              </article>

              <article className="admin-card">
                <h3>Rechazadas</h3>
                <strong>{resumen.rechazadas}</strong>
              </article>

              <article className="admin-card">
                <h3>Canceladas</h3>
                <strong>{resumen.canceladas}</strong>
              </article>

              <article className="admin-card">
                <h3>Finalizadas</h3>
                <strong>{resumen.finalizadas}</strong>
              </article>

            </div>

            <div style={{ overflowX: "auto" }}>

              <table style={estilosTabla}>

                <thead>
                  <tr>
                    <th style={estilosCelda}>Producto</th>
                    <th style={estilosCelda}>Comprador</th>
                    <th style={estilosCelda}>Productor</th>
                    <th style={estilosCelda}>Cantidad</th>
                    <th style={estilosCelda}>Precio unitario</th>
                    <th style={estilosCelda}>Total</th>
                    <th style={estilosCelda}>Estado</th>
                    <th style={estilosCelda}>Fecha</th>
                  </tr>
                </thead>

                <tbody>

                  {solicitudes.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={estilosCelda}>
                        No hay solicitudes registradas.
                      </td>
                    </tr>
                  ) : (

                    solicitudes.map((solicitud) => (

                      <tr key={solicitud.id}>

                        <td style={estilosCelda}>
                          {solicitud.producto}
                        </td>

                        <td style={estilosCelda}>
                          {solicitud.comprador}
                        </td>

                        <td style={estilosCelda}>
                          {solicitud.productor}
                        </td>

                        <td style={estilosCelda}>
                          {solicitud.cantidad} {solicitud.unidad}
                        </td>

                        <td style={estilosCelda}>
                          {formatoCOP(solicitud.precioUnitario)}
                        </td>

                        <td style={estilosCelda}>
                          <strong>
                            {formatoCOP(solicitud.totalEstimado)}
                          </strong>
                        </td>

                        <td style={estilosCelda}>
                          {solicitud.estado}
                        </td>

                        <td style={estilosCelda}>
                          {new Date(solicitud.fecha).toLocaleDateString("es-CO")}
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </section>
        )}

      </main>
    </div>
  );
}