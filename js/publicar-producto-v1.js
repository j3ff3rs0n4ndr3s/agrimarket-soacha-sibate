(() => {
  const SESSION_KEY = "agrimarket_sesion";
  const PRODUCTS_KEY = "agrimarket_productos_publicados";

  const categoriasTexto = {
    frutas: "Frutas",
    verduras: "Verduras y hortalizas",
    tuberculos: "Tubérculos",
    granos: "Granos",
    otros: "Otros productos"
  };

  let sesion = null;
  let imageData = "";
  let editProduct = null;

  const params = new URLSearchParams(window.location.search);
  const editId = Number(params.get("editar")) || null;

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function leerGuardados() {
    try {
      const datos = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function guardarGuardados(productos) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(productos));
  }

  function precio(valor) {
    return new Intl.NumberFormat("es-CO").format(Number(valor) || 0);
  }

  function placeholderImagen(nombre = "Producto agrícola") {
    const texto = encodeURIComponent(nombre.slice(0, 22));
    return `data:image/svg+xml;charset=UTF-8,` +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
          <rect width="100%" height="100%" fill="#eef7ef"/>
          <path d="M450 145c-80 0-150 70-150 150s70 160 150 160 150-80 150-160-70-150-150-150Z" fill="#d8ebda"/>
          <path d="M330 375c55-100 125-150 230-165-45 65-105 110-190 128 55 0 115-18 190-60-50 105-135 145-230 150Z" fill="#2e7d32"/>
          <text x="450" y="525" text-anchor="middle" font-family="Arial" font-size="34" fill="#607d8b">${texto}</text>
        </svg>`
      );
  }

  function mostrarBanner(tipo, titulo, texto, estado = "") {
    const banner = document.querySelector("#publish-banner");
    banner.hidden = false;
    banner.className = `publish-banner ${tipo}`;
    document.querySelector("#publish-banner-title").textContent = titulo;
    document.querySelector("#publish-banner-text").textContent = texto;
    document.querySelector("#publish-banner-status").textContent = estado;
  }

  function ocultarBanner() {
    const banner = document.querySelector("#publish-banner");
    banner.hidden = true;
    banner.className = "publish-banner";
  }

  function actualizarPreview() {
    const nombre = document.querySelector("#product-name").value.trim() || "Producto";
    const categoria = document.querySelector("#product-category").value;
    const categoriaTexto = categoriasTexto[categoria] || "Categoría";
    const valor = Number(document.querySelector("#product-price").value) || 0;

    document.querySelector("#live-preview").textContent =
      `${nombre} · ${categoriaTexto} · $${precio(valor)}/kg`;
  }

  function protegerPagina() {
    sesion = leerSesion();

    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent("publicar-producto.html")}`;
      return false;
    }

    if (sesion.rol !== "productor") {
      window.location.href =
        sesion.rol === "consumidor" ? "consumidor.html" : "admin.html";
      return false;
    }

    const productor = encodeURIComponent(sesion.nombre);
    document.querySelector("#publish-profile-link").href = "perfil.html";
    document.querySelector("#publish-requests-link").href =
      "solicitudes-recibidas.html";

    return true;
  }

  function buscarProducto(id) {
    if (!id || typeof productosBase === "undefined") return null;
    return productosBase.find(producto => Number(producto.id) === Number(id)) || null;
  }

  function cargarEdicion() {
    if (!editId) return;

    const producto = buscarProducto(editId);
    if (!producto) return;

    if (
      String(producto.productor || "").trim().toLowerCase() !==
      String(sesion.nombre || "").trim().toLowerCase()
    ) {
      mostrarBanner(
        "error",
        "No fue posible editar el producto",
        "Este producto pertenece a otro productor.",
        ""
      );
      return;
    }

    editProduct = producto;
    imageData = producto.imagen || "";

    document.querySelector("#publish-title").textContent = "Publicar nuevo producto";
    document.querySelector("#product-name").value = producto.nombre || "";
    document.querySelector("#product-price").value = producto.precio || "";
    document.querySelector("#product-availability").value =
      producto.disponible ? "disponible" : "agotado";
    document.querySelector("#product-category").value = producto.categoria || "";
    document.querySelector("#product-description").value =
      producto.descripcion || "";

    const preview = document.querySelector("#photo-preview");
    if (imageData) {
      preview.src = imageData;
      preview.hidden = false;
    }

    document.querySelector("#publish-submit").textContent = "Guardar cambios";

    mostrarBanner(
      "edit",
      "Modo edición",
      "Actualiza los datos del producto seleccionado.",
      ""
    );

    actualizarPreview();
  }

  function procesarImagen(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve("");
        return;
      }

      if (!file.type.startsWith("image/")) {
        reject(new Error("El archivo seleccionado no es una imagen."));
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();

        img.onload = () => {
          const maxW = 1000;
          const maxH = 750;
          const scale = Math.min(1, maxW / img.width, maxH / img.height);
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          resolve(canvas.toDataURL("image/jpeg", 0.84));
        };

        img.onerror = () => reject(new Error("No fue posible leer la imagen."));
        img.src = reader.result;
      };

      reader.onerror = () => reject(new Error("No fue posible leer el archivo."));
      reader.readAsDataURL(file);
    });
  }

  function siguienteId(guardados) {
    const idsBase =
      typeof productosBase !== "undefined"
        ? productosBase.map(producto => Number(producto.id) || 0)
        : [24];

    const idsGuardados = guardados.map(producto => Number(producto.id) || 0);
    return Math.max(24, ...idsBase, ...idsGuardados) + 1;
  }

  function guardarProducto(datos) {
    const guardados = leerGuardados();

    if (editProduct) {
      const indice = guardados.findIndex(
        producto => Number(producto.id) === Number(editProduct.id)
      );

      const actualizado = {
        ...editProduct,
        ...datos,
        id: editProduct.id,
        fecha: Date.now()
      };

      if (indice >= 0) {
        guardados[indice] = actualizado;
      } else {
        guardados.push(actualizado);
      }

      guardarGuardados(guardados);
      return actualizado;
    }

    const nuevo = {
      id: siguienteId(guardados),
      ...datos,
      fecha: Date.now()
    };

    guardados.push(nuevo);
    guardarGuardados(guardados);
    return nuevo;
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!protegerPagina()) return;

    const photoInput = document.querySelector("#product-photo");
    const photoPreview = document.querySelector("#photo-preview");
    const fieldError = document.querySelector("#field-error");
    const submit = document.querySelector("#publish-submit");

    const abrirImagen = () => photoInput.click();

    document.querySelector("#photo-button")?.addEventListener("click", abrirImagen);
    document.querySelector("#photo-text-button")?.addEventListener("click", abrirImagen);

    photoInput?.addEventListener("change", async () => {
      const file = photoInput.files?.[0];
      if (!file) return;

      try {
        imageData = await procesarImagen(file);
        photoPreview.src = imageData;
        photoPreview.hidden = false;
        ocultarBanner();
      } catch (error) {
        mostrarBanner(
          "error",
          "No fue posible cargar la fotografía",
          error.message,
          ""
        );
      }
    });

    [
      "#product-name",
      "#product-price",
      "#product-availability",
      "#product-category",
      "#product-description"
    ].forEach(selector => {
      document.querySelector(selector)?.addEventListener("input", actualizarPreview);
      document.querySelector(selector)?.addEventListener("change", actualizarPreview);
    });

    document.querySelector("#publish-form")?.addEventListener("submit", event => {
      event.preventDefault();

      const nombre = document.querySelector("#product-name").value.trim();
      const precioValor = Number(document.querySelector("#product-price").value);
      const disponibilidad =
        document.querySelector("#product-availability").value;
      const categoria = document.querySelector("#product-category").value;
      const descripcion =
        document.querySelector("#product-description").value.trim();

      const faltan =
        !nombre ||
        !categoria ||
        !precioValor ||
        precioValor <= 0 ||
        !disponibilidad;

      if (faltan) {
        fieldError.hidden = false;

        mostrarBanner(
          "error",
          "No fue posible publicar el producto",
          "Completa nombre, categoría, precio y disponibilidad antes de continuar.",
          ""
        );

        return;
      }

      fieldError.hidden = true;

      const datos = {
        nombre,
        precio: precioValor,
        unidad: editProduct?.unidad || "kg",
        productor: sesion.nombre,
        categoria,
        disponible: disponibilidad === "disponible",
        imagen:
          imageData ||
          editProduct?.imagen ||
          placeholderImagen(nombre),
        descripcion:
          descripcion ||
          "Producto agrícola local publicado directamente por el productor."
      };

      try {
        const guardado = guardarProducto(datos);
        editProduct = guardado;

        mostrarBanner(
          "success",
          "Producto publicado correctamente",
          "La publicación ya está disponible dentro del catálogo y de la gestión de productos.",
          "Publicación guardada"
        );

        submit.textContent = "Publicación guardada";
        submit.classList.add("success");

        // Actualizar la vista previa y conservar los datos para permitir seguir editando.
        actualizarPreview();
      } catch (error) {
        mostrarBanner(
          "error",
          "No fue posible publicar el producto",
          "Ocurrió un problema al guardar la información localmente.",
          ""
        );
      }
    });

    actualizarPreview();
    cargarEdicion();
  });
})();
