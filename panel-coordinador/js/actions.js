/* ================= WJ Logistic · Mockup Panel — acciones y navegación ================= */

/* ---------- Navegación ---------- */
const nav = { stack: ['tablero'], idx: 0 };
let toastTimer = null;

function go(view) {
  if (typeof view !== 'string' || !view) return;
  if (view === state.view) { closeModal(); return; }
  nav.stack = nav.stack.slice(0, nav.idx + 1);
  nav.stack.push(view); nav.idx = nav.stack.length - 1;
  state.view = view;
  if (state.modal) { state.modal = null; state.modalError = ''; }
  delete state.ui.optPreview;
  closeDrawersOnNav();
  renderApp(false);
}
function goBack() {
  if (nav.idx <= 0) return;
  nav.idx--; state.view = nav.stack[nav.idx];
  if (state.modal) { state.modal = null; state.modalError = ''; }
  delete state.ui.optPreview;
  closeDrawersOnNav();
  renderApp(false);
}
function goForward() {
  if (nav.idx >= nav.stack.length - 1) return;
  nav.idx++; state.view = nav.stack[nav.idx];
  delete state.ui.optPreview;
  closeDrawersOnNav();
  renderApp(false);
}

/* ---------- Marco de revisión ---------- */
function isNarrow() { return window.innerWidth < 1720; }
function closeDrawersOnNav() {
  if (!isNarrow()) return;
  document.body.classList.remove('map-open', 'notes-open', 'drawer-open');
  syncReviewButtons();
}
function toggleMap() {
  const b = document.body;
  if (isNarrow()) { b.classList.remove('notes-open'); if (!b.classList.contains('map-open')) { b.classList.add('map-open'); } else b.classList.remove('map-open'); }
  else b.classList.toggle('map-open');
  syncReviewButtons();
}
function toggleNotes() {
  const b = document.body;
  if (isNarrow()) { b.classList.remove('map-open'); if (!b.classList.contains('notes-open')) { b.classList.add('notes-open'); } else b.classList.remove('notes-open'); }
  else b.classList.toggle('notes-open');
  syncReviewButtons();
}
function closeDrawers() {
  document.body.classList.remove('map-open', 'notes-open', 'drawer-open');
  syncReviewButtons();
}
function syncReviewButtons() {
  const b = document.body, narrow = isNarrow();
  const mapOpen = b.classList.contains('map-open'), notesOpen = b.classList.contains('notes-open');
  b.classList.toggle('drawer-open', narrow && (mapOpen || notesOpen));
  const bm = document.getElementById('btn-map'), bn = document.getElementById('btn-notes');
  if (bm) bm.classList.toggle('on', mapOpen);
  if (bn) bn.classList.toggle('on', notesOpen);
}
function togglePhone() {
  state.phoneOnline = !state.phoneOnline;
  const r1 = getRoute('R1');
  if (state.phoneOnline) {
    r1.lastSync = timeLabel();
    state.toast = { msg: `Señal recuperada · la app de Andrés sincronizó sus registros pendientes (${r1.lastSync})`, tone: 'ok' };
  } else {
    state.toast = { msg: `Andrés Pérez quedó sin señal · última sincronización ${r1.lastSync}. Los registros nuevos aún no llegan.`, tone: 'warn' };
  }
  renderApp(true);
}
function resetDemo() {
  state = createInitialState();
  nav.stack = ['tablero']; nav.idx = 0;
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  if (isNarrow()) document.body.classList.remove('map-open', 'notes-open');
  state.toast = { msg: 'Demo reiniciada al estado inicial', tone: 'ok' };
  renderApp(false);
}

/* ---------- Toast ---------- */
function toast(msg, tone) { state.toast = { msg, tone: tone || 'ok' }; showToast(); }
function showToast() {
  const el = document.getElementById('toast'); if (!el) return;
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  if (!state.toast) { el.className = 'p-toast'; el.innerHTML = ''; return; }
  const t = state.toast.tone || 'ok';
  el.innerHTML = `${I(t === 'warn' ? 'alert' : 'check', 15)}<span>${esc(state.toast.msg)}</span>`;
  el.className = 'p-toast show ' + t;
  toastTimer = setTimeout(() => { el.className = 'p-toast'; state.toast = null; toastTimer = null; }, 4800);
}

/* ---------- Filtros ---------- */
function setRutasFilter(f) { state.ui.routeFilter = f; renderApp(true); }
function setRutasDate(iso) { state.ui.rutasDate = iso; state.ui.routeFilter = 'todas'; renderApp(true); }
function setRendFilter(f) { state.ui.rendFilter = f; renderApp(true); }
function setNovFilter(f) { state.ui.novFilter = f; renderApp(true); }
function setDocFilter(f) { state.ui.docFilter = f; renderApp(true); }
function setFuelFilter(f) { state.ui.fuelFilter = f; if (state.view === 'combustible') renderApp(true); else go('combustible'); }
function setRbFilter(f) { state.ui.rbFilter = f; if (state.view === 'reembolsos') renderApp(true); else go('reembolsos'); }
function setReportPeriod(p) { state.ui.reportPeriod = p; renderApp(true); }

/* ---------- Optimizador ---------- */
function openOpt(id) { state.ui.optRouteId = id; delete state.ui.optPreview; go('optimizador'); }
function setOptRoute(id) { state.ui.optRouteId = id; delete state.ui.optPreview; renderApp(true); }
function previewOpt() {
  const r = getRoute(state.ui.optRouteId); if (!canOptimize(r)) return;
  const res = computeOptimization(r);
  state.ui.optPreview = { routeId: r.id, seq: res.seq, current: res.current, optimized: res.optimized, savedKm: res.savedKm, savedMin: res.savedMin };
  renderApp(true);
}
function discardOpt() { delete state.ui.optPreview; renderApp(true); }
function applyOpt() {
  const r = getRoute(state.ui.optRouteId), p = state.ui.optPreview;
  if (!r || !p || p.routeId !== r.id) return;
  tick(1);
  const previous = {};
  (r.stops || []).forEach(s => { previous[s.id] = s.order; });
  const fixed = sortedStops(r).filter(s => s.status !== 'pendiente');
  const byId = Object.fromEntries((r.stops || []).map(s => [s.id, s]));
  let order = fixed.length;
  p.seq.forEach(id => { const s = byId[id]; if (s && s.status === 'pendiente') { s.order = ++order; } });
  r.optimized = { at: timeLabel(), savedKm: p.savedKm, savedMin: p.savedMin, currentKm: p.current.km, optimizedKm: p.optimized.km, previous, seq: p.seq.slice() };
  delete state.ui.optPreview;
  state.toast = { msg: p.savedKm > 0.3 ? `Orden optimizado aplicado a ${r.id} · ahorro estimado ${fmtKm(p.savedKm)} y ${fmtMin(p.savedMin)}` : `Orden optimizado aplicado a ${r.id}`, tone: 'ok' };
  renderApp(true);
}
function restoreOpt() {
  const r = getRoute(state.ui.optRouteId);
  if (!r || !r.optimized) return;
  const prev = r.optimized.previous || {};
  (r.stops || []).forEach(s => { if (prev[s.id] !== undefined) s.order = prev[s.id]; });
  r.optimized = null;
  tick(1);
  state.toast = { msg: `Se restauró el orden anterior de las paradas de ${r.id}`, tone: 'ok' };
  renderApp(true);
}

/* ---------- Combustible ---------- */
function openFuelModal(id) { openModal({ type: 'fuel', id, comment: '' }); }
function approveFuel(id) {
  const f = getFuel(id); if (!f || f.status !== 'pendiente') return;
  tick(1);
  const at = stampToday();
  f.status = 'aprobada'; f.reviewedBy = 'Catalina Ruiz'; f.reviewedAt = at;
  f.comment = state.modal && state.modal.type === 'fuel' ? String(state.modal.comment || '').trim() : '';
  let extra = '';
  if (f.method === 'plata_propia') {
    const rb = state.reimbursements.find(x => x.fuelId === f.id);
    if (rb && rb.status === 'bloqueado') { rb.status = 'pendiente'; rb.note = ''; rb.unlockedAt = at; extra = ' · reembolso de plata propia habilitado para pago'; }
  }
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Carga aprobada · ${getDriver(f.driverId).short} · ${money(f.amount)}${extra}`, tone: 'ok' };
  renderApp(true);
}
function observeFuel(id) {
  const f = getFuel(id); if (!f || f.status !== 'pendiente') return;
  const m = state.modal; const comment = String((m && m.comment) || '').trim();
  if (!comment) { state.modalError = 'Escribe el comentario para el conductor: es obligatorio al observar una carga.'; renderModal(); return; }
  tick(1);
  f.status = 'observada'; f.reviewedBy = 'Catalina Ruiz'; f.reviewedAt = stampToday(); f.comment = comment;
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Carga observada · ${getDriver(f.driverId).short} verá el comentario en su app`, tone: 'warn' };
  renderApp(true);
}

/* ---------- Reembolsos ---------- */
function openRbModal(id) { openModal({ type: 'rb', id, method: 'efectivo', note: '' }); }
function doRb(id) {
  const rb = state.reimbursements.find(x => x.id === id); if (!rb || rb.status !== 'pendiente') return;
  const m = state.modal || {};
  tick(1);
  rb.status = 'reembolsado'; rb.paidAt = stampToday(); rb.payMethod = m.method || 'efectivo'; rb.paidBy = 'Catalina Ruiz'; rb.note = String(m.note || '').trim();
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Reembolso pagado a ${getDriver(rb.driverId).short} · ${money(rb.amount)} (${PAY_METHODS[rb.payMethod] || 'Efectivo'})`, tone: 'ok' };
  renderApp(true);
}

/* ---------- Documentos ---------- */
function addYearsIso(iso, n) { const d = dObj(iso); d.setFullYear(d.getFullYear() + n); return isoOf(d); }
function maxIso(a, b) { return a > b ? a : b; }
function openDocModal(id) {
  const d = state.docs.find(x => x.id === id); if (!d) return;
  openModal({ type: 'doc', docId: id, entity: d.entity, expiry: addYearsIso(maxIso(d.expiry, TODAY_ISO), 1) });
}
function doDoc(id) {
  const d = state.docs.find(x => x.id === id); const m = state.modal; if (!d || !m) return;
  const entity = String(m.entity || '').trim(), expiry = String(m.expiry || '').trim();
  let error = '';
  if (!entity) error = 'Escribe la entidad que expide el documento.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) error = 'Selecciona la nueva fecha de vencimiento.';
  else if (expiry <= TODAY_ISO) error = `La nueva fecha debe ser posterior a hoy (${dateShort(TODAY_ISO)} de 2026).`;
  if (error) { state.modalError = error; renderModal(); return; }
  tick(1);
  d.entity = entity; d.expiry = expiry; d.renewedAt = stampToday(); d.renewedBy = 'Catalina Ruiz';
  state.modal = null; state.modalError = '';
  state.toast = { msg: `${d.type} de ${d.vehicle} renovado · vence ${dateWithYear(expiry)}`, tone: 'ok' };
  renderApp(true);
}

/* ---------- Novedades ---------- */
function openNovModal(id, target) {
  const n = state.novelties.find(x => x.id === id); if (!n) return;
  openModal({ type: 'novelty', id, target: target || 'en_reparacion', note: '', cost: n.cost });
}
function doNov(id) {
  const n = state.novelties.find(x => x.id === id); const m = state.modal; if (!n || !m) return;
  const cost = parseNum(m.cost), note = String(m.note || '').trim(), target = m.target;
  let error = '';
  if (target === 'resuelta' && !note) error = 'Escribe cómo se resolvió la novedad: queda en el historial y lo ve el conductor.';
  if (!error && String(m.cost || '').trim() === '') error = 'Ingresa el costo estimado (puede ser $ 0).';
  if (error) { state.modalError = error; renderModal(); return; }
  tick(1);
  const at = stampToday();
  const v = getVan(n.vehicle);
  if (target === 'en_reparacion') {
    n.status = 'en_reparacion'; n.repairNote = note; n.cost = cost;
    n.history.push({ at, by: 'Catalina Ruiz', text: `Pasó la novedad a reparación${note ? ': «' + note + '»' : '.'}${v && v.status === 'activa' ? ` ${n.vehicle} queda en taller.` : ''}` });
    if (v && v.status === 'activa') v.status = 'en_taller';
    state.toast = { msg: `Novedad en reparación · ${n.vehicle}${v && v.status === 'en_taller' ? ' queda en taller' : ''}`, tone: 'ok' };
  } else {
    n.status = 'resuelta'; n.cost = cost; n.resolution = note; n.resolvedAt = at;
    n.history.push({ at, by: 'Catalina Ruiz', text: `Resolvió la novedad: ${note}` });
    if (v && v.status === 'en_taller') {
      const otherOpen = state.novelties.some(x => x.id !== n.id && x.vehicle === n.vehicle && x.status !== 'resuelta');
      if (!otherOpen) { v.status = 'activa'; state.toast = { msg: `Novedad resuelta · ${n.vehicle} vuelve a estar disponible para rutas`, tone: 'ok' }; }
      else state.toast = { msg: `Novedad resuelta · ${n.vehicle} sigue en taller por otra novedad abierta`, tone: 'warn' };
    } else state.toast = { msg: `Novedad resuelta · ${n.vehicle}`, tone: 'ok' };
  }
  state.modal = null; state.modalError = '';
  renderApp(true);
}

/* ---------- Flota ---------- */
function openVan(placa) {
  if (!getVan(placa)) return;
  if (state.modal) { state.modal = null; state.modalError = ''; }
  go('van-' + placa);
}
function openVanService(placa) { openModal({ type: 'vanService', placa, note: '' }); }
function doVanService(placa) {
  const v = getVan(placa); const m = state.modal; if (!v || !v.maint || !m) return;
  tick(1);
  const at = stampToday(), note = String(m.note || '').trim();
  v.maint.lastKm = v.odo; v.maint.nextKm = v.odo + 5000; v.maint.lastServiceAt = at; v.maint.lastNote = note;
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Service registrado · ${v.placa} · próximo a ${fmtNum(v.maint.nextKm)} km`, tone: 'ok' };
  renderApp(true);
}

/* ---------- Clientes ---------- */
const ZONE_CENTERS = { Norte: [6.34, -75.55], Occidente: [6.245, -75.595], Oriente: [6.17, -75.38], Sur: [6.15, -75.61] };
function openClient(id) { go('cliente-' + id); }
function setClientZone(z) {
  state.ui.clientZone = z;
  document.querySelectorAll('#client-zone-chips .fchip').forEach(el => el.classList.toggle('active', el.dataset.zone === z));
  applyClientFilter();
}
function applyClientFilter() {
  const rows = Array.from(document.querySelectorAll('#client-rows .client-row')); if (!rows.length) return;
  const input = document.getElementById('client-search');
  const term = (input && input.value ? input.value : '').trim().toLowerCase();
  const zone = state.ui.clientZone || 'todas';
  let visible = 0;
  rows.forEach(row => {
    const okZone = zone === 'todas' || row.dataset.zone === zone;
    const okTerm = !term || (row.dataset.search || '').indexOf(term) >= 0;
    const show = okZone && okTerm;
    row.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  const empty = document.getElementById('client-empty');
  if (empty) empty.style.display = visible ? 'none' : '';
  const count = document.getElementById('client-count');
  if (count) {
    const total = rows.length + state.clients.slice(0, 0).length;
    const totalAll = state.clients.length;
    count.textContent = (visible === totalAll && zone === 'todas' && !term) ? plural(totalAll, 'cliente', 'clientes') : `${visible} de ${totalAll} clientes`;
  }
}
function openClientModal(id) {
  const c = id ? getClient(id) : null;
  openModal({ type: 'client', clientId: id || null, name: c ? c.name : '', contact: c ? c.contact : '', phone: c ? c.phone : '', address: c ? c.address : '', city: c ? c.city : '', zone: c ? c.zone : 'Norte', notes: c ? c.notes : '' });
}
function doClient() {
  const m = state.modal; if (!m) return;
  const name = String(m.name || '').trim(), address = String(m.address || '').trim(), city = String(m.city || '').trim();
  const zone = ZONES.indexOf(m.zone) >= 0 ? m.zone : 'Norte';
  const contact = String(m.contact || '').trim(), phone = String(m.phone || '').trim(), notes = String(m.notes || '').trim();
  let error = '';
  if (name.length < 3) error = 'Escribe el nombre del negocio (mínimo 3 caracteres).';
  else if (!address) error = 'Escribe la dirección del cliente.';
  else if (!city) error = 'Escribe el municipio.';
  else if (state.clients.some(c => c.id !== m.clientId && c.name.toLowerCase() === name.toLowerCase())) error = 'Ya existe un cliente con ese nombre en el directorio.';
  if (error) { state.modalError = error; renderModal(); return; }
  tick(1);
  if (m.clientId) {
    const c = getClient(m.clientId); if (!c) return;
    c.name = name; c.address = address; c.city = city; c.zone = zone; c.contact = contact; c.phone = phone; c.notes = notes;
    state.toast = { msg: `Cliente actualizado · ${name}`, tone: 'ok' };
  } else {
    const id = 'c' + pad2(++state.counters.client);
    const base = ZONE_CENTERS[zone] || ZONE_CENTERS.Norte;
    const j = (state.clients.length % 7) - 3;
    state.clients.push({ id, name, zone, address, city, phone, lat: +(base[0] + j * 0.004).toFixed(4), lng: +(base[1] + j * 0.004).toFixed(4), notes, contact });
    state.ui.clientZone = 'todas';
    state.toast = { msg: `Cliente creado · ${name} (${zone})`, tone: 'ok' };
  }
  state.modal = null; state.modalError = '';
  renderApp(true);
}

/* ---------- Agregar paradas ---------- */
function openAddStops() { openModal({ type: 'addStops', selected: [] }); }
function doAddStops() {
  const m = state.modal; if (!m) return;
  const sel = m.selected || [];
  if (!sel.length) { const e = document.getElementById('pick-err'); if (e) { e.innerHTML = `${I('alert', 14)} Selecciona al menos un cliente para agregar.`; e.classList.add('show'); } return; }
  addRouteClients(sel);
}

/* ---------- Usuarios ---------- */
function openUserModal() { openModal({ type: 'user', name: '', email: '', role: 'Coordinador' }); }
function doUser() {
  const m = state.modal; if (!m) return;
  const name = String(m.name || '').trim(), email = String(m.email || '').trim().toLowerCase(), role = m.role || 'Coordinador';
  let error = '';
  if (name.length < 3) error = 'Escribe el nombre completo de la persona.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = 'Escribe un correo electrónico válido (ej.: nombre@wjlogistic.co).';
  else if (state.users.some(u => u.email.toLowerCase() === email)) error = 'Ya hay un usuario con ese correo en el panel.';
  if (error) { state.modalError = error; renderModal(); return; }
  tick(1);
  state.users.push({ id: 'u' + (++state.counters.user), name, email, role, status: 'invitado' });
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Invitación enviada a ${email} · rol ${role}`, tone: 'ok' };
  renderApp(true);
}

/* ---------- Configuración ---------- */
function cfgError(section, msg) {
  const el = document.getElementById('cfg-err-' + section);
  if (el) { el.innerHTML = msg ? `${I('alert', 14)} ${esc(msg)}` : ''; el.classList.toggle('show', !!msg); }
  return !msg;
}
function cfgVal(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function saveCfg(section) {
  const cfg = state.cfg;
  if (section === 'empresa') {
    const name = cfgVal('cfg-co-name').trim(), nit = cfgVal('cfg-co-nit').trim(), phone = cfgVal('cfg-co-phone').trim(), address = cfgVal('cfg-co-address').trim();
    let e = '';
    if (!name) e = 'Escribe la razón social.';
    else if (!nit) e = 'Escribe el NIT.';
    else if (!phone) e = 'Escribe el teléfono.';
    else if (!address) e = 'Escribe la dirección de la bodega.';
    if (!cfgError('empresa', e)) return;
    cfg.company = { name, nit, phone, address };
    doneCfg('Datos de la empresa guardados');
  } else if (section === 'caja') {
    const tol = parseNum(cfgVal('cfg-tol'));
    if (!cfgError('caja', tol > 50000 ? 'La tolerancia no puede superar $ 50.000: deja de ser un control de caja.' : '')) return;
    cfg.tolerance = tol;
    doneCfg(tol ? `Tolerancia guardada: ${money(tol)}` : 'Tolerancia guardada: $ 0 (cuadre exacto)');
  } else if (section === 'docs') {
    const a = parseInt(cfgVal('cfg-doc1'), 10), b = parseInt(cfgVal('cfg-doc2'), 10), c = parseInt(cfgVal('cfg-doc3'), 10);
    let e = '';
    if (!(a > 0) || !(b > 0) || !(c > 0)) e = 'Escribe los tres días de aviso (números mayores que 0).';
    else if (!(a > b && b > c)) e = 'Los avisos deben ir de mayor a menor: primer aviso > segundo > crítico.';
    else if (a > 180) e = 'El primer aviso no puede superar 180 días.';
    if (!cfgError('docs', e)) return;
    cfg.docDays = [a, b, c];
    doneCfg(`Avisos de documentos guardados: ${a} · ${b} · ${c} días`);
  } else if (section === 'fuel') {
    const ref = parseNum(cfgVal('cfg-fuel'));
    let e = '';
    if (ref < 5000 || ref > 50000) e = 'El precio de referencia debe estar entre $ 5.000 y $ 50.000 por galón.';
    if (!cfgError('fuel', e)) return;
    cfg.fuelRef = ref;
    doneCfg(`Precio de referencia guardado: ${money(ref)}/gal`);
  }
}
function doneCfg(msg) {
  tick(1);
  state.toast = { msg, tone: 'ok' };
  renderApp(true);
}

/* ---------- Exportar reportes ---------- */
function csvCell(v) { const s = String(v == null ? '' : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function downloadReport(kind) {
  const period = state.ui.reportPeriod, d = reportData(period);
  let rows = [], name = '';
  const dateTag = period === 'ayer' ? '2026-12-25' : period === 'hoy' ? '2026-12-26' : '2026-12-01_a_2026-12-26';
  if (kind === 'combustible') {
    rows.push(['Fecha', 'Hora', 'Conductor', 'Vehiculo', 'Ruta', 'Estacion', 'Lugar', 'Galones', 'Valor', 'Precio por galon', 'Medio de pago', 'Estado', 'Ticket']);
    d.fuel.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).forEach(f => rows.push([
      f.date, f.time, getDriver(f.driverId).name, f.vehicle, f.routeId, f.station, f.place,
      String(f.gallons).replace('.', ','), f.amount, Math.round(f.amount / f.gallons), methodLabel(f.method), FUEL_STATUS[f.status].label, f.ticket ? 'Si' : 'No'
    ]));
    name = `wj-logistic-combustible-${dateTag}.csv`;
  } else if (kind === 'rendiciones') {
    rows.push(['Ruta', 'Codigo', 'Fecha', 'Conductor', 'Vehiculo', 'Estado', 'A rendir', 'Declarado', 'Recibido', 'Diferencia de rendicion']);
    d.closed.slice().sort((a, b) => a.r.id.localeCompare(b.r.id)).forEach(({ r, s }) => rows.push([
      r.name, r.id, r.date, getDriver(r.driverId).name, r.van, ROUTE_STATUS[r.status].label,
      s.aRendir, s.declarado, s.recibido === null ? '' : s.recibido, s.diffRend === null ? '' : s.diffRend
    ]));
    name = `wj-logistic-rendiciones-${dateTag}.csv`;
  } else return;
  const csv = '\uFEFF' + rows.map(r => r.map(csvCell).join(';')).join('\r\n');
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`Reporte exportado · ${name}`, 'ok');
  } catch (err) {
    toast('El navegador bloqueó la descarga del CSV en esta vista previa', 'warn');
  }
}
