/* ================= Shell: topbar, vistas, sincronización y render ================= */

let toastTimer = null;
function toast(msg, type = 'success') {
  const el = $('toast'); if (!el) return;
  const ico = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check';
  el.className = 'toast show ' + type;
  el.innerHTML = `${I(ico, 16)}<span>${esc(msg)}</span>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast ' + type; }, 2900);
}

function setView(v) {
  if (ui.view === v) return;
  ui.view = v; closeModalQuiet(); renderApp(true);
}
function closeModalQuiet() { ui.modal = null; ui.comment = ''; ui.modalError = ''; ui.fuelComment = ''; ui.fuelError = ''; }

function setOnline(v) {
  if (state.online === v) return;
  state.online = v;
  if (v && state.pendingSync > 0) {
    const n = state.pendingSync;
    state.fuelLoads.forEach(f => { if (f.synced === false) f.synced = true; });
    state.novelties.forEach(x => { if (x.synced === false) x.synced = true; });
    state.pendingSync = 0;
    renderApp();
    toast(`Sincronizando ${n} registro${n === 1 ? '' : 's'}…`, 'info');
    setTimeout(() => { toast(`${n} registro${n === 1 ? '' : 's'} sincronizado${n === 1 ? '' : 's'} ✓`, 'success'); renderApp(); }, 1100);
  } else {
    renderApp();
    if (!v) toast('Modo sin conexión: lo que hagas queda guardado en el celular', 'info');
  }
}

function resetDemo() {
  initState();
  ui.driverScreen = 'route'; ui.stopId = null; ui.fuelSavedId = null; ui.onlyPending = false;
  ui.panel = 'tablero'; ui.routeFilter = 'todas'; ui.optPreview = null; ui.modal = null; ui.comment = ''; ui.modalError = ''; ui.fuelComment = ''; ui.fuelError = ''; ui.lastDriverKey = ''; ui.renderKey = '';
  renderApp(true);
  toast('Demo reiniciada', 'info');
}

function renderTopbar() {
  const tb = $('topbar'); if (!tb) return;
  tb.innerHTML = `
    <div class="brand"><div class="logo">WJ</div><div class="brand-text"><strong>WJ Logistic</strong><span>Prototipo navegable · Valle de Aburrá</span></div></div>
    <div class="spacer"></div>
    <div class="seg" role="tablist" aria-label="Vista del prototipo">
      <button class="${ui.view === 'driver' ? 'active' : ''}" onclick="setView('driver')">${I('truck', 15)} App conductor</button>
      <button class="${ui.view === 'panel' ? 'active' : ''}" onclick="setView('panel')">${I('grid', 15)} Panel coordinador</button>
    </div>
    <button class="conn-btn ${state.online ? 'on' : 'off'}" onclick="setOnline(${!state.online})" title="Simular la conexión del celular del conductor">${I(state.online ? 'wifi' : 'wifiOff', 15)} ${state.online ? 'Con señal' : 'Sin señal'}${!state.online ? ' · simulado' : ''}</button>
    <button class="reset-btn" onclick="resetDemo()" title="Volver todo el prototipo al estado inicial">${I('refresh', 14)} Reiniciar</button>`;
}

function renderHintbar() {
  const hb = $('hintbar'); if (!hb) return;
  const text = ui.view === 'driver'
    ? `<b>App del conductor:</b> abrí una parada pendiente y marcala como <b>entregada</b> (con foto) o <b>no entregada</b>; tocá <b>Abrir en Google Maps</b> para navegar; cargá combustible con el ticket y cerrá la caja en <b>Caja</b>. Probá <b>Con señal / Sin señal</b> de arriba para ver el modo sin conexión.`
    : `<b>Panel del coordinador:</b> abrí una ruta del tablero para <b>validar u observar</b> su cierre; entrá a <b>Optimizar ruta</b> para reordenar las paradas con mapa y abrir cada tienda en <b>Google Maps</b>; revisá <b>Combustible</b>, <b>Flota</b>, <b>Documentos</b>, <b>Novedades</b> y <b>Reportes</b>.`;
  hb.innerHTML = `${I('info', 15)}<div>${text}</div>`;
}

function renderApp(forceTop = false) {
  renderTopbar(); renderHintbar();
  const key = ui.view === 'driver'
    ? `d|${ui.driverScreen}|${ui.stopId || ''}|${ui.fuelSavedId || ''}|${ui.onlyPending ? 'p' : 'a'}`
    : `p|${ui.panel}|${ui.routeFilter}`;
  const changed = key !== ui.renderKey;
  const oldBody = $('phone-body');
  const prevScroll = oldBody ? oldBody.scrollTop : 0;
  const prevWin = window.scrollY || document.documentElement.scrollTop || 0;
  const app = $('app');
  app.innerHTML = ui.view === 'driver' ? renderDriver() : renderPanel();
  renderModal();
  const newBody = $('phone-body');
  if (newBody) newBody.scrollTop = (changed || forceTop) ? 0 : prevScroll;
  if (changed) window.scrollTo(0, 0); else window.scrollTo(0, prevWin);
  ui.renderKey = key;
}

if (typeof document !== 'undefined') {
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.modal) closeModal(); });
}
renderApp(true);
