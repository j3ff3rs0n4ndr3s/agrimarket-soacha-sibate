(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const REQUESTS_KEY = "agrimarket_solicitudes";
  let sesion = null;
  let solicitudActiva = null;
  let filtroActual = "Todas";

  const leer = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
  const leerSolicitudes = () => { const d = leer(REQUESTS_KEY); return Array.isArray(d) ? d : []; };
  const guardarSolicitudes = d => localStorage.setItem(REQUESTS_KEY, JSON.stringify(d));
  const normalizar = t => String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const precio = v => new Intl.NumberFormat("es-CO").format(Number(v) || 0);

  function proteger() {
    sesion = leer(SESSION_KEY);
    if (!sesion) { window.location.href = `login.html?next=${encodeURIComponent("solicitudes-recibidas.html")}`; return false; }
    if (sesion.rol !== "productor") { window.location.href = sesion.rol === "consumidor" ? "consumidor.html" : "admin.html"; return false; }
    document.querySelector("#requests-profile-link").href = `productor.html?productor=${encodeURIComponent(sesion.nombre)}`;
    return true;
  }

  function solicitudesProductor() {
    const nombre = normalizar(sesion.nombre);
    return leerSolicitudes()
      .filter(s => normalizar(s.productor) === nombre)
      .sort((a,b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));
  }

  function producto(id) {
    return typeof productosBase === "undefined" ? null : productosBase.find(p => Number(p.id) === Number(id)) || null;
  }

  function fecha(v) {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? "Sin fecha" : new Intl.DateTimeFormat("es-CO",{day:"2-digit",month:"2-digit",year:"numeric"}).format(d);
  }

  function claseEstado(e) { return `status-${normalizar(e).replace(/\s+/g,"-")}`; }

  function filtradas() {
    const todas = solicitudesProductor();
    return filtroActual === "Todas" ? todas : todas.filter(s => normalizar(s.estado) === normalizar(filtroActual));
  }

  function ojo() {
    return `<svg viewBox="0 0 32 32"><path d="M3.5 16s4.5-7 12.5-7 12.5 7 12.5 7-4.5 7-12.5 7S3.5 16 3.5 16Z"></path><circle cx="16" cy="16" r="3.5"></circle></svg>`;
  }

  function render() {
    const body = document.querySelector("#requests-table-body");
    const empty = document.querySelector("#requests-empty");
    const rows = filtradas();
    const todas = solicitudesProductor();

    if (!rows.length) {
      body.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      body.innerHTML = rows.map(s => {
        const p = producto(s.productoId);
        const estado = s.estado || "Pendiente";
        return `<article class="request-row">
          <div class="request-product">${p?.imagen ? `<img src="${p.imagen}" alt="${s.producto || p.nombre}">` : ""}<strong>${s.producto || p?.nombre || "Producto"}</strong></div>
          <div>${s.comprador || "Consumidor"}</div>
          <div>${s.cantidad || 1} ${s.unidad || "und"}</div>
          <div>${fecha(s.fecha)}</div>
          <div><span class="request-status ${claseEstado(estado)}">${estado}</span></div>
          <div><button class="view-request" type="button" data-request-id="${s.id}">${ojo()}</button></div>
        </article>`;
      }).join("");
    }

    const pendientes = todas.filter(s => normalizar(s.estado) === "pendiente").length;
    const aceptadas = todas.filter(s => normalizar(s.estado) === "aceptada").length;
    document.querySelector("#summary-total").textContent = `${todas.length} ${todas.length === 1 ? "solicitud" : "solicitudes"}`;
    document.querySelector("#summary-pending").textContent = `${pendientes} pendientes`;
    document.querySelector("#summary-accepted").textContent = `${aceptadas} aceptadas`;

    document.querySelectorAll("[data-request-id]").forEach(b => b.addEventListener("click", () => abrirDetalle(b.dataset.requestId)));
  }

  function abrirDetalle(id) {
    solicitudActiva = leerSolicitudes().find(s => String(s.id) === String(id)) || null;
    if (!solicitudActiva) return;
    const p = producto(solicitudActiva.productoId);
    const estado = solicitudActiva.estado || "Pendiente";
    const img = document.querySelector("#detail-product-image");
    img.src = p?.imagen || ""; img.alt = solicitudActiva.producto || p?.nombre || "Producto";
    document.querySelector("#detail-product-name").textContent = solicitudActiva.producto || p?.nombre || "Producto";
    const badge = document.querySelector("#detail-status-badge");
    badge.textContent = estado; badge.className = `detail-status request-status ${claseEstado(estado)}`;
    document.querySelector("#detail-buyer").textContent = solicitudActiva.comprador || "Consumidor";
    document.querySelector("#detail-quantity").textContent = `${solicitudActiva.cantidad || 1} ${solicitudActiva.unidad || "und"}`;
    document.querySelector("#detail-date").textContent = fecha(solicitudActiva.fecha);
    document.querySelector("#detail-total").textContent = `$${precio(solicitudActiva.totalEstimado)}`;
    document.querySelector("#detail-message").textContent = solicitudActiva.mensaje || "El comprador no agregó un mensaje adicional.";
    const e = normalizar(estado);
    document.querySelector("#detail-reject").hidden = e !== "pendiente";
    document.querySelector("#detail-accept").hidden = e !== "pendiente";
    document.querySelector("#detail-finish").hidden = e !== "aceptada";
    document.querySelector("#request-detail-modal").hidden = false;
  }

  function cerrar() { solicitudActiva = null; document.querySelector("#request-detail-modal").hidden = true; }

  function toast(m) {
    const t = document.querySelector("#requests-toast"); t.textContent = m; t.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.hidden = true, 2600);
  }

  function cambiarEstado(nuevo) {
    if (!solicitudActiva) return;
    const solicitudes = leerSolicitudes();
    const i = solicitudes.findIndex(s => String(s.id) === String(solicitudActiva.id));
    if (i < 0) return;
    solicitudes[i] = {...solicitudes[i], estado:nuevo, actualizadoEn:new Date().toISOString()};
    guardarSolicitudes(solicitudes);
    const nombre = solicitudes[i].producto || "producto";
    cerrar(); render(); toast(`Solicitud de ${nombre}: ${nuevo}.`);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!proteger()) return;
    document.querySelector("#request-filter").addEventListener("change", e => { filtroActual = e.target.value; render(); });
    document.querySelector("#request-detail-close").addEventListener("click", cerrar);
    document.querySelector("#request-detail-modal").addEventListener("click", e => { if (e.target.id === "request-detail-modal") cerrar(); });
    document.querySelector("#detail-accept").addEventListener("click", () => cambiarEstado("Aceptada"));
    document.querySelector("#detail-reject").addEventListener("click", () => cambiarEstado("Rechazada"));
    document.querySelector("#detail-finish").addEventListener("click", () => cambiarEstado("Finalizada"));
    render();
  });
})();