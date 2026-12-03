(() => {
  const header = document.querySelector('header');
  if (!header) return;
  const icon = header.querySelector('#consumer-profile-button, .profile-link, .request-user-icon, .confirmation-user-icon');
  if (!icon) return;
  function leerSesion() {
    try { return JSON.parse(localStorage.getItem('agrimarket_sesion') || 'null'); }
    catch { return null; }
  }
  function enlacesInicio() {
    const sesion = leerSesion();
    const inicio = ({consumidor:'consumidor.html', productor:'productor-inicio.html', administrador:'admin.html'})[sesion?.rol] || '../index.html';
    header.querySelectorAll('a').forEach(a => {
      if (a.matches('.brand,.consumer-brand,.request-brand,.confirmation-brand') || a.textContent.trim() === 'Inicio') a.href = inicio;
    });
  }
  enlacesInicio();
  window.addEventListener('pageshow', enlacesInicio);
  window.addEventListener('storage', e => { if(e.key === 'agrimarket_sesion') enlacesInicio(); });
  const root = document.createElement('div');
  root.className = [...icon.classList].join(' ') + ' ag-account';
  root.style.cursor = 'default';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ag-account-trigger';
  trigger.setAttribute('aria-label', 'Menú de cuenta');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'ag-account-panel');
  const svg = icon.querySelector('svg');
  if(svg) trigger.append(svg.cloneNode(true));
  root.append(trigger);
  const panel = document.createElement('div');
  panel.id = 'ag-account-panel'; panel.className = 'ag-account-panel'; panel.hidden = true;
  panel.innerHTML = `<div class="ag-account-info"><strong id="ag-account-name">Mi cuenta</strong><small id="ag-account-role">Consumidor</small></div>
    <a href="perfil.html" class="ag-account-option"><span aria-hidden="true">⚙</span> Mi perfil y configuración</a>
    <a href="favoritos.html" class="ag-account-option" id="ag-account-favorites"><span aria-hidden="true">♡</span> Mis favoritos</a>
    <button class="ag-account-option ag-account-logout" type="button"><span aria-hidden="true">↪</span> Cerrar sesión</button>`;
  root.append(panel); icon.replaceWith(root);
  const favoritos = panel.querySelector('#ag-account-favorites');
  function actualizarFavoritos() {
    const visible = leerSesion()?.rol === 'consumidor';
    favoritos.hidden = !visible;
    favoritos.style.display = visible ? '' : 'none';
  }
  actualizarFavoritos();
  trigger.addEventListener('click', actualizarFavoritos);
  window.addEventListener('pageshow', actualizarFavoritos);
  window.addEventListener('storage', e => { if (e.key === 'agrimarket_sesion') actualizarFavoritos(); });
})();
