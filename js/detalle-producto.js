const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("producto") || 1);

const productoSeleccionado =
  typeof productosBase !== "undefined"
    ? productosBase.find(producto => Number(producto.id) === productId) || null
    : null;

const descripciones = {
  1: "Papa criolla fresca, cosechada localmente en Soacha y Sibaté. Ideal para preparaciones tradicionales y compra directa al productor.",
  2: "Papa pastusa seleccionada, ideal para sopas, purés y preparaciones caseras. Producto agrícola ofrecido directamente por productores locales.",
  3: "Tomate chonto fresco y seleccionado, ideal para ensaladas, guisos y preparaciones tradicionales.",
  4: "Tomate cherry fresco, de sabor suave y excelente para ensaladas y preparaciones rápidas.",
  5: "Zanahoria fresca y crocante, cultivada por productores de la región.",
  6: "Lechuga crespa fresca, ideal para ensaladas y preparaciones saludables.",
  7: "Lechuga batavia fresca, seleccionada y lista para consumo.",
  8: "Cebolla larga fresca, ideal para sopas, guisos y preparaciones tradicionales colombianas.",
  9: "Cebolla cabezona seleccionada, fresca y disponible directamente del productor.",
  10: "Cilantro fresco en manojo, ideal para aromatizar sopas, guisos y ensaladas.",
  11: "Espinaca fresca en manojo, cultivada localmente y lista para preparaciones saludables.",
  12: "Pepino cohombro fresco, ideal para ensaladas y preparaciones frías.",
  13: "Habichuela fresca y seleccionada, cosechada para venta directa.",
  14: "Arveja verde fresca, ideal para sopas, arroces y preparaciones tradicionales.",
  15: "Pimentón rojo fresco y carnoso, ideal para ensaladas, guisos y salteados.",
  16: "Remolacha fresca, de color intenso y excelente para ensaladas y jugos.",
  17: "Repollo fresco y compacto, ideal para ensaladas y preparaciones cocidas.",
  18: "Rábano fresco en manojo, crocante y de sabor característico.",
  19: "Aguacate fresco seleccionado, ideal para acompañar comidas y ensaladas.",
  20: "Maíz tierno fresco, ideal para sopas, asados y preparaciones tradicionales.",
  21: "Yuca fresca seleccionada, ideal para cocinar, freír o acompañar platos típicos.",
  22: "Plátano fresco, ideal para preparaciones dulces o saladas.",
  23: "Fresa fresca seleccionada, ideal para consumo directo, postres y jugos.",
  24: "Mora fresca de la región, ideal para jugos, postres y preparaciones caseras."
};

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

let cantidad = 1;

function precioColombiano(valor) {
  return new Intl.NumberFormat("es-CO").format(valor);
}

function solicitudesGuardadas() {
  try {
    return JSON.parse(localStorage.getItem("agrimarket_solicitudes") || "[]");
  } catch {
    return [];
  }
}

function guardarSolicitud(producto, cantidadSolicitada) {
  const solicitudes = solicitudesGuardadas();
  const nuevaSolicitud = {
    id: Date.now(),
    productoId: producto.id,
    producto: producto.nombre,
    productor: producto.productor,
    cantidad: cantidadSolicitada,
    unidad: producto.unidad,
    precioUnitario: producto.precio,
    totalEstimado: producto.precio * cantidadSolicitada,
    estado: "Pendiente",
    comprador: localStorage.getItem("agrimarket_usuario_nombre") || "Comprador local",
    compradorEmail: (() => {
      try {
        return JSON.parse(localStorage.getItem("agrimarket_sesion") || "null")?.email || "";
      } catch {
        return "";
      }
    })(),
    compradorId: (() => {
      try {
        return JSON.parse(localStorage.getItem("agrimarket_sesion") || "null")?.id || "";
      } catch {
        return "";
      }
    })(),
    fecha: new Date().toISOString()
  };

  solicitudes.unshift(nuevaSolicitud);
  localStorage.setItem("agrimarket_solicitudes", JSON.stringify(solicitudes));
  return nuevaSolicitud;
}

const galeriasProducto = {
  1: {
    principal: "../assets/img/detalle/papa-principal.jpg",
    principalAlt: "Papa criolla",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/papa-criolla-cosecha.png",
        alt: "Papa criolla recién cosechada en el cultivo"
      },
      {
        imagen: "../assets/img/detalle/papa-criolla-canasta.png",
        alt: "Papa criolla presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/papa-criolla-abierta.png",
        alt: "Papa criolla abierta mostrando su interior amarillo"
      }
    ]
  },
  2: {
    principal: null,
    principalAlt: "Papa pastusa",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/papa-pastusa-cosecha.webp",
        alt: "Papa pastusa recién cosechada junto a la planta"
      },
      {
        imagen: "../assets/img/detalle/papa-pastusa-canasta.webp",
        alt: "Papa pastusa presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/papa-pastusa-abierta.webp",
        alt: "Papa pastusa abierta mostrando su interior"
      }
    ]
  },
  3: {
    principal: "../assets/img/detalle/tomate-chonto-cosecha.webp",
    principalAlt: "Tomate chonto en cultivo",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/tomate-chonto-cosecha.webp",
        alt: "Tomate chonto maduro en la planta"
      },
      {
        imagen: "../assets/img/detalle/tomate-chonto-canasta.webp",
        alt: "Tomate chonto presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/tomate-chonto-cortado.webp",
        alt: "Tomate chonto cortado mostrando su interior"
      }
    ]
  },
  4: {
    principal: "../assets/img/detalle/tomate-cherry-cosecha.webp",
    principalAlt: "Tomate cherry en cultivo",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/tomate-cherry-cosecha.webp",
        alt: "Tomate cherry maduro en la planta"
      },
      {
        imagen: "../assets/img/detalle/tomate-cherry-canasta.webp",
        alt: "Tomate cherry presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/tomate-cherry-cortado.webp",
        alt: "Tomate cherry cortado mostrando su interior"
      }
    ]
  },
  5: {
    principal: "../assets/img/detalle/zanahoria-cosecha.webp",
    principalAlt: "Zanahoria fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/zanahoria-cosecha.webp",
        alt: "Zanahorias frescas recién cosechadas"
      },
      {
        imagen: "../assets/img/detalle/zanahoria-canasta.webp",
        alt: "Zanahorias presentadas en caja de madera"
      },
      {
        imagen: "../assets/img/detalle/zanahoria-detalle.webp",
        alt: "Detalle de zanahorias frescas con sus hojas"
      }
    ]
  },
  6: {
    principal: "../assets/img/detalle/lechuga-crespa-cosecha.webp",
    principalAlt: "Lechuga crespa fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/lechuga-crespa-cosecha.webp",
        alt: "Lechuga crespa fresca en cultivo"
      },
      {
        imagen: "../assets/img/detalle/lechuga-crespa-canasta.webp",
        alt: "Lechuga crespa presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/lechuga-crespa-detalle.webp",
        alt: "Detalle de las hojas frescas de lechuga crespa"
      }
    ]
  },
  7: {
    principal: "../assets/img/detalle/lechuga-batavia-cosecha.webp",
    principalAlt: "Lechuga batavia fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/lechuga-batavia-cosecha.webp",
        alt: "Lechuga batavia fresca en cultivo"
      },
      {
        imagen: "../assets/img/detalle/lechuga-batavia-canasta.webp",
        alt: "Lechuga batavia presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/lechuga-batavia-detalle.webp",
        alt: "Detalle de las hojas frescas de lechuga batavia"
      }
    ]
  },
  8: {
    principal: "../assets/img/detalle/cebolla-larga-cosecha.webp",
    principalAlt: "Cebolla larga fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/cebolla-larga-cosecha.webp",
        alt: "Cebolla larga recién cosechada en el campo"
      },
      {
        imagen: "../assets/img/detalle/cebolla-larga-canasta.webp",
        alt: "Cebolla larga presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/cebolla-larga-detalle.webp",
        alt: "Detalle de cebolla larga fresca"
      }
    ]
  },
  9: {
    principal: "../assets/img/detalle/cebolla-cabezona-cosecha.webp",
    principalAlt: "Cebolla cabezona fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/cebolla-cabezona-cosecha.webp",
        alt: "Cebolla cabezona recién cosechada"
      },
      {
        imagen: "../assets/img/detalle/cebolla-cabezona-canasta.webp",
        alt: "Cebolla cabezona presentada para mercado"
      },
      {
        imagen: "../assets/img/detalle/cebolla-cabezona-detalle.webp",
        alt: "Cebolla cabezona cortada mostrando sus capas"
      }
    ]
  },
  10: {
    principal: "../assets/img/detalle/cilantro-cosecha.webp",
    principalAlt: "Cilantro fresco en cultivo",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/cilantro-cosecha.webp",
        alt: "Cilantro fresco creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/cilantro-canasta.webp",
        alt: "Cilantro fresco presentado para mercado"
      },
      {
        imagen: "../assets/img/detalle/cilantro-detalle.webp",
        alt: "Detalle de hojas y tallos frescos de cilantro"
      }
    ]
  },
  11: {
    principal: "../assets/img/detalle/espinaca-principal.webp",
    principalAlt: "Espinaca fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/espinaca-cosecha.webp",
        alt: "Espinaca fresca creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/espinaca-canasta.webp",
        alt: "Espinaca fresca presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/espinaca-detalle.webp",
        alt: "Detalle de hojas frescas de espinaca"
      }
    ]
  },
  12: {
    principal: "../assets/img/detalle/pepino-cohombro-cosecha.webp",
    principalAlt: "Pepino cohombro fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/pepino-cohombro-cosecha.webp",
        alt: "Pepino cohombro creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/pepino-cohombro-canasta.webp",
        alt: "Pepino cohombro presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/pepino-cohombro-detalle.webp",
        alt: "Pepino cohombro cortado mostrando su interior"
      }
    ]
  },
  13: {
    principal: "../assets/img/detalle/habichuela-cosecha.webp",
    principalAlt: "Habichuela fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/habichuela-cosecha.webp",
        alt: "Habichuela fresca creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/habichuela-canasta.webp",
        alt: "Habichuela fresca presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/habichuela-detalle.webp",
        alt: "Detalle de habichuela fresca cortada"
      }
    ]
  },
  14: {
    principal: "../assets/img/detalle/arveja-verde-cosecha.webp",
    principalAlt: "Arveja verde fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/arveja-verde-cosecha.webp",
        alt: "Arveja verde creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/arveja-verde-canasta.webp",
        alt: "Arveja verde presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/arveja-verde-detalle.webp",
        alt: "Vaina de arveja verde abierta mostrando los granos"
      }
    ]
  },
  15: {
    principal: "../assets/img/detalle/pimenton-rojo-cosecha.webp",
    principalAlt: "Pimentón rojo fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/pimenton-rojo-cosecha.webp",
        alt: "Pimentón rojo creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/pimenton-rojo-canasta.webp",
        alt: "Pimentón rojo presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/pimenton-rojo-detalle.webp",
        alt: "Pimentón rojo cortado mostrando su interior"
      }
    ]
  },
  16: {
    principal: "../assets/img/detalle/remolacha-cosecha.webp",
    principalAlt: "Remolacha fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/remolacha-cosecha.webp",
        alt: "Remolacha recién cosechada en el campo"
      },
      {
        imagen: "../assets/img/detalle/remolacha-canasta.webp",
        alt: "Remolacha presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/remolacha-detalle.webp",
        alt: "Detalle de remolachas frescas recién cosechadas"
      }
    ]
  },
  17: {
    principal: "../assets/img/detalle/repollo-cosecha.webp",
    principalAlt: "Repollo fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/repollo-cosecha.webp",
        alt: "Repollo fresco creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/repollo-canasta.webp",
        alt: "Repollo fresco presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/repollo-detalle.webp",
        alt: "Repollo cortado mostrando sus capas interiores"
      }
    ]
  },
  18: {
    principal: "../assets/img/detalle/rabano-cosecha.webp",
    principalAlt: "Rábano fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/rabano-cosecha.webp",
        alt: "Rábano fresco creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/rabano-canasta.webp",
        alt: "Rábano fresco presentado en canasta"
      },
      {
        imagen: "../assets/img/detalle/rabano-detalle.webp",
        alt: "Rábano cortado mostrando su interior blanco"
      }
    ]
  },
  19: {
    principal: "../assets/img/detalle/aguacate-cosecha.webp",
    principalAlt: "Aguacate fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/aguacate-cosecha.webp",
        alt: "Aguacate creciendo en el árbol"
      },
      {
        imagen: "../assets/img/detalle/aguacate-canasta.webp",
        alt: "Aguacates frescos presentados en canasta"
      },
      {
        imagen: "../assets/img/detalle/aguacate-detalle.webp",
        alt: "Aguacate abierto mostrando pulpa y semilla"
      }
    ]
  },
  20: {
    principal: "../assets/img/detalle/maiz-tierno-cosecha.webp",
    principalAlt: "Maíz tierno fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/maiz-tierno-cosecha.webp",
        alt: "Maíz tierno creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/maiz-tierno-canasta.webp",
        alt: "Mazorca de maíz tierno presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/maiz-tierno-detalle.webp",
        alt: "Detalle de los granos de maíz tierno"
      }
    ]
  },
  21: {
    principal: "../assets/img/detalle/yuca-cosecha.webp",
    principalAlt: "Yuca fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/yuca-cosecha.webp",
        alt: "Yuca recién cosechada en cultivo"
      },
      {
        imagen: "../assets/img/detalle/yuca-canasta.webp",
        alt: "Yuca fresca presentada en canasta"
      },
      {
        imagen: "../assets/img/detalle/yuca-detalle.webp",
        alt: "Yuca cortada mostrando su interior blanco"
      }
    ]
  },
  22: {
    principal: "../assets/img/detalle/platano-cosecha.webp",
    principalAlt: "Plátano fresco",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/platano-cosecha.webp",
        alt: "Plátano creciendo en la planta"
      },
      {
        imagen: "../assets/img/detalle/platano-canasta.webp",
        alt: "Plátanos frescos presentados en canasta"
      },
      {
        imagen: "../assets/img/detalle/platano-detalle.webp",
        alt: "Plátano abierto y cortado mostrando su interior"
      }
    ]
  },
  23: {
    principal: "../assets/img/detalle/fresa-cosecha.webp",
    principalAlt: "Fresa fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/fresa-cosecha.webp",
        alt: "Fresas creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/fresa-canasta.webp",
        alt: "Fresas frescas presentadas en canasta"
      },
      {
        imagen: "../assets/img/detalle/fresa-detalle.webp",
        alt: "Fresa cortada mostrando su interior"
      }
    ]
  },
  24: {
    principal: "../assets/img/detalle/mora-cosecha.webp",
    principalAlt: "Mora fresca",
    miniaturas: [
      {
        imagen: "../assets/img/detalle/mora-cosecha.webp",
        alt: "Moras creciendo en cultivo"
      },
      {
        imagen: "../assets/img/detalle/mora-canasta.webp",
        alt: "Moras frescas presentadas en canasta"
      },
      {
        imagen: "../assets/img/detalle/mora-detalle.webp",
        alt: "Detalle de moras frescas mostrando su textura"
      }
    ]
  }
};

function configurarGaleria(producto) {
  const mainImage = document.querySelector("#main-product-image");
  const thumbnails = [...document.querySelectorAll(".thumb")];
  const galeria = galeriasProducto[producto.id];
  const items = galeria ? galeria.miniaturas : (producto.imagen ? [
    { imagen: producto.imagen, alt: producto.nombre }
  ] : []);
  // Usar la primera fotografía de la galería, no la miniatura del catálogo.
  const inicial = items[0];
  mainImage.src = inicial?.imagen || galeria?.principal || producto.imagen || "";
  mainImage.alt = inicial?.alt || galeria?.principalAlt || producto.nombre;

  thumbnails.forEach((thumb, index) => {
    const item = items[index];
    const img = thumb.querySelector("img");
    if (!item || !img) {
      thumb.remove();
      return;
    }
    thumb.dataset.image = item.imagen;
    thumb.setAttribute("aria-label", `Ver ${item.alt}`);
    img.src = item.imagen;
    img.alt = item.alt;
    thumb.classList.toggle("active", mainImage.getAttribute("src") === item.imagen);
    thumb.addEventListener("click", () => {
      thumbnails.forEach(other => other.classList.remove("active"));
      thumb.classList.add("active");
      mainImage.src = item.imagen;
      mainImage.alt = item.alt;
    });
  });
}

function cargarDetalle() {
  if (!productoSeleccionado) return;

  const producto = productoSeleccionado;
  const categoria = categoriasNombre[producto.categoria] || "Otros productos";
  const productor = productores[producto.productor] || {
    nombreCompleto: producto.productor,
    ubicacion: "Soacha–Sibaté, Cundinamarca"
  };

  document.title = `${producto.nombre} | AgriMarket`;

  document.querySelector("#breadcrumb-category").textContent = categoria;
  document.querySelector("#breadcrumb-product").textContent = producto.nombre;
  document.querySelector("#detail-product-name").textContent = producto.nombre;
  document.querySelector("#detail-product-price").textContent =
    `$${precioColombiano(producto.precio)}/${producto.unidad}`;
  document.querySelector("#detail-product-category").textContent = categoria;
  document.querySelector("#detail-product-description").textContent =
    String(producto.descripcion || "").trim() || descripciones[producto.id] || "Producto agrícola local publicado directamente por el productor.";

  const badge = document.querySelector("#availability-badge");
  badge.textContent = producto.disponible ? "Disponible" : "Agotado";
  badge.classList.toggle("is-unavailable", !producto.disponible);

  document.querySelector("#producer-name").textContent = productor.nombreCompleto;
  document.querySelector("#producer-location").textContent = productor.ubicacion;

  const producerAvatar = document.querySelector("#producer-avatar");
  producerAvatar.src = productor.foto || "../assets/img/productores/perfil-generico.webp";
  producerAvatar.alt = productor.nombreCompleto;

  const esProductora = productor.genero === "f";
  const producerRole =
    document.querySelector("#producer-role") || document.querySelector(".producer-copy p");
  const producerLocalBadge =
    document.querySelector("#producer-local-badge") || document.querySelector(".local-producer-badge");

  if (producerRole) {
    producerRole.textContent = esProductora ? "Productora agrícola" : "Productor agrícola";
  }

  if (producerLocalBadge) {
    producerLocalBadge.innerHTML =
      esProductora ? "🌳&nbsp; Productora Local" : "🌳&nbsp; Productor Local";
  }

  document.querySelector("#producer-profile-link").href =
    `productor.html?productor=${encodeURIComponent(producto.productor)}`;

  document.querySelector("#quantity-unit-label").textContent = producto.unidad;
  const agotado = !producto.disponible;
  const botonCompra = document.querySelector("#request-purchase");
  botonCompra.disabled = agotado;
  botonCompra.textContent = agotado ? "Producto agotado" : "Solicitar compra";
  document.querySelector("#decrease-quantity").disabled = agotado;
  document.querySelector("#increase-quantity").disabled = agotado;

  configurarGaleria(producto);
}

function actualizarCantidad() {
  document.querySelector("#quantity-value").textContent = cantidad;
}

document.addEventListener("DOMContentLoaded", () => {
  if (!productoSeleccionado) {
    window.location.replace("catalogo.html");
    return;
  }
  cargarDetalle();
  actualizarCantidad();

  document.querySelector("#decrease-quantity")?.addEventListener("click", () => {
    if (cantidad > 1) cantidad--;
    actualizarCantidad();
  });

  document.querySelector("#increase-quantity")?.addEventListener("click", () => {
    cantidad++;
    actualizarCantidad();
  });

  document.querySelector("#request-purchase")?.addEventListener("click", () => {
    if (!productoSeleccionado || !productoSeleccionado.disponible) return;

    let sesion = null;
    try {
      sesion = JSON.parse(localStorage.getItem("agrimarket_sesion") || "null");
    } catch {
      sesion = null;
    }

    const destinoSolicitud =
      `solicitud-compra.html?producto=${productoSeleccionado.id}&cantidad=${cantidad}`;

    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent(destinoSolicitud)}`;
      return;
    }

    const feedback = document.querySelector("#purchase-feedback");

    if (sesion.rol !== "consumidor") {
      feedback.hidden = false;
      feedback.textContent =
        "Para realizar una solicitud debes iniciar sesión con una cuenta de consumidor.";
      return;
    }

    window.location.href = destinoSolicitud;
  });
});
