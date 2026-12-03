(() => {
  const USERS_KEY = "agrimarket_usuarios";
  const SESSION_KEY = "agrimarket_sesion";
  const NAME_KEY = "agrimarket_usuario_nombre";
  const ROLE_KEY = "agrimarket_usuario_rol";
  const PRODUCTS_KEY = "agrimarket_productos_publicados";
  const REQUESTS_KEY = "agrimarket_solicitudes";

  let sesion = null;
  let usuario = null;

  function leerJSON(clave, fallback) {
    try {
      const dato = JSON.parse(localStorage.getItem(clave) || "null");
      return dato ?? fallback;
    } catch {
      return fallback;
    }
  }

  function guardarJSON(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  }

  function normalizar(texto) {
    return String(texto || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function iniciales(nombre) {
    const partes = String(nombre || "Usuario")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (!partes.length) return "U";

    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }

    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  function leerUsuarios() {
    const datos = leerJSON(USERS_KEY, []);
    return Array.isArray(datos) ? datos : [];
  }

  function buscarUsuarioSesion() {
    const usuarios = leerUsuarios();

    return usuarios.find(item =>
      (sesion.id && String(item.id) === String(sesion.id)) ||
      normalizar(item.email) === normalizar(sesion.email)
    ) || null;
  }

  function protegerPagina() {
    sesion = leerJSON(SESSION_KEY, null);

    if (!sesion) {
      window.location.href =
        `login.html?next=${encodeURIComponent("perfil.html")}`;
      return false;
    }

    if (sesion.rol === "administrador") {
      window.location.href = "admin.html";
      return false;
    }

    usuario = buscarUsuarioSesion();

    // Compatibilidad con sesiones existentes: si no se encuentra el registro,
    // se usa la propia sesión y se crea el registro al guardar.
    if (!usuario) {
      usuario = {
        id: sesion.id || `usr-${Date.now()}`,
        nombre: sesion.nombre || "",
        email: sesion.email || "",
        telefono: sesion.telefono || "",
        municipio: sesion.municipio || "Soacha",
        rol: sesion.rol || "consumidor",
        password: "",
        extra: ""
      };
    }

    return true;
  }

  function configurarNavegacion() {
    const nav = document.querySelector("#profile-nav");
    const brand = document.querySelector("#profile-brand-link");

    if (sesion.rol === "productor") {
      brand.href = "productor-inicio.html";
      nav.innerHTML = `
        <a href="productor-inicio.html">Inicio</a>
        <a href="mis-productos.html">Mis productos</a>
        <a href="solicitudes-recibidas.html">Solicitudes</a>
        <a class="active" href="perfil.html">Perfil</a>
      `;
    } else {
      brand.href = "consumidor.html";
      nav.innerHTML = `
        <a href="consumidor.html">Inicio</a>
        <a href="catalogo.html">Productos</a>
        <a href="catalogo.html#categorias">Categorías</a>
        <a href="solicitudes.html">Mis solicitudes</a>
        <a class="active" href="perfil.html">Perfil</a>
      `;
    }
  }

  function textoRol() {
    if (sesion.rol === "productor") return "Productor";
    return "Consumidor";
  }

  function cargarDatos() {
    const nombre = usuario.nombre || sesion.nombre || "";
    const email = usuario.email || sesion.email || "";
    const telefono = usuario.telefono || sesion.telefono || "";
    const municipio = usuario.municipio || sesion.municipio || "Soacha";
    const extra =
      usuario.extra ||
      usuario.actividad ||
      usuario.preferencias ||
      "";

    document.querySelector("#profile-avatar").textContent = iniciales(nombre);
    document.querySelector("#profile-display-name").textContent = nombre || "Usuario";

    if (sesion.rol === "productor") {
      document.querySelector("#profile-role-description").textContent =
        "Productor agrícola";
      document.querySelector("#profile-role-badge").textContent =
        "Productor";
      document.querySelector("#profile-extra-label").textContent =
        "Actividad / producción";
      document.querySelector("#profile-extra").placeholder =
        "Ej. Cultivo de frutas y hortalizas";
    } else {
      document.querySelector("#profile-role-description").textContent =
        "Consumidor local";
      document.querySelector("#profile-role-badge").textContent =
        "Consumidor";
      document.querySelector("#profile-extra-label").textContent =
        "Preferencias de compra";
      document.querySelector("#profile-extra").placeholder =
        "Ej. Productos agrícolas locales";
    }

    document.querySelector("#profile-name").value = nombre;
    document.querySelector("#profile-email").value = email;
    document.querySelector("#profile-phone").value = telefono;

    const citySelect = document.querySelector("#profile-city");
    citySelect.value = String(municipio).includes("Sibaté") ? "Sibaté" : "Soacha";

    document.querySelector("#profile-role").value = textoRol();
    document.querySelector("#profile-extra").value = extra;
  }

  function mostrarError(texto) {
    const error = document.querySelector("#profile-error");
    error.hidden = false;
    error.textContent = texto;
  }

  function ocultarError() {
    const error = document.querySelector("#profile-error");
    error.hidden = true;
    error.textContent = "";
  }

  function mostrarExito() {
    const success = document.querySelector("#profile-success");
    success.hidden = false;

    clearTimeout(mostrarExito.timer);
    mostrarExito.timer = setTimeout(() => {
      success.hidden = true;
    }, 3500);
  }

  function actualizarReferenciasProductor(nombreAnterior, nombreNuevo) {
    if (
      sesion.rol !== "productor" ||
      normalizar(nombreAnterior) === normalizar(nombreNuevo)
    ) {
      return;
    }

    const productos = leerJSON(PRODUCTS_KEY, []);
    if (Array.isArray(productos)) {
      const actualizados = productos.map(producto => {
        if (normalizar(producto.productor) === normalizar(nombreAnterior)) {
          return {
            ...producto,
            productor: nombreNuevo
          };
        }
        return producto;
      });

      guardarJSON(PRODUCTS_KEY, actualizados);
    }

    const solicitudes = leerJSON(REQUESTS_KEY, []);
    if (Array.isArray(solicitudes)) {
      const actualizadas = solicitudes.map(solicitud => {
        if (normalizar(solicitud.productor) === normalizar(nombreAnterior)) {
          return {
            ...solicitud,
            productor: nombreNuevo
          };
        }
        return solicitud;
      });

      guardarJSON(REQUESTS_KEY, actualizadas);
    }
  }

  function guardarPerfil() {
    ocultarError();

    const nombre = document.querySelector("#profile-name").value
      .trim()
      .replace(/\s+/g, " ");
    const email = document.querySelector("#profile-email").value
      .trim()
      .toLowerCase();
    const telefono = document.querySelector("#profile-phone").value.trim();
    const municipio = document.querySelector("#profile-city").value;
    const extra = document.querySelector("#profile-extra").value.trim();

    if (nombre.length < 3) {
      mostrarError("Escribe un nombre válido.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      mostrarError("Escribe un correo electrónico válido.");
      return false;
    }

    if (telefono && telefono.replace(/\D/g, "").length < 7) {
      mostrarError("Escribe un teléfono válido o déjalo vacío.");
      return false;
    }

    const usuarios = leerUsuarios();

    const correoOcupado = usuarios.some(item =>
      normalizar(item.email) === normalizar(email) &&
      String(item.id) !== String(usuario.id)
    );

    if (correoOcupado) {
      mostrarError("Ese correo ya pertenece a otra cuenta.");
      return false;
    }

    const nombreAnterior = usuario.nombre || sesion.nombre || "";

    const actualizado = {
      ...usuario,
      nombre,
      email,
      telefono,
      municipio,
      extra,
      rol: sesion.rol,
      actualizadoEn: new Date().toISOString()
    };

    const indice = usuarios.findIndex(item =>
      String(item.id) === String(usuario.id) ||
      normalizar(item.email) === normalizar(usuario.email)
    );

    if (indice >= 0) {
      usuarios[indice] = actualizado;
    } else {
      usuarios.push(actualizado);
    }

    guardarJSON(USERS_KEY, usuarios);

    actualizarReferenciasProductor(nombreAnterior, nombre);

    sesion = {
      ...sesion,
      id: actualizado.id,
      nombre,
      email,
      telefono,
      municipio
    };

    guardarJSON(SESSION_KEY, sesion);
    localStorage.setItem(NAME_KEY, nombre);
    localStorage.setItem(ROLE_KEY, sesion.rol);

    usuario = actualizado;

    cargarDatos();
    mostrarExito();

    return true;
  }

  function abrirPassword() {
    document.querySelector("#password-modal").hidden = false;
    document.querySelector("#current-password").value = "";
    document.querySelector("#new-password").value = "";
    document.querySelector("#confirm-password").value = "";
    document.querySelector("#password-error").hidden = true;
  }

  function cerrarPassword() {
    document.querySelector("#password-modal").hidden = true;
  }

  function errorPassword(texto) {
    const error = document.querySelector("#password-error");
    error.hidden = false;
    error.textContent = texto;
  }

  function cambiarPassword() {
    const actual = document.querySelector("#current-password").value;
    const nueva = document.querySelector("#new-password").value;
    const confirmar = document.querySelector("#confirm-password").value;

    if (!usuario.password) {
      errorPassword(
        "Esta cuenta no tiene una contraseña editable registrada en este navegador."
      );
      return false;
    }

    if (actual !== String(usuario.password)) {
      errorPassword("La contraseña actual no es correcta.");
      return false;
    }

    if (nueva.length < 6) {
      errorPassword("La nueva contraseña debe tener al menos 6 caracteres.");
      return false;
    }

    if (nueva !== confirmar) {
      errorPassword("Las contraseñas nuevas no coinciden.");
      return false;
    }

    const usuarios = leerUsuarios();
    const indice = usuarios.findIndex(item =>
      String(item.id) === String(usuario.id)
    );

    if (indice < 0) {
      errorPassword("No fue posible localizar la cuenta.");
      return false;
    }

    usuarios[indice] = {
      ...usuarios[indice],
      password: nueva,
      actualizadoEn: new Date().toISOString()
    };

    guardarJSON(USERS_KEY, usuarios);
    usuario = usuarios[indice];

    cerrarPassword();
    mostrarExito();

    return true;
  }

  function cerrarSesion() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(NAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    window.location.href = "login.html";
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!protegerPagina()) return;

    configurarNavegacion();
    cargarDatos();

    document.querySelector("#profile-form").addEventListener("submit", event => {
      event.preventDefault();
      guardarPerfil();
    });

    document.querySelector("#change-password-open").addEventListener(
      "click",
      abrirPassword
    );

    document.querySelector("#password-close").addEventListener(
      "click",
      cerrarPassword
    );

    document.querySelector("#password-cancel").addEventListener(
      "click",
      cerrarPassword
    );

    document.querySelector("#password-modal").addEventListener(
      "click",
      event => {
        if (event.target.id === "password-modal") cerrarPassword();
      }
    );

    document.querySelector("#password-form").addEventListener("submit", event => {
      event.preventDefault();
      cambiarPassword();
    });

    document.querySelector("#logout-button").addEventListener(
      "click",
      cerrarSesion
    );
  });
})();
