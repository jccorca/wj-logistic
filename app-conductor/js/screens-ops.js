/* ================= WJ Logistic · Mockup App del conductor — gastos, novedades, cierre, sincronización y más ================= */

/* ---------- Gastos de ruta ---------- */
function expenseReceiptHTML(f) {
  if (f.receipt) {
    return `<div class="evi-photo">
      <span class="stamp">${I('check', 11)} Comprobante listo</span>
      <button type="button" class="remove-photo" onclick="removeExpenseReceipt()">Quitar</button>
      <div class="photo-art">${I('receipt', 24)}</div>
      <div class="cap">${I('image', 12)} Comprobante del gasto · guardado en el teléfono</div>
    </div>`;
  }
  return `<button type="button" class="capture" onclick="takeExpenseReceipt()">
    <span class="c-ic">${I('camera', 18)}</span>
    <span><span class="c-t">Tomar foto del comprobante (opcional)</span><span class="c-s">Recibo del peaje, parqueadero o viático. Tocá para simular la cámara.</span></span>
  </button>`;
}

function screenExpense() {
  const head = topbar('Gastos de ruta', `${esc(state.route.code)} · ${esc(state.route.van.plate)}`, `go('more')`);
  if (state.closed) {
    return `${head}<div class="d-body"><div class="pcard locked-card">
      <div class="big-ic gray">${I('lock', 24)}</div>
      <h3>La ruta ya está cerrada</h3>
      <p>No se pueden agregar gastos después del cierre. Si pagaste algo con tu plata, avisale al coordinador.</p>
      <button type="button" class="btn primary" onclick="go('route')">Volver a la ruta</button>
    </div></div>`;
  }
  const f = state.forms.expense;
  const types = ['Peaje', 'Viático', 'Parqueadero', 'Otro'];
  const typeOptions = types.map(t => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${t}</option>`).join('');
  const isOwn = f.method === 'plata_propia';
  const logs = state.expenses.slice().reverse();
  const logCards = logs.map(e => {
    const methodPill = e.method === 'plata_propia' ? pill('Plata propia', 'blue', 'wallet') : pill('Efectivo de caja', 'amber', 'cash');
    const extra = e.method === 'plata_propia' ? pill('Reembolso pendiente', 'blue', 'clock') : '';
    return `<div class="pcard load-card">
      <div class="between gap8"><div class="load-title">${I('receipt', 15)} ${esc(e.type)} · ${esc(e.desc)}</div><div class="fw-800">${money(e.amount)}</div></div>
      <div class="load-meta">${esc(e.at)} ${e.receipt ? '· comprobante adjunto' : '· sin comprobante'}</div>
      <div class="pill-row" style="margin-top:8px">${methodPill}${extra}</div>
    </div>`;
  }).join('');

  return `${head}
  <div class="d-body">
    <div class="pcard d-form">
      <div class="input-row">
        <div class="field">
          <label for="expense-type">Tipo <span class="req">*</span></label>
          <select id="expense-type" class="input" onchange="setFormField('expense', 'type', this.value)">${typeOptions}</select>
        </div>
        <div class="field">
          <label for="expense-amount">Monto <span class="req">*</span></label>
          <div class="input-affix"><span class="affix">$</span><input id="expense-amount" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(inputNum(f.amount))}" oninput="setFormField('expense', 'amount', this.value)"></div>
        </div>
      </div>
      <div class="field">
        <label for="expense-desc">Descripción <span class="req">*</span></label>
        <input id="expense-desc" class="input" type="text" autocomplete="off" placeholder="Ej.: Peaje Hatillo sentido norte" value="${esc(f.desc)}" oninput="setFormField('expense', 'desc', this.value)">
      </div>
      <div class="field">
        <label>Comprobante <span class="opt">(opcional)</span></label>
        <div id="expense-receipt">${expenseReceiptHTML(f)}</div>
      </div>
      <div class="field">
        <label>¿Con qué plata pagaste? <span class="req">*</span></label>
        <div class="choice-grid">
          <button type="button" id="expense-m-efectivo_caja" class="${!isOwn ? 'sel-mid' : ''}" onclick="setExpenseMethod('efectivo_caja')">${I('cash', 16)} Efectivo de caja</button>
          <button type="button" id="expense-m-plata_propia" class="${isOwn ? 'sel-mid' : ''}" onclick="setExpenseMethod('plata_propia')">${I('wallet', 16)} Plata propia</button>
        </div>
        <div class="helper" id="expense-method-help">${isOwn
          ? 'No toca la caja. Queda como reembolso pendiente para que el coordinador te lo pague.'
          : 'Descuenta del efectivo que vas a rendir al cerrar la ruta.'}</div>
      </div>
      ${fieldError(f.error)}
      <button type="button" class="btn primary block" onclick="saveExpense()">${I('check', 16)} Guardar gasto</button>
    </div>
    <div class="d-section-label"><span>Gastos de hoy · ${state.expenses.length}</span></div>
    ${logCards || `<div class="alert-box blue">${I('info', 15)}<div>Todavía no registraste gastos en esta ruta.</div></div>`}
  </div>`;
}

/* ---------- Novedades del vehículo ---------- */
const NOVELTY_TYPES = [
  ['Mecánica', 'wrench'], ['Choque', 'alert'], ['Multa', 'receipt'],
  ['Cubierta', 'rotate'], ['Limpieza', 'image'], ['Otro', 'more']
];

function noveltyCaptureHTML(f) {
  if (f.photo) {
    return `<div class="evi-photo">
      <span class="stamp">${I('check', 11)} Foto lista</span>
      <button type="button" class="remove-photo" onclick="removeNoveltyPhoto()">Quitar</button>
      <div class="photo-art">${I('image', 24)}</div>
      <div class="cap">${I('image', 12)} Foto de la novedad · guardada en el teléfono</div>
    </div>`;
  }
  return `<button type="button" class="capture" onclick="takeNoveltyPhoto()">
    <span class="c-ic">${I('camera', 18)}</span>
    <span><span class="c-t">Tomar foto (opcional)</span><span class="c-s">Muestra el daño o la situación. Tocá para simular la cámara.</span></span>
  </button>`;
}

function screenNovelty() {
  const f = state.forms.novelty;
  const typeBtns = NOVELTY_TYPES.map(([label, icon]) => `<button type="button" class="${f.type === label ? 'sel-mid' : ''}" data-type="${label}" onclick="setNoveltyType('${label}')">${I(icon, 17)}<span>${label}</span></button>`).join('');
  const list = state.novelties.map(n => `<div class="pcard load-card">
    <div class="between gap8"><div class="load-title">${I('alert', 15)} ${esc(n.type)}</div>${pill('Reportada', 'orange', 'clock')}</div>
    <div class="small" style="margin-top:6px;color:#334155">${esc(n.desc)}</div>
    <div class="load-meta">${esc(n.at)}${n.cost ? ` · costo estimado ${money(n.cost)}` : ' · sin costo estimado'}${n.photo ? ' · foto adjunta' : ''}</div>
  </div>`).join('');

  return `${topbar('Novedad del vehículo', `${esc(state.route.van.plate)} · ${esc(state.route.van.model)}`, `go('more')`)}
  <div class="d-body">
    <div class="alert-box blue">${I('wrench', 15)}<div><b>No bloquea tu ruta.</b> El coordinador revisa la novedad y decide si la van pasa a taller.</div></div>
    <div class="pcard d-form">
      <div class="field">
        <label>Tipo de novedad <span class="req">*</span></label>
        <div class="choice-grid cols3" id="novelty-types">${typeBtns}</div>
      </div>
      <div class="field">
        <label for="novelty-desc">Descripción <span class="req">*</span></label>
        <textarea id="novelty-desc" class="input" placeholder="Ej.: ruido en la llanta delantera derecha al frenar" oninput="setFormField('novelty', 'desc', this.value)">${esc(f.desc)}</textarea>
      </div>
      <div class="field">
        <label for="novelty-cost">Costo estimado <span class="opt">(opcional)</span></label>
        <div class="input-affix"><span class="affix">$</span><input id="novelty-cost" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(inputNum(f.cost))}" oninput="setFormField('novelty', 'cost', this.value)"></div>
      </div>
      <div class="field">
        <label>Foto <span class="opt">(opcional)</span></label>
        <div id="novelty-capture">${noveltyCaptureHTML(f)}</div>
      </div>
      ${fieldError(f.error)}
      <button type="button" class="btn primary block" onclick="saveNovelty()">${I('check', 16)} Reportar novedad</button>
    </div>
    ${state.novelties.length ? `<div class="d-section-label"><span>Reportadas hoy · ${state.novelties.length}</span></div>${list}` : ''}
  </div>`;
}

/* ---------- Cierre de ruta y caja ---------- */
function closeDiffHTML(f, aRendir) {
  if (f.declared === '' || f.declared == null) {
    return `<div class="helper">Todavía no escribiste cuánto efectivo llevás.</div>`;
  }
  const declared = parseNum(f.declared);
  const diff = declared - aRendir;
  if (diff === 0) {
    return `<div class="diff-pill ok">${I('check', 14)}<span>Todo cuadra: llevás exactamente lo que debés rendir.</span></div>`;
  }
  if (diff < 0) {
    return `<div class="diff-pill bad">${I('alert', 14)}<span>Falta dinero: te faltan ${money(-diff)}. Es solo un aviso; el coordinador lo revisa mañana.</span></div>`;
  }
  return `<div class="diff-pill warn">${I('alert', 14)}<span>Sobra dinero: llevás ${money(diff)} de más. Es solo un aviso; el coordinador lo revisa mañana.</span></div>`;
}

function closeSummaryLines(c, showClass) {
  const sign = showClass ? ' class="' : '';
  return `
    <div class="ln"><span>Recogido en efectivo</span><b>${money(c.cashCollected)}</b></div>
    <div class="ln sub"><span>Combustible pagado de caja</span><b>− ${money(c.cashFuel)}</b></div>
    <div class="ln sub"><span>Otros gastos de caja</span><b>− ${money(c.cashExpenses)}</b></div>
    <div class="ln total"><span>Efectivo a rendir</span><b>${money(c.cashToDeliver)}</b></div>
    <div class="ln"><span>Transferencias <span class="tiny muted">(no entran a caja)</span></span><b>${money(c.transfers)}</b></div>`;
}

function closeAlerts(f, aRendir) {
  const declared = parseNum(f.declared);
  const diff = declared - aRendir;
  let html = '';
  if (diff === 0) {
    html += `<div class="alert-box green">${I('check', 15)}<div><b>Todo cuadra.</b> El efectivo que llevás coincide con lo que debés rendir.</div></div>`;
  } else if (diff < 0) {
    html += `<div class="alert-box amber">${I('alert', 15)}<div><b>Falta dinero:</b> te faltan ${money(-diff)}. La ruta se cierra igual, pero queda marcada para revisión del coordinador.</div></div>`;
  } else {
    html += `<div class="alert-box amber">${I('alert', 15)}<div><b>Sobra dinero:</b> llevás ${money(diff)} de más. La ruta se cierra igual, pero queda marcada para revisión del coordinador.</div></div>`;
  }
  return html;
}

function screenClose() {
  const c = state.closed;
  if (c) return screenCloseDone(c);
  const f = state.forms.close;
  if (f.step === 'confirm') return screenCloseConfirm(f);
  return screenCloseForm(f);
}

function screenCloseDone(c) {
  const head = topbar('Detalle del cierre', `${esc(state.route.code)} · ${esc(c.closedAt)}`, `go('route')`);
  const diff = c.declared - c.cashToDeliver;
  const diffText = diff === 0 ? 'Todo cuadra' : diff < 0 ? `Falta ${money(-diff)}` : `Sobra ${money(diff)}`;
  const diffClass = diff === 0 ? 'green-t' : 'amber-t';
  const obs = c.notes ? `<div class="pcard"><div class="pcard-title"><span>Observaciones del conductor</span></div><div class="small" style="color:#334155">${esc(c.notes)}</div></div>` : '';
  return `${head}
  <div class="d-body">
    <div class="alert-box green">${I('lock', 15)}<div><b>Ruta cerrada · pendiente de rendición.</b> El efectivo se rinde mañana al coordinador. El descuadre oficial se calcula cuando él registre lo que recibió.</div></div>
    <div class="pcard">
      <div class="pcard-title"><span>Resumen del cierre</span><span class="sub">${esc(c.closedAt)}</span></div>
      <div class="summary-lines">
        ${closeSummaryLines(c, false)}
        <div class="ln"><span>Efectivo que declaraste</span><b>${money(c.declared)}</b></div>
        <div class="ln"><span>Diferencia al cerrar</span><b class="${diffClass}">${diff === 0 ? 'Todo cuadra' : money(diff)}</b></div>
        <div class="ln sub"><span>Plata propia pendiente de reembolso</span><b>${money(c.ownPending)}</b></div>
      </div>
      ${diff !== 0 ? `<div class="mt8">${alertBox('amber', `Al cerrar declaraste ${diff < 0 ? 'menos' : 'más'} efectivo del esperado (${diffText.toLowerCase()}). No es un descuadre oficial todavía: el coordinador lo revisa al recibir la rendición.`, 'alert')}</div>` : ''}
    </div>
    ${c.pendingStops > 0 ? alertBox('amber', `Quedaron <b>${c.pendingStops} paradas pendientes</b> al cerrar. El coordinador las revisa para reprogramarlas.`, 'clock') : ''}
    ${obs}
    <div class="pcard">
      <div class="pcard-title"><span>¿Qué pasa ahora?</span></div>
      <ol class="steps">
        <li><b>Hoy:</b> la ruta queda cerrada y pendiente de rendición. Ya no se edita.</li>
        <li><b>Mañana:</b> entregás el efectivo (${money(c.declared)}) al coordinador.</li>
        <li><b>Él registra</b> el efectivo recibido y el sistema valida u observa el cierre.</li>
      </ol>
    </div>
    <button type="button" class="btn primary block" onclick="go('route')">${I('route', 16)} Volver a la ruta</button>
  </div>`;
}

function screenCloseForm(f) {
  const head = topbar('Cerrar ruta y caja', `${esc(state.route.code)} · ${esc(state.route.date)}`, `closeBack()`);
  const aRendir = cashToDeliver();
  const pend = pendingCount();
  const transfer = transferCollected();
  const own = ownPendingTotal();
  const lastOdo = lastFuelOdometer();
  return `${head}
  <div class="d-body">
    ${alertBox('blue', `El efectivo lo entregás <b>mañana</b> al coordinador. Hoy solo cerrás la ruta y declarás cuánto llevás.`, 'calendar')}
    ${pend > 0 ? alertBox('amber', `Te quedan <b>${pend} paradas pendientes</b>. Si cerrás ahora, quedan sin gestionar.`, 'clock') : ''}
    <div class="pcard">
      <div class="pcard-title"><span>Resumen en vivo</span><span class="sub">se calcula solo</span></div>
      <div class="summary-lines">
        ${closeSummaryLines({ cashCollected: cashCollected(), cashFuel: cashFuel(), cashExpenses: cashExpenses(), cashToDeliver: aRendir, transfers: transfer }, false)}
        <div class="ln sub"><span>Plata propia pendiente de reembolso</span><b>${money(own)}</b></div>
      </div>
    </div>
    <div class="pcard d-form">
      <div class="field">
        <label for="close-odometer">Odómetro de llegada <span class="req">*</span></label>
        <div class="input-suffix"><input id="close-odometer" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="Ej.: 42960" value="${esc(f.odometer)}" oninput="setCloseFieldLive('odometer', this.value)"><span class="suf">km</span></div>
        <div class="helper">Salida: <b>${state.route.van.odometerStart.toLocaleString('es-CO')} km</b> · último combustible: <b>${lastOdo.toLocaleString('es-CO')} km</b></div>
      </div>
      <div class="field">
        <label for="close-declared">Efectivo que llevás <span class="req">*</span></label>
        <div class="input-affix"><span class="affix">$</span><input id="close-declared" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(inputNum(f.declared))}" oninput="setCloseDeclaredLive(this.value)"></div>
        <div class="quick-amounts">
          <button type="button" class="qchip" onclick="fillDeclared(${aRendir})">Usar todo lo que debo llevar: ${money(aRendir)}</button>
        </div>
        <div class="helper">Contá el efectivo que tenés en la mano. El coordinador lo recibe mañana.</div>
      </div>
      <div id="close-diff">${closeDiffHTML(f, aRendir)}</div>
      <div class="field">
        <label for="close-notes">Observaciones <span class="opt">(opcional)</span></label>
        <textarea id="close-notes" class="input" placeholder="Ej.: faltó un vuelto, cliente pagó con billete grande" oninput="setCloseFieldLive('notes', this.value)">${esc(f.notes || '')}</textarea>
      </div>
      ${fieldError(f.error)}
      <button type="button" class="btn primary block" onclick="submitCloseForm()">Revisar y cerrar ruta</button>
      <div class="helper text-center">Todavía no se cierra nada: primero vas a ver un resumen para confirmar.</div>
    </div>
  </div>`;
}

function screenCloseConfirm(f) {
  const head = topbar('Confirmar cierre', 'Revisá antes de cerrar', `closeBack()`);
  const aRendir = cashToDeliver();
  const declared = parseNum(f.declared);
  const diff = declared - aRendir;
  const pend = pendingCount();
  const lastOdo = lastFuelOdometer();
  const nd = notDeliveredCount();
  return `${head}
  <div class="d-body">
    <div class="pcard">
      <div class="pcard-title"><span>Confirmá el cierre</span><span class="sub">${esc(state.route.code)}</span></div>
      <div class="summary-lines">
        <div class="ln"><span>Odómetro de llegada</span><b>${parseNum(f.odometer).toLocaleString('es-CO')} km</b></div>
        <div class="ln"><span>Recogido en efectivo</span><b>${money(cashCollected())}</b></div>
        <div class="ln"><span>Gastos de caja</span><b>− ${money(cashOut())}</b></div>
        <div class="ln total"><span>Efectivo a rendir</span><b>${money(aRendir)}</b></div>
        <div class="ln"><span>Efectivo que llevás</span><b>${money(declared)}</b></div>
        <div class="ln"><span>Diferencia</span><b class="${diff === 0 ? 'green-t' : 'amber-t'}">${diff === 0 ? 'Todo cuadra' : money(diff)}</b></div>
        <div class="ln sub"><span>Paradas pendientes</span><b>${pend}</b></div>
        ${nd > 0 ? `<div class="ln sub"><span>Paradas no entregadas</span><b>${nd}</b></div>` : ''}
      </div>
    </div>
    ${closeAlerts(f, aRendir)}
    ${pend > 0 ? alertBox('amber', `Te quedan <b>${pend} paradas pendientes</b>. Van a quedar sin gestionar al cerrar.`, 'clock') : ''}
    ${f.notes ? `<div class="pcard"><div class="pcard-title"><span>Observaciones</span></div><div class="small" style="color:#334155">${esc(f.notes)}</div></div>` : ''}
    ${alertBox('blue', `Después de cerrar <b>no podés editar</b> paradas, gastos ni cierre. El efectivo lo entregás mañana al coordinador.`, 'lock')}
    <button type="button" class="btn primary block" onclick="confirmClose()">${I('check', 16)} Sí, cerrar ruta</button>
    <button type="button" class="btn ghost block" onclick="closeBack()">Volver a revisar</button>
  </div>`;
}

/* ---------- Sincronización ---------- */
function queueItemHTML(o) {
  const isPhoto = o.type === 'foto';
  return `<div class="queue-item">
    <div class="qi-ic ${isPhoto ? 'blue' : 'amber'}">${I(isPhoto ? 'camera' : 'cloudUp', 16)}</div>
    <div class="grow">
      <div class="mi-t">${esc(o.label)}</div>
      <div class="mi-s">${isPhoto ? 'Foto' : 'Registro'} · guardado en el teléfono · ${esc(o.at)}</div>
    </div>
    ${pill('En cola', o.type === 'foto' ? 'blue' : 'amber', 'clock')}
  </div>`;
}

function syncHeroHTML() {
  const n = state.outbox.length;
  const syncing = state.sync.status === 'syncing';
  if (syncing) {
    return `<div class="pcard sync-hero">
      <div class="sync-big blue">${I('refresh', 28)}</div>
      <h3>Sincronizando…</h3>
      <p>Subiendo ${n} ${n === 1 ? 'elemento' : 'elementos'} en orden. No cierres la app.</p>
    </div>`;
  }
  if (!state.online) {
    return `<div class="pcard sync-hero">
      <div class="sync-big amber">${I('wifiOff', 28)}</div>
      <h3>Sin señal</h3>
      <p>${n ? `Tenés ${n} ${n === 1 ? 'elemento' : 'elementos'} esperando en el teléfono. Se suben cuando vuelva la conexión.` : 'No hay conexión. Cuando vuelva, se sincroniza todo automáticamente.'}</p>
      <div class="sync-last">Última sincronización: hoy ${esc(state.sync.lastSync)}</div>
    </div>`;
  }
  if (n === 0) {
    return `<div class="pcard sync-hero">
      <div class="sync-big green">${I('check', 28)}</div>
      <h3>Todo sincronizado</h3>
      <p>No hay nada pendiente. El coordinador ya ve tus paradas, fotos y cierre.</p>
      <div class="sync-last">Última sincronización: hoy ${esc(state.sync.lastSync)}</div>
    </div>`;
  }
  return `<div class="pcard sync-hero">
    <div class="sync-big blue">${I('cloudUp', 28)}</div>
    <h3>Hay ${n} ${n === 1 ? 'elemento' : 'elementos'} por subir</h3>
    <p>Con señal se suben solos. También podés reintentar ahora.</p>
    <div class="sync-last">Última sincronización: hoy ${esc(state.sync.lastSync)}</div>
  </div>`;
}

function screenSync() {
  const syncing = state.sync.status === 'syncing';
  const log = state.sync.log.slice().reverse();
  const logHTML = log.length ? `<div class="d-section-label"><span>Subidos en esta sesión · ${log.length}</span></div>
    <div class="pcard queue-card">${log.map(o => `<div class="queue-item">
      <div class="qi-ic green">${I('check', 15)}</div>
      <div class="grow"><div class="mi-t">${esc(o.label)}</div><div class="mi-s">${o.type === 'foto' ? 'Foto' : 'Registro'} · subido ${esc(o.at)}</div></div>
    </div>`).join('')}</div>` : '';
  const queueHTML = state.outbox.length
    ? state.outbox.map(queueItemHTML).join('')
    : `<div class="alert-box green">${I('check', 15)}<div>No hay nada pendiente por subir.</div></div>`;

  return `${topbar('Sincronización', 'Cola local · ' + esc(state.route.code), `syncBack()`)}
  <div class="d-body">
    ${syncHeroHTML()}
    <div class="pcard">
      <div class="stat3">
        <div class="st"><span>En cola</span><b>${state.outbox.length}</b></div>
        <div class="st"><span>Registros</span><b>${outboxDataCount()}</b></div>
        <div class="st"><span>Fotos</span><b>${outboxPhotoCount()}</b></div>
      </div>
      <div class="mt10">
        <button type="button" class="btn primary block" onclick="retrySync()" ${syncing ? 'disabled' : ''}>${I('refresh', 15)} ${syncing ? 'Sincronizando…' : 'Reintentar ahora'}</button>
      </div>
      <div class="helper text-center">Reintentar está siempre disponible, incluso sin señal.</div>
    </div>
    <div class="d-section-label"><span>En la cola · ${state.outbox.length}</span></div>
    ${state.outbox.length ? `<div class="pcard queue-card">${queueHTML}</div>` : queueHTML}
    ${logHTML}
    <div class="pcard">
      <div class="pcard-title"><span>Cómo funciona sin señal</span></div>
      <ul class="how-list">
        <li>Cada cambio se guarda primero en el teléfono con un código único (UUID).</li>
        <li>Al volver la señal se envía en orden: paradas, entregas, fotos y cierre.</li>
        <li>Reintentar nunca duplica: el servidor actualiza por UUID.</li>
        <li>Las fotos suben aparte; el registro puede llegar antes que la imagen.</li>
      </ul>
    </div>
  </div>`;
}

/* ---------- Más ---------- */
function screenMore() {
  const own = ownPendingTotal();
  const ownFuelAmt = ownFuel().reduce((a, f) => a + f.amount, 0);
  const ownExpAmt = ownExpenses().reduce((a, e) => a + e.amount, 0);
  const aRendir = state.closed ? state.closed.cashToDeliver : cashToDeliver();
  const labelCaja = state.closed ? 'A rendir (rendís mañana)' : 'A rendir al cerrar';
  const nOut = state.outbox.length;
  const pendLabel = `${nOut} ${nOut === 1 ? 'pendiente' : 'pendientes'}`;
  const syncSub = state.sync.status === 'syncing'
    ? 'Sincronizando…'
    : !state.online
      ? `Sin señal${nOut ? ` · ${pendLabel}` : ''}`
      : nOut
        ? `${pendLabel} por subir`
        : `Todo sincronizado · ${state.sync.lastSync}`;
  const refundBody = own > 0
    ? `${alertBox('blue', `Te deben <b>${money(own)}</b> de plata propia. El coordinador lo marca como reembolsado cuando te lo paga (efectivo o nómina).`, 'wallet')}
       <div class="summary-lines mt10">
         <div class="ln"><span>Combustible con plata propia</span><b>${money(ownFuelAmt)}</b></div>
         <div class="ln"><span>Otros gastos con plata propia</span><b>${money(ownExpAmt)}</b></div>
         <div class="ln total"><span>Total pendiente de reembolso</span><b>${money(own)}</b></div>
       </div>`
    : `<div class="helper" style="margin-top:0">${I('check', 13)} No tenés plata propia pendiente. Cuando pagues combustible o gastos con tu plata, queda acá para reembolso.</div>`;

  return `<div class="topbar-sub"><div><div class="topbar-title" style="font-size:17px">Más</div><div class="topbar-subtitle">${esc(state.driver.name)} · ${esc(state.route.code)}</div></div></div>
  <div class="d-body">
    <div class="pcard profile-card">
      <div class="avatar">${esc(state.driver.initials)}</div>
      <div class="grow">
        <div class="mi-t" style="font-size:13.5px">${esc(state.driver.name)}</div>
        <div class="mi-s">Conductor · ${esc(state.driver.phone)}</div>
      </div>
      ${syncPillLight()}
    </div>
    <div class="pcard">
      <div class="pcard-title"><span>Tu caja de hoy</span><span class="sub">${state.closed ? 'Ruta cerrada' : 'En vivo'}</span></div>
      <div class="summary-lines">
        <div class="ln"><span>Recogido en efectivo</span><b>${money(state.closed ? state.closed.cashCollected : cashCollected())}</b></div>
        <div class="ln"><span>Gastos de caja</span><b>− ${money(state.closed ? state.closed.cashOut : cashOut())}</b></div>
        <div class="ln total"><span>${labelCaja}</span><b>${money(aRendir)}</b></div>
      </div>
      <div class="helper">${state.closed ? 'La ruta está cerrada: el efectivo lo entregás mañana al coordinador.' : 'Rendís el efectivo mañana al coordinador. Hoy solo declarás cuánto llevás.'}</div>
    </div>
    <div class="d-section-label"><span>Operación</span></div>
    <div class="menu-card">
      <button type="button" class="menu-item" onclick="go('expense')">
        <span class="mi-ic amber">${I('receipt', 18)}</span>
        <span class="mi-main"><span class="mi-t">Gastos de ruta</span><span class="mi-s">Peajes, viáticos y otros${state.closed ? ' · ruta cerrada' : ''}</span></span>
        <span class="mi-r">${I('chevronRight', 17)}</span>
      </button>
      <button type="button" class="menu-item" onclick="go('novelty')">
        <span class="mi-ic blue">${I('wrench', 18)}</span>
        <span class="mi-main"><span class="mi-t">Novedades del vehículo</span><span class="mi-s">Mecánica, choque, multa o cubierta</span></span>
        <span class="mi-r">${I('chevronRight', 17)}</span>
      </button>
      <button type="button" class="menu-item" onclick="go('sync')">
        <span class="mi-ic green">${I('sync', 18)}</span>
        <span class="mi-main"><span class="mi-t">Sincronización</span><span class="mi-s">${syncSub}</span></span>
        <span class="mi-r">${state.outbox.length ? `<span class="count-badge">${state.outbox.length}</span>` : ''}${I('chevronRight', 17)}</span>
      </button>
    </div>
    <div class="d-section-label"><span>Reembolsos de plata propia</span></div>
    <div class="pcard">${refundBody}</div>
    <div class="d-section-label"><span>Cuenta</span></div>
    <div class="menu-card">
      <button type="button" class="menu-item" onclick="openModal('help')">
        <span class="mi-ic">${I('help', 18)}</span>
        <span class="mi-main"><span class="mi-t">Ayuda</span><span class="mi-s">Contacto del coordinador y preguntas frecuentes</span></span>
        <span class="mi-r">${I('chevronRight', 17)}</span>
      </button>
      <button type="button" class="menu-item danger" onclick="openModal('logout')">
        <span class="mi-ic red">${I('logout', 18)}</span>
        <span class="mi-main"><span class="mi-t">Cerrar sesión</span><span class="mi-s">Salir de la app en este teléfono</span></span>
        <span class="mi-r">${I('chevronRight', 17)}</span>
      </button>
    </div>
    <div class="bottom-note">WJ Logistic · PWA v0.2 (mockup) · Funciona sin conexión</div>
  </div>`;
}

/* ---------- Hoja modal (ayuda / cerrar sesión) ---------- */
function sheetHTML() {
  if (!state.modal) return '';
  if (state.modal === 'help') {
    return `<div class="sheet-backdrop" onclick="closeModal()">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Ayuda" onclick="event.stopPropagation()">
        <div class="sheet-grab"></div>
        <div class="sheet-head">${I('help', 20)}<div><div class="sheet-title">Ayuda</div><div class="sheet-sub">Estamos para acompañarte</div></div></div>
        <div class="sheet-body">
          <div class="menu-card">
            <a class="menu-item" href="tel:+573001234567" style="text-decoration:none">
              <span class="mi-ic green">${I('phone', 18)}</span>
              <span class="mi-main"><span class="mi-t">Llamar al coordinador</span><span class="mi-s">Carolina Mejía · 300 123 4567</span></span>
              <span class="mi-r">${I('chevronRight', 17)}</span>
            </a>
            <a class="menu-item" href="https://wa.me/573001234567" target="_blank" rel="noopener" style="text-decoration:none">
              <span class="mi-ic green">${I('note', 18)}</span>
              <span class="mi-main"><span class="mi-t">Escribir por WhatsApp</span><span class="mi-s">Para dudas de entregas, caja o la van</span></span>
              <span class="mi-r">${I('chevronRight', 17)}</span>
            </a>
          </div>
          <div class="sheet-faq">
            <b>¿No tenés señal?</b>
            <p>Seguí trabajando normal: todo se guarda en el teléfono y se sube cuando vuelva la conexión.</p>
            <b>¿Te falta plata al cerrar?</b>
            <p>Escribí lo que realmente llevás. La ruta se cierra igual y el coordinador lo revisa cuando reciba el efectivo.</p>
            <b>¿La app se cierra o se borra?</b>
            <p>Instalala desde el navegador con “Agregar a la pantalla de inicio”. Tus datos quedan en el teléfono.</p>
          </div>
        </div>
        <div class="sheet-foot"><button type="button" class="btn primary block" onclick="closeModal()">Entendido</button></div>
      </div>
    </div>`;
  }
  if (state.modal === 'logout') {
    return `<div class="sheet-backdrop" onclick="closeModal()">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Cerrar sesión" onclick="event.stopPropagation()">
        <div class="sheet-grab"></div>
        <div class="sheet-body" style="padding-top:6px">
          <div class="done-screen" style="border:0;padding:10px 4px 4px">
            <div class="big-ic red" style="width:54px;height:54px;border-radius:50%;display:grid;place-items:center;margin:0 auto 10px;background:var(--red-l);color:var(--red-d)">${I('logout', 24)}</div>
            <h3 style="margin:0 0 6px;font-size:16px">¿Cerrar sesión?</h3>
            <p style="margin:0;font-size:12px;color:var(--muted);line-height:1.5">Vas a necesitar tu PIN para volver a entrar. La ruta y lo que no se haya sincronizado siguen guardados en este teléfono.</p>
          </div>
        </div>
        <div class="sheet-foot">
          <div class="row">
            <button type="button" class="btn ghost grow" onclick="closeModal()">Cancelar</button>
            <button type="button" class="btn danger grow" onclick="confirmLogout()">${I('logout', 15)} Cerrar sesión</button>
          </div>
        </div>
      </div>
    </div>`;
  }
  return '';
}
