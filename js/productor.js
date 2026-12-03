const PRODUCTOR_SOLICITUDES_KEY = "agrimarket_solicitudes";

const productorParams = new URLSearchParams(window.location.search);
const productorSolicitado = productorParams.get("productor") || "Martha Rojas";
const panelActivo = productorParams.get("panel") === "1";

function leerSesionProductor() {
  try {
    return JSON.parse(localStorage.getItem("agrimarket_sesion") || "null");
  } catch {
    return null;
  }
}

function leerUsuariosProductor() {
  try {
    const usuarios = JSON.parse(localStorage.getItem("agrimarket_usuarios") || "[]");
    return Array.isArray(usuarios) ? usuarios : [];
  } catch {
    return [];
  }
}

const productoresPerfil = {
  "Martha Rojas": {
    nombre: "Marta Lucía Rojas",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "f",
    foto: "../assets/img/productores/martha-rojas.webp"
  },
  "Jorge Ramírez": {
    nombre: "Jorge Ramírez",
    ubicacion: "Soacha, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/jorge-ramirez.webp"
  },
  "Carlos Méndez": {
    nombre: "Carlos Méndez",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/carlos-mendez.webp"
  },
  "Sandra Ruiz": {
    nombre: "Sandra Ruiz",
    ubicacion: "Soacha, Cundinamarca",
    genero: "f",
    foto: "../assets/img/productores/sandra-ruiz.webp"
  },
  "Ana Torres": {
    nombre: "Ana Torres",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "f",
    foto: "../assets/img/productores/ana-torres.webp"
  },
  "Luis Pérez": {
    nombre: "Luis Pérez",
    ubicacion: "Soacha, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/luis-perez.webp"
  },
  "Diana Vargas": {
    nombre: "Diana Vargas",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "f",
    foto: "../assets/img/productores/diana-vargas.webp"
  },
  "Pedro Cárdenas": {
    nombre: "Pedro Cárdenas",
    ubicacion: "Soacha, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/pedro-cardenas.webp"
  },
  "Gloria Sánchez": {
    nombre: "Gloria Sánchez",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "f",
    foto: "../assets/img/productores/gloria-sanchez.webp"
  },
  "Hernando López": {
    nombre: "Hernando López",
    ubicacion: "Soacha, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/hernando-lopez.webp"
  },
  "Óscar Medina": {
    nombre: "Óscar Medina",
    ubicacion: "Sibaté, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/oscar-medina.webp"
  }
};

function leerSolicitudesProductor() {
  try {
    const datos = JSON.parse(localStorage.getItem(PRODUCTOR_SOLICITUDES_KEY) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function guardarSolicitudesProductor(solicitudes) {
  localStorage.setItem(PRODUCTOR_SOLICITUDES_KEY, JSON.stringify(solicitudes));
}

function estadoNormalizado(estado) {
  const valor = String(estado || "Pendiente").toLowerCase();
  if (valor === "aceptada" || valor === "aceptado") return "Aceptada";
  if (valor === "rechazada" || valor === "rechazado") return "Rechazada";
  if (valor === "cancelada" || valor === "cancelado") return "Cancelada";
  return "Pendiente";
}

function dineroProductor(valor) {
  return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
}

function fechaProductor(valor) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Sin fecha";
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(fecha);
}

function productosDelProductor() {
  if (typeof productosBase === "undefined") return [];
  return productosBase.filter(producto => producto.productor === productorSolicitado);
}

function renderPerfil() {
  const sesion = leerSesionProductor();
  const usuarioRegistrado = leerUsuariosProductor().find(usuario =>
    usuario.rol === "productor" &&
    String(usuario.nombre || "").toLowerCase() === String(productorSolicitado).toLowerCase()
  );

  const perfilBase = productoresPerfil[productorSolicitado];
  const perfil = perfilBase || {
    nombre: usuarioRegistrado?.nombre || productorSolicitado,
    ubicacion: usuarioRegistrado?.municipio
      ? `${usuarioRegistrado.municipio}, Cundinamarca`
      : "Soacha–Sibaté, Cundinamarca",
    genero: "m",
    foto: "../assets/img/productores/perfil-generico.webp"
  };

  const esPropietario =
    sesion?.rol === "productor" &&
    String(sesion.nombre || "").toLowerCase() === String(productorSolicitado).toLowerCase();

  const panelAutorizado = false;

  // El panel privado nuevo vive en productor-inicio.html.
  // Cualquier enlace antiguo con ?panel=1 se redirige automáticamente.
  if (panelActivo) {
    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent("productor-inicio.html")}`;
      return;
    }

    if (sesion.rol === "productor") {
      window.location.href = "productor-inicio.html";
      return;
    }

    window.location.href =
      `productor.html?productor=${encodeURIComponent(productorSolicitado)}`;
    return;
  }

  document.title = `${perfil.nombre} | AgriMarket`;
  document.querySelector("#producer-page-name").textContent = perfil.nombre;
  document.querySelector("#producer-page-location").textContent = perfil.ubicacion;
  document.querySelector("#producer-page-role").textContent =
    perfil.genero === "f" ? "Productora agrícola" : "Productor agrícola";

  const avatar = document.querySelector("#producer-page-avatar");
  avatar.src = perfil.foto;
  avatar.alt = perfil.nombre;

  const panelLink = document.querySelector("#producer-demo-panel-link");
  panelLink.href = "productor-inicio.html";
  panelLink.hidden = !esPropietario;

  const exitLink = document.querySelector("#exit-producer-panel");
  exitLink.href = `productor.html?productor=${encodeURIComponent(productorSolicitado)}`;

  const gestion = document.querySelector("#producer-management");
  gestion.hidden = true;
}
function renderProductos() {
  const productos = productosDelProductor();
  const grid = document.querySelector("#producer-products-grid");
  const contador = document.querySelector("#producer-products-count");

  contador.textContent = `${productos.length} producto${productos.length === 1 ? "" : "s"}`;

  if (productos.length === 0) {
    grid.innerHTML = `<div class="producer-no-products">Este productor aún no tiene productos publicados.</div>`;
    return;
  }

  grid.innerHTML = productos.map(producto => `
    <article class="producer-product-card">
      <img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
      <div>
        <span>${producto.disponible ? "Disponible" : "Agotado"}</span>
        <h3>${producto.nombre}</h3>
        <strong>$${dineroProductor(producto.precio)}/${producto.unidad}</strong>
        <a href="producto.html?producto=${producto.id}">Ver producto →</a>
      </div>
    </article>
  `).join("");
}

function actualizarEstadoSolicitud(id, nuevoEstado) {
  const solicitudes = leerSolicitudesProductor();
  const actualizadas = solicitudes.map(solicitud =>
    Number(solicitud.id) === Number(id)
      ? {
          ...solicitud,
          estado: nuevoEstado,
          fechaActualizacion: new Date().toISOString()
        }
      : solicitud
  );

  guardarSolicitudesProductor(actualizadas);
  renderSolicitudesRecibidas();
}

function tarjetaSolicitudProductor(solicitud) {
  const estado = estadoNormalizado(solicitud.estado);
  const total = solicitud.totalEstimado ??
    (Number(solicitud.precioUnitario || 0) * Number(solicitud.cantidad || 0));

  const acciones = estado === "Pendiente"
    ? `
      <div class="producer-request-actions">
        <button class="accept-request" type="button" data-aceptar="${solicitud.id}">Aceptar</button>
        <button class="reject-request" type="button" data-rechazar="${solicitud.id}">Rechazar</button>
      </div>
    `
    : `<span class="producer-request-result result-${estado.toLowerCase()}">${estado}</span>`;

  return `
    <article class="producer-request-card">
      <div class="producer-request-top">
        <div>
          <span class="request-code">Solicitud #${String(solicitud.id).slice(-6)}</span>
          <h3>${solicitud.producto || "Producto agrícola"}</h3>
          <p>${solicitud.comprador || "Comprador local"} · ${fechaProductor(solicitud.fecha)}</p>
        </div>
        <strong>$${dineroProductor(total)}</strong>
      </div>

      <div class="producer-request-data">
        <span><b>Cantidad:</b> ${solicitud.cantidad || 1} ${solicitud.unidad || "und"}</span>
        <span><b>Precio unitario:</b> $${dineroProductor(solicitud.precioUnitario)}</span>
      </div>

      ${acciones}
    </article>
  `;
}

function renderSolicitudesRecibidas() {
  if (!panelActivo) return;

  const solicitudes = leerSolicitudesProductor()
    .filter(solicitud => solicitud.productor === productorSolicitado)
    .map(solicitud => ({ ...solicitud, estado: estadoNormalizado(solicitud.estado) }))
    .sort((a, b) => Number(b.id) - Number(a.id));

  const lista = document.querySelector("#producer-requests-list");
  const vacio = document.querySelector("#producer-requests-empty");

  document.querySelector("#producer-stat-total").textContent = solicitudes.length;
  document.querySelector("#producer-stat-pendientes").textContent =
    solicitudes.filter(item => item.estado === "Pendiente").length;
  document.querySelector("#producer-stat-aceptadas").textContent =
    solicitudes.filter(item => item.estado === "Aceptada").length;

  lista.innerHTML = solicitudes.map(tarjetaSolicitudProductor).join("");
  lista.hidden = solicitudes.length === 0;
  vacio.hidden = solicitudes.length !== 0;

  document.querySelectorAll("[data-aceptar]").forEach(boton => {
    boton.addEventListener("click", () => actualizarEstadoSolicitud(boton.dataset.aceptar, "Aceptada"));
  });

  document.querySelectorAll("[data-rechazar]").forEach(boton => {
    boton.addEventListener("click", () => actualizarEstadoSolicitud(boton.dataset.rechazar, "Rechazada"));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderPerfil();
  renderProductos();
  renderSolicitudesRecibidas();
});

window.addEventListener("storage", event => {
  if (event.key === PRODUCTOR_SOLICITUDES_KEY) renderSolicitudesRecibidas();
});
