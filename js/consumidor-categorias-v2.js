(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const FAVORITES_KEY = "agrimarket_favoritos";

  // Clasificación explícita de los 24 productos actuales.
  // Así no dependemos de cómo esté escrito el campo "categoria" en productos.js.
  const CATEGORIAS = {
    "Frutas": {
      titulo: "Frutas",
      ids: [19, 22, 23, 24]
    },
    "Verduras y hortalizas": {
      titulo: "Verduras y hortalizas",
      ids: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18]
    },
    "Tubérculos": {
      titulo: "Tubérculos",
      ids: [1, 2, 21]
    },
    "Granos": {
      titulo: "Granos",
      ids: [14, 20]
    },
    "Otros productos": {
      titulo: "Otros productos",
      ids: []
    }
  };

  const RECOMENDADOS = [1, 3, 5, 6];

  const IMAGENES_FIGMA = {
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
        `productor.html?productor=${encodeURIComponent(sesion.nombre)}&panel=1`;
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

  function leerFavoritos() {
    try {
      const datos = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      return Array.isArray(datos) ? datos.map(Number) : [];
    } catch {
      return [];
    }
  }

  function guardarFavoritos(ids) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  }

  function productoPorId(id) {
    if (typeof productosBase === "undefined") return null;
    return productosBase.find(producto => Number(producto.id) === Number(id)) || null;
  }

  function productoSeguro(id) {
    return productoPorId(id);
  }

  function tarjetaProducto(producto, imagenFigma = false) {
    const favoritos = leerFavoritos();
    const favorito = favoritos.includes(Number(producto.id));

    const imagen =
      imagenFigma && IMAGENES_FIGMA[producto.id]
        ? IMAGENES_FIGMA[producto.id]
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
      boton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const id = Number(boton.dataset.favorite);
        const favoritos = leerFavoritos();
        const posicion = favoritos.indexOf(id);

        if (posicion >= 0) favoritos.splice(posicion, 1);
        else favoritos.push(id);

        guardarFavoritos(favoritos);

        const activo = favoritos.includes(id);
        boton.classList.toggle("active", activo);
        boton.querySelector("span").textContent = activo ? "♥" : "♡";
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
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.hidden = false;

    grid.innerHTML = productos
      .map(producto => tarjetaProducto(producto, usarImagenesFigma))
      .join("");

    enlazarFavoritos();
  }

  function mostrarRecomendados() {
    const productos = RECOMENDADOS
      .map(productoSeguro)
      .filter(Boolean);

    renderProductos(productos, "Productos recomendados", true);
  }

  function seleccionarCategoria(nombre, boton) {
    const config = CATEGORIAS[nombre];
    if (!config) return;

    document.querySelectorAll("[data-category]").forEach(item => {
      item.classList.toggle("active", item === boton);
    });

    const productos = config.ids
      .map(productoSeguro)
      .filter(Boolean);

    renderProductos(productos, config.titulo, false);
  }

  function configurarCategorias() {
    document.querySelectorAll("[data-category]").forEach(boton => {
      boton.addEventListener("click", event => {
        // Impide cualquier navegación accidental o comportamiento heredado.
        event.preventDefault();
        event.stopPropagation();

        seleccionarCategoria(boton.dataset.category, boton);
      });
    });
  }

  function configurarBusqueda() {
    const form = document.querySelector("#consumer-search-form");
    const input = document.querySelector("#consumer-search-input");

    form?.addEventListener("submit", event => {
      event.preventDefault();

      const termino = input.value.trim();

      if (!termino) {
        mostrarRecomendados();
        return;
      }

      if (typeof productosBase === "undefined") return;

      const texto = termino.toLowerCase();

      const resultados = productosBase.filter(producto =>
        producto.nombre.toLowerCase().includes(texto) ||
        String(producto.productor || "").toLowerCase().includes(texto)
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

  document.addEventListener("DOMContentLoaded", () => {
    const sesion = protegerPanel();
    if (!sesion) return;

    const nombre = document.querySelector("#consumer-name");
    if (nombre) nombre.textContent = sesion.nombre || "Usuario";

    mostrarRecomendados();
    configurarCategorias();
    configurarBusqueda();
  });
})();
