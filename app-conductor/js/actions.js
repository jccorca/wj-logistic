/* ================= WJ Logistic · Mockup App del conductor — acciones e interacciones ================= */

let toastTimer = null, syncTimer = null, routeEmptyTimer = null, outboxSeq = 0;

function setHTML(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}
function scrollPhoneTop() {
  const el = document.getElementById('phone-body');
  if (el) el.scrollTop = 0;
}
function renderKeepScroll() {
  const el = document.getElementById('phone-body');
  const top = el ? el.scrollTop : 0;
  renderApp();
  const el2 = document.getElementById('phone-body');
  if (el2) el2.scrollTop = top;
}
function focusFormError() {
  requestAnimationFrame(() => {
    const el = document.querySelector('#phone-body .form-error');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}
function failForm(f, msg) {
  f.error = msg;
  renderApp();
  focusFormError();
}

function showToast(msg, ms = 3000) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------- Navegación ---------- */
function go(view) {
  state.modal = null;
  state.reopenConfirm = false;
  clearTimeout(routeEmptyTimer);
  switch (view) {
    case 'login':
      state.view = 'login'; state.screen = 'login'; state.login = { pin: '', error: '', attempts: 0 };
      break;
    case 'route':
      state.view = 'route'; state.screen = 'route';
      break;
    case 'route-empty':
      state.view = 'route-empty'; state.screen = 'route-empty'; state.routeEmptyMessage = '';
      break;
    case 'stop-pending': {
      const s = nextPending() || lastDone();
      state.stopId = s.id; state.view = 'stop-pending'; state.screen = 'stop';
      break;
    }
    case 'stop-done': {
      const s = lastDone();
      state.stopId = s.id; state.view = 'stop-done'; state.screen = 'stop';
      break;
    }
    case 'deliver': {
      if (state.closed) { showToast('La ruta ya está cerrada.'); return go('route'); }
      const s = nextPending();
      if (!s) { showToast('No hay paradas pendientes.'); return go('route'); }
      state.stopId = s.id; initDeliver(s); state.view = 'deliver'; state.screen = 'deliver';
      break;
    }
    case 'nodrop': {
      if (state.closed) { showToast('La ruta ya está cerrada.'); return go('route'); }
      const s = nextPending();
      if (!s) { showToast('No hay paradas pendientes.'); return go('route'); }
      state.stopId = s.id; initNoDrop(s); state.view = 'nodrop'; state.screen = 'nodrop';
      break;
    }
    case 'fuel':
      initFuel(); state.view = 'fuel'; state.screen = 'fuel';
      break;
    case 'expense':
      initExpense(); state.view = 'expense'; state.screen = 'expense';
      break;
    case 'novelty':
      initNovelty(); state.view = 'novelty'; state.screen = 'novelty';
      break;
    case 'close':
      if (!state.closed) initClose();
      state.view = 'close'; state.screen = 'close';
      break;
    case 'sync':
      if (state.view !== 'sync') state.syncBack = (state.view === 'route' || state.view === 'more') ? state.view : 'more';
      state.view = 'sync'; state.screen = 'sync';
      break;
    case 'more':
      state.view = 'more'; state.screen = 'more';
      break;
    default:
      state.view = 'route'; state.screen = 'route';
  }
  renderApp();
  scrollPhoneTop();
}

function openStop(id) {
  const s = getStop(id);
  if (!s) return;
  state.stopId = id;
  state.reopenConfirm = false;
  state.modal = null;
  state.view = s.status === 'pendiente' ? 'stop-pending' : 'stop-done';
  state.screen = 'stop';
  renderApp();
  scrollPhoneTop();
}

function openDeliver(id) {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const s = getStop(id || state.stopId);
  if (!s || s.status !== 'pendiente') { showToast('Esta parada ya está registrada.'); return; }
  state.stopId = s.id;
  initDeliver(s);
  state.view = 'deliver'; state.screen = 'deliver';
  renderApp();
  scrollPhoneTop();
}

function openNoDrop(id) {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const s = getStop(id || state.stopId);
  if (!s || s.status !== 'pendiente') { showToast('Esta parada ya está registrada.'); return; }
  state.stopId = s.id;
  initNoDrop(s);
  state.view = 'nodrop'; state.screen = 'nodrop';
  renderApp();
  scrollPhoneTop();
}

function toggleDone() {
  state.showDone = !state.showDone;
  renderKeepScroll();
}

function openModal(name) { state.modal = name; renderKeepScroll(); }
function closeModal() { state.modal = null; renderKeepScroll(); }
function confirmLogout() {
  state.modal = null;
  state.login = { pin: '', error: '', attempts: 0 };
  state.reopenConfirm = false;
  state.view = 'login'; state.screen = 'login';
  renderApp();
  scrollPhoneTop();
}

/* ---------- Formularios: inicialización ---------- */
function initDeliver(s) {
  state.forms.deliver = {
    stopId: s.id, amount: String(s.expected), method: s.method === 'transferencia' ? 'transferencia' : 'efectivo',
    receiver: '', receiverDoc: '', photo: false, diffReason: '', notes: '', error: ''
  };
}
function initNoDrop(s) {
  state.forms.nodrop = { stopId: s.id, reason: '', photo: false, notes: '', error: '' };
}
function initFuel() {
  state.forms.fuel = { ticket: false, amount: '', gallons: '', odometer: '', station: '', method: 'efectivo_caja', error: '' };
}
function initExpense() {
  state.forms.expense = { type: 'Peaje', amount: '', desc: '', receipt: false, method: 'efectivo_caja', error: '' };
}
function initNovelty() {
  state.forms.novelty = { type: 'Mecánica', desc: '', photo: false, cost: '', error: '' };
}
function initClose() {
  state.forms.close = { odometer: '', declared: '', notes: '', error: '', step: 'form' };
}

function setFormField(form, key, value) {
  const f = state.forms[form];
  if (!f) return;
  f[key] = value;
  if (f.error) f.error = '';
}

/* ---------- Ingreso (PIN) ---------- */
function pinKey(d) {
  const l = state.login;
  if (l.attempts >= 5) { showToast('Ingreso bloqueado. Pedile ayuda al coordinador.'); return; }
  if (l.pin.length >= 4) return;
  l.pin += d;
  l.error = '';
  if (l.pin.length === 4) {
    if (l.pin === '0000') {
      l.attempts += 1;
      l.pin = '';
      l.error = l.attempts >= 5
        ? 'Demasiados intentos. El ingreso se bloqueó; pedile ayuda al coordinador.'
        : `PIN incorrecto. Te quedan ${5 - l.attempts} intentos.`;
      renderApp();
      return;
    }
    state.view = 'route'; state.screen = 'route';
    l.pin = ''; l.error = '';
    renderApp();
    scrollPhoneTop();
    showToast(`Bienvenido, ${state.driver.short}.`);
    return;
  }
  renderApp();
}
function pinBackspace() {
  const l = state.login;
  if (l.attempts >= 5) return;
  l.pin = l.pin.slice(0, -1);
  l.error = '';
  renderApp();
}

/* ---------- Ruta sin asignar ---------- */
function retryRouteDownload() {
  clearTimeout(routeEmptyTimer);
  if (!state.online) {
    state.routeEmptyMessage = 'Seguís sin señal. La ruta se descarga cuando vuelva la conexión.';
    renderApp();
    showToast('Sin señal. No se pudo descargar.');
    return;
  }
  state.routeEmptyMessage = 'Buscando ruta asignada…';
  renderApp();
  showToast('Buscando ruta asignada…');
  routeEmptyTimer = setTimeout(() => {
    if (state.view !== 'route-empty') return;
    state.routeEmptyMessage = 'El coordinador todavía no te asignó ruta para hoy. Probá de nuevo en unos minutos.';
    renderApp();
  }, 800);
}

/* ---------- Cola de sincronización ---------- */
function trackChange(type, label) {
  state.outbox.push({ id: `ob${++outboxSeq}`, type, label, at: timeLabel() });
}
function kickSync() {
  if (state.online && state.outbox.length && state.sync.status !== 'syncing') runSync();
}
function runSync() {
  if (state.sync.status === 'syncing' || !state.online || !state.outbox.length) return;
  state.sync.status = 'syncing';
  renderKeepScroll();
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    if (!state.online) { state.sync.status = 'idle'; renderKeepScroll(); return; }
    const done = state.outbox.slice();
    state.outbox = [];
    state.sync.status = 'idle';
    state.sync.lastSync = advanceClock(1);
    done.forEach(o => state.sync.log.push({ type: o.type, label: o.label, at: state.sync.lastSync }));
    renderKeepScroll();
    if (state.screen === 'sync') showToast('Todo sincronizado.');
  }, 950);
}
function retrySync() {
  if (state.sync.status === 'syncing') return;
  if (!state.online) {
    state.sync.retries += 1;
    renderKeepScroll();
    showToast('Seguís sin señal. Se reintenta cuando vuelva la conexión.');
    return;
  }
  if (!state.outbox.length) {
    state.sync.lastSync = timeLabel();
    renderKeepScroll();
    showToast('Todo está sincronizado.');
    return;
  }
  showToast('Reintentando…', 1400);
  runSync();
}
function syncBack() {
  go(state.syncBack === 'route' ? 'route' : 'more');
}
function toggleOnline() {
  if (state.online) {
    state.online = false;
    if (state.sync.status === 'syncing') { clearTimeout(syncTimer); state.sync.status = 'idle'; }
    renderKeepScroll();
    showToast('Sin señal. Lo que registres queda en el teléfono.');
  } else {
    state.online = true;
    renderKeepScroll();
    if (state.outbox.length) {
      showToast('Volvió la señal. Subiendo pendientes…');
      runSync();
    } else {
      showToast('Con señal.');
    }
  }
}
function notSyncedToast(msgOnline, msgOffline) {
  showToast(state.online ? msgOnline : msgOffline);
}

/* ---------- Entrega ---------- */
function applyMethodButtons(ids, activeId) {
  ids.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.toggle('sel-mid', id === activeId);
  });
}
function syncDeliverUI() {
  const s = currentStop(), f = state.forms.deliver;
  if (!s || !f) return;
  const isTransfer = f.method === 'transferencia';
  const amt = parseNum(f.amount);
  const hasDiff = amt > 0 && amt !== s.expected;
  setHTML('deliver-diff', deliverDiffHTML(s, f));
  const rf = document.getElementById('deliver-reason-field');
  if (rf) rf.style.display = hasDiff ? 'block' : 'none';
  setHTML('deliver-photo-label', deliverPhotoLabel(hasDiff, isTransfer));
  setHTML('deliver-capture', deliverCaptureHTML(s, f));
  setHTML('deliver-method-help', isTransfer ? 'No suma al efectivo a rendir. Adjuntá el comprobante de la transferencia.' : 'Suma al efectivo que vas a rendir al cerrar la ruta.');
  applyMethodButtons(['deliver-m-efectivo', 'deliver-m-transferencia'], isTransfer ? 'deliver-m-transferencia' : 'deliver-m-efectivo');
}
function setDeliverAmount(val) {
  const f = state.forms.deliver;
  if (!f) return;
  f.amount = val;
  if (f.error) f.error = '';
  syncDeliverUI();
}
function setDeliverMethod(m) {
  const f = state.forms.deliver;
  if (!f) return;
  f.method = m === 'transferencia' ? 'transferencia' : 'efectivo';
  if (f.error) f.error = '';
  syncDeliverUI();
}
function takeDeliverPhoto() {
  const f = state.forms.deliver;
  if (!f) return;
  f.photo = true;
  if (f.error) f.error = '';
  syncDeliverUI();
}
function removeDeliverPhoto() {
  const f = state.forms.deliver;
  if (!f) return;
  f.photo = false;
  syncDeliverUI();
}
function saveDeliver() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const f = state.forms.deliver, s = currentStop();
  if (!f || !s) return;
  const amt = parseNum(f.amount);
  const diff = amt - s.expected;
  const isTransfer = f.method === 'transferencia';
  if (!(amt > 0)) return failForm(f, 'Ingresá el monto cobrado.');
  if (diff !== 0 && !f.diffReason) return failForm(f, 'Indicá el motivo de la diferencia de cobro.');
  if (isTransfer && !f.photo) return failForm(f, 'Falta la foto del comprobante de la transferencia.');
  if (diff !== 0 && !f.photo) return failForm(f, 'Falta la foto: con un monto distinto al esperado es obligatoria.');

  s.status = 'entregada';
  s.collected = amt;
  s.collectMethod = f.method;
  s.receiver = (f.receiver || '').trim();
  s.receiverDoc = (f.receiverDoc || '').trim();
  s.photo = !!f.photo;
  s.diffReason = diff !== 0 ? f.diffReason : '';
  s.observation = (f.notes || '').trim();
  s.reason = '';
  s.completedAt = advanceClock(1);
  s.history = s.history || [];

  trackChange('registro', `Entrega · ${s.client}`);
  if (f.photo) {
    const comprobante = isTransfer && diff === 0;
    trackChange('foto', `${comprobante ? 'Comprobante' : 'Foto de entrega'} · ${s.client}`);
  }
  state.forms.deliver = null;
  state.view = 'route'; state.screen = 'route';
  renderApp();
  scrollPhoneTop();
  const extra = diff !== 0 ? ' Queda marcada por diferencia de cobro.' : '';
  if (!state.online) showToast(`Guardada en el teléfono. Se sube cuando vuelva la señal.${extra}`);
  else { showToast(`Entrega guardada.${extra}`); kickSync(); }
}

/* ---------- No entrega ---------- */
function takeNoDropPhoto() {
  const f = state.forms.nodrop;
  if (!f) return;
  f.photo = true;
  if (f.error) f.error = '';
  setHTML('nodrop-capture', nodropCaptureHTML(f));
}
function removeNoDropPhoto() {
  const f = state.forms.nodrop;
  if (!f) return;
  f.photo = false;
  setHTML('nodrop-capture', nodropCaptureHTML(f));
}
function saveNoDrop() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const f = state.forms.nodrop, s = currentStop();
  if (!f || !s) return;
  const reason = (f.reason || '').trim();
  const notes = (f.notes || '').trim();
  if (!reason) return failForm(f, 'Elegí el motivo de la no entrega.');
  if (reason === 'Otro' && !notes) return failForm(f, 'Contá qué pasó en observaciones.');

  s.status = 'no_entregada';
  s.reason = reason;
  s.photo = !!f.photo;
  s.observation = notes;
  s.completedAt = advanceClock(1);
  s.collected = 0; s.collectMethod = ''; s.receiver = ''; s.receiverDoc = ''; s.diffReason = '';
  s.history = s.history || [];

  trackChange('registro', `No entrega · ${s.client}`);
  if (f.photo) trackChange('foto', `Foto de no entrega · ${s.client}`);
  state.forms.nodrop = null;
  state.view = 'route'; state.screen = 'route';
  renderApp();
  scrollPhoneTop();
  if (!state.online) showToast('No entrega guardada en el teléfono. Se sube cuando vuelva la señal.');
  else { showToast('No entrega guardada.'); kickSync(); }
}

/* ---------- Combustible ---------- */
function fuelFail(msg) {
  const f = state.forms.fuel;
  f.error = msg;
  renderApp();
  focusFormError();
}
function setFuelFieldLive(key, val) {
  const f = state.forms.fuel;
  if (!f) return;
  f[key] = val;
  if (f.error) f.error = '';
  setHTML('fuel-warnings', fuelWarningsHTML(f));
}
function setFuelMethod(m) {
  const f = state.forms.fuel;
  if (!f) return;
  f.method = m;
  if (f.error) f.error = '';
  applyMethodButtons(['fuel-m-efectivo_caja', 'fuel-m-tarjeta_empresa', 'fuel-m-plata_propia'], 'fuel-m-' + m);
  setHTML('fuel-method-help', fuelMethodHelp(m));
}
function takeFuelTicket() {
  const f = state.forms.fuel;
  if (!f) return;
  f.ticket = true;
  if (f.error) f.error = '';
  setHTML('fuel-ticket', fuelTicketHTML(f));
}
function removeFuelTicket() {
  const f = state.forms.fuel;
  if (!f) return;
  f.ticket = false;
  setHTML('fuel-ticket', fuelTicketHTML(f));
}
function saveFuel() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const f = state.forms.fuel;
  if (!f) return;
  const amt = parseNum(f.amount), gal = parseDec(f.gallons), odo = parseNum(f.odometer);
  if (!f.ticket) return fuelFail('Falta la foto del ticket: es obligatoria para guardar la carga.');
  if (!(amt > 0)) return fuelFail('Ingresá el monto total de la carga.');
  if (!(gal > 0)) return fuelFail('Ingresá los galones cargados.');
  if (!(odo > 0)) return fuelFail('Ingresá el odómetro de la bomba o del tablero.');
  if (!f.station) return fuelFail('Elegí la estación donde cargaste.');

  const log = {
    id: 'f' + Date.now(), station: f.station, amount: amt, gallons: Math.round(gal * 100) / 100,
    odometer: odo, method: f.method, ticket: true, at: advanceClock(1), status: 'pendiente_validacion'
  };
  state.fuelLogs.push(log);
  state.route.lastFuelOdometer = Math.max(state.route.lastFuelOdometer, odo);
  trackChange('registro', `Carga de combustible · ${log.station}`);
  trackChange('foto', `Ticket de combustible · ${log.station}`);
  initFuel();
  state.view = 'fuel'; state.screen = 'fuel';
  renderApp();
  scrollPhoneTop();
  const extra = log.method === 'plata_propia' ? ' Queda como reembolso pendiente.' : '';
  if (!state.online) showToast(`Carga guardada en el teléfono. Se sube cuando vuelva la señal.${extra}`);
  else { showToast(`Carga guardada. Queda pendiente de validación.${extra}`); kickSync(); }
}

/* ---------- Gastos de ruta ---------- */
function setExpenseMethod(m) {
  const f = state.forms.expense;
  if (!f) return;
  f.method = m === 'plata_propia' ? 'plata_propia' : 'efectivo_caja';
  if (f.error) f.error = '';
  applyMethodButtons(['expense-m-efectivo_caja', 'expense-m-plata_propia'], 'expense-m-' + f.method);
  setHTML('expense-method-help', f.method === 'plata_propia'
    ? 'No toca la caja. Queda como reembolso pendiente para que el coordinador te lo pague.'
    : 'Descuenta del efectivo que vas a rendir al cerrar la ruta.');
}
function takeExpenseReceipt() {
  const f = state.forms.expense;
  if (!f) return;
  f.receipt = true;
  if (f.error) f.error = '';
  setHTML('expense-receipt', expenseReceiptHTML(f));
}
function removeExpenseReceipt() {
  const f = state.forms.expense;
  if (!f) return;
  f.receipt = false;
  setHTML('expense-receipt', expenseReceiptHTML(f));
}
function saveExpense() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const f = state.forms.expense;
  if (!f) return;
  const amt = parseNum(f.amount), desc = (f.desc || '').trim();
  if (!(amt > 0)) return failForm(f, 'Ingresá el monto del gasto.');
  if (!desc) return failForm(f, 'Contá en qué fue el gasto.');
  const exp = { id: 'e' + Date.now(), type: f.type || 'Otro', amount: amt, desc, receipt: !!f.receipt, method: f.method, at: advanceClock(1) };
  state.expenses.push(exp);
  trackChange('registro', `Gasto · ${exp.type} · ${desc}`);
  if (exp.receipt) trackChange('foto', `Comprobante de gasto · ${desc}`);
  initExpense();
  state.view = 'expense'; state.screen = 'expense';
  renderApp();
  scrollPhoneTop();
  const extra = exp.method === 'plata_propia' ? ' Queda como reembolso pendiente.' : '';
  if (!state.online) showToast(`Gasto guardado en el teléfono. Se sube cuando vuelva la señal.${extra}`);
  else { showToast(`Gasto guardado.${extra}`); kickSync(); }
}

/* ---------- Novedades ---------- */
function setNoveltyType(label) {
  const f = state.forms.novelty;
  if (!f) return;
  f.type = label;
  if (f.error) f.error = '';
  const wrap = document.getElementById('novelty-types');
  if (wrap) Array.from(wrap.querySelectorAll('button')).forEach(b => b.classList.toggle('sel-mid', b.dataset.type === label));
}
function takeNoveltyPhoto() {
  const f = state.forms.novelty;
  if (!f) return;
  f.photo = true;
  if (f.error) f.error = '';
  setHTML('novelty-capture', noveltyCaptureHTML(f));
}
function removeNoveltyPhoto() {
  const f = state.forms.novelty;
  if (!f) return;
  f.photo = false;
  setHTML('novelty-capture', noveltyCaptureHTML(f));
}
function saveNovelty() {
  const f = state.forms.novelty;
  if (!f) return;
  const desc = (f.desc || '').trim();
  if (!desc) return failForm(f, 'Contá qué le pasó a la van.');
  const nov = { id: 'n' + Date.now(), type: f.type, desc, cost: parseNum(f.cost), photo: !!f.photo, at: advanceClock(1) };
  state.novelties.push(nov);
  trackChange('registro', `Novedad · ${nov.type}`);
  if (nov.photo) trackChange('foto', `Foto de novedad · ${nov.type}`);
  initNovelty();
  state.view = 'novelty'; state.screen = 'novelty';
  renderApp();
  scrollPhoneTop();
  if (!state.online) showToast('Novedad guardada en el teléfono. Se sube cuando vuelva la señal.');
  else { showToast('Novedad reportada. El coordinador la revisa.'); kickSync(); }
}

/* ---------- Cierre y caja ---------- */
function setCloseFieldLive(key, val) {
  const f = state.forms.close;
  if (!f) return;
  f[key] = val;
  if (f.error) f.error = '';
}
function updateCloseDiffDom() {
  const f = state.forms.close;
  if (!f) return;
  setHTML('close-diff', closeDiffHTML(f, cashToDeliver()));
}
function setCloseDeclaredLive(val) {
  const f = state.forms.close;
  if (!f) return;
  f.declared = val;
  if (f.error) f.error = '';
  updateCloseDiffDom();
}
function fillDeclared(amount) {
  const f = state.forms.close;
  if (!f) return;
  f.declared = String(amount);
  if (f.error) f.error = '';
  const inp = document.getElementById('close-declared');
  if (inp) inp.value = inputNum(amount);
  updateCloseDiffDom();
}
function submitCloseForm() {
  const f = state.forms.close;
  if (!f) return;
  const odo = parseNum(f.odometer);
  const lastOdo = lastFuelOdometer();
  const startOdo = state.route.van.odometerStart;
  if (!(odo > 0)) return failForm(f, 'Ingresá el odómetro de llegada.');
  if (odo < startOdo) return failForm(f, `El odómetro de llegada no puede ser menor al de salida (${startOdo.toLocaleString('es-CO')} km).`);
  if (odo < lastOdo) return failForm(f, `El odómetro de llegada no puede ser menor al último registrado (${lastOdo.toLocaleString('es-CO')} km).`);
  if (f.declared === '' || f.declared == null) return failForm(f, 'Escribí cuánto efectivo llevás.');
  f.error = '';
  f.step = 'confirm';
  state.view = 'close'; state.screen = 'close';
  renderApp();
  scrollPhoneTop();
}
function confirmClose() {
  const f = state.forms.close;
  if (!f || state.closed) return;
  const odo = parseNum(f.odometer);
  const declared = parseNum(f.declared);
  const at = advanceClock(2);
  const collectedNow = cashCollected();
  const fuelNow = cashFuel(), expNow = cashExpenses();
  const ownName = ownPendingTotal();
  const transferNow = transferCollected();
  const aRendir = collectedNow - fuelNow - expNow;
  state.closed = {
    closedAt: at, odometer: odo,
    cashCollected: collectedNow, cashFuel: fuelNow, cashExpenses: expNow, cashOut: fuelNow + expNow,
    cashToDeliver: aRendir, transfers: transferNow, ownPending: ownName,
    declared, diff: declared - aRendir, pendingStops: pendingCount(), notes: (f.notes || '').trim()
  };
  trackChange('registro', 'Cierre de ruta');
  state.forms.close = null;
  state.view = 'route'; state.screen = 'route';
  renderApp();
  scrollPhoneTop();
  if (!state.online) showToast('Ruta cerrada en el teléfono. Se sube cuando vuelva la señal.');
  else { showToast('Ruta cerrada. Queda pendiente de rendir el efectivo mañana.'); kickSync(); }
}
function closeBack() {
  if (state.closed) return go('route');
  const f = state.forms.close;
  if (f && f.step === 'confirm') {
    f.step = 'form'; f.error = '';
    state.view = 'close'; state.screen = 'close';
    renderApp();
    scrollPhoneTop();
    return;
  }
  go('route');
}

/* ---------- Reabrir parada ---------- */
function askReopen() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  state.reopenConfirm = true;
  renderKeepScroll();
}
function cancelReopen() {
  state.reopenConfirm = false;
  renderKeepScroll();
}
function confirmReopen() {
  if (state.closed) { showToast('La ruta ya está cerrada.'); return; }
  const s = currentStop();
  if (!s) return;
  s.history = s.history || [];
  s.history.push({ at: advanceClock(1), action: 'reabierta', prevStatus: s.status, prevCollected: s.collected || 0, prevMethod: s.collectMethod || '', prevReason: s.reason || '' });
  s.status = 'pendiente';
  s.collected = 0; s.collectMethod = ''; s.receiver = ''; s.receiverDoc = ''; s.photo = false;
  s.diffReason = ''; s.observation = ''; s.reason = ''; s.completedAt = '';
  state.reopenConfirm = false;
  state.view = 'stop-pending'; state.screen = 'stop';
  trackChange('registro', `Reapertura de parada · ${s.client}`);
  renderApp();
  scrollPhoneTop();
  if (!state.online) showToast('Parada reabierta. Queda en el historial y en la cola.');
  else { showToast('Parada reabierta. Queda en el historial.'); kickSync(); }
}

/* ---------- Barra de revisión ---------- */
function toggleNotes() {
  state.annotations = !state.annotations;
  applyChrome();
}
function resetDemo() {
  clearTimeout(toastTimer); clearTimeout(syncTimer); clearTimeout(routeEmptyTimer);
  outboxSeq = 0;
  state = createInitialState();
  state.annotations = window.innerWidth > 1060;
  renderApp();
  scrollPhoneTop();
  showToast('Demo reiniciada.');
}
