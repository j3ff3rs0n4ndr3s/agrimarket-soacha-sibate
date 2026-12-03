(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const REQUESTS_KEY = "agrimarket_solicitudes";

  let sesion = null;
  let solicitudActiva = null;
  let filtroActual = "Pendiente";

  function leerJSON(clave, fallback) {
    try {
      const dato = JSON.parse(localStorage.getItem(clave) || "null");
      return dato ?? fallback;
    } catch {
      return fallback;
    }
  }

  function leerSolicitudes() {
    const datos = leerJSON(REQUESTS_KEY, []);
    return Array.isArray(datos) ? datos : [];
  }

  function guardarSolicitudes(datos) {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(datos));
  }

  function normalizar(texto) {
    return String(texto || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function protegerPagina() {
    sesion = leerJSON(SESSION_KEY, null);

    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent("solicitudes-recibidas.html")}`;
      return false;
    }

    if (sesion.rol !== "productor") {
      window.location.href =
        sesion.rol === "consumidor" ? "consumidor.html" : "admin.html";
      return false;
    }

    document.querySelector("#requests-profile-link").href = "perfil.html";

    return true;
  }

  function solicitudesDelProductor() {
    const productor = normalizar(sesion.nombre);

    return leerSolicitudes()
      .filter(solicitud => normalizar(solicitud.productor) === productor)
      .sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));
  }

  function productoPorId(id) {
    if (typeof productosBase === "undefined") return null;

    return productosBase.find(
      producto => Number(producto.id) === Number(id)
    ) || null;
  }

  function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";

    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return String(fecha);

    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(valor).replace(".", "");
  }

  function formatearPrecio(valor) {
    return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
  }

  function estadoClase(estado) {
    return `status-${normalizar(estado).replace(/\s+/g, "-")}`;
  }

  function contarPorEstado(estado) {
    return solicitudesDelProductor().filter(
      solicitud => normalizar(solicitud.estado || "Pendiente") === normalizar(estado)
    ).length;
  }

  function actualizarResumen() {
    const pendientes = contarPorEstado("Pendiente");
    const aceptadas = contarPorEstado("Aceptada");
    const finalizadas = contarPorEstado("Finalizada");

    document.querySelector("#stat-pending").textContent = pendientes;
    document.querySelector("#stat-accepted").textContent = aceptadas;
    document.querySelector("#stat-finished").textContent = finalizadas;

    document.querySelector("#tab-pending-count").textContent = pendientes;
    document.querySelector("#tab-accepted-count").textContent = aceptadas;
    document.querySelector("#tab-finished-count").textContent = finalizadas;
  }

  function solicitudesFiltradas() {
    const todas = solicitudesDelProductor();

    if (filtroActual === "Todas") return todas;

    return todas.filter(
      solicitud =>
        normalizar(solicitud.estado || "Pendiente") === normalizar(filtroActual)
    );
  }

  function actualizarTabs() {
    document.querySelectorAll("[data-tab]").forEach(boton => {
      boton.classList.toggle(
        "active",
        normalizar(boton.dataset.tab) === normalizar(filtroActual)
      );
    });
  }

  function render() {
    actualizarResumen();
    actualizarTabs();

    const list = document.querySelector("#request-card-list");
    const empty = document.querySelector("#requests-empty");
    const solicitudes = solicitudesFiltradas();

    if (!solicitudes.length) {
      list.innerHTML = "";
      list.hidden = true;
      empty.hidden = false;
      return;
    }

    list.hidden = false;
    empty.hidden = true;

    list.innerHTML = solicitudes.map(solicitud => {
      const producto = productoPorId(solicitud.productoId);
      const imagen = producto?.imagen || "";
      const estado = solicitud.estado || "Pendiente";

      return `
        <button
          class="request-item"
          type="button"
          data-request-id="${solicitud.id}"
          aria-label="Abrir solicitud de ${solicitud.producto || "producto"}"
        >
          ${imagen
            ? `<img src="${imagen}" alt="${solicitud.producto || producto?.nombre || "Producto"}">`
            : `<div></div>`
          }

          <span class="request-item-copy">
            <strong>${solicitud.producto || producto?.nombre || "Producto"}</strong>
            <span>${solicitud.comprador || "Consumidor"}</span>
            <span class="request-meta">
              ${solicitud.cantidad || 1} ${solicitud.unidad || "und"} · ${formatearFecha(solicitud.fecha)}
            </span>
          </span>

          <span class="status-pill ${estadoClase(estado)}">${estado}</span>
        </button>
      `;
    }).join("");

    document.querySelectorAll("[data-request-id]").forEach(boton => {
      boton.addEventListener("click", () => abrirDetalle(boton.dataset.requestId));
    });
  }

  function abrirDetalle(id) {
    solicitudActiva = solicitudesDelProductor().find(
      solicitud => String(solicitud.id) === String(id)
    ) || null;

    if (!solicitudActiva) return;

    const producto = productoPorId(solicitudActiva.productoId);
    const estado = solicitudActiva.estado || "Pendiente";

    const imagen = document.querySelector("#detail-product-image");
    imagen.src = producto?.imagen || "";
    imagen.alt =
      solicitudActiva.producto || producto?.nombre || "Producto";

    document.querySelector("#detail-product-name").textContent =
      solicitudActiva.producto || producto?.nombre || "Producto";

    const badge = document.querySelector("#detail-status-badge");
    badge.textContent = estado;
    badge.className = `detail-status status-pill ${estadoClase(estado)}`;

    document.querySelector("#detail-buyer").textContent =
      solicitudActiva.comprador || "Consumidor";

    document.querySelector("#detail-quantity").textContent =
      `${solicitudActiva.cantidad || 1} ${solicitudActiva.unidad || "und"}`;

    document.querySelector("#detail-date").textContent =
      formatearFecha(solicitudActiva.fecha);

    document.querySelector("#detail-total").textContent =
      `$${formatearPrecio(solicitudActiva.totalEstimado)}`;

    document.querySelector("#detail-message").textContent =
      solicitudActiva.mensaje ||
      "El comprador no agregó un mensaje adicional.";

    const estadoNormal = normalizar(estado);

    document.querySelector("#detail-reject").hidden =
      estadoNormal !== "pendiente";

    document.querySelector("#detail-accept").hidden =
      estadoNormal !== "pendiente";

    document.querySelector("#detail-finish").hidden =
      estadoNormal !== "aceptada";

    document.querySelector("#request-detail-modal").hidden = false;
  }

  function cerrarDetalle() {
    solicitudActiva = null;
    document.querySelector("#request-detail-modal").hidden = true;
  }

  function mostrarToast(mensaje) {
    const toast = document.querySelector("#requests-toast");
    toast.textContent = mensaje;
    toast.hidden = false;

    clearTimeout(mostrarToast.timer);
    mostrarToast.timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function cambiarEstado(nuevoEstado) {
    if (!solicitudActiva || !protegerPagina()) return;

    const solicitudes = leerSolicitudes();
    const indice = solicitudes.findIndex(
      solicitud => String(solicitud.id) === String(solicitudActiva.id)
    );

    if (indice < 0) return;
    const actual = solicitudes[indice];
    const estado = normalizar(actual.estado || "Pendiente");
    const permitido = normalizar(actual.productor) === normalizar(sesion.nombre) &&
      ((estado === "pendiente" && ["Aceptada", "Rechazada"].includes(nuevoEstado)) || (estado === "aceptada" && nuevoEstado === "Finalizada"));
    if (!permitido) { cerrarDetalle(); render(); mostrarToast("La solicitud cambió de estado. Revisa la lista."); return; }

    const producto = solicitudes[indice].producto || "producto";

    solicitudes[indice] = {
      ...solicitudes[indice],
      estado: nuevoEstado,
      actualizadoEn: new Date().toISOString()
    };

    guardarSolicitudes(solicitudes);
    cerrarDetalle();

    // Tras cambiar el estado, mostrar automáticamente la pestaña del nuevo estado.
    filtroActual = nuevoEstado;
    document.querySelector("#request-filter").value = nuevoEstado;

    render();
    mostrarToast(`Solicitud de ${producto}: ${nuevoEstado}.`);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!protegerPagina()) return;

    document.querySelector("#request-filter").value = filtroActual;

    document.querySelector("#request-filter").addEventListener("change", event => {
      filtroActual = event.target.value;
      render();
    });

    document.querySelectorAll("[data-tab]").forEach(boton => {
      boton.addEventListener("click", () => {
        filtroActual = boton.dataset.tab;
        document.querySelector("#request-filter").value = filtroActual;
        render();
      });
    });

    document.querySelector("#request-detail-close").addEventListener(
      "click",
      cerrarDetalle
    );

    document.querySelector("#request-detail-modal").addEventListener(
      "click",
      event => {
        if (event.target.id === "request-detail-modal") cerrarDetalle();
      }
    );

    document.querySelector("#detail-accept").addEventListener(
      "click",
      () => cambiarEstado("Aceptada")
    );

    document.querySelector("#detail-reject").addEventListener(
      "click",
      () => cambiarEstado("Rechazada")
    );

    document.querySelector("#detail-finish").addEventListener(
      "click",
      () => cambiarEstado("Finalizada")
    );

    render();
    window.addEventListener("storage", evento => {
      if (evento.key === REQUESTS_KEY || evento.key === SESSION_KEY || evento.key === null) {
        if (!protegerPagina()) return;
        cerrarDetalle(); render();
      }
    });
    window.addEventListener("pageshow", evento => { if (evento.persisted && protegerPagina()) { cerrarDetalle(); render(); } });
  });
})();
