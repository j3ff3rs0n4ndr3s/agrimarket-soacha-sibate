(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const LAST_REQUEST_KEY = "agrimarket_ultima_solicitud";

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function leerUltimaSolicitud() {
    try {
      return JSON.parse(localStorage.getItem(LAST_REQUEST_KEY) || "null");
    } catch {
      return null;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sesion = leerSesion();

    if (!sesion) {
      window.location.href = "login.html?next=confirmacion-solicitud.html";
      return;
    }

    if (sesion.rol !== "consumidor") {
      window.location.href = "catalogo.html";
      return;
    }

    const solicitud = leerUltimaSolicitud();

    if (!solicitud) return;

    const summary = document.querySelector("#confirmation-summary");
    const product = document.querySelector("#confirmation-product");
    const quantity = document.querySelector("#confirmation-quantity");

    product.textContent = solicitud.producto || "Producto";
    quantity.textContent =
      `${solicitud.cantidad || 1} ${solicitud.unidad || "und"} · Estado: Pendiente`;

    summary.hidden = false;
  });
})();
