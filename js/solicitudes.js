const SOLICITUDES_KEY = "agrimarket_solicitudes";
let filtroEstado = "Todas";

function leerSolicitudes() {
  try {
    const datos = JSON.parse(localStorage.getItem(SOLICITUDES_KEY) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function guardarSolicitudes(solicitudes) {
  localStorage.setItem(SOLICITUDES_KEY, JSON.stringify(solicitudes));
}

function leerSesionSolicitudes() {
  try {
    return JSON.parse(localStorage.getItem("agrimarket_sesion") || "null");
  } catch {
    return null;
  }
}

function solicitudesDeLaSesion(solicitudes) {
  const sesion = leerSesionSolicitudes();
  if (!sesion || sesion.rol !== "consumidor") return [];
  const norm = v => String(v ?? "").trim().toLowerCase();
  let usuarios = [];
  try { usuarios = JSON.parse(localStorage.getItem("agrimarket_usuarios") || "[]"); } catch {}
  if (!Array.isArray(usuarios)) usuarios = [];
  return solicitudes.filter(s => {
    if (s.compradorId) return !!sesion.id && String(s.compradorId) === String(sesion.id);
    if (s.compradorEmail) return !!sesion.email && norm(s.compradorEmail) === norm(sesion.email);
    // Registros antiguos sin identificador: solo si existe una coincidencia única.
    const iguales = usuarios.filter(u => u.rol === "consumidor" && norm(u.nombre) === norm(s.comprador));
    return iguales.length === 1 && !!norm(s.comprador) && norm(s.comprador) === norm(sesion.nombre) &&
      ((!!sesion.id && String(iguales[0].id) === String(sesion.id)) || (!!sesion.email && norm(iguales[0].email) === norm(sesion.email)));
  });
}

function dinero(valor) {
  return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
}

function fechaLegible(valor) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";

  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(fecha);
}

function normalizarEstado(estado) {
  const valor = String(estado || "Pendiente").trim().toLowerCase();
  if (valor === "aceptada" || valor === "aceptado") return "Aceptada";
  if (valor === "rechazada" || valor === "rechazado") return "Rechazada";
  if (valor === "cancelada" || valor === "cancelado") return "Cancelada";
  if (valor === "finalizada" || valor === "finalizado") return "Finalizada";
  if (valor === "pendiente") return "Pendiente";
  return "Desconocida";
}

function claseEstado(estado) {
  const normalizado = normalizarEstado(estado);
  return `status-${normalizado.toLowerCase()}`;
}

function productoPorId(id) {
  if (typeof productosBase === "undefined") return null;
  return productosBase.find(producto => producto.id === Number(id)) || null;
}

function cancelarSolicitud(id) {
  const propias = solicitudesDeLaSesion(leerSolicitudes());
  if (!propias.some(s => String(s.id) === String(id) && normalizarEstado(s.estado) === "Pendiente")) return;
  if (!window.confirm("¿Cancelar esta solicitud? El productor verá el cambio y no podrá aceptarla.")) return;
  const solicitudes = leerSolicitudes();
  const actual = solicitudesDeLaSesion(solicitudes).find(s => String(s.id) === String(id));
  if (!actual || normalizarEstado(actual.estado) !== "Pendiente") { renderSolicitudes(); return; }
  const ahora = new Date().toISOString();
  guardarSolicitudes(solicitudes.map(s => s === actual ? {...s, estado: "Cancelada", fechaActualizacion: ahora, actualizadoEn: ahora} : s));
  filtroEstado = "Cancelada";
  renderSolicitudes();
}

function actualizarResumen(solicitudes) {
  const estados = solicitudes.map(item => normalizarEstado(item.estado));

  document.querySelector("#stat-total").textContent = solicitudes.length;
  document.querySelector("#stat-pendientes").textContent =
    estados.filter(estado => estado === "Pendiente").length;
  document.querySelector("#stat-aceptadas").textContent =
    estados.filter(estado => estado === "Aceptada").length;
  document.querySelector("#stat-rechazadas").textContent =
    estados.filter(estado => estado === "Rechazada").length;
  document.querySelector("#stat-finalizadas").textContent = estados.filter(e => e === "Finalizada").length;
  document.querySelector("#stat-canceladas").textContent = estados.filter(e => e === "Cancelada").length;
}

function escaparSolicitud(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]); }
function tarjetaSolicitud(solicitud) {
  const estado = normalizarEstado(solicitud.estado);
  const producto = productoPorId(solicitud.productoId);
  const imagen = producto?.imagen || "";
  const total = solicitud.totalEstimado ??
    (Number(solicitud.precioUnitario || 0) * Number(solicitud.cantidad || 0));

  const acciones = estado === "Pendiente"
    ? `<button class="request-cancel" type="button" data-cancelar="${escaparSolicitud(solicitud.id)}">Cancelar solicitud</button>`
    : "";

  return `
    <article class="request-card">
      <a class="request-image" href="producto.html?producto=${escaparSolicitud(solicitud.productoId || "")}" aria-label="Ver ${escaparSolicitud(solicitud.producto || "producto")}">
        ${imagen ? `<img src="${escaparSolicitud(imagen)}" alt="${escaparSolicitud(solicitud.producto || "Producto agrícola")}" loading="lazy">` : `<span class="request-image-fallback">Sin fotografía</span>`}
      </a>

      <div class="request-main">
        <div class="request-title-row">
          <div>
            <span class="request-code">Solicitud #${escaparSolicitud(String(solicitud.id).slice(-6))}</span>
            <h3>${escaparSolicitud(solicitud.producto || "Producto agrícola")}</h3>
            <p>Productor: <a href="productor.html?productor=${encodeURIComponent(solicitud.productor || "")}">${escaparSolicitud(solicitud.productor || "Productor local")}</a></p>
          </div>
          <span class="request-status ${claseEstado(estado)}">${estado}</span>
        </div>

        <div class="request-details">
          <div>
            <span>Cantidad</span>
            <strong>${escaparSolicitud(solicitud.cantidad || 1)} ${escaparSolicitud(solicitud.unidad || "und")}</strong>
          </div>
          <div>
            <span>Precio unitario</span>
            <strong>$${dinero(solicitud.precioUnitario)}</strong>
          </div>
          <div>
            <span>Total estimado</span>
            <strong>$${dinero(total)}</strong>
          </div>
          <div>
            <span>Enviada</span>
            <strong>${fechaLegible(solicitud.fecha)}</strong>
          </div>
        </div>

        <div class="request-footer">
          <a href="producto.html?producto=${escaparSolicitud(solicitud.productoId || "")}">Ver producto</a>
          ${acciones}
        </div>
      </div>
    </article>
  `;
}

function renderSolicitudes() {
  const sesion = leerSesionSolicitudes();

  if (!sesion) {
    window.location.href = "login.html?next=solicitudes.html";
    return;
  }

  if (sesion.rol !== "consumidor") { window.location.replace(sesion.rol === "productor" ? "productor-inicio.html" : "admin.html"); return; }
  document.querySelectorAll("[data-filtro]").forEach(b => { b.classList.toggle("active", b.dataset.filtro === filtroEstado); b.setAttribute("aria-pressed", String(b.dataset.filtro === filtroEstado)); });
  const solicitudes = solicitudesDeLaSesion(leerSolicitudes())
    .map(item => ({ ...item, estado: normalizarEstado(item.estado) }))
    .sort((a, b) => Number(b.id) - Number(a.id));

  actualizarResumen(solicitudes);

  const filtradas = filtroEstado === "Todas"
    ? solicitudes
    : solicitudes.filter(item => item.estado === filtroEstado);

  const lista = document.querySelector("#requests-list");
  const vacio = document.querySelector("#requests-empty");
  const copy = document.querySelector("#requests-count-copy");

  if (!lista || !vacio || !copy) return;

  copy.textContent = solicitudes.length === 0
    ? "No tienes solicitudes registradas."
    : `${solicitudes.length} solicitud${solicitudes.length === 1 ? "" : "es"} registrada${solicitudes.length === 1 ? "" : "s"}.`;

  lista.innerHTML = filtradas.map(tarjetaSolicitud).join("");
  lista.hidden = filtradas.length === 0;

  vacio.hidden = solicitudes.length !== 0 || filtroEstado !== "Todas";

  if (filtroEstado !== "Todas" && filtradas.length === 0) {
    lista.hidden = false;
    lista.innerHTML = `
      <div class="filtered-empty">
        No hay solicitudes con estado <strong>${filtroEstado}</strong>.
      </div>
    `;
  }

  document.querySelectorAll("[data-cancelar]").forEach(boton => {
    boton.addEventListener("click", () => cancelarSolicitud(boton.dataset.cancelar));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-filtro]").forEach(boton => {
    boton.addEventListener("click", () => {
      filtroEstado = boton.dataset.filtro;
      document.querySelectorAll("[data-filtro]").forEach(item => item.classList.remove("active"));
      boton.classList.add("active");
      renderSolicitudes();
    });
  });

  renderSolicitudes();
});

window.addEventListener("storage", event => {
  if (event.key === SOLICITUDES_KEY || event.key === "agrimarket_sesion" || event.key === null) renderSolicitudes();
});

window.addEventListener("pageshow", event => { if (event.persisted) renderSolicitudes(); });
