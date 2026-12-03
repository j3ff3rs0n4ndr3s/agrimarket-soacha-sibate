(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const REQUESTS_KEY = "agrimarket_solicitudes";

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function leerSolicitudes() {
    try {
      const datos = JSON.parse(localStorage.getItem(REQUESTS_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function protegerPanel() {
    const sesion = leerSesion();

    if (!sesion) {
      window.location.href = "login.html?next=productor-inicio.html";
      return null;
    }

    if (sesion.rol === "consumidor") {
      window.location.href = "consumidor.html";
      return null;
    }

    if (sesion.rol === "administrador") {
      window.location.href = "admin.html";
      return null;
    }

    return sesion;
  }

  function normalizar(texto) {
    return String(texto || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function productosDelProductor(nombre) {
    if (typeof productosBase === "undefined") return [];
    const buscado = normalizar(nombre);

    return productosBase.filter(producto =>
      normalizar(producto.productor) === buscado
    );
  }

  function solicitudesDelProductor(nombre) {
    const buscado = normalizar(nombre);

    return leerSolicitudes().filter(solicitud =>
      normalizar(solicitud.productor) === buscado
    );
  }

  function mostrarAviso(texto) {
    const notice = document.querySelector("#producer-notice");
    if (!notice) return;

    notice.hidden = false;
    notice.textContent = texto;

    clearTimeout(mostrarAviso.timer);
    mostrarAviso.timer = setTimeout(() => {
      notice.hidden = true;
    }, 3000);
  }

  function configurarNavegacion(sesion) {
    const nombre = encodeURIComponent(sesion.nombre);
    const profileUrl = "perfil.html";
    const requestsUrl = "solicitudes-recibidas.html";

    [
      "#top-profile-link",
      "#side-profile-link"
    ].forEach(selector => {
      const elemento = document.querySelector(selector);
      if (elemento) elemento.href = profileUrl;
    });

    [
      "#top-requests-link",
      "#side-requests-link"
    ].forEach(selector => {
      const elemento = document.querySelector(selector);
      if (elemento) elemento.href = requestsUrl;
    });

    const productsLink = document.querySelector("#top-products-link");
    if (productsLink) {
      productsLink.href = "mis-productos.html";
    }

    document.querySelector("#side-card-requests")?.addEventListener("click", () => {
      window.location.href = requestsUrl;
    });

    document.querySelector("#side-card-profile")?.addEventListener("click", () => {
      window.location.href = profileUrl;
    });

    document.querySelector("#quick-requests")?.addEventListener("click", () => {
      window.location.href = requestsUrl;
    });

    document.querySelector("#quick-profile")?.addEventListener("click", () => {
      window.location.href = profileUrl;
    });

    const publicar = () => {
      window.location.href = "publicar-producto.html";
    };

    document.querySelector("#publish-product-top")?.addEventListener("click", publicar);
    document.querySelector("#quick-publish")?.addEventListener("click", publicar);

    document.querySelector("#quick-manage")?.addEventListener("click", () => {
      window.location.href = "mis-productos.html";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sesion = protegerPanel();
    if (!sesion) return;

    const nombreCompleto = String(sesion.nombre || "Productor").trim();
    const primerNombre = nombreCompleto.split(/\s+/)[0];

    document.querySelector("#producer-full-name").textContent = nombreCompleto;
    document.querySelector("#producer-first-name").textContent = primerNombre;

    const productos = productosDelProductor(nombreCompleto);
    const solicitudes = solicitudesDelProductor(nombreCompleto);

    const agotados = productos.filter(producto => !producto.disponible).length;
    const pendientes = solicitudes.filter(
      solicitud => normalizar(solicitud.estado) === "pendiente"
    ).length;

    document.querySelector("#stat-published").textContent = productos.length;
    document.querySelector("#stat-requests").textContent = solicitudes.length;
    document.querySelector("#stat-soldout").textContent = agotados;
    document.querySelector("#stat-pending").textContent = pendientes;

    configurarNavegacion(sesion);
  });
})();
