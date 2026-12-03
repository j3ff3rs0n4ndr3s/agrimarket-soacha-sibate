(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const SAVED_KEY = "agrimarket_productos_publicados";
  const DELETED_KEY = "agrimarket_productos_eliminados";

  let sesion = null;
  let deletingProduct = null;

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function leerGuardados() {
    try {
      const datos = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function guardarGuardados(productos) {
    localStorage.setItem(SAVED_KEY, JSON.stringify(productos));
  }

  function leerEliminados() {
    try {
      const datos = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]");
      return Array.isArray(datos) ? datos.map(Number) : [];
    } catch {
      return [];
    }
  }

  function guardarEliminados(ids) {
    localStorage.setItem(
      DELETED_KEY,
      JSON.stringify([...new Set(ids.map(Number))])
    );
  }

  function normalizar(texto) {
    return String(texto || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function protegerPagina() {
    sesion = leerSesion();

    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent("mis-productos.html")}`;
      return false;
    }

    if (sesion.rol !== "productor") {
      window.location.href =
        sesion.rol === "consumidor" ? "consumidor.html" : "admin.html";
      return false;
    }

    const productor = encodeURIComponent(sesion.nombre);
    document.querySelector("#products-profile-link").href = "perfil.html";

    document.querySelector("#products-requests-link").href =
      "solicitudes-recibidas.html";

    return true;
  }

  function productosActuales() {
    if (typeof productosBase === "undefined") return [];

    const eliminados = new Set(leerEliminados());
    const nombre = normalizar(sesion.nombre);

    return productosBase
      .filter(producto => !eliminados.has(Number(producto.id)))
      .filter(producto => normalizar(producto.productor) === nombre)
      .sort((a, b) => Number(b.fecha || 0) - Number(a.fecha || 0));
  }

  function iconoEditar() {
    return `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 25l2-7L21 6l5 5-12 12-7 2Z"></path>
        <path d="m18.5 8.5 5 5"></path>
      </svg>
    `;
  }

  function iconoEliminar() {
    return `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 10v17h14V10"></path>
        <path d="M6 10h20M12 10V6h8v4M13 14v9M19 14v9"></path>
      </svg>
    `;
  }

  function render() {
    const body = document.querySelector("#products-table-body");
    const empty = document.querySelector("#products-empty");
    const productos = productosActuales();

    if (!productos.length) {
      body.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      body.innerHTML = productos.map(producto => `
        <article class="product-row" data-product-id="${producto.id}">
          <img class="product-thumb" src="${producto.imagen}" alt="${producto.nombre}">
          <div class="product-name">${producto.nombre}</div>

          <button
            class="status-button ${producto.disponible ? "available" : "soldout"}"
            type="button"
            data-toggle-status="${producto.id}"
            title="Cambiar disponibilidad"
          >
            ${producto.disponible ? "Disponible" : "Agotado"}
          </button>

          <div class="actions-cell">
            <button
              class="icon-action edit"
              type="button"
              data-edit="${producto.id}"
              aria-label="Editar ${producto.nombre}"
              title="Editar"
            >
              ${iconoEditar()}
            </button>

            <button
              class="icon-action delete"
              type="button"
              data-delete="${producto.id}"
              aria-label="Eliminar ${producto.nombre}"
              title="Eliminar"
            >
              ${iconoEliminar()}
            </button>
          </div>
        </article>
      `).join("");
    }

    const activos = productos.filter(producto => producto.disponible).length;
    const agotados = productos.filter(producto => !producto.disponible).length;

    document.querySelector("#summary-active").textContent =
      `${activos} ${activos === 1 ? "producto activo" : "productos activos"}`;
    document.querySelector("#summary-soldout").textContent =
      `${agotados} ${agotados === 1 ? "agotado" : "agotados"}`;

    enlazarAcciones();
  }

  function guardarOverride(producto) {
    const guardados = leerGuardados();
    const indice = guardados.findIndex(
      item => Number(item.id) === Number(producto.id)
    );

    const actualizado = {
      ...producto,
      fecha: Date.now()
    };

    if (indice >= 0) {
      guardados[indice] = actualizado;
    } else {
      guardados.push(actualizado);
    }

    guardarGuardados(guardados);

    const local = productosBase.find(
      item => Number(item.id) === Number(producto.id)
    );
    if (local) {
      Object.assign(local, actualizado);
    }
  }

  function mostrarToast(mensaje) {
    const toast = document.querySelector("#products-toast");
    toast.textContent = mensaje;
    toast.hidden = false;

    clearTimeout(mostrarToast.timer);
    mostrarToast.timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function alternarDisponibilidad(id) {
    const producto = productosBase.find(
      item => Number(item.id) === Number(id)
    );
    if (!producto) return;

    producto.disponible = !producto.disponible;
    guardarOverride(producto);
    render();

    mostrarToast(
      `${producto.nombre} ahora está ${producto.disponible ? "disponible" : "agotado"}.`
    );
  }

  function abrirEliminacion(id) {
    deletingProduct = productosBase.find(
      item => Number(item.id) === Number(id)
    ) || null;

    if (!deletingProduct) return;

    document.querySelector("#delete-product-name").textContent =
      deletingProduct.nombre;
    document.querySelector("#delete-dialog").hidden = false;
  }

  function cerrarEliminacion() {
    deletingProduct = null;
    document.querySelector("#delete-dialog").hidden = true;
  }

  function confirmarEliminacion() {
    if (!deletingProduct) return;

    const id = Number(deletingProduct.id);
    const nombre = deletingProduct.nombre;

    const eliminados = leerEliminados();
    eliminados.push(id);
    guardarEliminados(eliminados);

    // Quitar también la versión guardada si era un producto creado localmente.
    guardarGuardados(
      leerGuardados().filter(producto => Number(producto.id) !== id)
    );

    const index = productosBase.findIndex(
      producto => Number(producto.id) === id
    );
    if (index >= 0) {
      productosBase.splice(index, 1);
    }

    cerrarEliminacion();
    render();
    mostrarToast(`${nombre} fue eliminado de tus publicaciones.`);
  }

  function enlazarAcciones() {
    document.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => {
        window.location.href =
          `publicar-producto.html?editar=${button.dataset.edit}`;
      });
    });

    document.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => {
        abrirEliminacion(button.dataset.delete);
      });
    });

    document.querySelectorAll("[data-toggle-status]").forEach(button => {
      button.addEventListener("click", () => {
        alternarDisponibilidad(button.dataset.toggleStatus);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!protegerPagina()) return;

    document.querySelector("#delete-cancel")?.addEventListener(
      "click",
      cerrarEliminacion
    );

    document.querySelector("#delete-confirm")?.addEventListener(
      "click",
      confirmarEliminacion
    );

    document.querySelector("#delete-dialog")?.addEventListener(
      "click",
      event => {
        if (event.target.id === "delete-dialog") cerrarEliminacion();
      }
    );

    render();
  });
})();
