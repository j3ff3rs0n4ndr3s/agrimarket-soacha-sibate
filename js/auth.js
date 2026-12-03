(() => {
  const USERS_KEY = "agrimarket_usuarios";
  const SESSION_KEY = "agrimarket_sesion";
  const NAME_KEY = "agrimarket_usuario_nombre";
  const ROLE_KEY = "agrimarket_usuario_rol";

  const ADMIN_DEMO = {
    id: "admin-agrimarket",
    nombre: "Administrador AgriMarket",
    email: "admin@agrimarket.co",
    municipio: "Soacha–Sibaté",
    rol: "administrador",
    password: "Admin2026!",
    sistema: true
  };

  function leerUsuarios() {
    try {
      const datos = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function guardarUsuarios(usuarios) {
    localStorage.setItem(USERS_KEY, JSON.stringify(usuarios));
  }

  function asegurarAdministrador() {
    const usuarios = leerUsuarios();
    const existe = usuarios.some(u => String(u.email).toLowerCase() === ADMIN_DEMO.email);
    if (!existe) {
      usuarios.push(ADMIN_DEMO);
      guardarUsuarios(usuarios);
    }
  }

  function leerSesion() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }

  function iniciarSesion(usuario) {
    const sesion = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      municipio: usuario.municipio,
      rol: usuario.rol,
      iniciadaEn: new Date().toISOString()
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
    localStorage.setItem(NAME_KEY, usuario.nombre);
    localStorage.setItem(ROLE_KEY, usuario.rol);
    return sesion;
  }

  function cerrarSesion() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(NAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    window.location.href = "login.html";
  }

  function destinoPorRol(usuario) {
    if (usuario.rol === "productor") {
      return "productor-inicio.html";
    }

    if (usuario.rol === "administrador") {
      return "admin.html";
    }

    return "consumidor.html";
  }

  function destinoSeguro(next, usuario) {
    if (!next) return destinoPorRol(usuario);
    if (/^(https?:|javascript:|data:)/i.test(next)) return destinoPorRol(usuario);
    return next;
  }

  function mostrarMensaje(elemento, texto, tipo = "error") {
    if (!elemento) return;
    elemento.hidden = false;
    elemento.className = `auth-message ${tipo}`;
    elemento.textContent = texto;
  }

  function ocultarMensaje(elemento) {
    if (!elemento) return;
    elemento.hidden = true;
    elemento.textContent = "";
  }

  function configurarPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach(boton => {
      boton.addEventListener("click", () => {
        const input = document.getElementById(boton.dataset.togglePassword);
        if (!input) return;
        const visible = input.type === "text";
        input.type = visible ? "password" : "text";
        boton.textContent = visible ? "👁" : "🙈";
      });
    });
  }

  function configurarLogin() {
    const form = document.querySelector("#login-form");
    if (!form) return;

    const email = document.querySelector("#login-email");
    const password = document.querySelector("#login-password");
    const message = document.querySelector("#login-message");
    const adminAccess = document.querySelector("#admin-access");
    const forgot = document.querySelector("#forgot-password");

    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");

    form.addEventListener("submit", event => {
      event.preventDefault();
      ocultarMensaje(message);

      const correo = email.value.trim().toLowerCase();
      const clave = password.value;

      if (!correo || !clave) {
        mostrarMensaje(message, "Ingresa tu correo electrónico y contraseña.");
        return;
      }

      const usuario = leerUsuarios().find(item =>
        String(item.email || "").toLowerCase() === correo &&
        String(item.password || "") === clave
      );

      if (!usuario) {
        mostrarMensaje(message, "Correo o contraseña incorrectos.");
        return;
      }

      if (usuario.bloqueado === true) {
        mostrarMensaje(message, "Esta cuenta está bloqueada. Contacta al administrador.");
        return;
      }
      iniciarSesion(usuario);
      window.location.href = destinoSeguro(next, usuario);
    });

    adminAccess?.addEventListener("click", () => {
      email.value = ADMIN_DEMO.email;
      password.value = ADMIN_DEMO.password;
      mostrarMensaje(
        message,
        "Acceso administrador de demostración cargado. Pulsa “Iniciar sesión”.",
        "info"
      );
    });

    forgot?.addEventListener("click", () => {
      mostrarMensaje(
        message,
        "En este MVP local aún no se envían correos de recuperación. Puedes crear una nueva cuenta para continuar.",
        "info"
      );
    });
  }

  function marcarPaso(paso) {
    document.querySelectorAll(".register-progress li").forEach(item => {
      const numero = Number(item.dataset.step);
      item.classList.toggle("active", numero === paso);
      item.classList.toggle("complete", numero < paso);
    });
  }

  function configurarRegistro() {
    const form = document.querySelector("#register-form");
    if (!form) return;

    const roleSelect = document.querySelector("#register-role");
    const nameInput = document.querySelector("#register-name");
    const emailInput = document.querySelector("#register-email");
    const citySelect = document.querySelector("#register-city");
    const passwordInput = document.querySelector("#register-password");
    const message = document.querySelector("#register-message");
    const success = document.querySelector("#registration-success");
    const submit = document.querySelector("#register-submit");

    let cuentaCreada = null;

    function seleccionarRol(rol) {
      roleSelect.value = rol;
      document.querySelectorAll(".role-card").forEach(card => {
        card.classList.toggle("selected", card.dataset.role === rol);
      });
      marcarPaso(2);
    }

    document.querySelectorAll(".role-card").forEach(card => {
      card.addEventListener("click", () => seleccionarRol(card.dataset.role));
    });

    roleSelect.addEventListener("change", () => seleccionarRol(roleSelect.value));

    [nameInput, emailInput, citySelect, passwordInput].forEach(input => {
      input.addEventListener("focus", () => {
        if (!cuentaCreada) marcarPaso(2);
      });
    });

    form.addEventListener("submit", event => {
      event.preventDefault();

      if (cuentaCreada) {
        window.location.href = destinoPorRol(cuentaCreada);
        return;
      }

      ocultarMensaje(message);

      const rol = roleSelect.value;
      const nombre = nameInput.value.trim().replace(/\s+/g, " ");
      const correo = emailInput.value.trim().toLowerCase();
      const municipio = citySelect.value;
      const password = passwordInput.value;

      if (!["productor", "consumidor"].includes(rol)) {
        mostrarMensaje(message, "Selecciona si deseas registrarte como productor o consumidor.");
        return;
      }

      if (nombre.length < 3) {
        mostrarMensaje(message, "Escribe tu nombre completo.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        mostrarMensaje(message, "Escribe un correo electrónico válido.");
        return;
      }

      if (password.length < 6) {
        mostrarMensaje(message, "La contraseña debe tener al menos 6 caracteres.");
        return;
      }

      const usuarios = leerUsuarios();

      if (usuarios.some(item => String(item.email || "").toLowerCase() === correo)) {
        mostrarMensaje(message, "Ya existe una cuenta registrada con ese correo.");
        return;
      }

      const usuario = {
        id: `usr-${Date.now()}`,
        nombre,
        email: correo,
        municipio,
        rol,
        password,
        creadoEn: new Date().toISOString()
      };

      usuarios.push(usuario);
      guardarUsuarios(usuarios);
      iniciarSesion(usuario);

      cuentaCreada = usuario;
      marcarPaso(3);
      success.hidden = false;
      submit.textContent = rol === "productor" ? "Ir a mi panel" : "Explorar productos";

      document.querySelectorAll(
        "#register-form input, #register-form select, .role-card"
      ).forEach(control => {
        control.disabled = true;
      });

      submit.disabled = false;
      submit.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  asegurarAdministrador();

  document.addEventListener("DOMContentLoaded", () => {
    configurarPasswordToggles();
    configurarLogin();
    configurarRegistro();
  });

  window.AgriAuth = {
    leerUsuarios,
    leerSesion,
    iniciarSesion,
    cerrarSesion,
    destinoPorRol
  };
})();
