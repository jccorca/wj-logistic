/* ================= WJ Logistic · Mockup Panel — detalle de ruta, rendición y nueva ruta ================= */

function renderRoute(view) {
  const id = view.replace(/^ruta-/, '');
  const r = getRoute(id);
  if (!r) return `${pHead('Ruta no encontrada', 'La ruta solicitada no existe')}<div class="pcard"><div class="empty">Vuelve a <button class="link-inline" onclick="go('rutas')">Rutas</button>.</div></div>`;
  return isClosed(r) ? renderRendicionDetail(r) : renderLiveRoute(r);
}

function backLink(label, view) {
  return `<button type="button" class="back-link" onclick="go('${view}')">${I('arrowLeft', 15)} ${label}</button>`;
}

/* ---------------- Ruta en curso o planificada ---------------- */
function activityFor(r) {
  const items = [];
  (r.stops || []).forEach(s => {
    if (s.status === 'entregada') items.push({ t: s.completedAt, cls: 'green', icon: 'check', html: `Entrega ${s.order} · ${esc(s.client)} · <b>${money(s.collected)}</b> ${s.collectMethod === 'transferencia' ? 'transferencia' : 'efectivo'}${s.collected !== s.expected ? ` <span class="amber-t fw">(esperado ${money(s.expected)})</span>` : ''}` });
    else if (s.status === 'no_entregada') items.push({ t: s.completedAt, cls: 'red', icon: 'x', html: `No entrega ${s.order} · ${esc(s.client)}${s.observation ? ` · ${esc(s.observation)}` : ''}` });
  });
  state.fuelLoads.filter(f => f.routeId === r.id).forEach(f => items.push({ t: f.time, cls: 'violet', icon: 'fuel', html: `Combustible ${esc(f.station)} · ${fmtGal(f.gallons)} gal · <b>${money(f.amount)}</b> (${methodLabel(f.method)})` }));
  state.expenses.filter(e => e.routeId === r.id).forEach(e => items.push({ t: e.time, cls: 'gray', icon: 'receipt', html: `Gasto · ${esc(e.desc)} · <b>${money(e.amount)}</b> (${methodLabel(e.method)})` }));
  return items.sort((a, b) => b.t.localeCompare(a.t));
}

function renderLiveRoute(r) {
  const d = getDriver(r.driverId), v = getVan(r.van), s = routeSummary(r);
  const isPlan = r.status === 'planificada';
  const offline = r.id === 'R1' && !state.phoneOnline;
  const stops = sortedStops(r);
  const pend = stops.filter(x => x.status === 'pendiente');
  const nextId = (pend[0] || {}).id;
  const opt = r.optimized;
  const syncTxt = r.lastSync || '—';

  let kpis;
  if (isPlan) {
    kpis = `<div class="kpis k4">
      ${kpi({ lab: 'Paradas programadas', icon: 'route', tint: 'tint-blue', val: s.total, sub: `Salida hoy a las ${fmtSale(r.saleTime)}` })}
      ${kpi({ lab: 'Valor esperado', icon: 'cash', tint: 'tint-violet', sm: true, val: money(s.expectedTotal), sub: 'Suma de montos esperados' })}
      ${kpi({ lab: 'Esperado en efectivo', icon: 'wallet', tint: 'tint-green', sm: true, val: money(s.expectedCash), sub: 'Entra a la caja al cobrar' })}
      ${kpi({ lab: 'Esperado por transferencia', icon: 'bank', tint: 'tint-blue', sm: true, val: money(s.expectedTransfers), sub: 'No entra a la caja' })}
    </div>`;
  } else {
    kpis = `<div class="kpis k4">
      ${kpi({ lab: 'Avance', icon: 'route', tint: 'tint-blue', val: `${s.delivered}<span class="k-of"> / ${s.total}</span>`, sub: `${s.pending} pendientes${s.noEnt ? ` · ${plural(s.noEnt, 'no entregada', 'no entregadas')}` : ''}` })}
      ${kpi({ lab: 'Efectivo a rendir', icon: 'cash', tint: 'tint-amber', sm: true, val: money(s.aRendir), sub: 'Parcial · se liquida al cerrar' })}
      ${kpi({ lab: 'Transferencias', icon: 'bank', tint: 'tint-blue', sm: true, val: money(s.transfers), sub: 'No entran a la caja' })}
      ${kpi({ lab: 'Evidencias', icon: 'camera', tint: 'tint-green', val: s.evid, sub: 'Fotos de entregas y comprobantes' })}
    </div>`;
  }

  let banners = '';
  if (offline) banners += `<div class="alert-box amber">${I('wifiOff', 16)}<div><b>Celular sin señal.</b> Última sincronización ${syncTxt}. ${esc(d.short)} sigue registrando en su teléfono; las entregas y evidencias llegan cuando vuelva la señal.</div></div>`;
  if (isPlan) banners += `<div class="alert-box blue">${I('info', 16)}<div><b>Ruta planificada para hoy a las ${fmtSale(r.saleTime)}.</b> ${esc(d.name)} la recibe al sincronizar su app. Puedes optimizar las paradas antes de que salga.</div></div>`;
  if (opt) banners += `<div class="alert-box ${offline ? 'amber' : 'green'}">${I('navigation', 16)}<div><b>Orden optimizado aplicado a las ${opt.at}</b> · ${opt.savedKm > 0.3 ? `ahorra ~${fmtKm(opt.savedKm)} y ~${fmtMin(opt.savedMin)} en el tramo pendiente.` : 'las paradas quedaron en el mejor orden encontrado.'} ${offline ? 'El celular está sin señal: se enviará al recuperar la conexión.' : 'El conductor ya ve el nuevo orden en su app.'}</div></div>`;

  /* Caja / valor esperado */
  let cajaCard;
  if (isPlan) {
    cajaCard = `<div class="pcard">
      <div class="pcard-h"><div><h3>Valor esperado de la ruta</h3><div class="sub">Antes de salir no hay recaudo ni gastos</div></div>${pill('Planificada', 'gray')}</div>
      <div class="calc">
        <div class="ln"><span>Total esperado de las ${s.total} paradas</span><b>${money(s.expectedTotal)}</b></div>
        <div class="ln sub"><span>Se cobra en efectivo</span><b>${money(s.expectedCash)}</b></div>
        <div class="ln sub"><span>Se cobra por transferencia</span><b>${money(s.expectedTransfers)}</b></div>
        <div class="ln total"><span>Efectivo que debería rendir<small>Si se cobra todo lo esperado y no hay gastos de caja</small></span><b>${money(s.expectedCash)}</b></div>
      </div>
      <div class="hint">${I('info', 13)} Al salir, la ruta pasa a <b>En curso</b> y la caja se calcula en vivo con lo entregado, el combustible y los gastos pagados con efectivo de caja.</div>
    </div>`;
  } else {
    cajaCard = `<div class="pcard">
      <div class="pcard-h"><div><h3>Caja de la ruta</h3><div class="sub">Cifras en vivo · ${offline ? 'última sincronización ' + syncTxt : 'actualizada con lo sincronizado a las ' + syncTxt}</div></div>${pill('Parcial', 'blue')}</div>
      <div class="calc">
        <div class="ln"><span>Recaudado en efectivo</span><b>${money(s.cash)}</b></div>
        <div class="ln sub"><span>− Combustible pagado con caja</span><b>− ${money(s.cashFuel)}</b></div>
        <div class="ln sub"><span>− Otros gastos de caja</span><b>− ${money(s.cashOther)}</b></div>
        <div class="ln total"><span>Efectivo a rendir<small>Si la ruta se cerrara ahora</small></span><b>${money(s.aRendir)}</b></div>
      </div>
      <div class="mini-grid">
        <div class="mini"><span>Transferencias <em>no entran a la caja</em></span><b>${money(s.transfers)}</b></div>
        <div class="mini"><span>Pagado con plata propia <em>reembolsable al conductor</em></span><b>${money(s.own)}</b></div>
      </div>
      <div class="hint">${I('info', 13)} Al cerrar, ${esc(d.short)} declara el efectivo que lleva. La rendición se registra mañana en el panel: <b>recibido − a rendir</b>.</div>
    </div>`;
  }

  /* Tabla de paradas */
  const rows = stops.map(st => {
    const isNext = st.id === nextId;
    const numCls = st.status === 'entregada' ? 'done' : st.status === 'no_entregada' ? 'not' : isNext ? 'next' : 'pend';
    const stPill = st.status === 'entregada' ? pill('Entregada', 'green') : st.status === 'no_entregada' ? pill('No entregada', 'red') : pill('Pendiente', 'gray');
    let cobrado = '<span class="muted">—</span>';
    if (st.status === 'entregada') {
      const diff = st.collected !== st.expected;
      cobrado = `<div class="t-main">${money(st.collected)}</div><div class="t-sub ${diff ? 'amber-t fw' : ''}">${diff ? `Esperado ${money(st.expected)} · ${esc(st.diffReason || 'monto distinto')}` : methodLabel(st.collectMethod)}</div>`;
    }
    return `<tr class="${isNext ? 'row-next' : ''}">
      <td><span class="snum ${numCls}">${st.order}</span></td>
      <td><div class="t-main t-name">${esc(st.client)}</div><div class="t-sub">${esc(st.address)} · ${esc(st.city)}</div>${st.observation ? `<div class="t-sub t-obs">${esc(st.observation)}</div>` : ''}</td>
      <td class="num"><div class="t-main">${money(st.expected)}</div><div class="t-sub">${methodLabel(st.method)}</div></td>
      <td>${stPill}${isNext ? ' <span class="next-tag">Siguiente</span>' : ''}</td>
      <td class="num">${cobrado}</td>
      <td class="hide-sm center">${st.photo ? `<span class="ev-yes" title="Foto adjunta">${I('camera', 15)}</span>` : '<span class="muted">—</span>'}</td>
      <td class="num hide-sm">${st.completedAt || '<span class="muted">—</span>'}</td>
    </tr>`;
  }).join('');

  const stopsCard = `<div class="pcard">
    <div class="pcard-h"><div><h3>Paradas</h3><div class="sub">${s.total} paradas · ${s.delivered} entregadas${s.noEnt ? ` · ${s.noEnt} no entregada${s.noEnt > 1 ? 's' : ''}` : ''} · ${s.pending} pendientes</div></div>${opt ? pill('Orden optimizado', 'blue', 'navigation') : ''}</div>
    <div class="tbl-wrap"><table class="tbl tbl-stops">
      <thead><tr><th>#</th><th>Cliente</th><th class="num">Esperado</th><th>Estado</th><th class="num">Cobrado</th><th class="hide-sm center">Evidencia</th><th class="num hide-sm">Hora</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </div>`;

  /* Columna lateral */
  const act = activityFor(r);
  const actHTML = isPlan ? `<div class="empty">Sin movimientos todavía. La ruta sale a las ${fmtSale(r.saleTime)}.</div>`
    : (act.length ? act.slice(0, 8).map(a => `<div class="tl-item"><span class="tl-time">${a.t}</span><span class="tl-dot t-${a.cls}">${I(a.icon, 11, 2.2)}</span><span class="tl-text">${a.html}</span></div>`).join('') : '<div class="empty">Todavía no hay movimientos sincronizados.</div>');

  const side = `<div class="pcard">
      <div class="pcard-h"><h3>Conductor y vehículo</h3></div>
      <div class="person"><span class="avatar lg">${esc(d.initials)}</span><div class="person-t"><b>${esc(d.name)}</b><span>${esc(d.phone)} · Licencia ${esc(d.license || 'C2')}</span></div><a class="icon-btn" href="tel:${esc(d.phone).replace(/\s/g, '')}" title="Llamar a ${esc(d.short)}">${I('phone', 15)}</a></div>
      <div class="kv-list">
        <div><span>Vehículo</span><b><button type="button" class="plate-btn" onclick="openVan('${r.van}')" title="Ver ficha de la van">${r.van}</button> ${esc(v ? v.brand + ' ' + v.year : '')}</b></div>
        ${isPlan ? `<div><span>Salida programada</span><b>Hoy ${fmtSale(r.saleTime)}</b></div>` : `<div><span>Odómetro de salida</span><b>${fmtNum(r.odoStart)} km</b></div><div><span>Último odómetro reportado</span><b>${fmtNum(r.lastFuelOdo)} km</b></div><div><span>Salida</span><b>${r.saleTime}</b></div><div><span>Última sincronización</span><b>${offline ? '<span class="amber-t">' + syncTxt + ' · sin señal</span>' : syncTxt}</b></div>`}
      </div>
    </div>
    <div class="pcard">
      <div class="pcard-h"><div><h3>Actividad reciente</h3><div class="sub">${offline ? 'El celular está sin señal: puede faltar lo más reciente' : 'Lo último que llegó de la app'}</div></div></div>
      <div class="tl">${offline ? `<div class="tl-item"><span class="tl-time">${syncTxt}</span><span class="tl-dot t-amber">${I('wifiOff', 11, 2.2)}</span><span class="tl-text">Se perdió la señal del celular de ${esc(d.short)}.</span></div>` : ''}${actHTML}</div>
    </div>`;

  return `${backLink(r.date === TODAY_ISO ? 'Rutas del día' : 'Rutas', 'rutas')}
    <div class="phead">
      <div class="phead-main">
        <div class="phead-title-row"><h1 class="p-title">${r.name}</h1>${statusPill(r.status)}<span class="pill gray">${r.id}</span><span class="sync-chip ${offline ? 'off' : 'on'}">${I(offline ? 'wifiOff' : 'wifi', 12)} ${offline ? 'Sin señal · última sync ' + syncTxt : 'Sincronizada ' + syncTxt}</span></div>
        <div class="p-sub">${esc(d.name)} · ${r.van} ${v ? esc(v.brand + ' ' + v.year) : ''} · ${esc(r.zone)} · ${r.date === TODAY_ISO ? 'hoy, ' + dateLong(r.date) : relDay(r.date).toLowerCase() + ', ' + dateLong(r.date)}</div>
      </div>
      <div class="phead-actions">${canOptimize(r) ? `<button class="btn soft sm" onclick="openOpt('${r.id}')">${I('navigation', 14)} Abrir optimizador</button>` : ''}</div>
    </div>
    ${banners}${kpis}
    <div class="grid-route"><div class="col-main">${cajaCard}${stopsCard}</div><div class="col-side">${side}</div></div>`;
}
function fmtSale(hhmm) {
  const p = hhmm.split(':').map(Number), h = p[0], m = p[1];
  const ap = h >= 12 ? 'p. m.' : 'a. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad2(m)} ${ap}`;
}

/* ================= Rendición (rutas cerradas de ayer) ================= */
function getRecForm(id) { if (!state.ui.recForm[id]) state.ui.recForm[id] = { value: '', comment: '' }; return state.ui.recForm[id]; }

function recPlan(r, uf) {
  const c = r.closing;
  const raw = String((uf && uf.value) || '').trim();
  const has = raw !== '';
  const value = has ? parseNum(raw) : 0;
  const diff = has ? value - c.aRendir : 0;
  const tolOk = has && withinTolerance(diff);
  const observedCierre = r.status === 'observada' && c.observedKind === 'cierre';
  const needsComment = has && !tolOk;
  let label = 'Registrar efectivo recibido', cls = 'primary', outcome = 'observada';
  if (has && tolOk) {
    if (r.status === 'cerrada') { label = 'Registrar y validar rendición'; cls = 'green'; outcome = 'validada'; }
    else { label = observedCierre ? 'Registrar efectivo recibido' : 'Registrar rendición'; cls = 'primary'; outcome = 'observada'; }
  } else if (has) {
    label = r.status === 'cerrada' ? 'Registrar y observar rendición' : 'Registrar y mantener observada';
    cls = 'orange'; outcome = 'observada';
  }
  return { has, value, diff, tolOk, observedCierre, needsComment, label, cls, outcome };
}

function recResultHTML(r, plan, error) {
  if (error) return `<div class="rec-result bad">${I('alert', 15)}<div>${esc(error)}</div></div>`;
  const a = r.closing.aRendir;
  if (!plan.has) return `<div class="rec-result neutral">${I('info', 15)}<div>Ingresa el efectivo contado. La diferencia se calcula contra lo esperado (${money(a)}).</div></div>`;
  if (plan.tolOk) {
    let extra = '';
    if (plan.outcome === 'validada') extra = ' La ruta queda <b>Validada</b>.';
    else if (plan.observedCierre) extra = ' La observación previa sigue abierta hasta que decidas validarla.';
    return `<div class="rec-result ok">${I('check', 15)}<div><b>${Math.abs(plan.diff) === 0 ? 'Cuadre exacto' : 'Diferencia dentro de la tolerancia'}:</b> diferencia ${signed(plan.diff)}.${extra}</div></div>`;
  }
  if (plan.diff < 0) return `<div class="rec-result bad">${I('alert', 15)}<div><b>Faltan ${money(-plan.diff)}.</b> La ruta quedará <b>Observada</b>; escribe el comentario para el conductor.</div></div>`;
  return `<div class="rec-result warn">${I('alert', 15)}<div><b>Sobran ${money(plan.diff)}.</b> La ruta quedará <b>Observada</b>; escribe el comentario para el conductor.</div></div>`;
}

function recActionsHTML(r, plan) {
  const obs = r.status === 'cerrada' ? `<button type="button" class="btn ghost" onclick="openObserveCierre('${r.id}')">${I('alert', 15)} Observar cierre sin recibir</button>` : '';
  return `${obs}<button type="button" class="btn ${plan.cls}" id="rec-btn-${r.id}" onclick="registerReceived('${r.id}')">${plan.label}</button>`;
}

function updateRecUI(id) {
  const r = getRoute(id); if (!r || !r.closing) return;
  const uf = getRecForm(id), plan = recPlan(r, uf);
  const res = document.getElementById('rec-result-' + id); if (res) res.innerHTML = recResultHTML(r, plan, '');
  const btn = document.getElementById('rec-btn-' + id); if (btn) { btn.className = 'btn ' + plan.cls; btn.textContent = plan.label; }
  const wrap = document.getElementById('rec-comment-wrap-' + id); if (wrap) wrap.classList.toggle('hidden', !plan.needsComment);
  const err = document.getElementById('rec-err-' + id); if (err) err.innerHTML = '';
}
function onRecInput(id, el) {
  const uf = getRecForm(id);
  uf.value = inputNum(el.value);
  el.value = uf.value;
  updateRecUI(id);
}
function onRecComment(id, value) { getRecForm(id).comment = value; }

function registerReceived(id) {
  const r = getRoute(id); if (!r || !r.closing) return;
  const uf = getRecForm(id), plan = recPlan(r, uf);
  let error = '';
  if (!plan.has) error = 'Ingresa el efectivo recibido antes de continuar.';
  else if (plan.needsComment && !String(uf.comment || '').trim()) error = 'Escribe el comentario para el conductor: con una diferencia distinta de $ 0 la rendición queda observada.';
  if (error) {
    const res = document.getElementById('rec-result-' + id); if (res) res.innerHTML = recResultHTML(r, plan, error);
    const inp = document.getElementById('rec-input-' + id);
    if (!plan.has && inp) inp.focus();
    else { const ta = document.getElementById('rec-comment-' + id); if (ta) ta.focus(); }
    return;
  }
  openModal({ type: 'confirmRec', routeId: id });
}

function doRegisterReceived(id) {
  const r = getRoute(id); if (!r || !r.closing) return;
  const uf = getRecForm(id), plan = recPlan(r, uf);
  if (!plan.has) return;
  const c = r.closing, comment = String(uf.comment || '').trim();
  tick(1);
  const at = stampToday();
  c.recibido = plan.value; c.recibidoAt = at; c.recibidoBy = 'Catalina Ruiz';
  let msg;
  if (r.status === 'cerrada') {
    c.history.push({ at, by: 'Catalina Ruiz', text: `Registró el efectivo recibido: ${money(plan.value)}.` });
    if (plan.tolOk) {
      r.status = 'validada'; c.validatedAt = at; c.validatedBy = 'Catalina Ruiz'; c.comment = comment; c.commentBy = comment ? 'Catalina Ruiz' : ''; c.commentAt = comment ? at : '';
      c.history.push({ at, by: 'Catalina Ruiz', text: `Validó la rendición. Diferencia ${signed(plan.diff)}${comment ? ' · Comentario: «' + comment + '»' : ''}.` });
      msg = `Rendición validada · ${r.name} (${r.id})`;
    } else {
      r.status = 'observada'; c.observedKind = 'rendicion'; c.comment = comment; c.commentBy = 'Catalina Ruiz'; c.commentAt = at;
      c.history.push({ at, by: 'Catalina Ruiz', text: `${plan.diff < 0 ? 'Faltan' : 'Sobran'} ${money(Math.abs(plan.diff))} frente a lo esperado. Observó la rendición: «${comment}».` });
      msg = `Rendición observada · se notificó a ${getDriver(r.driverId).short}`;
    }
  } else {
    // ya venía observada antes de recibir (por cierre, paradas o evidencias)
    if (plan.tolOk) {
      c.history.push({ at, by: 'Catalina Ruiz', text: `Registró el efectivo recibido: ${money(plan.value)}. ${Math.abs(plan.diff) === 0 ? 'Sin diferencia' : 'Diferencia de ' + signed(plan.diff)}. La observación previa sigue abierta.` });
      msg = 'Efectivo recibido registrado · la observación previa sigue abierta';
    } else {
      c.history.push({ at, by: 'Catalina Ruiz', text: `Registró el efectivo recibido: ${money(plan.value)}. ${plan.diff < 0 ? 'Faltan' : 'Sobran'} ${money(Math.abs(plan.diff))} frente a lo esperado.` });
      c.observedKind = 'rendicion';
      c.history.push({ at, by: 'Catalina Ruiz', text: `Observó la rendición: «${comment}». (La observación anterior queda en el historial).` });
      c.comment = comment; c.commentBy = 'Catalina Ruiz'; c.commentAt = at;
      msg = `Rendición observada · se notificó a ${getDriver(r.driverId).short}`;
    }
  }
  delete state.ui.recForm[id];
  state.modal = null;
  state.toast = { msg, tone: plan.outcome === 'validada' ? 'ok' : 'warn' };
  renderApp(true);
}

function openObserveCierre(id) {
  openModal({ type: 'observeCierre', routeId: id, comment: '' });
}
function doObserveCierre(id, comment) {
  const r = getRoute(id); if (!r || !r.closing) return;
  const text = String(comment || '').trim();
  if (!text) { state.modalError = 'Escribe el motivo de la observación: el conductor lo verá en su app.'; renderModal(); return; }
  const c = r.closing;
  tick(1);
  const at = stampToday();
  r.status = 'observada'; c.observedKind = 'cierre'; c.comment = text; c.commentBy = 'Catalina Ruiz'; c.commentAt = at;
  c.history.push({ at, by: 'Catalina Ruiz', text: `Observó el cierre antes de recibir el efectivo: «${text}».` });
  state.modal = null; state.modalError = '';
  state.toast = { msg: 'Cierre observado · el conductor lo verá en su app', tone: 'warn' };
  renderApp(true);
}

function openAdjust(id) { openModal({ type: 'adjust', routeId: id, sign: 'suma', value: '', note: '' }); }
function doAdjust(id) {
  const r = getRoute(id); const m = state.modal; if (!r || !r.closing || !m) return;
  const c = r.closing;
  const amount = parseNum(m.value);
  if (!amount) { state.modalError = 'Ingresa el monto del ajuste (mayor que $ 0).'; renderModal(); return; }
  const signedAmt = m.sign === 'resta' ? -amount : amount;
  const nueva = c.recibido + c.adjustments.reduce((a, x) => a + x.amount, 0) + signedAmt;
  if (nueva < 0) { state.modalError = 'El ajuste no puede dejar el efectivo recibido en negativo.'; renderModal(); return; }
  tick(1);
  const at = stampToday(), note = String(m.note || '').trim();
  c.adjustments.push({ amount: signedAmt, note, at, by: 'Catalina Ruiz' });
  const nuevaDif = nueva - c.aRendir;
  c.history.push({ at, by: 'Catalina Ruiz', text: `Registró un ajuste de rendición: ${signed(signedAmt)}${note ? ' · ' + note.replace(/[.\\s]+$/, '') : ''}. Efectivo recibido final: ${money(nueva)} (diferencia ${signed(nuevaDif)}).` });
  state.modal = null; state.modalError = '';
  state.toast = { msg: withinTolerance(nuevaDif) ? `Ajuste registrado · la diferencia quedó en ${signed(nuevaDif)}. Ya puedes validar el cierre` : `Ajuste registrado · la diferencia queda en ${signed(nuevaDif)}`, tone: withinTolerance(nuevaDif) ? 'ok' : 'warn' };
  renderApp(true);
}

function openValidate(id) { openModal({ type: 'confirmValidate', routeId: id }); }
function doValidate(id) {
  const r = getRoute(id); if (!r || !r.closing) return;
  const c = r.closing, eff = effRecibido(r), diff = eff - c.aRendir;
  tick(1);
  const at = stampToday();
  r.status = 'validada'; c.validatedAt = at; c.validatedBy = 'Catalina Ruiz';
  const prev = c.observedKind === 'cierre' ? c.comment : '';
  c.history.push({ at, by: 'Catalina Ruiz', text: `Validó la rendición. Recibido ${money(eff)} · a rendir ${money(c.aRendir)} · diferencia ${signed(diff)}.${prev ? ' Observación previa resuelta: «' + prev + '».' : ''}` });
  state.modal = null; state.modalError = '';
  state.toast = { msg: `Rendición validada · ${r.name} (${r.id})`, tone: 'ok' };
  renderApp(true);
}

function renderRendicionDetail(r) {
  const c = r.closing, s = routeSummary(r), d = getDriver(r.driverId), v = getVan(r.van);
  const uf = getRecForm(r.id), plan = recPlan(r, uf);
  const eff = effRecibido(r);
  const diffR = s.diffRend;
  const tol = Number(state.cfg.tolerance) || 0;
  const fmtDateTime = t => (t && t.split('· ')[1]) || '';

  const stats = `<div class="stat-strip">
    <div class="stat"><span>Paradas</span><b>${s.delivered}/${s.total}</b><em>${s.noEnt ? plural(s.noEnt, 'no entregada', 'no entregadas') : 'todas entregadas'}</em></div>
    <div class="stat"><span>Evidencias</span><b>${s.evid}</b><em>fotos y comprobantes</em></div>
    <div class="stat"><span>Km recorridos</span><b>${fmtNum(s.km, 1)} km</b><em>cerrada ${r.closedAt}</em></div>
    <div class="stat"><span>A rendir</span><b>${money(s.aRendir)}</b><em>declaró ${money(s.declarado)}</em></div>
  </div>`;

  /* Liquidación de caja */
  let cierreNote;
  if (s.diffCierre === 0) cierreNote = `<div class="rec-result ok">${I('check', 15)}<div><b>Declaró exactamente lo esperado.</b> Sin aviso al cerrar.</div></div>`;
  else if (s.diffCierre < 0) cierreNote = `<div class="rec-result warn">${I('clock', 15)}<div><b>Aviso al conductor al cerrar: faltan ${money(-s.diffCierre)}.</b> No es el descuadre oficial; se confirma al registrar el efectivo recibido.</div></div>`;
  else cierreNote = `<div class="rec-result warn">${I('clock', 15)}<div><b>Aviso al conductor al cerrar: sobran ${money(s.diffCierre)}.</b> No es el descuadre oficial; se confirma al registrar el efectivo recibido.</div></div>`;

  const liq = `<div class="calc">
      <div class="ln"><span>Recaudado en efectivo</span><b>${money(c.cash)}</b></div>
      <div class="ln sub"><span>− Combustible pagado con caja</span><b>− ${money(c.cashFuel)}</b></div>
      <div class="ln sub"><span>− Otros gastos de caja</span><b>− ${money(c.cashOther)}</b></div>
      <div class="ln total"><span>Efectivo a rendir<small>Recaudado − gastos de caja</small></span><b>${money(c.aRendir)}</b></div>
      <div class="ln sub"><span>Declarado por ${esc(d.short)} al cerrar</span><b>${money(c.declarado)}</b></div>
      <div class="ln sub"><span>Diferencia de cierre <em>declarado − a rendir</em></span><b class="${s.diffCierre === 0 ? 'zero' : s.diffCierre < 0 ? 'neg' : 'pos'}">${signed(s.diffCierre)}</b></div>
    </div>
    ${cierreNote}
    <div class="mini-grid single"><div class="mini"><span>Transferencias cobradas <em>no entran a la caja</em></span><b>${money(c.transfers)}</b></div></div>`;

  /* Rendición */
  let rendBody = '';
  if (c.recibido === null) {
    rendBody = `<div class="rec-form">
      <label class="field-lab" for="rec-input-${r.id}">Efectivo recibido hoy</label>
      <div class="money-input"><span>$</span><input id="rec-input-${r.id}" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(uf.value)}" oninput="onRecInput('${r.id}', this)" aria-describedby="rec-help-${r.id}"></div>
      <div class="field-help" id="rec-help-${r.id}">A rendir: <b>${money(c.aRendir)}</b> · Declarado por el conductor: <b>${money(c.declarado)}</b>. Escribe el efectivo que cuentas hoy.</div>
      <div id="rec-result-${r.id}">${recResultHTML(r, plan, '')}</div>
      <div id="rec-comment-wrap-${r.id}" class="${plan.needsComment ? '' : 'hidden'}">
        <label class="field-lab" for="rec-comment-${r.id}">Comentario para el conductor <span class="req">obligatorio si hay diferencia</span></label>
        <textarea id="rec-comment-${r.id}" class="input" rows="2" placeholder="Ej.: revisé el conteo con Óscar y faltan $ 18.300; los trae mañana." oninput="onRecComment('${r.id}', this.value)">${esc(uf.comment)}</textarea>
      </div>
      <div class="field-err" id="rec-err-${r.id}">${state.modalError && state.modal && state.modal.type === 'confirmRec' ? esc(state.modalError) : ''}</div>
      <div class="rec-actions" id="rec-actions-${r.id}">${recActionsHTML(r, plan)}</div>
      <div class="tiny muted">Al registrar, el movimiento queda en la trazabilidad con tu nombre y la hora.</div>
    </div>`;
  } else {
    const adjLines = c.adjustments.map(a => `<div class="ln sub"><span>Ajuste · ${esc(a.note || 'sin nota')} <em>${esc(a.at)}</em></span><b>${signed(a.amount)}</b></div>`).join('');
    const finalLine = c.adjustments.length ? `<div class="ln"><span>Efectivo recibido final <em>${money(c.recibido)} ${s.adj >= 0 ? '+' : '−'} ${money(Math.abs(s.adj))} en ajustes</em></span><b>${money(eff)}</b></div>` : `<div class="ln"><span>Efectivo recibido <em>hoy ${fmtDateTime(c.recibidoAt)}</em></span><b>${money(eff)}</b></div>`;
    let resBox = '', acts = '', help = '';
    const diffCls = diffR === 0 ? 'zero' : diffR < 0 ? 'neg' : 'pos';
    if (r.status === 'validada') {
      resBox = `<div class="rec-result ok">${I('check', 16)}<div><b>Rendición validada.</b> ${diffR === 0 ? 'El efectivo recibido coincide con lo esperado.' : `El efectivo recibido quedó dentro de la tolerancia (diferencia ${signed(diffR)}).`} Validó ${esc(c.validatedBy || 'Catalina Ruiz')} · ${esc(c.validatedAt || '')}.</div></div>`;
    } else if (diffR !== null && withinTolerance(diffR)) {
      const prevObs = c.observedKind === 'cierre';
      resBox = `<div class="rec-result ${prevObs ? 'warn' : 'ok'}">${I(prevObs ? 'alert' : 'check', 16)}<div>${prevObs ? `<b>Observada antes de recibir el efectivo.</b> ${esc(c.comment)}<div class="tiny" style="margin-top:4px">El efectivo recibido coincide con lo esperado (diferencia ${signed(diffR)}). Si la observación ya se resolvió, valida el cierre. Observó ${esc(c.commentBy)} · ${esc(c.commentAt)}.</div>` : `<b>Diferencia dentro de la tolerancia (${money(tol)}):</b> ${signed(diffR)}. Puedes validar el cierre.`}</div></div>`;
      acts = `<div class="rec-actions"><button class="btn ghost" onclick="openAdjust('${r.id}')">${I('edit', 15)} Registrar ajuste</button><button class="btn green" onclick="openValidate('${r.id}')">${I('check', 15)} Validar cierre</button></div>`;
    } else {
      const prevObs = c.observedKind === 'cierre';
      resBox = `<div class="rec-result bad">${I('alert', 16)}<div><b>${prevObs ? 'Observación previa · ' : 'Rendición observada · '}${diffR < 0 ? 'faltan' : 'sobran'} ${money(Math.abs(diffR))}.</b>${prevObs ? ' ' + esc(c.comment) : ''}${c.comment ? `<div class="tiny" style="margin-top:4px">${prevObs ? 'Comentario de la rendición' : 'Comentario'}: «${esc(String(c.comment).replace(/[.\s]+$/, ''))}» · ${esc(c.commentBy)} · ${esc(c.commentAt)}.</div>` : ''}</div></div>`;
      acts = `<div class="rec-actions"><button class="btn soft" onclick="openAdjust('${r.id}')">${I('edit', 15)} Registrar ajuste</button></div>`;
      help = `<div class="hint">${I('info', 13)} Para validar, la diferencia debe quedar en <b>$ 0</b>${tol ? ` (o dentro de la tolerancia de ${money(tol)})` : ''}. Registra un ajuste si ${esc(d.short)} entrega lo que falta o si hay que corregir el conteo.</div>`;
    }
    rendBody = `<div class="calc">
        <div class="ln"><span>Efectivo a rendir</span><b>${money(c.aRendir)}</b></div>
        ${adjLines}${finalLine}
        <div class="ln total"><span>Diferencia de rendición<small>recibido − a rendir</small></span><b class="${diffCls}">${signed(diffR)}</b></div>
      </div>
      ${resBox}${acts}${help}`;
  }

  const hist = c.history.slice().reverse().map(h => `<div class="tl-item"><span class="tl-time tl-at">${esc(h.at)}</span><span class="tl-dot t-navy">${I('check', 11, 2.4)}</span><span class="tl-text"><b>${esc(h.by)}</b> · ${esc(h.text)}</span></div>`).join('');

  return `${backLink('Rendiciones de ayer', 'rendiciones')}
    <div class="phead">
      <div class="phead-main">
        <div class="phead-title-row"><h1 class="p-title">${r.name} <span class="th-light">· ${r.id}</span></h1>${statusPill(r.status)}<span class="pill gray">${I('calendar', 12)} vie 25 dic · cerrada ${r.closedAt}</span></div>
        <div class="p-sub">${esc(d.name)} · ${r.van} ${v ? esc(v.brand + ' ' + v.year) : ''} · ${esc(r.zone)}</div>
      </div>
      <div class="phead-actions">${r.date === YDAY_ISO ? `<button class="btn ghost sm" onclick="openVan('${r.van}')">${I('truck', 14)} Ver van</button>` : ''}</div>
    </div>
    ${stats}
    <div class="grid-route">
      <div class="col-main">
        <div class="pcard">
          <div class="pcard-h"><div><h3>Liquidación de caja</h3><div class="sub">Al cierre · viernes 25 de diciembre, ${r.closedAt}</div></div>${pill('Cerrada', 'gray', 'lock')}</div>
          ${liq}
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Rendición · día siguiente</h3><div class="sub">${c.recibido === null ? 'Pendiente de recibir el efectivo' : 'Efectivo recibido y diferencia oficial'}</div></div>${c.recibido === null ? pill('Por rendir', 'amber', 'clock') : (r.status === 'validada' ? pill('Validada', 'green', 'check') : pill('Observada', 'red', 'alert'))}</div>
          ${rendBody}
        </div>
      </div>
      <div class="col-side">
        <div class="pcard">
          <div class="pcard-h"><h3>Conductor y vehículo</h3></div>
          <div class="person"><span class="avatar lg">${esc(d.initials)}</span><div class="person-t"><b>${esc(d.name)}</b><span>${esc(d.phone)}</span></div><a class="icon-btn" href="tel:${esc(d.phone).replace(/\s/g, '')}" title="Llamar">${I('phone', 15)}</a></div>
          <div class="kv-list">
            <div><span>Vehículo</span><b><button type="button" class="plate-btn" onclick="openVan('${r.van}')">${r.van}</button> ${esc(v ? v.brand + ' ' + v.year : '')}</b></div>
            <div><span>Zona</span><b>${esc(r.zone)}</b></div>
            <div><span>Jornada</span><b>${r.saleTime} a ${r.closedAt}</b></div>
            <div><span>Rendición</span><b>${c.recibido === null ? 'Hoy (sáb 26)' : 'Registrada hoy ' + fmtDateTime(c.recibidoAt)}</b></div>
          </div>
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Trazabilidad</h3><div class="sub">Cada movimiento queda con autor y hora</div></div></div>
          <div class="tl">${hist}</div>
        </div>
      </div>
    </div>`;
}

/* ================= Nueva ruta ================= */
function driversForDate(iso, exceptForm) {
  return Object.values(DRIVERS).map(d => {
    const busy = state.routes.find(r => r.date === iso && r.driverId === d.id);
    return { d, busy: !!busy };
  });
}
function vanForNewRoute(placa) { return getVan(placa); }

function renderNuevaRuta() {
  if (!state.ui.routeForm) state.ui.routeForm = { date: NEXT_ISO, driverId: '', van: '', name: '', zone: '', stops: [], error: '' };
  const f = state.ui.routeForm;
  const dateOpts = [[NEXT_ISO, 'Lunes 28 de diciembre'], [TODAY_ISO, 'Sábado 26 de diciembre · hoy']].map(o => `<option value="${o[0]}" ${f.date === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('');
  const driverOpts = driversForDate(f.date).map(x => `<option value="${x.d.id}" ${f.driverId === x.d.id ? 'selected' : ''} ${x.busy ? 'disabled' : ''}>${esc(x.d.name)}${x.busy ? ' · ya tiene ruta ese día' : ''}</option>`).join('');
  const vanOpts = state.vans.map(v => {
    const dis = v.status !== 'activa';
    const tag = v.status === 'en_taller' ? ' · en taller, no asignable' : v.status === 'baja' ? ' · dada de baja' : '';
    return `<option value="${v.placa}" ${f.van === v.placa ? 'selected' : ''} ${dis ? 'disabled' : ''}>${v.placa} · ${esc(v.brand)} ${v.year}${tag}</option>`;
  }).join('');
  const total = f.stops.reduce((a, x) => a + (Number(x.expected) || 0), 0);
  const cash = f.stops.filter(x => x.method === 'efectivo').reduce((a, x) => a + (Number(x.expected) || 0), 0);
  const drv = f.driverId ? getDriver(f.driverId) : null;
  const selVan = f.van ? getVan(f.van) : null;

  const stopRows = f.stops.map((st, i) => {
    const c = getClient(st.clientId);
    return `<div class="nf-row">
      <span class="snum pend">${i + 1}</span>
      <div class="nf-client"><b>${esc(c.name)}</b><span>${esc(c.address)} · ${esc(c.city)}</span></div>
      <div class="nf-field"><label>Monto esperado</label><div class="money-input sm"><span>$</span><input inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(inputNum(st.expected))}" oninput="setRouteStopAmount(${i}, this)"></div></div>
      <div class="nf-field"><label>Medio esperado</label><select class="select sm" onchange="setRouteStopMethod(${i}, this.value)"><option value="efectivo" ${st.method === 'efectivo' ? 'selected' : ''}>Efectivo</option><option value="transferencia" ${st.method === 'transferencia' ? 'selected' : ''}>Transferencia</option></select></div>
      <button type="button" class="icon-btn danger" title="Quitar parada" onclick="removeRouteStop(${i})">${I('x', 16)}</button>
    </div>`;
  }).join('');

  return `${backLink('Rutas', 'rutas')}
    ${pHead('Nueva ruta', 'Planifica una ruta y envíala al conductor cuando sincronice su app')}
    <div class="grid-route">
      <div class="col-main">
        <div class="pcard mb14">
          <div class="pcard-h"><div><h3>Datos de la ruta</h3><div class="sub">Una ruta por conductor y fecha</div></div></div>
          <div class="form-grid">
            <div class="field"><label class="field-lab">Fecha</label><select class="select" onchange="setRouteFormField('date', this.value, true)">${dateOpts}</select></div>
            <div class="field"><label class="field-lab">Conductor</label><select class="select" onchange="setRouteFormField('driverId', this.value, true)"><option value="">Selecciona un conductor</option>${driverOpts}</select></div>
            <div class="field"><label class="field-lab">Vehículo</label><select class="select" onchange="setRouteFormField('van', this.value, true)"><option value="">Selecciona una van</option>${vanOpts}</select><div class="field-help">Solo se listan vans activas: las que están en taller o dadas de baja no se pueden asignar.</div></div>
            <div class="field"><label class="field-lab">Nombre de la ruta</label><input class="input" type="text" placeholder="Ej.: Ruta Norte" value="${esc(f.name)}" oninput="setRouteFormField('name', this.value)"></div>
            <div class="field span2"><label class="field-lab">Zona o descripción <span class="opt">(opcional)</span></label><input class="input" type="text" placeholder="Ej.: Norte · Bello a Barbosa" value="${esc(f.zone)}" oninput="setRouteFormField('zone', this.value)"></div>
          </div>
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Paradas <span class="th-light">· ${f.stops.length}</span></h3><div class="sub">Agrega clientes del directorio; cada parada lleva monto y medio esperado</div></div><button class="btn soft sm" onclick="openAddStops()">${I('plus', 15)} Agregar paradas</button></div>
          ${f.stops.length ? `<div class="nf-list">${stopRows}</div><div class="nf-tot"><span>Total esperado de las paradas</span><b id="nf-total">${money(total)}</b></div>` : `<div class="empty">Aún no hay paradas. <button class="link-inline" onclick="openAddStops()">Agregar paradas desde clientes</button></div>`}
        </div>
      </div>
      <div class="col-side">
        <div class="pcard">
          <div class="pcard-h"><h3>Resumen</h3></div>
          ${f.error ? `<div class="field-err show">${I('alert', 14)} ${esc(f.error)}</div>` : ''}
          <div class="kv-list">
            <div><span>Fecha</span><b>${f.date === NEXT_ISO ? NEXT_LABEL.charAt(0).toUpperCase() + NEXT_LABEL.slice(1) : 'Hoy, 26 de diciembre'}</b></div>
            <div><span>Conductor</span><b>${drv ? esc(drv.name) : '<span class="muted">Sin asignar</span>'}</b></div>
            <div><span>Vehículo</span><b>${selVan ? `<span class="plate-btn">${selVan.placa}</span> ${esc(selVan.brand)} ${selVan.year}` : '<span class="muted">Sin asignar</span>'}</b></div>
            <div><span>Paradas</span><b>${f.stops.length}</b></div>
            <div><span>Total esperado</span><b id="nf-sum-total">${money(total)}</b></div>
            <div><span>En efectivo</span><b id="nf-sum-cash">${money(cash)}</b></div>
            <div><span>Por transferencia</span><b id="nf-sum-trans">${money(total - cash)}</b></div>
          </div>
          <div class="hint">${I('info', 13)} Al guardar queda <b>Planificada</b>. El conductor la recibe al sincronizar su app; luego se puede optimizar el orden o pasar a <b>En curso</b> cuando salga.</div>
          <div class="rec-actions"><button class="btn ghost" onclick="cancelNewRoute()">Cancelar</button><button class="btn primary" onclick="saveNewRoute()">${I('check', 15)} Guardar como planificada</button></div>
        </div>
      </div>
    </div>`;
}

function setRouteFormField(field, value, rerender) {
  const f = state.ui.routeForm; if (!f) return;
  f[field] = value; f.error = '';
  if (field === 'date') { // si el conductor o la van ya no aplican, se limpian
    if (f.driverId) { const busy = state.routes.some(r => r.date === value && r.driverId === f.driverId); if (busy) f.driverId = ''; }
  }
  if (rerender) renderApp(true);
}
function setRouteStopAmount(i, el) {
  const f = state.ui.routeForm; if (!f || !f.stops[i]) return;
  el.value = inputNum(el.value);
  f.stops[i].expected = parseNum(el.value);
  const total = f.stops.reduce((a, x) => a + (Number(x.expected) || 0), 0);
  const cash = f.stops.filter(x => x.method === 'efectivo').reduce((a, x) => a + (Number(x.expected) || 0), 0);
  const tot = document.getElementById('nf-total'); if (tot) tot.textContent = money(total);
  const st = document.getElementById('nf-sum-total'); if (st) st.textContent = money(total);
  const sc = document.getElementById('nf-sum-cash'); if (sc) sc.textContent = money(cash);
  const str = document.getElementById('nf-sum-trans'); if (str) str.textContent = money(total - cash);
}
function setRouteStopMethod(i, value) { const f = state.ui.routeForm; if (f && f.stops[i]) { f.stops[i].method = value; renderApp(true); } }
function removeRouteStop(i) { const f = state.ui.routeForm; if (f) { f.stops.splice(i, 1); renderApp(true); } }
function addRouteClients(ids) {
  const f = state.ui.routeForm; if (!f) return;
  ids.forEach(id => {
    if (f.stops.some(s => s.clientId === id)) return;
    const c = getClient(id); if (!c) return;
    f.stops.push({ clientId: id, expected: 80000, method: 'efectivo' });
    if (!f.name) f.name = 'Ruta ' + c.zone;
    if (!f.zone) f.zone = c.zone + ' · ' + c.city;
  });
  state.modal = null; state.modalError = '';
  renderApp();
}
function cancelNewRoute() { state.ui.routeForm = null; state.ui.rutasDate = NEXT_ISO; go('rutas'); }
function saveNewRoute() {
  const f = state.ui.routeForm; if (!f) return;
  f.error = '';
  if (!f.date) f.error = 'Selecciona la fecha de la ruta.';
  else if (!f.driverId) f.error = 'Selecciona el conductor.';
  else if (!f.van) f.error = 'Selecciona el vehículo.';
  else if (!String(f.name || '').trim()) f.error = 'Escribe un nombre para la ruta (ej.: Ruta Norte).';
  else if (!f.stops.length) f.error = 'Agrega al menos una parada.';
  else if (f.stops.some(s => !(Number(s.expected) > 0))) { f.error = 'Cada parada necesita un monto esperado mayor que $ 0.'; }
  if (!f.error) {
    const drv = getDriver(f.driverId), v = getVan(f.van);
    if (state.routes.some(r => r.date === f.date && r.driverId === f.driverId)) f.error = `${drv.name} ya tiene una ruta el ${dateLong(f.date)}. Solo se permite una ruta por conductor y fecha.`;
    else if (!v || v.status !== 'activa') f.error = 'La van seleccionada no está disponible para asignar.';
  }
  if (f.error) { renderApp(); return; }
  tick(1);
  const id = 'R' + (++state.counters.route);
  const stops = f.stops.map((st, i) => {
    const c = getClient(st.clientId);
    return { id: `${id}-s${pad2(i + 1)}`, routeId: id, order: i + 1, origOrder: i + 1, clientId: c.id, client: c.name, address: c.address, city: c.city, phone: c.phone, lat: c.lat, lng: c.lng, expected: Number(st.expected), method: st.method, type: 'entrega', notes: c.notes, status: 'pendiente', collected: null, collectMethod: null, receiver: '', receiverDoc: '', photo: false, diffReason: '', observation: '', completedAt: '', history: [] };
  });
  const rt = { id, name: f.name.trim(), date: f.date, zone: (f.zone || '').trim() || 'Sin zona', driverId: f.driverId, van: f.van, status: 'planificada', saleTime: '08:00', lastSync: null, km: null, stops, optimized: null };
  state.routes.push(rt);
  state.ui.routeForm = null; state.ui.rutasDate = f.date; state.ui.routeFilter = 'todas';
  state.toast = { msg: `Ruta planificada · ${rt.name} (${relDay(rt.date).toLowerCase()})`, tone: 'ok' };
  go('ruta-' + id);
}
