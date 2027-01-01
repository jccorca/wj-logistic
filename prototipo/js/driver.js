/* ================= App del conductor ================= */

function curStop() { return state.driverRoute.stops.find(s => s.id === ui.stopId); }
function driverTab(tab) {
  if (tab === 'fuel') return openFuel();
  if (tab === 'close') return openClose();
  ui.driverScreen = 'route'; ui.stopId = null; ui.fuelSavedId = null;
  renderApp(true);
}

function renderDriver() {
  const scr = ui.driverScreen;
  const active = (scr === 'route' || scr === 'stop' || scr === 'novelty') ? 'route' : scr;
  const tabs = [['route', 'Ruta', 'route'], ['fuel', 'Combustible', 'fuel'], ['close', 'Caja', 'cash']];
  return `<div class="driver-stage"><div class="phone">
    <div class="phone-status"><span>9:41</span><span class="right">${state.online ? I('wifi', 14) : I('wifiOff', 14)} <span style="margin-left:3px">84%</span></span></div>
    <div class="phone-body" id="phone-body">${driverScreenHTML()}</div>
    <nav class="phone-tabs">${tabs.map(t => `<button class="ptab ${active === t[0] ? 'active' : ''}" onclick="driverTab('${t[0]}')">${I(t[2], 20)}<span>${t[1]}</span></button>`).join('')}</nav>
  </div></div>`;
}
function driverScreenHTML() {
  if (ui.driverScreen === 'stop') return renderStop();
  if (ui.driverScreen === 'fuel') return renderFuel();
  if (ui.driverScreen === 'close') return renderClose();
  if (ui.driverScreen === 'novelty') return renderNovelty();
  return renderRouteHome();
}
function driverTop(title, sub, back = "driverTab('route')") {
  return `<div class="d-top"><button class="back-btn" onclick="${back}">${I('arrowLeft', 18)}</button><div><div class="d-top-t">${title}</div><div class="d-top-s">${sub}</div></div></div>`;
}

/* ---------------- Inicio: mi ruta ---------------- */
function renderRouteHome() {
  const r = state.driverRoute, s = r3Summary();
  const pend = s.total - s.delivered - s.noEnt;
  const nextId = (r.stops.find(x => x.status === 'pendiente') || {}).id;
  let banner = '';
  if (r.status === 'cerrada') banner = `<div class="alert-box amber">${I('clock', 16)}<div><b>Ruta cerrada.</b> Esperando validación del coordinador. Podés ver el resumen en <b>Caja</b>.</div></div>`;
  if (r.status === 'observada') banner = `<div class="alert-box red">${I('alert', 16)}<div><b>Cierre observado por el coordinador.</b><br>${esc(r.closing.comment || '')}<br><span class="tiny">Entrá a <b>Caja</b> para revisarlo.</span></div></div>`;
  if (r.status === 'validada') banner = `<div class="alert-box green">${I('check', 16)}<div><b>Cierre validado ✓</b> El coordinador confirmó tu caja.</div></div>`;

  const visible = ui.onlyPending ? r.stops.filter(x => x.status === 'pendiente') : r.stops;
  const rows = visible.map(st => {
    const isNext = st.id === nextId && r.status === 'en_curso';
    const ico = st.status === 'entregada' ? `<span class="stop-ico done">${I('check', 15)}</span>`
      : st.status === 'no_entregada' ? `<span class="stop-ico not">${I('x', 15)}</span>`
      : `<span class="stop-num">${st.order}</span>`;
    const amt = st.status === 'entregada' ? (st.collectMethod === 'cuenta_corriente' ? 'Sin cobro' : fmt(st.collected))
      : (st.method === 'cuenta_corriente' ? 'Sin cobro' : fmt(st.amount));
    const tag = st.status === 'entregada' ? (st.collectMethod === 'cuenta_corriente' ? 'Crédito' : 'Cobrado')
      : st.status === 'no_entregada' ? 'No entregada' : PAY_LABEL[st.method];
    return `<button class="stop-item ${isNext ? 'next' : ''}" onclick="openStop('${st.id}')">
      ${ico}
      <div class="stop-main"><div class="stop-name">${esc(st.client)}</div><div class="stop-meta">${esc(st.city)} · ${esc(st.address)}</div></div>
      <div class="stop-right"><div class="stop-amt">${amt}</div><div class="stop-tag">${isNext ? '<span class="amber-t fw">Siguiente →</span>' : tag}</div></div>
    </button>`;
  }).join('');

  return `
  <div class="d-head">
    <div class="d-head-top">
      <div><div class="d-hello">Hola, ${DRIVER.name.split(' ')[0]} 👋</div><div class="d-route">${r.name}</div><div class="d-route-sub">${r.zone}</div></div>
      <div class="sync-pill ${state.online ? '' : 'off'}">${I(state.online ? 'wifi' : 'wifiOff', 12)} ${state.online ? 'Con señal' : 'Sin señal'}</div>
    </div>
    <div class="van-chip">${I('truck', 14)} <span><b>WJK 482</b> · Chevrolet N300 · Salida ${fmtNum(r.startKm)} km · ${r.startTime}</span></div>
  </div>
  <div class="d-body">
    ${!state.online ? `<div class="alert-box amber">${I('wifiOff', 16)}<div><b>Sin conexión.</b> Podés seguir trabajando: ${state.pendingSync ? `<b>${state.pendingSync} registro${state.pendingSync === 1 ? '' : 's'}</b> guardado${state.pendingSync === 1 ? '' : 's'} en el celular` : 'todo lo que hagas queda guardado en el celular'}. Se sube solo cuando vuelva la señal.</div></div>` : ''}
    ${banner}
    <div class="pcard">
      <div class="pcard-title"><span>Avance de la ruta</span><span class="sub">${s.delivered} de ${s.total} entregadas</span></div>
      <div class="progress"><i style="width:${Math.round(s.delivered / s.total * 100)}%"></i></div>
      <div class="stat3">
        <div class="st"><span>Entregadas</span><b class="green-t">${s.delivered}</b></div>
        <div class="st"><span>Por entregar</span><b>${pend}</b></div>
        <div class="st"><span>Efectivo</span><b>${fmt(s.cash)}</b></div>
      </div>
    </div>
    <div class="quick-row">
      <button class="quick-btn" onclick="driverTab('fuel')"><span class="qi" style="background:#fef3c7;color:#b45309">${I('fuel', 17)}</span> Cargar combustible</button>
      <button class="quick-btn" onclick="openNovelty()"><span class="qi" style="background:#fee2e2;color:#b91c1c">${I('alert', 17)}</span> Reportar novedad</button>
    </div>
    <div class="d-section-label"><span>Paradas (${visible.length})${r.optimized ? `<span class="opt-tag">${I('navigation', 9)} Orden optimizado</span>` : ''}</span><button class="done-toggle" onclick="togglePendingOnly()">${ui.onlyPending ? 'Ver todas' : 'Ver solo pendientes'}</button></div>
    <div class="stop-list">${rows}</div>
  </div>`;
}
function togglePendingOnly() { ui.onlyPending = !ui.onlyPending; renderApp(); }

/* ---------------- Detalle de parada ---------------- */
function openStop(id) {
  const s = state.driverRoute.stops.find(x => x.id === id);
  ui.stopId = id; ui.driverScreen = 'stop';
  if (s.status === 'pendiente') {
    temps.stop = { mode: 'ok', amount: s.method === 'cuenta_corriente' ? '' : String(s.amount), method: s.method === 'transferencia' ? 'transferencia' : 'efectivo', receiver: '', note: '', diffReason: '', evidence: false, reason: '', noNote: '', noEvidence: false, error: '' };
  } else {
    temps.stop = {};
  }
  renderApp(true);
}
function setStopMode(mode) { temps.stop.mode = mode; temps.stop.error = ''; renderApp(); }
function setStopMethod(m) { temps.stop.method = m; temps.stop.error = ''; renderApp(); }
function stopAmountInput(v) { temps.stop.amount = v; temps.stop.error = ''; const d = $('stop-diff'); if (d) d.innerHTML = stopDiffHTML(curStop(), temps.stop); }
function captureStopPhoto() { temps.stop.evidence = true; temps.stop.error = ''; renderApp(); }
function captureNoPhoto() { temps.stop.noEvidence = true; temps.stop.error = ''; renderApp(); }

function stopDiffHTML(s, t) {
  if (s.method === 'cuenta_corriente') return '';
  const collected = parseNum(t.amount);
  if (!(collected > 0) || collected === s.amount) return '';
  const diff = collected - s.amount;
  const opts = DIFF_REASONS.map(r => `<option value="${r}" ${t.diffReason === r ? 'selected' : ''}>${r}</option>`).join('');
  return `<div class="alert-box ${diff < 0 ? 'amber' : 'blue'}">${I('info', 16)}<div><b>Diferencia de cobro:</b> ${diff < 0 ? 'faltan' : 'hay'} ${fmt(Math.abs(diff))} ${diff < 0 ? 'por cobrar' : 'de más'} respecto a lo esperado (${fmt(s.amount)}).
    <div class="field" style="margin-top:8px"><label>Motivo de la diferencia <span class="req">*</span></label><select class="input" onchange="temps.stop.diffReason=this.value"><option value="">Elegí un motivo...</option>${opts}</select></div></div></div>`;
}
function eviPhotoHTML(cap) {
  return `<div class="evi-photo"><span class="stamp">${I('check', 11)} Evidencia</span><span class="cap">${I('camera', 13)} ${cap}</span></div>`;
}

function renderStop() {
  const s = curStop(), r = state.driverRoute, t = temps.stop;
  const head = driverTop(`Parada ${s.order} de ${r.stops.length}`, `${r.name} · ${s.city}`);
  const place = `<div class="pcard">
      <div class="pcard-title" style="margin-bottom:3px">${esc(s.client)}</div>
      <div class="small muted">${esc(s.address)} · ${esc(s.city)}</div>
      <a class="maps-link" href="${stopMapsUrl(s)}" target="_blank" rel="noopener">${I('navigation', 14)} Abrir en Google Maps</a>
      <div class="divider" style="margin:11px 0"></div>
      <div class="row between"><div><div class="tiny muted">${s.method === 'cuenta_corriente' ? 'Pedido a crédito' : 'Monto a cobrar'}</div><div class="amt-big" style="font-size:22px">${s.method === 'cuenta_corriente' ? 'Sin cobro' : fmt(s.amount)}</div></div>
      <span class="pill ${s.method === 'efectivo' ? 'green' : s.method === 'transferencia' ? 'blue' : 'violet'}">${PAY_LABEL[s.method]}</span></div>
    </div>`;

  if (s.status !== 'pendiente' || r.status !== 'en_curso') {
    const ok = s.status === 'entregada';
    const diff = ok && s.collectMethod !== 'cuenta_corriente' ? s.collected - s.amount : 0;
    const lines = ok ? `
      <div class="summary-lines" style="margin-top:10px">
        <div class="ln"><span>Cobrado</span><b>${s.collectMethod === 'cuenta_corriente' ? 'Sin cobro (crédito)' : fmt(s.collected)}</b></div>
        ${s.collectMethod !== 'cuenta_corriente' ? `<div class="ln"><span>Medio</span><b>${PAY_LABEL[s.collectMethod]}</b></div>` : ''}
        ${s.receiver ? `<div class="ln"><span>Recibió</span><b>${esc(s.receiver)}</b></div>` : ''}
        <div class="ln"><span>Hora</span><b>${esc(s.completedAt)}</b></div>
      </div>
      ${diff !== 0 ? `<div class="alert-box amber" style="margin-top:9px">${I('info', 16)}<div>Cobrado ${fmt(Math.abs(diff))} ${diff < 0 ? 'menos' : 'más'} que lo esperado. Motivo: <b>${esc(s.diffReason || 'sin especificar')}</b>.</div></div>` : ''}
      ${s.note ? `<div class="tiny muted" style="margin-top:8px">Nota: ${esc(s.note)}</div>` : ''}`
      : `<div class="summary-lines" style="margin-top:10px">
        <div class="ln"><span>Motivo</span><b>${esc(s.reason)}</b></div>
        ${s.note ? `<div class="ln"><span>Observación</span><b>${esc(s.note)}</b></div>` : ''}
        <div class="ln"><span>Hora</span><b>${esc(s.completedAt)}</b></div>
      </div>`;
    return `${head}<div class="d-body">
      ${place}
      <div class="pcard">
        <div class="row between"><span class="pill ${ok ? 'green' : 'red'}">${I(ok ? 'check' : 'x', 12)} ${ok ? 'Entregada' : 'No entregada'}</span><span class="tiny muted">Registrada en el celular</span></div>
        ${lines}
      </div>
      ${s.evidence ? eviPhotoHTML(ok ? 'Foto de la entrega' : 'Foto de la novedad') : `<div class="alert-box amber">${I('info', 16)}<div>Esta parada no tiene foto registrada.</div></div>`}
      ${r.status === 'en_curso' ? `<button class="btn ghost" onclick="reopenStop()">${I('refresh', 16)} Reabrir parada para corregir</button>` : `<div class="tiny muted" style="text-align:center">La ruta ya está cerrada: para corregir, reabrí el cierre en <b>Caja</b>.</div>`}
    </div>`;
  }

  /* formulario editable */
  let form = '';
  if (t.mode === 'ok') {
    const credit = s.method === 'cuenta_corriente';
    form = `<div class="pcard d-form">
      ${!credit ? `
      <div class="field"><label>Monto cobrado <span class="req">*</span> <span class="muted tiny" style="float:right;font-weight:600">Esperado: ${fmt(s.amount)}</span></label>
        <div class="input-affix"><span class="affix">$</span><input class="input" id="stop-amount" type="text" inputmode="numeric" value="${esc(t.amount)}" oninput="stopAmountInput(this.value)" placeholder="0" autocomplete="off"></div>
      </div>
      <div class="field"><label>Medio de cobro</label>
        <div class="seg2">
          <button class="${t.method === 'efectivo' ? 'sel-ok' : ''}" onclick="setStopMethod('efectivo')">${I('cash', 15)} Efectivo</button>
          <button class="${t.method === 'transferencia' ? 'sel-ok' : ''}" onclick="setStopMethod('transferencia')">${I('receipt', 15)} Transferencia</button>
        </div>
      </div>
      <div id="stop-diff">${stopDiffHTML(s, t)}</div>` : `<div class="alert-box blue">${I('info', 16)}<div>Pedido a crédito: no se cobra en la calle. Solo registrá la entrega y la evidencia.</div></div>`}
      <div class="field"><label>Foto de la entrega <span class="req">*</span></label>
        ${t.evidence ? eviPhotoHTML('Foto · fachada y pedido · ' + nowTime()) : `<button class="capture" onclick="captureStopPhoto()"><span class="c-ic">${I('camera', 19)}</span><span><span class="c-t" style="display:block">Tomar foto</span><span class="c-s" style="display:block">Fachada del local y el pedido entregado</span></span></button>`}
      </div>
      <div class="field"><label>Recibe</label><input class="input" type="text" value="${esc(t.receiver)}" oninput="temps.stop.receiver=this.value" placeholder="Nombre de quien recibe"></div>
      <div class="field"><label>Observaciones (opcional)</label><input class="input" type="text" value="${esc(t.note)}" oninput="temps.stop.note=this.value" placeholder="Ej.: recibió un vecino"></div>
      ${t.error ? `<div class="alert-box red">${I('alert', 16)}<div>${esc(t.error)}</div></div>` : ''}
      <button class="btn primary block" onclick="confirmDelivery()">${I('check', 18)} Confirmar entrega</button>
    </div>`;
  } else {
    form = `<div class="pcard d-form">
      <div class="field"><label>Motivo <span class="req">*</span></label>
        <select class="input" onchange="temps.stop.reason=this.value;temps.stop.error=''"><option value="">Elegí un motivo...</option>${STOP_REASONS.map(x => `<option value="${x}" ${t.reason === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      </div>
      <div class="field"><label>Observación (opcional)</label><textarea class="input" oninput="temps.stop.noNote=this.value" placeholder="Ej.: el local estaba cerrado, volver mañana">${esc(t.noNote || '')}</textarea></div>
      <div class="field"><label>Foto (opcional)</label>
        ${t.noEvidence ? eviPhotoHTML('Foto · ' + nowTime()) : `<button class="capture" onclick="captureNoPhoto()"><span class="c-ic">${I('camera', 19)}</span><span><span class="c-t" style="display:block">Tomar foto</span><span class="c-s" style="display:block">Local cerrado, dirección, etc.</span></span></button>`}
      </div>
      ${t.error ? `<div class="alert-box red">${I('alert', 16)}<div>${esc(t.error)}</div></div>` : ''}
      <button class="btn danger block" onclick="confirmNoDelivery()">${I('x', 18)} Confirmar no entrega</button>
    </div>`;
  }

  return `${head}<div class="d-body">
    ${place}
    <div class="seg2">
      <button class="${t.mode === 'ok' ? 'sel-ok' : ''}" onclick="setStopMode('ok')">${I('check', 16)} Entregado</button>
      <button class="${t.mode === 'no' ? 'sel-no' : ''}" onclick="setStopMode('no')">${I('x', 16)} No entregado</button>
    </div>
    ${form}
  </div>`;
}

function confirmDelivery() {
  const s = curStop(), t = temps.stop, r = state.driverRoute;
  if (!t.evidence) { t.error = 'Tomá la foto de la entrega para continuar.'; return renderApp(); }
  const credit = s.method === 'cuenta_corriente';
  let collected = 0, method = 'cuenta_corriente', diff = 0;
  if (!credit) {
    collected = parseNum(t.amount);
    method = t.method || 'efectivo';
    if (!(collected > 0)) { t.error = 'Ingresá el monto cobrado.'; return renderApp(); }
    diff = collected - s.amount;
    if (diff !== 0 && !t.diffReason) { t.error = 'Indicá el motivo de la diferencia de cobro.'; return renderApp(); }
  }
  s.status = 'entregada'; s.collected = credit ? 0 : collected; s.collectMethod = method;
  s.receiver = (t.receiver || '').trim(); s.note = (t.note || '').trim();
  s.diffReason = diff !== 0 ? t.diffReason : ''; s.evidence = true; s.completedAt = nowTime();
  if (!state.online) state.pendingSync++;
  temps.stop = {}; ui.stopId = null; ui.driverScreen = 'route';
  toast(state.online ? 'Entrega registrada ✓' : 'Entrega guardada en el celular · se sube al volver la señal');
  renderApp(true);
}
function confirmNoDelivery() {
  const s = curStop(), t = temps.stop;
  if (!t.reason) { t.error = 'Elegí el motivo por el que no se entregó.'; return renderApp(); }
  s.status = 'no_entregada'; s.reason = t.reason; s.note = (t.noNote || '').trim();
  s.evidence = !!t.noEvidence; s.collected = 0; s.collectMethod = null; s.completedAt = nowTime();
  if (!state.online) state.pendingSync++;
  temps.stop = {}; ui.stopId = null; ui.driverScreen = 'route';
  toast(state.online ? 'No entrega registrada' : 'No entrega guardada en el celular');
  renderApp(true);
}
function reopenStop() {
  const s = curStop();
  Object.assign(s, { status: 'pendiente', collected: 0, collectMethod: null, receiver: '', note: '', reason: '', diffReason: '', evidence: false, completedAt: '' });
  if (!state.online) state.pendingSync++;
  toast('Parada reabierta'); openStop(s.id);
}

/* ---------------- Cargar combustible ---------------- */
function openFuel() {
  temps.fuel = { amount: '', gallons: '', odo: '', station: 'Terpel', method: 'efectivo_caja', receipt: false, error: '' };
  ui.fuelSavedId = null; ui.driverScreen = 'fuel'; renderApp(true);
}
function fuelMethodNote(m) {
  if (m === 'efectivo_caja') return 'Se descuenta de tu efectivo a rendir en el cierre de la ruta.';
  if (m === 'tarjeta_empresa') return 'No afecta tu caja: es un gasto de la empresa.';
  return 'La empresa te reembolsa este monto (queda como reembolso pendiente).';
}
function fuelAlertsHTML(tf) {
  const v = getVehicle('WJK 482');
  const amount = parseNum(tf.amount), gallons = parseNum(tf.gallons), odo = parseNum(tf.odo);
  if (!(amount > 0 && gallons > 0 && odo > 0)) return '';
  const alerts = fuelAlerts(v, odo, gallons, amount);
  if (!alerts.length) return `<div class="alert-box green">${I('check', 16)}<div>Sin alertas: precio y rendimiento dentro de lo habitual.</div></div>`;
  return `<div class="alert-box amber">${I('alert', 16)}<div><b>Se guardará con observaciones para el coordinador:</b><ul>${alerts.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div></div>`;
}
function fuelInput(field, val) { temps.fuel[field] = val; temps.fuel.error = ''; const el = $('fuel-alerts'); if (el) el.innerHTML = fuelAlertsHTML(temps.fuel); }
function setFuelMethod(m) { temps.fuel.method = m; temps.fuel.error = ''; renderApp(); }
function captureFuelReceipt() { temps.fuel.receipt = true; temps.fuel.error = ''; renderApp(); }

function renderFuel() {
  const r = state.driverRoute;
  const head = driverTop('Cargar combustible', 'Ruta Norte · WJK 482');
  if (ui.fuelSavedId) {
    const f = state.fuelLoads.find(x => x.id === ui.fuelSavedId);
    if (f) {
      const note = f.method === 'efectivo_caja' ? `Se descontaron <b>${fmt(f.amount)}</b> de tu efectivo a rendir.`
        : f.method === 'tarjeta_empresa' ? 'No afecta tu caja: es un gasto de la empresa.'
        : `Reembolso pendiente para vos: <b>${fmt(f.amount)}</b>.`;
      return `${head}<div class="d-body">
        <div class="done-screen"><div class="big-ic">${I('check', 32)}</div><h3>Carga registrada</h3><p>Queda <b>pendiente de validación</b> por el coordinador.${state.online ? '' : ' Sin señal: se subirá cuando vuelva la conexión.'}</p></div>
        <div class="pcard">
          <div class="summary-lines">
            <div class="ln"><span>Vehículo</span><b><span class="plate">${f.vehicle}</span></b></div>
            <div class="ln"><span>Estación</span><b>${esc(f.station)} · ${esc(f.place || '')}</b></div>
            <div class="ln"><span>Galones</span><b>${fmtGal(f.gallons)} gal</b></div>
            <div class="ln"><span>Odómetro</span><b>${fmtNum(f.odo)} km</b></div>
            <div class="ln"><span>Medio de pago</span><b>${METHOD_LABEL[f.method]}</b></div>
            <div class="ln total"><span>Monto</span><b>${fmt(f.amount)}</b></div>
          </div>
        </div>
        <div class="alert-box blue">${I('info', 16)}<div>${note}</div></div>
        ${f.alerts && f.alerts.length ? `<div class="alert-box amber">${I('alert', 16)}<div><b>Marcada para revisar:</b><ul>${f.alerts.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div></div>` : ''}
        ${!state.online ? `<div class="alert-box amber">${I('wifiOff', 16)}<div>Guardada en el celular. Se sube sola al volver la señal.</div></div>` : ''}
        <button class="btn primary block" onclick="driverTab('route')">Volver a la ruta</button>
        <button class="btn ghost block" onclick="openFuel()">Cargar otra</button>
      </div>`;
    }
  }
  if (r.status !== 'en_curso') {
    return `${head}<div class="d-body">
      <div class="alert-box amber">${I('info', 16)}<div>La ruta ya fue cerrada${r.status === 'validada' ? ' y validada' : ''}. Si cargaste combustible después del cierre, avisá al coordinador para que lo registre desde el panel.</div></div>
      <button class="btn primary block" onclick="driverTab('route')">Volver a la ruta</button>
    </div>`;
  }
  const t = temps.fuel;
  const mine = state.fuelLoads.filter(f => f.routeId === 'R3' && f.conductor === DRIVER.name && isToday(f.date));
  const mineHTML = mine.length ? `<div class="pcard">
      <div class="pcard-title" style="margin-bottom:8px"><span>Mis cargas de hoy</span></div>
      <div style="display:flex;flex-direction:column;gap:7px">
        ${mine.map(f => `<div class="row between" style="gap:8px"><div><div class="small fw">${esc(f.station)} · ${fmtGal(f.gallons)} gal</div><div class="tiny muted">${f.time} · ${fmt(f.amount)} · ${METHOD_SHORT[f.method]}</div></div><span class="pill ${FUEL_STATUS[f.status].pill}">${FUEL_STATUS[f.status].label}</span></div>`).join('')}
      </div>
    </div>` : '';
  return `${head}<div class="d-body">
    <div class="pcard vehicle-card">
      <div class="van-ico">${I('truck', 22)}</div>
      <div class="grow"><span class="plate">WJK 482</span> <span class="small fw" style="margin-left:5px">Chevrolet N300</span><div class="tiny muted" style="margin-top:4px">Asignada a tu ruta de hoy · Último odómetro: ${fmtNum(48210)} km</div></div>
    </div>
    <div class="pcard d-form">
      <div class="field"><label>Foto del ticket <span class="req">*</span></label>
        ${t.receipt
          ? `<div class="evi-photo" style="height:100px"><span class="stamp">${I('check', 11)} Ticket capturado</span><span class="cap">${I('camera', 13)} Comprobante · ${esc(t.station)}</span></div>`
          : `<button class="capture" onclick="captureFuelReceipt()"><span class="c-ic">${I('camera', 19)}</span><span><span class="c-t" style="display:block">Tomar foto del ticket</span><span class="c-s" style="display:block">Debe verse la placa, galones, total y odómetro</span></span></button>`}
      </div>
      <div class="input-row">
        <div class="field"><label>Monto total <span class="req">*</span></label><div class="input-affix"><span class="affix">$</span><input class="input" type="text" inputmode="numeric" value="${esc(t.amount)}" oninput="fuelInput('amount', this.value)" placeholder="0"></div></div>
        <div class="field"><label>Galones <span class="req">*</span></label><div class="input-suffix"><input class="input" type="text" inputmode="decimal" value="${esc(t.gallons)}" oninput="fuelInput('gallons', this.value)" placeholder="0,00" style="padding-right:38px"><span class="suf">gal</span></div></div>
      </div>
      <div class="input-row">
        <div class="field"><label>Odómetro <span class="req">*</span></label><div class="input-suffix"><input class="input" type="text" inputmode="numeric" value="${esc(t.odo)}" oninput="fuelInput('odo', this.value)" placeholder="48.XXX" style="padding-right:34px"><span class="suf">km</span></div></div>
        <div class="field"><label>Estación</label><select class="input" onchange="temps.fuel.station=this.value;temps.fuel.error=''">${['Terpel', 'Biomax', 'Mobil', 'Primax', 'Texaco'].map(x => `<option ${t.station === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Medio de pago</label>
        <div class="seg3">${[['efectivo_caja', 'Efectivo caja'], ['tarjeta_empresa', 'Tarjeta empresa'], ['plata_propia', 'Plata propia']].map(m => `<button class="${t.method === m[0] ? 'active' : ''}" onclick="setFuelMethod('${m[0]}')">${m[1]}</button>`).join('')}</div>
        <div class="tiny muted" id="fuel-method-note" style="margin-top:6px">${fuelMethodNote(t.method)}</div>
      </div>
      <div id="fuel-alerts">${fuelAlertsHTML(t)}</div>
      ${t.error ? `<div class="alert-box red">${I('alert', 16)}<div>${esc(t.error)}</div></div>` : ''}
      <button class="btn primary block" onclick="saveFuel()">${I('fuel', 18)} Guardar carga</button>
    </div>
    <div class="tiny muted" style="text-align:center;padding:0 12px">${state.online ? 'Se envía al coordinador para validación.' : 'Sin señal: queda guardada en el celular y se sube sola al volver la conexión.'}</div>
    ${mineHTML}
  </div>`;
}
function saveFuel() {
  const t = temps.fuel, v = getVehicle('WJK 482');
  if (!t.receipt) { t.error = 'Sacá la foto del ticket para continuar.'; return renderApp(); }
  const amount = parseNum(t.amount), gallons = parseNum(t.gallons), odo = parseNum(t.odo);
  if (!(amount > 0)) { t.error = 'Ingresá el monto total del ticket.'; return renderApp(); }
  if (!(gallons > 0)) { t.error = 'Ingresá los galones que figuran en el ticket.'; return renderApp(); }
  if (!(odo > 0)) { t.error = 'Ingresá el odómetro del ticket.'; return renderApp(); }
  const alerts = fuelAlerts(v, odo, gallons, amount);
  const prev = state.fuelLoads.filter(f => f.vehicle === 'WJK 482' && f.odo < odo).sort((a, b) => b.odo - a.odo)[0];
  const load = {
    id: uid('F'), date: offsetISO(0), time: nowTime(), conductor: DRIVER.name, vehicle: 'WJK 482',
    station: t.station, place: 'Carga en ruta', gallons, price: amount / gallons, amount, odo,
    method: t.method, status: 'pendiente', kmPerGal: prev && gallons > 0 ? (odo - prev.odo) / gallons : null,
    alerts, reembolso: t.method === 'plata_propia' ? 'pendiente' : 'no_aplica', synced: state.online, routeId: 'R3', isNew: true
  };
  state.fuelLoads.unshift(load);
  if (!state.online) state.pendingSync++;
  ui.fuelSavedId = load.id; temps.fuel = {};
  toast(state.online ? 'Carga guardada · pendiente de validación' : 'Carga guardada en el celular');
  renderApp(true);
}

/* ---------------- Cerrar ruta / caja ---------------- */
function openClose() {
  temps.close = { endKm: '', counted: '', error: '' };
  ui.driverScreen = 'close'; ui.fuelSavedId = null; renderApp(true);
}
function closeInput(field, val) { temps.close[field] = val; temps.close.error = ''; updateClosePreview(); }
function closeLastFuelOdo() {
  const odos = state.fuelLoads.filter(f => f.routeId === 'R3' && isToday(f.date) && f.status !== 'observada').map(f => f.odo);
  return Math.max(state.driverRoute.startKm, ...odos);
}
function closeKmInfoHTML() {
  const r = state.driverRoute, t = temps.close;
  if (t.endKm === '' || t.endKm === undefined) return `<div class="tiny muted" style="margin-top:7px">Ingresá el odómetro al llegar a la base.</div>`;
  const endKm = parseNum(t.endKm), startKm = r.startKm, lastOdo = closeLastFuelOdo();
  if (endKm <= startKm) return `<div class="alert-box red" style="margin-top:8px">${I('alert', 16)}<div>El odómetro de llegada debe ser mayor al de salida (${fmtNum(startKm)} km).</div></div>`;
  if (endKm < lastOdo) return `<div class="alert-box red" style="margin-top:8px">${I('alert', 16)}<div>El odómetro de llegada no puede ser menor al de la última carga de combustible (${fmtNum(lastOdo)} km).</div></div>`;
  return `<div class="alert-box green" style="margin-top:8px">${I('check', 16)}<div>Recorrido de la ruta: <b>${fmtNum(endKm - startKm)} km</b></div></div>`;
}
function closeDiffHTML() {
  const t = temps.close, fig = r3Figures();
  if (t.counted === '' || t.counted === undefined) return `<div class="tiny muted" style="margin-top:8px">Ingresá el efectivo que entregás para calcular la diferencia.</div>`;
  const counted = parseNum(t.counted), d = counted - fig.aRendir;
  if (d === 0) return `<div class="diff-pill ok" style="margin-top:9px">${I('check', 16)} Cuadre exacto: no falta ni sobra dinero</div>`;
  if (d < 0) return `<div class="diff-pill bad" style="margin-top:9px">${I('alert', 16)} Faltan ${fmt(-d)} · descuadre</div><div class="tiny muted" style="margin-top:6px">El cierre quedará observado para revisión del coordinador.</div>`;
  return `<div class="diff-pill warn" style="margin-top:9px">${I('info', 16)} Sobran ${fmt(d)} respecto a lo esperado</div><div class="tiny muted" style="margin-top:6px">El cierre quedará observado para revisión del coordinador.</div>`;
}
function updateClosePreview() {
  const k = $('km-info'); if (k) k.innerHTML = closeKmInfoHTML();
  const d = $('close-diff'); if (d) d.innerHTML = closeDiffHTML();
}
function setCloseExact() { temps.close.counted = String(r3Figures().aRendir); temps.close.error = ''; renderApp(); }
function setCloseShort() { temps.close.counted = String(Math.max(0, r3Figures().aRendir - 10000)); temps.close.error = ''; renderApp(); }
function reopenClose() {
  const r = state.driverRoute, cl = r.closing;
  temps.close = { endKm: String(cl.endKm), counted: String(cl.counted), error: '' };
  r.closing = null; r.status = 'en_curso';
  toast('Cierre reabierto · ajustá y volvé a cerrar'); renderApp(true);
}

function renderClose() {
  const r = state.driverRoute, fig = r3Figures(), s = r3Summary();
  if (r.status === 'en_curso') {
    const t = temps.close;
    const pend = s.total - s.delivered - s.noEnt;
    return `${driverTop('Cerrar ruta y caja', 'Ruta Norte · ' + s.total + ' paradas')}<div class="d-body">
      ${pend > 0 ? `<div class="alert-box blue">${I('info', 16)}<div>Quedan <b>${pend} parada${pend === 1 ? '' : 's'}</b> sin registrar. Si cerrás ahora se marcan como «no visitadas».</div></div>` : `<div class="alert-box green">${I('check', 16)}<div>¡Todas las paradas tienen registro!</div></div>`}
      <div class="pcard d-form">
        <div class="pcard-title" style="margin-bottom:2px"><span>Kilometraje</span><span class="sub">Salida: ${fmtNum(r.startKm)} km</span></div>
        <div class="field"><label>Odómetro de llegada <span class="req">*</span></label><div class="input-suffix"><input class="input" type="text" inputmode="numeric" value="${esc(t.endKm)}" oninput="closeInput('endKm', this.value)" placeholder="Ej.: 48.395" style="padding-right:34px"><span class="suf">km</span></div></div>
        <div id="km-info">${closeKmInfoHTML()}</div>
      </div>
      <div class="pcard">
        <div class="pcard-title"><span>Caja de la ruta</span><span class="sub">${s.delivered} entregas</span></div>
        <div class="summary-lines">
          <div class="ln"><span>Recaudado en efectivo</span><b>${fmt(fig.cash)}</b></div>
          ${fig.items.map(it => `<div class="ln sub"><span>− ${esc(it.label)}</span><b>− ${fmt(it.amount)}</b></div>`).join('')}
          <div class="ln"><span>Total gastos en efectivo</span><b>− ${fmt(fig.expenses)}</b></div>
          <div class="ln total"><span>Efectivo a rendir</span><b>${fmt(fig.aRendir)}</b></div>
        </div>
      </div>
      <div class="pcard d-form">
        <div class="field"><label>Efectivo que entregás <span class="req">*</span></label>
          <div class="input-affix"><span class="affix">$</span><input class="input" type="text" inputmode="numeric" value="${esc(t.counted)}" oninput="closeInput('counted', this.value)" placeholder="0"></div>
          <div class="quick-amounts"><button class="qchip" onclick="setCloseExact()">Usar monto exacto (${fmt(fig.aRendir)})</button><button class="qchip" onclick="setCloseShort()">Simular faltante de $10.000</button></div>
        </div>
        <div id="close-diff">${closeDiffHTML()}</div>
        ${t.error ? `<div class="alert-box red">${I('alert', 16)}<div>${esc(t.error)}</div></div>` : ''}
        <button class="btn primary block" onclick="requestClose()">${I('check', 18)} Cerrar ruta</button>
      </div>
      <div class="tiny muted" style="text-align:center;padding:0 10px">Al cerrar, el coordinador recibe tu cierre y valida la caja desde el panel.</div>
    </div>`;
  }

  /* cierre ya realizado (o validado / observado) */
  const cl = r.closing, st = ROUTE_STATUS[r.status];
  let banner = '';
  if (r.status === 'cerrada') banner = `<div class="alert-box amber">${I('clock', 16)}<div><b>Ruta cerrada · esperando validación.</b><br>El coordinador todavía no revisó tu caja. Podés verla en el <b>Panel coordinador</b>.</div></div>`;
  if (r.status === 'observada') banner = `<div class="alert-box red">${I('alert', 16)}<div><b>Cierre observado por el coordinador.</b><br>${esc(cl.comment || 'Sin comentario.')}<br><span class="tiny">Reabrí el cierre, corregí y volvé a enviarlo.</span></div></div>`;
  if (r.status === 'validada') banner = `<div class="alert-box green">${I('check', 16)}<div><b>Cierre validado ✓</b> El coordinador confirmó el efectivo recibido. ¡Buen trabajo!</div></div>`;
  const cols = cl.cash + cl.expenses - cl.aRendir; /* = 0 */
  return `${driverTop('Cierre de ruta', 'Ruta Norte · ' + s.total + ' paradas')}<div class="d-body">
    ${banner}
    <div class="pcard">
      <div class="row between"><span class="tiny muted fw" style="text-transform:uppercase;letter-spacing:.05em">Efectivo rendido</span><span class="pill ${st.pill}">${st.label}</span></div>
      <div class="amt-big" style="margin:6px 0 9px">${fmt(cl.counted)}</div>
      <div class="diff-pill ${cl.diff === 0 ? 'ok' : cl.diff < 0 ? 'bad' : 'warn'}">${I(cl.diff === 0 ? 'check' : 'alert', 16)} ${cl.diff === 0 ? 'Cuadre exacto' : cl.diff < 0 ? `Faltan ${fmt(-cl.diff)}` : `Sobran ${fmt(cl.diff)}`}</div>
      <div class="divider" style="margin:12px 0"></div>
      <div class="summary-lines">
        <div class="ln"><span>Recaudado en efectivo</span><b>${fmt(cl.cash)}</b></div>
        ${cl.expenseItems.map(it => `<div class="ln sub"><span>− ${esc(it.label)}</span><b>− ${fmt(it.amount)}</b></div>`).join('')}
        <div class="ln"><span>Total gastos en efectivo</span><b>− ${fmt(cl.expenses)}</b></div>
        <div class="ln total"><span>Efectivo a rendir</span><b>${fmt(cl.aRendir)}</b></div>
        <div class="ln"><span>Efectivo entregado</span><b>${fmt(cl.counted)}</b></div>
      </div>
      <div class="tiny muted" style="margin-top:9px">Cerrada a las ${esc(cl.at)} · ${s.km} km recorridos · ${s.delivered} entregadas · ${s.noEnt} no entregadas</div>
    </div>
    ${(r.status === 'cerrada' || r.status === 'observada') ? `<button class="btn ghost block" onclick="reopenClose()">${I('refresh', 16)} Reabrir cierre para corregir</button>` : ''}
    <button class="btn primary block" onclick="driverTab('route')">Volver a la ruta</button>
  </div>`;
}
function requestClose() {
  const t = temps.close, r = state.driverRoute;
  const endKm = parseNum(t.endKm), counted = parseNum(t.counted);
  if (!(endKm > r.startKm)) { t.error = `Ingresá un odómetro de llegada mayor a ${fmtNum(r.startKm)} km.`; return renderApp(); }
  if (endKm < closeLastFuelOdo()) { t.error = `El odómetro de llegada no puede ser menor al de tu última carga de combustible (${fmtNum(closeLastFuelOdo())} km).`; return renderApp(); }
  if (!(counted > 0)) { t.error = 'Ingresá el efectivo que entregás.'; return renderApp(); }
  t.error = '';
  const pend = r.stops.filter(s => s.status === 'pendiente').length;
  if (pend > 0) { ui.modal = { type: 'confirmClose', count: pend }; renderModal(); return; }
  doCloseRoute();
}
function doCloseRoute() {
  const r = state.driverRoute, t = temps.close, fig = r3Figures();
  const endKm = parseNum(t.endKm), counted = parseNum(t.counted);
  r.stops.filter(s => s.status === 'pendiente').forEach(s => { s.status = 'no_entregada'; s.reason = 'No visitada (cierre)'; s.completedAt = nowTime(); });
  r.closing = { endKm, km: endKm - r.startKm, cash: fig.cash, expenseItems: fig.items, expenses: fig.expenses, aRendir: fig.aRendir, counted, diff: counted - fig.aRendir, at: nowTime(), comment: '' };
  r.status = 'cerrada';
  if (!state.online) state.pendingSync++;
  ui.modal = null; temps.close = {};
  toast(state.online ? 'Ruta cerrada · pendiente de validación' : 'Ruta cerrada en el celular · se sube al volver la señal');
  renderApp(true);
}

/* ---------------- Reportar novedad ---------------- */
function openNovelty() { temps.nov = { type: 'mecanica', desc: '', photo: false, error: '' }; ui.driverScreen = 'novelty'; renderApp(true); }
function captureNovPhoto() { temps.nov.photo = true; temps.nov.error = ''; renderApp(); }
function renderNovelty() {
  const t = temps.nov;
  return `${driverTop('Reportar novedad', 'WJK 482 · Ruta Norte')}<div class="d-body">
    <div class="pcard d-form">
      <div class="field"><label>Tipo de novedad</label><select class="input" onchange="temps.nov.type=this.value">${Object.keys(NOV_TYPES).map(k => `<option value="${k}" ${t.type === k ? 'selected' : ''}>${NOV_TYPES[k].label}</option>`).join('')}</select></div>
      <div class="field"><label>¿Qué pasó? <span class="req">*</span></label><textarea class="input" oninput="temps.nov.desc=this.value" placeholder="Ej.: la van hace un ruido raro al frenar, llanta pinchada, rayón...">${esc(t.desc || '')}</textarea></div>
      <div class="field"><label>Foto (opcional)</label>
        ${t.photo ? eviPhotoHTML('Foto de la novedad · ' + nowTime()) : `<button class="capture" onclick="captureNovPhoto()"><span class="c-ic">${I('camera', 19)}</span><span><span class="c-t" style="display:block">Tomar foto</span><span class="c-s" style="display:block">Daño, llanta, documento, etc.</span></span></button>`}
      </div>
      ${t.error ? `<div class="alert-box red">${I('alert', 16)}<div>${esc(t.error)}</div></div>` : ''}
      <button class="btn primary block" onclick="saveNovelty()">${I('alert', 18)} Enviar novedad</button>
    </div>
    <div class="tiny muted" style="text-align:center;padding:0 10px">La novedad queda asociada a la van WJK 482, a tu nombre y a esta ruta.</div>
  </div>`;
}
function saveNovelty() {
  const t = temps.nov;
  const desc = (t.desc || '').trim();
  if (desc.length < 8) { t.error = 'Describí la novedad con un poco más de detalle.'; return renderApp(); }
  state.novelties.unshift({ id: uid('N'), vehicle: 'WJK 482', driver: DRIVER.name, date: offsetISO(0), type: t.type, desc, cost: 0, status: 'reportada', resolution: '', resolvedAt: '', synced: state.online, routeId: 'R3', isNew: true });
  if (!state.online) state.pendingSync++;
  temps.nov = {}; ui.driverScreen = 'route';
  toast(state.online ? 'Novedad enviada al coordinador' : 'Novedad guardada en el celular · se sube al volver la señal');
  renderApp(true);
}
