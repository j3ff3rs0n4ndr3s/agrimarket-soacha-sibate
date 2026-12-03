(() => {
  const USERS_KEY = "agrimarket_usuarios";
  const SESSION_KEY = "agrimarket_sesion";
  const NAME_KEY = "agrimarket_usuario_nombre";
  const ROLE_KEY = "agrimarket_usuario_rol";

  let selectedRole = "productor";
  let createdUser = null;

  function leerUsuarios() {
    try {
      const data = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function guardarUsuarios(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function iniciarSesion(user) {
    const session = {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      municipio: user.municipio,
      rol: user.rol,
      iniciadaEn: new Date().toISOString()
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(NAME_KEY, user.nombre);
    localStorage.setItem(ROLE_KEY, user.rol);
  }

  function destinoPorRol(user) {
    return user.rol === "productor"
      ? "productor-inicio.html"
      : "consumidor.html";
  }

  function actualizarPaso(step) {
    document.querySelectorAll(".register-progress li").forEach(item => {
      const number = Number(item.dataset.step);
      item.classList.toggle("active", number === step);
      item.classList.toggle("complete", number < step);
    });
  }

  function seleccionarRol(role) {
    selectedRole = role;

    document.querySelectorAll("[data-role]").forEach(button => {
      button.classList.toggle("selected", button.dataset.role === role);
    });

    const select = document.querySelector("#register-role");
    if (select) select.value = role;

    if (!createdUser) actualizarPaso(1);
  }

  function showError(message) {
    const error = document.querySelector("#register-error");
    error.hidden = false;
    error.textContent = message;
  }

  function hideError() {
    const error = document.querySelector("#register-error");
    error.hidden = true;
    error.textContent = "";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const roleSelect = document.querySelector("#register-role");
    const form = document.querySelector("#register-form");
    const submit = document.querySelector("#register-submit");
    const success = document.querySelector("#registration-success");

    document.querySelectorAll("[data-role]").forEach(button => {
      button.addEventListener("click", () => {
        if (createdUser) return;
        seleccionarRol(button.dataset.role);
      });
    });

    roleSelect?.addEventListener("change", () => {
      if (createdUser) return;
      seleccionarRol(roleSelect.value);
      actualizarPaso(2);
    });

    [
      "#register-name",
      "#register-email",
      "#register-city",
      "#register-password"
    ].forEach(selector => {
      document.querySelector(selector)?.addEventListener("focus", () => {
        if (!createdUser) actualizarPaso(2);
      });
    });

    document.querySelector("#toggle-password")?.addEventListener("click", () => {
      const input = document.querySelector("#register-password");
      const visible = input.type === "text";
      input.type = visible ? "password" : "text";
    });

    form?.addEventListener("submit", event => {
      event.preventDefault();

      if (createdUser) {
        window.location.href = destinoPorRol(createdUser);
        return;
      }

      hideError();

      const nombre = document.querySelector("#register-name").value.trim().replace(/\s+/g, " ");
      const email = document.querySelector("#register-email").value.trim().toLowerCase();
      const municipio = document.querySelector("#register-city").value;
      const password = document.querySelector("#register-password").value;

      if (nombre.length < 3) {
        showError("Escribe tu nombre completo.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError("Escribe un correo electrónico válido.");
        return;
      }

      if (password.length < 6) {
        showError("La contraseña debe tener al menos 6 caracteres.");
        return;
      }

      const users = leerUsuarios();

      if (users.some(user => String(user.email || "").toLowerCase() === email)) {
        showError("Ya existe una cuenta registrada con ese correo.");
        return;
      }

      createdUser = {
        id: `usr-${Date.now()}`,
        nombre,
        email,
        municipio,
        rol: selectedRole,
        password,
        creadoEn: new Date().toISOString()
      };

      users.push(createdUser);
      guardarUsuarios(users);
      iniciarSesion(createdUser);

      success.hidden = false;
      actualizarPaso(3);

      submit.textContent =
        createdUser.rol === "productor"
          ? "Ir al panel del productor"
          : "Ir al panel del consumidor";
      submit.classList.add("success");

      document.querySelectorAll(
        "#register-form input, #register-form select, .role-card"
      ).forEach(control => {
        control.disabled = true;
      });

      submit.disabled = false;

      success.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    });

    seleccionarRol("productor");
    actualizarPaso(1);
  });
})();
