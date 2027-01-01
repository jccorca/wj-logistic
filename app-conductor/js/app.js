/* ================= WJ Logistic · Mockup App del conductor — orquestación visual ================= */

function screenHTML() {
  switch (state.screen) {
    case 'login': return screenLogin();
    case 'route-empty': return screenRouteEmpty();
    case 'stop': return screenStop();
    case 'deliver': return screenDeliver();
    case 'nodrop': return screenNoDrop();
    case 'fuel': return screenFuel();
    case 'expense': return screenExpense();
    case 'novelty': return screenNovelty();
    case 'close': return screenClose();
    case 'sync': return screenSync();
    case 'more': return screenMore();
    case 'route':
    default: return screenRoute();
  }
}

function setTab(tab) {
  if (tab === 'route') go('route');
  else if (tab === 'fuel') go('fuel');
  else go('more');
}

function tabsHTML() {
  const showTabs = (state.view === 'route' || state.view === 'fuel' || state.view === 'more');
  const tabs = [
    { id: 'route', label: 'Ruta', icon: 'route' },
    { id: 'fuel', label: 'Combustible', icon: 'fuel' },
    { id: 'more', label: 'Más', icon: 'more' }
  ];
  return tabs.map(t => `<button type="button" class="ptab ${state.view === t.id ? 'active' : ''}" onclick="setTab('${t.id}')">
    ${I(t.icon, 20)}<span>${t.label}</span>
  </button>`).join('');
}

function viewLabel(id) {
  for (const g of VIEWS) {
    const it = g.items.find(i => i.id === id);
    if (it) return it.label;
  }
  return '';
}

function notesHTML() {
  const n = NOTES[state.view] || NOTES.route;
  const sections = n.sections.map(s => {
    const formula = s.formula
      ? `<div class="note-formula">recaudado_efectivo − gastos_caja = efectivo_a_rendir<br>diferencia_cierre = efectivo_declarado − efectivo_a_rendir<br>diferencia_rendicion = efectivo_recibido − efectivo_a_rendir</div>`
      : '';
    const ul = s.ul ? `<ul>${s.ul.map(li => `<li>${li}</li>`).join('')}</ul>` : '';
    return `<div class="note-block"><h5>${s.h}</h5>${formula}${ul}</div>`;
  }).join('');
  return `<div class="note-title">${viewLabel(state.view)}</div>
    <div class="note-sub">${n.sub}</div>
    ${sections}
    <div class="note-block"><h5>Decisión aplicada</h5><div class="note-decision">${n.decision}</div></div>
    <div class="note-tags"><span class="note-tag amber">Decisiones cerradas 26/12/2026</span><span class="note-tag blue">App del conductor · PWA</span></div>`;
}

function mapHTML() {
  return `<div class="panel-title">Pantallas del mockup</div>` + VIEWS.map(g => `<div class="map-group">
    <div class="map-group-title">${g.group}</div>
    ${g.items.map(it => `<button type="button" class="map-btn ${state.view === it.id ? 'active' : ''}" onclick="go('${it.id}')"><span class="map-dot"></span>${it.label}</button>`).join('')}
  </div>`).join('');
}

function applyChrome() {
  document.body.classList.toggle('annotations-hidden', !state.annotations);
  document.body.classList.toggle('annotations-open', !!state.annotations);

  const btnNotes = document.getElementById('btn-notes');
  if (btnNotes) {
    btnNotes.className = 'tool-btn' + (state.annotations ? ' on' : '');
    btnNotes.innerHTML = `${I('note', 14)} Anotaciones`;
    btnNotes.title = state.annotations ? 'Ocultar anotaciones de diseño' : 'Mostrar anotaciones de diseño';
  }
  const btnOnline = document.getElementById('btn-online');
  if (btnOnline) {
    btnOnline.className = 'tool-btn' + (state.online ? '' : ' off');
    btnOnline.innerHTML = `<span class="tool-dot"></span>${state.online ? 'Con señal' : 'Sin señal'}`;
    btnOnline.title = state.online ? 'Simular pérdida de señal' : 'Simular vuelta de la señal';
  }
  const statusRight = document.getElementById('status-right');
  if (statusRight) statusRight.innerHTML = `${I(state.online ? 'wifi' : 'wifiOff', 14)}<span style="margin-left:3px">84%</span>`;
  const timeEl = document.getElementById('status-time');
  if (timeEl) timeEl.textContent = timeLabel();

  const map = document.getElementById('screen-map');
  if (map) map.innerHTML = mapHTML();
  const notes = document.getElementById('notes');
  if (notes) notes.innerHTML = notesHTML();
  const caption = document.getElementById('stage-caption');
  if (caption) caption.innerHTML = CAPTIONS[state.view] || '';
}

function renderApp() {
  applyChrome();
  const body = document.getElementById('phone-body');
  if (body) body.innerHTML = screenHTML();
  const tabs = document.getElementById('phone-tabs');
  if (tabs) {
    const showTabs = (state.view === 'route' || state.view === 'fuel' || state.view === 'more');
    tabs.innerHTML = showTabs ? tabsHTML() : '';
    tabs.classList.toggle('hidden', !showTabs);
  }
  const sheet = document.getElementById('sheet-root');
  if (sheet) sheet.innerHTML = sheetHTML();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.modal) closeModal();
});

// En pantallas angostas (<= 1060 px) las anotaciones arrancan ocultas para dejar ver el mapa de pantallas.
state.annotations = window.innerWidth > 1060;
renderApp();
