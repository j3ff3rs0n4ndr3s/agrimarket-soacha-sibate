(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const esVistaFavoritos = location.pathname.endsWith("/favoritos.html");

  const categoriasPanel = {
    "Frutas": {
      slug: "frutas",
      titulo: "Frutas"
    },
    "Verduras y hortalizas": {
      slug: "verduras",
      titulo: "Verduras y hortalizas"
    },
    "Tubérculos": {
      slug: "tuberculos",
      titulo: "Tubérculos"
    },
    "Granos": {
      slug: "granos",
      titulo: "Granos"
    },
    "Otros productos": {
      slug: "otros",
      titulo: "Otros productos"
    }
  };

  const recomendacionesIniciales = [1, 3, 5, 6];

  const imagenesFigma = {
    1: "../assets/img/consumidor/recomendado-papa.webp",
    3: "../assets/img/consumidor/recomendado-tomate.webp",
    5: "../assets/img/consumidor/recomendado-zanahoria.webp",
    6: "../assets/img/consumidor/recomendado-lechuga.webp"
  };

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function protegerPanel() {
    const sesion = leerSesion();

    if (!sesion) {
      window.location.href = "login.html?next=consumidor.html";
      return null;
    }

    if (sesion.rol === "productor") {
      window.location.href =
        "productor-inicio.html";
      return null;
    }

    if (sesion.rol === "administrador") {
      window.location.href = "admin.html";
      return null;
    }

    return sesion;
  }

  function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
  }

  function leerFavoritos() { return favoritosGuardados(); }

  function productoPorId(id) {
    if (typeof productosBase === "undefined") return null;
    return productosBase.find(producto => Number(producto.id) === Number(id)) || null;
  }

  function tarjetaProducto(producto, usarImagenFigma = false) {
    const favoritos = leerFavoritos();
    const favorito = favoritos.includes(Number(producto.id));
    const imagen =
      usarImagenFigma && imagenesFigma[producto.id]
        ? imagenesFigma[producto.id]
        : producto.imagen;

    return `
      <article class="product-card">
        <img src="${imagen}" alt="${producto.nombre}" loading="lazy">
        <div class="product-copy">
          <h3>${producto.nombre}</h3>
          <strong>$${formatoPrecio(producto.precio)}/${producto.unidad}</strong>
          <small>Productor: ${producto.productor}</small>
          <div class="product-actions">
            <a href="producto.html?producto=${producto.id}">Ver productos</a>
            <button
              type="button"
              class="favorite-button ${favorito ? "active" : ""}"
              data-favorite="${producto.id}"
              aria-pressed="${favorito}"
              aria-label="${favorito ? "Quitar" : "Agregar"} ${producto.nombre} ${favorito ? "de" : "a"} favoritos"
            >
              <span>${favorito ? "♥" : "♡"}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function enlazarFavoritos() {
    document.querySelectorAll("[data-favorite]").forEach(boton => {
      boton.addEventListener("click", () => {
        const id = Number(boton.dataset.favorite);
        if (!alternarFavoritoCuenta(id)) return;
        if (esVistaFavoritos) { renderFavoritos(); return; }
        const activo = leerFavoritos().includes(id);
        boton.setAttribute("aria-pressed", String(activo));
        boton.classList.toggle("active", activo);
        boton.querySelector("span").textContent = activo ? "♥" : "♡";
        boton.setAttribute(
          "aria-label",
          `${activo ? "Quitar" : "Agregar"} producto ${activo ? "de" : "a"} favoritos`
        );
      });
    });
  }

  function renderProductos(productos, titulo, usarImagenesFigma = false) {
    const grid = document.querySelector("#consumer-products-grid");
    const empty = document.querySelector("#consumer-products-empty");
    const title = document.querySelector("#consumer-products-title");

    if (!grid || !empty || !title) return;

    title.textContent = titulo;

    if (!productos.length) {
      grid.innerHTML = "";
      grid.hidden = true;
      grid.classList.remove("has-many-products");
      empty.hidden = false;
      const mensaje = empty.querySelector("strong");
      if (mensaje) mensaje.textContent = esVistaFavoritos ? "Aún no tienes productos favoritos disponibles." : titulo.startsWith("Sin resultados") ? "No se encontraron productos que coincidan con tu búsqueda." : "No hay productos disponibles en esta categoría.";
      return;
    }

    empty.hidden = true;
    grid.hidden = false;
    grid.classList.toggle("has-many-products", productos.length > 4);
    grid.innerHTML = productos
      .map(producto => tarjetaProducto(producto, usarImagenesFigma))
      .join("");

    enlazarFavoritos();
  }

  function renderFavoritos() {
    const lista = leerFavoritos().map(productoPorId).filter(Boolean);
    renderProductos(lista, `Mis favoritos (${lista.length})`);
  }

  function renderRecomendados() {
    document.querySelectorAll("[data-category]").forEach(item => item.classList.remove("active"));
    if (typeof productosBase === "undefined") return;

    const recomendados = recomendacionesIniciales
      .map(productoPorId)
      .filter(Boolean);

    renderProductos(recomendados, "Productos recomendados", true);
  }

  function productosPorCategoria(nombreCategoria) {
    if (typeof productosBase === "undefined") return [];

    const config = categoriasPanel[nombreCategoria];
    if (!config) return [];

    if (config.slug === "otros") {
      return productosBase.filter(producto =>
        !["frutas", "verduras", "tuberculos", "granos"].includes(producto.categoria)
      );
    }

    return productosBase.filter(producto => producto.categoria === config.slug);
  }

  function seleccionarCategoria(boton) {
    document.querySelectorAll("[data-category]").forEach(item => {
      item.classList.toggle("active", item === boton);
    });

    const nombreCategoria = boton.dataset.category;
    const config = categoriasPanel[nombreCategoria];
    const productos = productosPorCategoria(nombreCategoria);

    renderProductos(
      productos,
      config?.titulo || nombreCategoria,
      false
    );

    document.querySelector(".recommendations-section")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }

  function configurarCategorias() {
    document.querySelectorAll("[data-category]").forEach(boton => {
      boton.addEventListener("click", () => seleccionarCategoria(boton));
    });
  }

  function configurarBusqueda() {
    const form = document.querySelector("#consumer-search-form");
    const input = document.querySelector("#consumer-search-input");

    form?.addEventListener("submit", event => {
      event.preventDefault();
      const termino = input.value.trim();

      if (!termino) {
        renderRecomendados();
        return;
      }

      if (typeof productosBase === "undefined") return;

      const texto = termino.toLowerCase();
      const resultados = productosBase.filter(producto =>
        producto.nombre.toLowerCase().includes(texto) ||
        producto.productor.toLowerCase().includes(texto)
      );

      document.querySelectorAll("[data-category]").forEach(item => {
        item.classList.remove("active");
      });

      renderProductos(
        resultados,
        resultados.length
          ? `Resultados para “${termino}”`
          : `Sin resultados para “${termino}”`,
        false
      );
    });
  }

  function actualizarCorazones() {
    if (!protegerPanel()) return;
    if (esVistaFavoritos) { renderFavoritos(); return; }
    const ids = leerFavoritos();
    document.querySelectorAll("[data-favorite]").forEach(boton => {
      const activo = ids.includes(Number(boton.dataset.favorite));
      boton.classList.toggle("active", activo);
      boton.setAttribute("aria-pressed", String(activo));
      boton.querySelector("span").textContent = activo ? "♥" : "♡";
      boton.setAttribute("aria-label", activo ? "Quitar producto de favoritos" : "Agregar producto a favoritos");
    });
  }
  window.addEventListener("pageshow", e => { if (e.persisted) actualizarCorazones(); });
  window.addEventListener("storage", e => { if(e.key === SESSION_KEY || e.key === claveFavoritosCuenta()) actualizarCorazones(); });

  document.addEventListener("DOMContentLoaded", () => {
    const sesion = protegerPanel();
    if (!sesion) return;

    const nombre = document.querySelector("#consumer-name");
    if (nombre) nombre.textContent = sesion.nombre || "Usuario";
    if (esVistaFavoritos) { renderFavoritos(); return; }

    renderRecomendados();
    configurarBusqueda();
    configurarCategorias();
  });
})();
