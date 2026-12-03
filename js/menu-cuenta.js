(() => {
  const root = document.querySelector('.ag-account');
  if (!root) return;
  const trigger = root.querySelector('.ag-account-trigger');
  const panel = root.querySelector('.ag-account-panel');
  const keys = ['agrimarket_sesion', 'agrimarket_usuario_nombre', 'agrimarket_usuario_rol'];
  function session() {
    try { return JSON.parse(localStorage.getItem(keys[0]) || 'null'); }
    catch { return null; }
  }
  function close(restoreFocus = false) {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
  }
  trigger.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    const user = session();
    if (!user) { location.replace('login.html'); return; }
    root.querySelector('#ag-account-name').textContent = user.nombre || 'Mi cuenta';
    root.querySelector('#ag-account-role').textContent = ({productor:'Productor', consumidor:'Consumidor', administrador:'Administrador'})[user.rol] || 'Usuario';
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', event => { if (!root.contains(event.target)) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) close(true); });
  root.addEventListener('focusout', event => { if (event.relatedTarget && !root.contains(event.relatedTarget)) close(); });
  root.querySelector('.ag-account-logout').addEventListener('click', () => {
    keys.forEach(key => localStorage.removeItem(key));
    location.replace('login.html');
  });
  window.addEventListener('storage', event => {
    if ((event.key === keys[0] || event.key === null) && !session()) location.replace('login.html');
  });
  window.addEventListener('pageshow', event => { if (event.persisted && !session()) location.replace('login.html'); });
})();

// En móviles, la opción Categorías abre el frame independiente del Figma.
(() => {
  const mobile = matchMedia('(max-width: 600px)');
  const original = new WeakMap();
  function categoryLinks() {
    return [...document.querySelectorAll('header .ag-mobile-navigation a, .category-section .section-heading a')]
      .filter(a => a.closest('.category-section') || a.textContent.trim() === 'Categorías');
  }
  function update() {
    categoryLinks().forEach(a => {
      if (!original.has(a)) original.set(a, a.getAttribute('href'));
      a.setAttribute('href', mobile.matches ? 'categorias.html' : original.get(a));
    });
  }
  update();
  document.addEventListener('DOMContentLoaded', update);
  window.addEventListener('pageshow', update);
  mobile.addEventListener('change', update);
  // También cubre enlaces insertados por la pantalla de perfil al cargar el rol.
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a');
    if (mobile.matches && a && categoryLinks().includes(a)) {
      a.setAttribute('href','categorias.html');
    }
  }, true);
})();
