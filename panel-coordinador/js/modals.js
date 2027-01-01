/* ================= WJ Logistic · Mockup Panel — modales ================= */

function openModal(m) { state.modal = m; state.modalError = ''; renderModal(); }
function closeModal() { state.modal = null; state.modalError = ''; renderModal(); }
function overlayClose(e) { if (e.target === e.currentTarget) closeModal(); }

function modalShell(o) {
  return `<div class="overlay" onclick="overlayClose(event)">
    <div class="modal${o.wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">
      <div class="modal-h">
        <div class="modal-h-t"><h2>${o.title}</h2><div class="sub">${o.sub || ''}</div></div>
        <button type="button" class="icon-btn" onclick="closeModal()" aria-label="Cerrar">${I('x', 18)}</button>
      </div>
      <div class="modal-b">${o.body}</div>
      <div class="modal-f">${o.foot || `<button type="button" class="btn ghost" onclick="closeModal()">Cerrar</button>`}</div>
    </div>
  </div>`;
}

function renderModal() {
  const host = document.getElementById('modal-root'); if (!host) return;
  const m = state.modal;
  if (!m) { host.innerHTML = ''; return; }
  let html = '';
  if (m.type === 'confirmRec') html = modalConfirmRec(m);
  else if (m.type === 'observeCierre') html = modalObserveCierre(m);
  else if (m.type === 'adjust') html = modalAdjust(m);
  else if (m.type === 'confirmValidate') html = modalConfirmValidate(m);
  else if (m.type === 'fuel') html = modalFuel(m);
  else if (m.type === 'rb') html = modalRb(m);
  else if (m.type === 'novelty') html = modalNovelty(m);
  else if (m.type === 'doc') html = modalDoc(m);
  else if (m.type === 'client') html = modalClient(m);
  else if (m.type === 'addStops') html = modalAddStops(m);
  else if (m.type === 'user') html = modalUser(m);
  else if (m.type === 'vanService') html = modalVanService(m);
  host.innerHTML = html;
}

/* ---------- Rendición: confirmar registro ---------- */
function modalConfirmRec(m) {
  const r = getRoute(m.routeId); const c = r.closing;
  const uf = getRecForm(r.id), plan = recPlan(r, uf);
  const comment = String(uf.comment || '').trim();
  let msg, tone;
  if (plan.outcome === 'validada') {
    tone = 'ok';
    msg = plan.diff === 0
      ? `<b>Rendición validada.</b> El efectivo recibido (${money(plan.value)}) coincide con lo esperado (${money(c.aRendir)}). La ruta queda <b>Validada</b>.`
      : `<b>Rendición validada con diferencia dentro de la tolerancia.</b> Recibido ${money(plan.value)} frente a ${money(c.aRendir)} a rendir (diferencia ${signed(plan.diff)}, tolerancia ${money(state.cfg.tolerance)}). La ruta queda <b>Validada</b>.`;
  } else if (plan.tolOk) {
    tone = 'warn';
    msg = `<b>${plan.diff === 0 ? 'El efectivo recibido coincide con lo esperado.' : `Diferencia de ${signed(plan.diff)} dentro de la tolerancia.`}</b> La observación previa sigue abierta: podrás validar el cierre en el detalle de la ruta.`;
  } else if (plan.diff < 0) { tone = 'bad'; msg = `<b>Faltan ${money(-plan.diff)}.</b> La ruta quedará <b>Observada</b> y ${esc(getDriver(r.driverId).short)} verá tu comentario en la app.`; }
  else if (plan.diff > 0) { tone = 'warn'; msg = `<b>Sobran ${money(plan.diff)}.</b> La ruta quedará <b>Observada</b> y ${esc(getDriver(r.driverId).short)} verá tu comentario en la app.`; }
  else { tone = 'warn'; msg = 'Registra el efectivo recibido para continuar.'; }
  const body = `<div class="rec-result ${tone}">${I(tone === 'ok' ? 'check' : 'alert', 15)}<div>${msg}</div></div>
    <div class="calc">
      <div class="ln sub"><span>Efectivo a rendir</span><b>${money(c.aRendir)}</b></div>
      <div class="ln sub"><span>Declarado por el conductor al cerrar</span><b>${money(c.declarado)}</b></div>
      <div class="ln"><span>Efectivo recibido hoy</span><b>${money(plan.value)}</b></div>
      <div class="ln total"><span>Diferencia de rendición<small>recibido − a rendir</small></span><b class="${plan.diff === 0 ? 'zero' : plan.diff < 0 ? 'neg' : 'pos'}">${signed(plan.diff)}</b></div>
    </div>
    ${comment ? `<div class="modal-quote"><b>Comentario para ${esc(getDriver(r.driverId).short)}:</b> «${esc(comment)}»</div>` : ''}
    <div class="tiny muted">Al confirmar, el movimiento queda en la trazabilidad con tu nombre y la hora.</div>`;
  const okLabel = plan.outcome === 'validada' ? 'Sí, registrar y validar' : plan.tolOk ? 'Sí, registrar efectivo' : 'Sí, registrar y observar';
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Volver</button><button type="button" class="btn ${plan.outcome === 'validada' ? 'green' : 'orange'}" onclick="doRegisterReceived('${r.id}')">${I('check', 15)} ${okLabel}</button>`;
  return modalShell({ title: `Registrar rendición · ${esc(r.name)}`, sub: `${esc(getDriver(r.driverId).name)} · ${r.van} · cerrada ayer ${r.closedAt}`, body, foot });
}

/* ---------- Rendición: observar cierre antes de recibir ---------- */
function modalObserveCierre(m) {
  const r = getRoute(m.routeId);
  const body = `<div class="alert-box amber">${I('info', 16)}<div>Estás observando el <b>cierre</b> sin registrar todavía el efectivo recibido. La ruta queda <b>Observada</b> y ${esc(getDriver(r.driverId).short)} verá el motivo en su app. Podrás registrar el efectivo cuando lo recibas.</div></div>
    <div class="field mtop12"><label class="field-lab" for="obs-comment">Motivo de la observación</label><textarea id="obs-comment" class="input" rows="3" placeholder="Ej.: falta la foto del comprobante de una transferencia; revisa las evidencias." oninput="state.modal.comment = this.value">${esc(m.comment || '')}</textarea></div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn orange" onclick="doObserveCierre('${r.id}', state.modal.comment)">${I('alert', 15)} Observar cierre</button>`;
  return modalShell({ title: 'Observar cierre de ruta', sub: `${esc(r.name)} · ${esc(getDriver(r.driverId).name)}`, body, foot });
}

/* ---------- Rendición: ajuste ---------- */
function modalAdjust(m) {
  const r = getRoute(m.routeId); const c = r.closing;
  const eff = effRecibido(r);
  const amount = parseNum(m.value);
  const delta = m.sign === 'resta' ? -amount : amount;
  const nueva = eff + delta;
  const nuevaDif = nueva - c.aRendir;
  const body = `<div class="calc">
      <div class="ln sub"><span>Efectivo recibido registrado</span><b>${money(c.recibido)}</b></div>
      ${(c.adjustments || []).length ? `<div class="ln sub"><span>Ajustes anteriores</span><b>${signed(eff - c.recibido)}</b></div>` : ''}
      <div class="ln sub"><span>Recibido neto (con ajustes)</span><b>${money(eff)}</b></div>
      <div class="ln sub"><span>A rendir</span><b>${money(c.aRendir)}</b></div>
    </div>
    <div class="adj-row">
      <div class="seg-toggle" role="group" aria-label="Tipo de ajuste">
        <button type="button" class="${m.sign === 'suma' ? 'active' : ''}" onclick="setAdjustSign('suma')">${I('plus', 14)} Sumar</button>
        <button type="button" class="${m.sign === 'resta' ? 'active' : ''}" onclick="setAdjustSign('resta')">${I('minus', 14)} Restar</button>
      </div>
      <div class="money-input sm grow"><span>$</span><input id="adj-amount" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(m.value || '')}" oninput="onAdjustInput(this)" aria-label="Monto del ajuste"></div>
    </div>
    <div class="field mtop12"><label class="field-lab" for="adj-note">Nota del ajuste <span class="opt">(opcional)</span></label><input id="adj-note" class="input" type="text" placeholder="Ej.: el conductor entregó lo que faltaba en efectivo." value="${esc(m.note || '')}" oninput="state.modal.note = this.value"></div>
    <div id="adj-preview">${adjustPreviewHTML(eff, delta, nueva, nuevaDif, c.aRendir)}</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" onclick="doAdjust('${r.id}')">${I('check', 15)} Registrar ajuste</button>`;
  return modalShell({ title: 'Registrar ajuste de rendición', sub: `${esc(r.name)} · ${esc(getDriver(r.driverId).name)} · ${r.id}`, body, foot });
}
function adjustPreviewHTML(eff, delta, nueva, dif, aRendir) {
  if (nueva < 0) return `<div class="rec-result bad">${I('alert', 15)}<div>El ajuste deja el efectivo recibido en negativo.</div></div>`;
  if (!delta) return `<div class="rec-result neutral">${I('info', 15)}<div>Escribe el monto del ajuste. La diferencia se recalcula frente a lo esperado (${money(aRendir)}).</div></div>`;
  if (Math.abs(dif) <= Math.abs(Number(state.cfg.tolerance) || 0)) return `<div class="rec-result ok">${I('check', 15)}<div><b>Nuevo recibido: ${money(nueva)}.</b> Diferencia ${signed(dif)}: queda dentro de la tolerancia y podrás validar el cierre.</div></div>`;
  return `<div class="rec-result warn">${I('alert', 15)}<div><b>Nuevo recibido: ${money(nueva)}.</b> Diferencia ${signed(dif)}: la ruta sigue observada hasta que la diferencia sea $ 0${Number(state.cfg.tolerance) ? ' (o quede dentro de la tolerancia)' : ''}.</div></div>`;
}
function setAdjustSign(sign) { if (state.modal) { state.modal.sign = sign; renderModal(); const el = document.getElementById('adj-amount'); if (el) el.focus(); } }
function onAdjustInput(el) {
  const m = state.modal; if (!m) return;
  el.value = inputNum(el.value); m.value = el.value;
  const r = getRoute(m.routeId), c = r.closing, eff = effRecibido(r);
  const delta = (m.sign === 'resta' ? -1 : 1) * parseNum(m.value);
  const prev = document.getElementById('adj-preview');
  if (prev) prev.innerHTML = adjustPreviewHTML(eff, delta, eff + delta, eff + delta - c.aRendir, c.aRendir);
}

/* ---------- Rendición: confirmar validación ---------- */
function modalConfirmValidate(m) {
  const r = getRoute(m.routeId); const c = r.closing, eff = effRecibido(r), dif = eff - c.aRendir;
  const prevObs = c.observedKind === 'cierre';
  const body = `<div class="rec-result ${dif === 0 ? 'ok' : 'warn'}">${I(dif === 0 ? 'check' : 'alert', 15)}<div>${dif === 0
      ? `<b>Cuadre exacto.</b> El efectivo recibido coincide con lo esperado.`
      : `<b>Estás validando con una diferencia de ${signed(dif)}</b> (dentro de la tolerancia de ${money(state.cfg.tolerance)}). Quedará registrada en la trazabilidad.`}${prevObs ? ' Además se cierra la observación previa del cierre.' : ''}</div></div>
    <div class="calc">
      <div class="ln sub"><span>A rendir</span><b>${money(c.aRendir)}</b></div>
      <div class="ln sub"><span>Recibido neto (con ajustes)</span><b>${money(eff)}</b></div>
      <div class="ln total"><span>Diferencia de rendición</span><b class="${dif === 0 ? 'zero' : dif < 0 ? 'neg' : 'pos'}">${signed(dif)}</b></div>
    </div>`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Volver</button><button type="button" class="btn green" onclick="doValidate('${r.id}')">${I('check', 15)} Sí, validar rendición</button>`;
  return modalShell({ title: `Validar rendición · ${esc(r.name)}`, sub: `${esc(getDriver(r.driverId).name)} · ${r.van} · ${r.id}`, body, foot });
}

/* ---------- Combustible ---------- */
function ticketSVG(f) {
  const short = f.station.toUpperCase();
  return `<div class="ticket-thumb" role="img" aria-label="Foto del ticket de ${esc(f.station)}">
    <div class="tk-paper">
      <div class="tk-head">${esc(short)}<span>${esc(f.place)}</span></div>
      <div class="tk-line"><span>Fecha</span><b>${dateShort(f.date)} · ${f.time}</b></div>
      <div class="tk-line"><span>Vehículo</span><b>${f.vehicle}</b></div>
      <div class="tk-line"><span>Galones</span><b>${fmtGal(f.gallons)}</b></div>
      <div class="tk-line"><span>Precio / gal</span><b>${money(Math.round(f.amount / f.gallons))}</b></div>
      <div class="tk-total"><span>TOTAL</span><b>${money(f.amount)}</b></div>
      <div class="tk-bars"><i></i><i></i><i></i><i></i><i></i></div>
    </div>
    <span class="tk-badge">${I('camera', 12)} Ticket</span>
  </div>`;
}
function modalFuel(m) {
  const f = getFuel(m.id); if (!f) return '';
  const d = getDriver(f.driverId), r = getRoute(f.routeId), st = FUEL_STATUS[f.status];
  const ppg = f.amount / f.gallons;
  const alerts = (f.alerts || []).length ? `<div class="alert-box amber">${I('alert', 16)}<div><b>Alertas automáticas:</b><ul class="alert-ul">${f.alerts.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div></div>` : '';
  const info = `<div class="m-fuel-grid">
      <div>
        <div class="calc">
          <div class="ln"><span>Conductor</span><b>${esc(d.name)}</b></div>
          <div class="ln sub"><span>Vehículo · ruta</span><b><span class="plate">${f.vehicle}</span> · ${r ? esc(r.name) : '—'}</b></div>
          <div class="ln sub"><span>Fecha y hora</span><b>${dayTag(f.date, f.time)}</b></div>
          <div class="ln sub"><span>Estación</span><b>${esc(f.station)} · ${esc(f.place)}</b></div>
          <div class="ln"><span>Galones</span><b>${fmtGal(f.gallons)} gal</b></div>
          <div class="ln sub"><span>Precio por galón</span><b>${money(Math.round(ppg))}</b></div>
          <div class="ln total"><span>Total pagado</span><b>${money(f.amount)}</b></div>
          <div class="ln sub"><span>Odómetro</span><b>${fmtNum(f.odo)} km</b></div>
          <div class="ln sub"><span>Rendimiento</span><b>${fmtNum(f.kmPerGal, 1)} km/gal</b></div>
          <div class="ln sub"><span>Medio de pago</span><b><span class="method-tag m-${f.method}">${methodLabel(f.method)}</span></b></div>
        </div>
      </div>
      <div>
        ${ticketSVG(f)}
        ${alerts}
      </div>
    </div>`;
  let decision;
  if (f.status === 'pendiente') {
    decision = `<div class="field mtop12"><label class="field-lab" for="fuel-comment">Comentario para el conductor <span class="req">obligatorio al observar</span></label>
        <textarea id="fuel-comment" class="input" rows="2" placeholder="Ej.: el precio por galón está muy alto frente al de la estación; confirma el ticket." oninput="state.modal.comment = this.value">${esc(m.comment || '')}</textarea></div>
      ${m.method === 'plata_propia' || f.method === 'plata_propia' ? `<div class="hint">${I('wallet', 13)} Esta carga la pagó el conductor con <b>plata propia (${money(f.amount)})</b>. Al aprobarla, el reembolso pasa a pendiente de pago.</div>` : ''}
      ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  } else if (f.status === 'aprobada') {
    decision = `<div class="rec-result ok mtop12">${I('check', 15)}<div><b>Carga aprobada</b> por ${esc(f.reviewedBy || 'Catalina Ruiz')} · ${esc(f.reviewedAt || '')}.${f.comment ? `<div class="tiny" style="margin-top:3px">Comentario: «${esc(f.comment)}»</div>` : ''}${f.method === 'plata_propia' ? '<div class="tiny" style="margin-top:3px">El reembolso de plata propia quedó habilitado para pago.</div>' : ''}</div></div>`;
  } else {
    decision = `<div class="rec-result bad mtop12">${I('alert', 15)}<div><b>Carga observada</b> por ${esc(f.reviewedBy || 'Catalina Ruiz')} · ${esc(f.reviewedAt || '')}.${f.comment ? `<div class="tiny" style="margin-top:3px">Comentario: «${esc(f.comment)}»</div>` : ''}</div></div>`;
  }
  const foot = f.status === 'pendiente'
    ? `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn orange" onclick="observeFuel('${f.id}')">${I('alert', 15)} Observar carga</button><button type="button" class="btn green" onclick="approveFuel('${f.id}')">${I('check', 15)} Aprobar carga</button>`
    : `<button type="button" class="btn ghost" onclick="closeModal()">Cerrar</button>`;
  return modalShell({ title: `Carga de combustible · ${f.vehicle}`, sub: `${esc(d.name)} · ${esc(f.station)} · ${dayTag(f.date, f.time)} · ${st.label}`, body: info + decision, foot, wide: true });
}

/* ---------- Reembolso ---------- */
function modalRb(m) {
  const rb = state.reimbursements.find(x => x.id === m.id); if (!rb) return '';
  const d = getDriver(rb.driverId);
  if (rb.status === 'bloqueado') {
    const body = `<div class="alert-box amber">${I('fuel', 16)}<div><b>Reembolso en espera.</b> ${esc(rb.note || 'Se habilita al aprobar la carga de combustible.')} Aprueba primero la carga de <b>${money(rb.amount)}</b> para poder pagarle a ${esc(d.short)}.</div></div>
      <div class="calc mtop12"><div class="ln"><span>Concepto</span><b>${esc(rb.concept)}</b></div><div class="ln sub"><span>Conductor</span><b>${esc(d.name)} · ${rb.vehicle}</b></div><div class="ln total"><span>Monto</span><b>${money(rb.amount)}</b></div></div>`;
    return modalShell({ title: 'Reembolso en espera', sub: `${esc(rb.concept)} · ${rb.routeId}`, body, foot: `<button type="button" class="btn ghost" onclick="closeModal()">Cerrar</button><button type="button" class="btn primary" onclick="openFuelModal('${rb.fuelId}')">${I('fuel', 15)} Revisar carga de combustible</button>` });
  }
  if (rb.status === 'reembolsado') {
    const body = `<div class="rec-result ok">${I('check', 15)}<div><b>Reembolso pagado.</b> ${esc(d.name)} · ${dayTag(rb.date, rb.time)} · ${money(rb.amount)}.${rb.note ? `<div class="tiny" style="margin-top:3px">Nota: ${esc(rb.note)}</div>` : ''}</div></div>`;
    return modalShell({ title: 'Reembolso ya pagado', sub: `${esc(rb.concept)} · ${rb.routeId}`, body });
  }
  const body = `<div class="calc">
      <div class="ln"><span>Conductor</span><b>${esc(d.name)}</b></div>
      <div class="ln sub"><span>Vehículo · ruta</span><b><span class="plate">${rb.vehicle}</span> · ${rb.routeId}</b></div>
      <div class="ln sub"><span>Concepto</span><b>${esc(rb.concept)}</b></div>
      <div class="ln sub"><span>Origen · fecha</span><b>${esc(rb.source)} · ${dayTag(rb.date, rb.time)}</b></div>
      <div class="ln total"><span>Monto a reembolsar</span><b>${money(rb.amount)}</b></div>
    </div>
    <div class="field mtop12"><label class="field-lab" for="rb-method">¿Cómo se le pagó?</label>
      <select id="rb-method" class="select" onchange="state.modal.method = this.value">
        <option value="efectivo" ${m.method === 'efectivo' ? 'selected' : ''}>Efectivo</option>
        <option value="nomina" ${m.method === 'nomina' ? 'selected' : ''}>Nómina (se suma en el próximo pago)</option>
        <option value="transferencia" ${m.method === 'transferencia' ? 'selected' : ''}>Transferencia</option>
      </select></div>
    <div class="field"><label class="field-lab" for="rb-note">Nota <span class="opt">(opcional)</span></label><input id="rb-note" class="input" type="text" placeholder="Ej.: pagado en efectivo en la bodega." value="${esc(m.note || '')}" oninput="state.modal.note = this.value"></div>
    <div class="hint">${I('info', 13)} Al confirmar, el reembolso queda como <b>Reembolsado</b> con tu nombre y la hora. No se puede deshacer.</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn green" onclick="doRb('${rb.id}')">${I('check', 15)} Confirmar reembolso</button>`;
  return modalShell({ title: 'Marcar reembolso como pagado', sub: `${esc(rb.concept)} · ${esc(d.short)}`, body, foot });
}

/* ---------- Novedad ---------- */
function modalNovelty(m) {
  const n = state.novelties.find(x => x.id === m.id); if (!n) return '';
  const target = m.target;
  const tp = NOV_TYPES[n.type] || NOV_TYPES.otro;
  const isRes = target === 'resuelta';
  const body = `<div class="calc">
      <div class="ln sub"><span>Novedad</span><b>${tp.label} · <span class="plate">${n.vehicle}</span> · ${dayTag(n.date, n.time)}</b></div>
      <div class="ln sub"><span>Conductor</span><b>${esc(getDriver(n.driverId).name)}</b></div>
      <div class="ln"><span>Reporte</span><b class="txt-wrap">${esc(n.desc)}</b></div>
    </div>
    ${isRes ? '' : `<div class="alert-box blue mtop12">${I('wrench', 16)}<div>Al pasarla a reparación, la van <b>${n.vehicle}</b> queda <b>en taller</b> y no se puede asignar a rutas nuevas hasta marcarla resuelta.</div></div>`}
    <div class="form-grid mtop12">
      <div class="field"><label class="field-lab" for="nov-cost">Costo estimado <span class="opt">(COP)</span></label><div class="money-input sm"><span>$</span><input id="nov-cost" inputmode="numeric" autocomplete="off" value="${esc(inputNum(m.cost))}" oninput="this.value = inputNum(this.value); state.modal.cost = this.value"></div></div>
      <div class="field"><label class="field-lab" for="nov-note">${isRes ? 'Cómo se resolvió' : 'Taller o nota'} <span class="req">${isRes ? 'obligatorio' : 'opcional'}</span></label><input id="nov-note" class="input" type="text" placeholder="${isRes ? 'Ej.: cambio de pastillas y discos · factura #1189' : 'Ej.: Taller Frenos del Norte'}" value="${esc(m.note || '')}" oninput="state.modal.note = this.value"></div>
    </div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn ${isRes ? 'green' : 'primary'}" onclick="doNov('${n.id}')">${I(isRes ? 'check' : 'wrench', 15)} ${isRes ? 'Marcar resuelta' : 'Pasar a reparación'}</button>`;
  return modalShell({ title: isRes ? 'Marcar novedad como resuelta' : 'Pasar novedad a reparación', sub: `${esc(n.vehicle)} · ${tp.label} · ${esc(getDriver(n.driverId).short)}`, body, foot, wide: true });
}

/* ---------- Documento ---------- */
function modalDoc(m) {
  const d = state.docs.find(x => x.id === m.docId); if (!d) return '';
  const st = docState(d);
  const body = `<div class="calc">
      <div class="ln sub"><span>Vehículo</span><b><span class="plate">${d.vehicle}</span> ${esc(getVan(d.vehicle) ? getVan(d.vehicle).brand : '')}</b></div>
      <div class="ln"><span>Documento</span><b>${esc(d.type)}</b></div>
      <div class="ln sub"><span>Vencimiento actual</span><b>${dateWithYear(d.expiry)} · <span class="pill ${st.pill}">${st.label}</span></b></div>
    </div>
    <div class="form-grid mtop12">
      <div class="field"><label class="field-lab" for="doc-entity">Entidad que expide</label><input id="doc-entity" class="input" type="text" value="${esc(m.entity)}" oninput="state.modal.entity = this.value"></div>
      <div class="field"><label class="field-lab" for="doc-expiry">Nuevo vencimiento</label><input id="doc-expiry" class="input" type="date" value="${esc(m.expiry)}" oninput="state.modal.expiry = this.value"></div>
    </div>
    <div class="field-help">La nueva fecha debe ser posterior a hoy (${dateShort(TODAY_ISO)}). Si el documento está vigente y solo cambias la entidad, deja la misma fecha.</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" onclick="doDoc('${d.id}')">${I('check', 15)} Guardar renovación</button>`;
  return modalShell({ title: 'Renovar documento', sub: `${d.vehicle} · ${d.type}`, body, foot });
}

/* ---------- Cliente ---------- */
function modalClient(m) {
  const editing = !!m.clientId;
  const zones = ZONES.map(z => `<option value="${z}" ${m.zone === z ? 'selected' : ''}>${z}</option>`).join('');
  const body = `<div class="form-grid">
      <div class="field span2"><label class="field-lab" for="cl-name">Nombre del negocio</label><input id="cl-name" class="input" type="text" placeholder="Ej.: Tienda La Esquina" value="${esc(m.name || '')}" oninput="state.modal.name = this.value"></div>
      <div class="field"><label class="field-lab" for="cl-contact">Persona de contacto</label><input id="cl-contact" class="input" type="text" placeholder="Ej.: Marta Gómez" value="${esc(m.contact || '')}" oninput="state.modal.contact = this.value"></div>
      <div class="field"><label class="field-lab" for="cl-phone">Teléfono</label><input id="cl-phone" class="input" type="tel" placeholder="300 000 0000" value="${esc(m.phone || '')}" oninput="state.modal.phone = this.value"></div>
      <div class="field span2"><label class="field-lab" for="cl-address">Dirección</label><input id="cl-address" class="input" type="text" placeholder="Ej.: Carrera 50 # 38-20, Barrio París" value="${esc(m.address || '')}" oninput="state.modal.address = this.value"></div>
      <div class="field"><label class="field-lab" for="cl-city">Municipio</label><input id="cl-city" class="input" type="text" list="city-list" placeholder="Ej.: Bello" value="${esc(m.city || '')}" oninput="state.modal.city = this.value"><datalist id="city-list">${[...new Set(state.clients.map(c => c.city))].sort().map(c => `<option value="${esc(c)}"></option>`).join('')}</datalist></div>
      <div class="field"><label class="field-lab" for="cl-zone">Zona</label><select id="cl-zone" class="select" onchange="state.modal.zone = this.value">${zones}</select></div>
      <div class="field span2"><label class="field-lab" for="cl-notes">Indicaciones para la entrega <span class="opt">(opcional)</span></label><textarea id="cl-notes" class="input" rows="2" placeholder="Ej.: cobrar al recibir. Preguntar por don Álvaro. Entregar antes de las 12:00." oninput="state.modal.notes = this.value">${esc(m.notes || '')}</textarea></div>
    </div>
    <div class="hint">${I('info', 13)} Las indicaciones se muestran al conductor en el detalle de la parada. ${editing ? 'Los cambios aplican a las paradas nuevas; las ya registradas conservan su nota.' : 'El cliente queda disponible para armar rutas y paradas.'}</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" onclick="doClient()">${I('check', 15)} ${editing ? 'Guardar cambios' : 'Crear cliente'}</button>`;
  return modalShell({ title: editing ? 'Editar cliente' : 'Nuevo cliente', sub: editing ? 'Los datos del directorio y las indicaciones de entrega' : 'Se agrega al directorio para armar rutas', body, foot, wide: true });
}

/* ---------- Agregar paradas a nueva ruta ---------- */
function modalAddStops(m) {
  const f = state.ui.routeForm; if (!f) return '';
  const already = new Set(f.stops.map(s => s.clientId));
  const avail = state.clients.filter(c => !already.has(c.id)).sort((a, b) => a.zone.localeCompare(b.zone) || a.name.localeCompare(b.name));
  const rows = avail.map(c => {
    const sel = (m.selected || []).indexOf(c.id) >= 0;
    const hay = `${c.name} ${c.address} ${c.city} ${c.zone}`.toLowerCase();
    return `<label class="pick-row${sel ? ' selected' : ''}" data-search="${esc(hay)}">
      <input type="checkbox" value="${c.id}" ${sel ? 'checked' : ''} onchange="toggleAddStop('${c.id}', this.checked)">
      <span class="pick-main"><b>${esc(c.name)}</b><span>${esc(c.address)} · ${esc(c.city)}</span></span>
      <span class="pill ${ZONE_COLORS[c.zone] || 'gray'}">${esc(c.zone)}</span>
    </label>`;
  }).join('');
  const body = `<label class="search-box full">${I('search', 15)}<input id="pick-search" type="search" placeholder="Buscar cliente por nombre, barrio o municipio…" autocomplete="off" oninput="filterPickRows()" aria-label="Buscar cliente para agregar"></label>
    <div class="pick-list" id="pick-list">${rows || '<div class="empty">Todos los clientes del directorio ya están en esta ruta.</div>'}</div>
    <div class="field-err" id="pick-err"></div>
    <div class="hint">${I('info', 13)} Cada parada nueva entra con monto esperado de ejemplo (<b>$ 80.000</b>) y medio <b>efectivo</b>; se ajustan en la lista de paradas antes de guardar la ruta.</div>`;
  const n = (m.selected || []).length;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" id="pick-add-btn" onclick="doAddStops()">${I('plus', 15)} Agregar <span id="pick-count">${n ? `(${n})` : ''}</span></button>`;
  return modalShell({ title: 'Agregar paradas', sub: `Directorio de clientes · ${state.ui.routeForm ? state.ui.routeForm.name || 'ruta nueva' : ''}`, body, foot, wide: true });
}
function toggleAddStop(id, on) {
  const m = state.modal; if (!m) return;
  m.selected = m.selected || [];
  const i = m.selected.indexOf(id);
  if (on && i < 0) m.selected.push(id); else if (!on && i >= 0) m.selected.splice(i, 1);
  const row = document.querySelector(`.pick-row input[value="${id}"]`); if (row) row.closest('.pick-row').classList.toggle('selected', on);
  const c = document.getElementById('pick-count'); if (c) c.textContent = m.selected.length ? `(${m.selected.length})` : '';
  const e = document.getElementById('pick-err'); if (e) e.innerHTML = '';
}
function filterPickRows() {
  const q = (document.getElementById('pick-search') || {}).value || '';
  const term = q.trim().toLowerCase();
  document.querySelectorAll('#pick-list .pick-row').forEach(el => { el.style.display = (!term || el.dataset.search.indexOf(term) >= 0) ? '' : 'none'; });
}

/* ---------- Invitar usuario ---------- */
function modalUser(m) {
  const roles = ['Coordinador', 'Auxiliar de caja', 'Administrador', 'Solo lectura'];
  const body = `<div class="form-grid">
      <div class="field span2"><label class="field-lab" for="usr-name">Nombre completo</label><input id="usr-name" class="input" type="text" placeholder="Ej.: Laura Gómez" value="${esc(m.name || '')}" oninput="state.modal.name = this.value"></div>
      <div class="field"><label class="field-lab" for="usr-email">Correo electrónico</label><input id="usr-email" class="input" type="email" placeholder="nombre@wjlogistic.co" value="${esc(m.email || '')}" oninput="state.modal.email = this.value"></div>
      <div class="field"><label class="field-lab" for="usr-role">Rol</label><select id="usr-role" class="select" onchange="state.modal.role = this.value">${roles.map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
    </div>
    <div class="hint">${I('info', 13)} La persona recibirá una invitación por correo para crear su contraseña. En este mockup queda creada de una vez como <b>invitado</b>.</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" onclick="doUser()">${I('send', 15)} Enviar invitación</button>`;
  return modalShell({ title: 'Invitar usuario', sub: 'Acceso al panel del coordinador', body, foot });
}

/* ---------- Registrar service de van ---------- */
function modalVanService(m) {
  const v = getVan(m.placa); if (!v || !v.maint) return '';
  const left = v.maint.nextKm - v.odo;
  const body = `<div class="calc">
      <div class="ln"><span>Vehículo</span><b><span class="plate">${v.placa}</span> · ${esc(v.brand)} ${v.year}</b></div>
      <div class="ln sub"><span>Odómetro actual</span><b>${fmtNum(v.odo)} km</b></div>
      <div class="ln sub"><span>Último service</span><b>${fmtNum(v.maint.lastKm)} km</b></div>
      <div class="ln sub"><span>Próximo service actual</span><b>${fmtNum(v.maint.nextKm)} km ${left <= 0 ? '(vencido)' : `(faltan ${fmtNum(left)} km)`}</b></div>
      <div class="ln total"><span>Nuevo próximo service<small>Odómetro actual + 5.000 km</small></span><b>${fmtNum(v.odo + 5000)} km</b></div>
    </div>
    <div class="field mtop12"><label class="field-lab" for="vs-note">Nota del service <span class="opt">(opcional)</span></label><input id="vs-note" class="input" type="text" placeholder="Ej.: cambio de aceite y filtros · Taller Autosur" value="${esc(m.note || '')}" oninput="state.modal.note = this.value"></div>
    <div class="hint">${I('info', 13)} Al registrar el service, el odómetro actual pasa a ser el último service y el próximo se programa a 5.000 km. ${v.status === 'en_taller' ? ' La van sigue en taller hasta resolver la novedad.' : ''}</div>
    ${state.modalError ? `<div class="field-err show">${I('alert', 14)} ${esc(state.modalError)}</div>` : ''}`;
  const foot = `<button type="button" class="btn ghost" onclick="closeModal()">Cancelar</button><button type="button" class="btn primary" onclick="doVanService('${v.placa}')">${I('wrench', 15)} Registrar service</button>`;
  return modalShell({ title: 'Registrar service realizado', sub: `${v.placa} · ${esc(v.brand)} ${v.year}`, body, foot });
}
