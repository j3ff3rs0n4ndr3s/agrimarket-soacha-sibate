(() => {
  const SOLICITUDES_KEY = "agrimarket_solicitudes";
  const SESSION_KEY = "agrimarket_sesion";

  const categoriasNombre = {
    frutas: "Frutas",
    verduras: "Verduras y hortalizas",
    tuberculos: "Tubérculos",
    granos: "Granos",
    otros: "Otros productos"
  };

  const productores = {
    "Martha Rojas": {
      nombreCompleto: "Marta Lucía Rojas",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "f",
      foto: "../assets/img/productores/martha-rojas.webp"
    },
    "Jorge Ramírez": {
      nombreCompleto: "Jorge Ramírez",
      ubicacion: "Soacha, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/jorge-ramirez.webp"
    },
    "Carlos Méndez": {
      nombreCompleto: "Carlos Méndez",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/carlos-mendez.webp"
    },
    "Sandra Ruiz": {
      nombreCompleto: "Sandra Ruiz",
      ubicacion: "Soacha, Cundinamarca",
      genero: "f",
      foto: "../assets/img/productores/sandra-ruiz.webp"
    },
    "Ana Torres": {
      nombreCompleto: "Ana Torres",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "f",
      foto: "../assets/img/productores/ana-torres.webp"
    },
    "Luis Pérez": {
      nombreCompleto: "Luis Pérez",
      ubicacion: "Soacha, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/luis-perez.webp"
    },
    "Diana Vargas": {
      nombreCompleto: "Diana Vargas",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "f",
      foto: "../assets/img/productores/diana-vargas.webp"
    },
    "Pedro Cárdenas": {
      nombreCompleto: "Pedro Cárdenas",
      ubicacion: "Soacha, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/pedro-cardenas.webp"
    },
    "Gloria Sánchez": {
      nombreCompleto: "Gloria Sánchez",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "f",
      foto: "../assets/img/productores/gloria-sanchez.webp"
    },
    "Hernando López": {
      nombreCompleto: "Hernando López",
      ubicacion: "Soacha, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/hernando-lopez.webp"
    },
    "Óscar Medina": {
      nombreCompleto: "Óscar Medina",
      ubicacion: "Sibaté, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/oscar-medina.webp"
    }
  };

  const params = new URLSearchParams(window.location.search);
  const productId = Number(params.get("producto"));
  let cantidad = Math.max(1, Number(params.get("cantidad")) || 1);
  let producto = null;
  let sesion = null;

  function precio(valor) {
    return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
  }

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function leerSolicitudes() {
    try {
      const datos = JSON.parse(localStorage.getItem(SOLICITUDES_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function mostrarError(texto) {
    const error = document.querySelector("#request-error");
    if (!error) return;
    error.hidden = false;
    error.textContent = texto;
  }

  function productorActual() {
    return productores[producto.productor] || {
      nombreCompleto: producto.productor,
      ubicacion: "Soacha–Sibaté, Cundinamarca",
      genero: "m",
      foto: "../assets/img/productores/perfil-generico.webp"
    };
  }

  function actualizarResumen() {
    document.querySelector("#request-quantity").textContent = cantidad;
    document.querySelector("#request-total-summary").textContent =
      `${producto.nombre} · ${cantidad} ${producto.unidad} · Total estimado: $${precio(producto.precio * cantidad)}`;
  }

  function cargarPantalla() {
    if (typeof productosBase === "undefined") {
      mostrarError("No fue posible cargar los productos.");
      return false;
    }

    producto = productosBase.find(item => Number(item.id) === productId) || null;

    if (!producto) {
      window.location.href = "catalogo.html";
      return false;
    }

    sesion = leerSesion();

    if (!sesion) {
      const next = `solicitud-compra.html?producto=${producto.id}&cantidad=${cantidad}`;
      window.location.href = `login.html?next=${encodeURIComponent(next)}`;
      return false;
    }

    if (sesion.rol !== "consumidor") {
      window.location.href = `producto.html?producto=${producto.id}`;
      return false;
    }

    if (!producto.disponible) {
      window.location.href = `producto.html?producto=${producto.id}`;
      return false;
    }

    const productor = productorActual();
    const categoria = categoriasNombre[producto.categoria] || "Otros productos";
    const esProductora = productor.genero === "f";
    const primerNombre = productor.nombreCompleto.split(" ")[0];

    document.title = `Solicitar ${producto.nombre} | AgriMarket`;

    const imagen = document.querySelector("#request-product-image");
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;

    document.querySelector("#request-product-name").textContent = producto.nombre;
    document.querySelector("#request-product-price").textContent =
      `$${precio(producto.precio)}/${producto.unidad}`;
    document.querySelector("#request-product-meta").textContent =
      `${categoria} · ${producto.disponible ? "Disponible" : "Agotado"}`;

    const avatar = document.querySelector("#request-producer-avatar");
    avatar.src = productor.foto;
    avatar.alt = productor.nombreCompleto;

    document.querySelector("#request-producer-name").textContent = productor.nombreCompleto;
    document.querySelector("#request-producer-role").textContent =
      esProductora ? "Productora agrícola" : "Productor agrícola";
    document.querySelector("#request-producer-location").textContent = productor.ubicacion;
    document.querySelector("#request-producer-badge").textContent =
      esProductora ? "Productora Local" : "Productor Local";
    document.querySelector("#request-producer-label").textContent =
      esProductora ? "la productora" : "el productor";
    document.querySelector("#request-unit").textContent = producto.unidad;

    document.querySelector("#request-producer-profile").href =
      `productor.html?productor=${encodeURIComponent(producto.productor)}`;

    const mensaje = document.querySelector("#request-message");
    mensaje.placeholder =
      `Hola ${primerNombre}, me interesa este producto. ¿Está disponible para esta semana?`;

    actualizarResumen();
    return true;
  }

  function guardarSolicitud() {
    const solicitudes = leerSolicitudes();
    const mensaje = document.querySelector("#request-message").value.trim();

    const nuevaSolicitud = {
      id: Date.now(),
      productoId: producto.id,
      producto: producto.nombre,
      productor: producto.productor,
      cantidad,
      unidad: producto.unidad,
      precioUnitario: producto.precio,
      totalEstimado: producto.precio * cantidad,
      mensaje,
      estado: "Pendiente",
      comprador: sesion.nombre,
      compradorEmail: sesion.email || "",
      compradorId: sesion.id || "",
      fecha: new Date().toISOString()
    };

    solicitudes.unshift(nuevaSolicitud);
    localStorage.setItem(SOLICITUDES_KEY, JSON.stringify(solicitudes));
    localStorage.setItem("agrimarket_ultima_solicitud", JSON.stringify(nuevaSolicitud));

    return nuevaSolicitud;
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!cargarPantalla()) return;

    document.querySelector("#request-minus")?.addEventListener("click", () => {
      if (cantidad > 1) cantidad--;
      actualizarResumen();
    });

    document.querySelector("#request-plus")?.addEventListener("click", () => {
      cantidad++;
      actualizarResumen();
    });

    document.querySelector("#request-cancel")?.addEventListener("click", () => {
      window.location.href = `producto.html?producto=${producto.id}`;
    });

    document.querySelector("#purchase-request-form")?.addEventListener("submit", event => {
      event.preventDefault();

      const error = document.querySelector("#request-error");
      if (error) error.hidden = true;

      if (!producto || !sesion || sesion.rol !== "consumidor") {
        mostrarError("No fue posible enviar la solicitud.");
        return;
      }

      guardarSolicitud();

      // Temporalmente va a Mis solicitudes.
      // La siguiente pantalla del Figma será "8 — Confirmación de solicitud"
      // y sustituirá esta redirección.
      window.location.href = "confirmacion-solicitud.html";
    });
  });
})();
