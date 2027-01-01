/* ================= WJ Logistic · Mockup App del conductor — pantallas base ================= */

function topbar(title, subtitle, backFn) {
  return `<div class="topbar-sub">
    <button class="back-btn" type="button" onclick="${backFn}" aria-label="Volver">${I('arrowLeft', 18)}</button>
    <div><div class="topbar-title">${title}</div><div class="topbar-subtitle">${subtitle}</div></div>
  </div>`;
}

function syncPill() {
  const n = state.outbox.length;
  if (state.sync.status === 'syncing') {
    return `<span class="sync-pill">${I('refresh', 12)} Sincronizando…</span>`;
  }
  if (!state.online) {
    return `<span class="sync-pill off">${I('wifiOff', 12)} Sin señal${n ? ` · ${n}` : ''}</span>`;
  }
  if (n) return `<span class="sync-pill off">${I('cloudUp', 12)} ${n} por subir</span>`;
  return `<span class="sync-pill">${I('check', 12)} Al día</span>`;
}

function syncPillLight() {
  const n = state.outbox.length;
  if (state.sync.status === 'syncing') return pill('Sincronizando…', 'blue', 'refresh');
  if (!state.online) return pill('Sin señal', 'orange', 'wifiOff');
  if (n) return pill(`${n} por subir`, 'orange', 'cloudUp');
  return pill('Al día', 'green', 'check');
}

function alertBox(kind, text, icon = 'info') {
  return `<div class="alert-box ${kind}">${I(icon, 15)}<div>${text}</div></div>`;
}

function fieldError(text) {
  return text ? `<div class="alert-box red form-error">${I('alert', 15)}<div>${esc(text)}</div></div>` : '';
}

function pill(text, kind, icon) {
  return `<span class="pill ${kind}">${icon ? I(icon, 12) : ''} ${text}</span>`;
}

/* ---------- Ingreso (PIN) ---------- */
function screenLogin() {
  const { pin, error } = state.login;
  const boxes = [0, 1, 2, 3].map(i => `<div class="pin-box ${i < pin.length ? 'filled' : ''}">${i < pin.length ? '<span class="pin-dot"></span>' : ''}</div>`).join('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return `<div class="login">
    <div class="login-logo">WJ</div>
    <div class="login-brand">WJ Logistic</div>
    <div class="login-tag">App del conductor</div>
    <div class="login-card">
      <h2>Hola de nuevo</h2>
      <p>Ingresá con tu PIN de 4 dígitos.</p>
      <div class="login-account">${I('user', 15)} <span><b>${esc(state.driver.name)}</b> · ${esc(state.driver.phone)}</span></div>
      <div class="pin-boxes" aria-label="PIN de 4 dígitos">${boxes}</div>
      ${error ? `<div class="pin-error">${esc(error)}</div>` : ''}
      <div class="keypad">
        ${keys.map(k => `<button type="button" onclick="pinKey('${k}')">${k}</button>`).join('')}
        <button type="button" class="soft" tabindex="-1" aria-hidden="true" style="visibility:hidden"></button>
        <button type="button" onclick="pinKey('0')">0</button>
        <button type="button" class="soft" onclick="pinBackspace()" aria-label="Borrar último dígito">${I('backspace', 18)}</button>
      </div>
      <div class="login-hint">Mockup: cualquier PIN de 4 dígitos entra; <b>0000</b> muestra el error.<br>¿Olvidaste tu PIN? Pedile ayuda al coordinador.</div>
    </div>
  </div>`;
}

/* ---------- Tarjeta de parada reutilizable ---------- */
function stopItem(s, opts = {}) {
  const { next = false, closed = false } = opts;
  const done = s.status === 'entregada', not = s.status === 'no_entregada';
  let ico;
  if (done) ico = `<div class="stop-ico done">${I('check', 15)}</div>`;
  else if (not) ico = `<div class="stop-ico not">${I('x', 15)}</div>`;
  else if (closed) ico = `<div class="stop-ico void">${I('lock', 13)}</div>`;
  else ico = `<div class="stop-num">${s.order}</div>`;
  let amount, tag, tagClass = '';
  if (done) {
    amount = money(s.collected);
    tag = s.collected !== s.expected ? 'Cobro con diferencia' : 'Cobrado';
    if (s.collected !== s.expected) tagClass = 'red-t';
  } else if (not) {
    amount = '—';
    tag = s.reason || 'No entregada';
  } else if (closed) {
    amount = money(s.expected);
    tag = 'Sin gestionar';
  } else {
    amount = money(s.expected);
    tag = next ? 'Siguiente' : methodLabel(s.method);
    if (next) tagClass = 'next-tag';
  }
  return `<button type="button" class="stop-item ${next ? 'next' : ''}" onclick="openStop('${s.id}')">
    ${ico}
    <div class="stop-main">
      <div class="stop-name">${esc(s.client)}</div>
      <div class="stop-meta">${esc(s.address)} · ${esc(s.city)}</div>
    </div>
    <div class="stop-right">
      <div class="stop-amt">${amount}</div>
      <div class="stop-tag ${tagClass}">${esc(tag)}</div>
    </div>
  </button>`;
}

/* ---------- Ruta (hoy) ---------- */
function renderRouteHeader() {
  return `<div class="d-head">
    <div class="d-head-top">
      <div>
        <div class="d-hello">Buenos días, ${esc(state.driver.short)}</div>
        <div class="d-route">${esc(state.route.code)}</div>
        <div class="d-route-sub">${esc(state.route.date)} · ${state.stops.length} paradas</div>
      </div>
      ${syncPill()}
    </div>
    <div class="van-chip">${I('truck', 15)}<span><b>${esc(state.route.van.plate)}</b> · ${esc(state.route.van.model)} · salida ${state.route.van.odometerStart.toLocaleString('es-CO')} km</span></div>
  </div>`;
}

function screenRoute() {
  return state.closed ? screenRouteClosed() : screenRouteActive();
}

function screenRouteActive() {
  const pend = pendingStops();
  const next = pend[0];
  const delivered = state.stops.filter(s => s.status === 'entregada');
  const notDelivered = state.stops.filter(s => s.status === 'no_entregada');
  const pct = Math.round((delivered.length / state.stops.length) * 100);
  const offlineNote = !state.online
    ? `<div class="alert-box amber">${I('wifiOff', 15)}<div>Sin señal. Lo que registres se guarda en el teléfono y se sube cuando vuelva la conexión.${state.outbox.length ? ` <button type="button" class="link-inline" onclick="go('sync')">Ver cola (${state.outbox.length})</button>` : ''}</div></div>`
    : '';
  const allDone = pend.length === 0
    ? `<div class="alert-box green">${I('check', 15)}<div>¡Terminaste las paradas! Ya podés cerrar la ruta y declarar el efectivo.</div></div>`
    : '';

  const pendingHtml = pend.length ? pend.map((s, i) => stopItem(s, { next: i === 0 })).join('') : '';
  const notHtml = notDelivered.length
    ? `<div class="d-section-label"><span>No entregadas · ${notDelivered.length}</span></div>
       <div class="stop-list">${notDelivered.map(s => stopItem(s)).join('')}</div>` : '';
  const doneHtml = `<div class="d-section-label">
      <span>Entregadas · ${delivered.length}</span>
      <button type="button" class="done-toggle" onclick="toggleDone()">${state.showDone ? 'Ocultar' : `Mostrar (${delivered.length})`}</button>
    </div>
    ${state.showDone ? `<div class="stop-list">${delivered.map(s => stopItem(s)).join('')}</div>` : ''}`;

  return `${renderRouteHeader()}
  <div class="d-body">
    ${offlineNote}
    ${allDone}
    <div class="pcard">
      <div class="pcard-title"><span>Avance de la ruta</span><span class="sub">${delivered.length} de ${state.stops.length} entregadas</span></div>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <div class="stat3">
        <div class="st"><span>Efectivo</span><b class="small-amt">${money(cashCollected())}</b></div>
        <div class="st"><span>Transfer.</span><b class="small-amt">${money(transferCollected())}</b></div>
        <div class="st"><span>Por entregar</span><b>${pend.length}</b></div>
      </div>
    </div>
    <div class="quick-row">
      <button type="button" class="quick-btn" onclick="go('fuel')"><span class="qi qi-amber">${I('fuel', 16)}</span><span>Cargar combustible</span></button>
      <button type="button" class="quick-btn" onclick="go('close')"><span class="qi qi-blue">${I('wallet', 16)}</span><span>Cerrar ruta</span></button>
    </div>
    ${pend.length ? `<div class="d-section-label"><span>Pendientes · ${pend.length}</span><span class="order-note">En orden</span></div>
      <div class="stop-list">${pendingHtml}</div>` : ''}
    ${notHtml}
    ${doneHtml}
    <div class="bottom-note">${I('lock', 12)} Una ruta por conductor y día · datos de ejemplo</div>
  </div>`;
}

function screenRouteClosed() {
  const c = state.closed;
  const pend = pendingStops();
  const notDelivered = state.stops.filter(s => s.status === 'no_entregada');
  const delivered = state.stops.filter(s => s.status === 'entregada');
  const offlineNote = !state.online
    ? `<div class="alert-box amber">${I('wifiOff', 15)}<div>Sin señal. El cierre y lo pendiente se suben cuando vuelva la conexión.${state.outbox.length ? ` <button type="button" class="link-inline" onclick="go('sync')">Ver cola (${state.outbox.length})</button>` : ''}</div></div>`
    : '';
  const list = [...pend, ...notDelivered, ...delivered].sort((a, b) => a.order - b.order);
  return `${renderRouteHeader()}
  <div class="d-body">
    ${offlineNote}
    ${alertBox('green', `<b>Ruta cerrada · pendiente de rendición.</b> El efectivo lo entregás mañana al coordinador.`, 'check')}
    <div class="pcard">
      <div class="pcard-title"><span>Resumen del cierre</span><span class="sub">${esc(c.closedAt)}</span></div>
      <div class="summary-lines">
        <div class="ln"><span>Recogido en efectivo</span><b>${money(c.cashCollected)}</b></div>
        <div class="ln"><span>Gastos de caja</span><b>− ${money(c.cashOut)}</b></div>
        <div class="ln total"><span>Efectivo a rendir</span><b>${money(c.cashToDeliver)}</b></div>
        <div class="ln"><span>Efectivo que declaraste</span><b>${money(c.declared)}</b></div>
        <div class="ln"><span>Diferencia al cerrar</span><b class="${c.diff === 0 ? 'green-t' : 'amber-t'}">${c.diff === 0 ? 'Todo cuadra' : money(c.diff)}</b></div>
      </div>
      ${c.diff !== 0 ? `<div class="mt8">${alertBox('amber', `Al cerrar declaraste ${c.diff < 0 ? 'menos' : 'más'} efectivo del esperado. El coordinador lo revisa al recibir la rendición.`, 'alert')}</div>` : ''}
      <div class="mt10"><button type="button" class="btn primary block" onclick="go('close')">${I('wallet', 16)} Ver detalle del cierre</button></div>
    </div>
    <div class="quick-row">
      <button type="button" class="quick-btn" onclick="go('close')"><span class="qi qi-blue">${I('receipt', 16)}</span><span>Ver cierre</span></button>
      <button type="button" class="quick-btn" onclick="go('sync')"><span class="qi qi-amber">${I('sync', 16)}</span><span style="flex:1">Sincronizar</span>${state.outbox.length ? `<span class="count-badge">${state.outbox.length}</span>` : ''}</button>
    </div>
    <div class="d-section-label"><span>Paradas · ${state.stops.length}</span><span class="order-note">Solo lectura</span></div>
    <div class="stop-list">${list.map(s => stopItem(s, { closed: true })).join('')}</div>
    <div class="bottom-note">${I('lock', 12)} Ruta cerrada: no se editan paradas, gastos ni cierre.</div>
  </div>`;
}

/* ---------- Ruta sin asignar ---------- */
function screenRouteEmpty() {
  const offline = !state.online;
  return `<div class="d-head">
    <div class="d-head-top">
      <div>
        <div class="d-hello">Buenos días, ${esc(state.driver.short)}</div>
        <div class="d-route">Sin ruta asignada</div>
        <div class="d-route-sub">${esc(state.route.date)}</div>
      </div>
      ${syncPill()}
    </div>
  </div>
  <div class="d-body">
    <div class="pcard empty-state">
      <div class="empty-ico">${I('truck', 30)}</div>
      <h3>Hoy no tenés ruta asignada</h3>
      <p>Cuando el coordinador te asigne una ruta, la vas a ver acá. Podés reintentar la descarga.</p>
      <button type="button" class="btn primary" onclick="retryRouteDownload()">${I('refresh', 15)} Reintentar descarga</button>
    </div>
    ${state.routeEmptyMessage ? alertBox('blue', state.routeEmptyMessage, 'info') : ''}
  </div>`;
}

/* ---------- Detalle de parada ---------- */
function screenStop() {
  const s = currentStop() || nextPending() || state.stops[0];
  const locked = !!state.closed;
  const pending = s.status === 'pendiente';
  const done = s.status === 'entregada';
  const not = s.status === 'no_entregada';
  const expectedMethod = s.method === 'transferencia' ? 'transferencia' : 'efectivo';

  let statusPill = '';
  if (done) statusPill = pill('Entregada', 'green', 'check');
  else if (not) statusPill = pill('No entregada', 'red', 'x');
  else if (locked) statusPill = pill('Sin gestionar', 'gray', 'lock');
  else statusPill = pill('Pendiente', 'orange', 'clock');

  const head = topbar(`Parada ${s.order} de ${state.stops.length}`, `${esc(state.route.code)} · ${esc(state.route.van.plate)}`, `go('route')`);
  const place = `<div class="pcard place-card">
    <div class="place-head">
      <div class="place-ico">${I('store', 20)}</div>
      <div class="grow">
        <div class="place-name">${esc(s.client)}</div>
        <div class="place-addr">${I('pin', 12)} ${esc(s.address)} · ${esc(s.city)}</div>
      </div>
    </div>
    <div class="pill-row">
      ${pill(typeLabel(s.type), 'blue', 'store')}
      ${pill(`Esperado: ${methodLabel(expectedMethod)}`, expectedMethod === 'transferencia' ? 'blue' : 'amber', expectedMethod === 'transferencia' ? 'bank' : 'cash')}
      ${statusPill}
    </div>
    <div class="divider"></div>
    <div class="between">
      <div><div class="micro-label">Monto esperado</div><div class="amt-big">${money(s.expected)}</div></div>
      <div class="text-right"><div class="micro-label">Medio esperado</div><div class="fw small">${methodLabel(expectedMethod)}</div></div>
    </div>
    <div class="place-actions">
      <a class="maps-link" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}">${I('navigation', 14)} Abrir en Google Maps</a>
      <a class="call-link" href="tel:${s.phone.replace(/\s/g, '')}">${I('phone', 14)} Llamar</a>
    </div>
  </div>`;

  const notes = s.notes ? `<div class="pcard">
    <div class="pcard-title"><span>Notas del pedido</span><span class="sub">${I('note', 13)}</span></div>
    <div class="small" style="color:#334155">${esc(s.notes)}</div>
  </div>` : '';

  let actionCard = '';
  if (pending) {
    if (locked) {
      actionCard = `<div class="pcard">
        <div class="pcard-title"><span>Parada sin gestionar</span></div>
        ${alertBox('blue', 'La ruta ya fue cerrada. Esta parada quedó sin gestionar y es de solo lectura.', 'lock')}
      </div>`;
    } else {
      actionCard = `<div class="pcard d-form">
        <div class="pcard-title" style="margin-bottom:0"><span>¿Qué pasó en esta parada?</span></div>
        <div class="choice-grid">
          <button type="button" class="sel-ok" onclick="openDeliver('${s.id}')">${I('check', 16)} Entregado</button>
          <button type="button" class="sel-no" onclick="openNoDrop('${s.id}')">${I('x', 16)} No entregado</button>
        </div>
        <div class="helper">${I('info', 12)} Si no tenés señal, igual queda guardado en el teléfono y se sube después.</div>
      </div>`;
    }
  } else {
    let rows = '';
    if (done) {
      rows += `<div class="ln"><span>Monto cobrado</span><b>${money(s.collected)}</b></div>`;
      rows += `<div class="ln"><span>Medio de pago</span><b>${methodLabel(s.collectMethod)}</b></div>`;
      if (s.collected !== s.expected) {
        rows += `<div class="ln"><span>Diferencia vs. esperado</span><b class="${s.collected > s.expected ? 'amber-t' : 'red-t'}">${money(s.collected - s.expected)}</b></div>`;
        if (s.diffReason) rows += `<div class="ln"><span>Motivo</span><b>${esc(s.diffReason)}</b></div>`;
      }
      if (s.receiver) rows += `<div class="ln"><span>Recibió</span><b>${esc(s.receiver)}${s.receiverDoc ? ` · CC ${esc(s.receiverDoc)}` : ''}</b></div>`;
      rows += `<div class="ln"><span>Foto</span><b>${s.photo ? (s.collectMethod === 'transferencia' ? 'Comprobante adjunto' : 'Adjunta') : 'Sin foto'}</b></div>`;
      rows += `<div class="ln"><span>Hora</span><b>${esc(s.completedAt || '—')}</b></div>`;
    } else {
      rows += `<div class="ln"><span>Motivo</span><b>${esc(s.reason || '—')}</b></div>`;
      rows += `<div class="ln"><span>Foto</span><b>${s.photo ? 'Adjunta' : 'Sin foto'}</b></div>`;
      rows += `<div class="ln"><span>Hora</span><b>${esc(s.completedAt || '—')}</b></div>`;
    }
    if (s.observation) rows += `<div class="ln"><span>Observaciones</span><b>${esc(s.observation)}</b></div>`;
    const history = (s.history && s.history.length)
      ? `<div class="history-note">${I('clock', 12)} Reabierta ${s.history.length} ${s.history.length === 1 ? 'vez' : 'veces'} · último cambio ${esc(s.history[s.history.length - 1].at)}</div>` : '';

    let reopenUi = '';
    if (!locked) {
      reopenUi = state.reopenConfirm
        ? `<div class="confirm-box">
            ${alertBox('amber', `¿Reabrir esta parada? El registro actual se guarda en el historial y tenés que volver a registrarla.`, 'alert')}
            <div class="row mt8">
              <button type="button" class="btn ghost grow" onclick="cancelReopen()">Cancelar</button>
              <button type="button" class="btn primary grow" onclick="confirmReopen()">${I('rotate', 15)} Sí, reabrir</button>
            </div>
          </div>`
        : `<button type="button" class="btn ghost block" onclick="askReopen()">${I('rotate', 15)} Reabrir parada</button>
           <div class="helper text-center">Solo si la ruta no está cerrada. Queda en el historial.</div>`;
    } else {
      reopenUi = alertBox('blue', 'La ruta ya está cerrada: las paradas registradas no se pueden reabrir.', 'lock');
    }

    actionCard = `<div class="pcard">
      <div class="pcard-title"><span>${done ? 'Entrega registrada' : 'No entrega registrada'}</span><span class="sub">${esc(s.completedAt || '')}</span></div>
      <div class="summary-lines">${rows}</div>
      ${history}
      <div class="divider"></div>
      ${reopenUi}
    </div>`;
  }

  return `${head}
  <div class="d-body">
    ${place}
    ${notes}
    ${actionCard}
  </div>`;
}
