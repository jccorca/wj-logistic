/* ================= WJ Logistic · Mockup App del conductor — formularios: entrega, no entrega, combustible ================= */

function parseDec(v) {
  const s = String(v == null ? '' : v).replace(',', '.').replace(/[^\d.]/g, '');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}
function fmtGal(n) {
  return (Math.round(n * 100) / 100).toLocaleString('es-CO', { maximumFractionDigits: 2 });
}

/* ---------- Entrega ---------- */
function deliverPhotoLabel(hasDiff, isTransfer) {
  if (isTransfer) return `Foto del comprobante <span class="req">*</span>`;
  if (hasDiff) return `Foto de la entrega <span class="req">*</span>`;
  return `Foto de la entrega <span class="opt">(opcional)</span>`;
}

function deliverDiffHTML(s, f) {
  const amt = parseNum(f.amount);
  if (!f.amount || amt <= 0) return '';
  const diff = amt - s.expected;
  if (diff === 0) return `<div class="diff-pill ok">${I('check', 14)}<span>Monto exacto: ${money(s.expected)}</span></div>`;
  if (diff < 0) return `<div class="diff-pill bad">${I('alert', 14)}<span>Falta dinero: cobrás ${money(-diff)} menos que lo esperado. Indicá el motivo y sacá la foto.</span></div>`;
  return `<div class="diff-pill warn">${I('alert', 14)}<span>Sobra dinero: cobrás ${money(diff)} más que lo esperado. Indicá el motivo y sacá la foto.</span></div>`;
}

function deliverCaptureHTML(s, f) {
  const hasDiff = parseNum(f.amount) > 0 && parseNum(f.amount) !== s.expected;
  const isTransfer = f.method === 'transferencia';
  if (f.photo) {
    const comprobante = isTransfer && !hasDiff;
    return `<div class="evi-photo tall">
      <span class="stamp">${I('check', 11)} ${comprobante ? 'Comprobante listo' : 'Foto lista'}</span>
      <button type="button" class="remove-photo" onclick="removeDeliverPhoto()">Quitar</button>
      <div class="photo-art">${I(comprobante ? 'bank' : 'image', 26)}</div>
      <div class="cap">${I('image', 12)} ${comprobante ? 'Comprobante de transferencia' : 'Foto de la entrega'} · guardada en el teléfono</div>
    </div>`;
  }
  const title = isTransfer && !hasDiff ? 'Tomar foto del comprobante' : 'Tomar foto de la entrega';
  const sub = isTransfer && !hasDiff
    ? 'Obligatoria para transferencias.'
    : hasDiff
      ? 'Obligatoria: el monto cobrado difiere del esperado.'
      : 'Opcional. Tocá para simular la cámara.';
  return `<button type="button" class="capture ${(isTransfer || hasDiff) ? 'required' : ''}" onclick="takeDeliverPhoto()">
    <span class="c-ic">${I('camera', 18)}</span>
    <span><span class="c-t">${title}</span><span class="c-s">${sub}</span></span>
  </button>`;
}

function screenDeliver() {
  const s = currentStop();
  if (!s) return screenRoute();
  const f = state.forms.deliver;
  const amt = parseNum(f.amount);
  const hasDiff = amt > 0 && amt !== s.expected;
  const isTransfer = f.method === 'transferencia';
  const options = DIFF_REASONS.map(r => `<option value="${esc(r)}" ${f.diffReason === r ? 'selected' : ''}>${esc(r)}</option>`).join('');

  return `${topbar('Registrar entrega', `Parada ${s.order} · ${esc(s.client)}`, `openStop('${s.id}')`)}
  <div class="d-body">
    <div class="pcard form-summary">
      <div class="between">
        <div><div class="micro-label">Monto esperado</div><div class="fw-800" style="font-size:18px">${money(s.expected)}</div></div>
        <div class="text-right"><div class="micro-label">Medio esperado</div><div class="fw small">${methodLabel(s.method)}</div></div>
      </div>
    </div>
    <div class="pcard d-form">
      <div class="field">
        <label for="deliver-amount">Monto cobrado <span class="req">*</span></label>
        <div class="input-affix"><span class="affix">$</span><input id="deliver-amount" class="input" type="text" inputmode="numeric" autocomplete="off" value="${esc(inputNum(f.amount))}" oninput="setDeliverAmount(this.value)" placeholder="0"></div>
      </div>
      <div id="deliver-diff">${deliverDiffHTML(s, f)}</div>
      <div class="field" id="deliver-reason-field" style="display:${hasDiff ? 'block' : 'none'}">
        <label for="deliver-reason">Motivo de la diferencia <span class="req">*</span></label>
        <select id="deliver-reason" class="input" onchange="setFormField('deliver', 'diffReason', this.value)">
          <option value="">Elegí un motivo</option>${options}
        </select>
      </div>
      <div class="field">
        <label>Medio de pago <span class="req">*</span></label>
        <div class="choice-grid">
          <button type="button" id="deliver-m-efectivo" class="${!isTransfer ? 'sel-mid' : ''}" onclick="setDeliverMethod('efectivo')">${I('cash', 16)} Efectivo</button>
          <button type="button" id="deliver-m-transferencia" class="${isTransfer ? 'sel-mid' : ''}" onclick="setDeliverMethod('transferencia')">${I('bank', 16)} Transferencia</button>
        </div>
        <div class="helper" id="deliver-method-help">${isTransfer ? 'No suma al efectivo a rendir. Adjuntá el comprobante de la transferencia.' : 'Suma al efectivo que vas a rendir al cerrar la ruta.'}</div>
      </div>
      <div class="field">
        <label id="deliver-photo-label">${deliverPhotoLabel(hasDiff, isTransfer)}</label>
        <div id="deliver-capture">${deliverCaptureHTML(s, f)}</div>
      </div>
      <div class="input-row">
        <div class="field">
          <label for="deliver-receiver">Quien recibe <span class="opt">(opcional)</span></label>
          <input id="deliver-receiver" class="input" type="text" autocomplete="off" placeholder="Nombre" value="${esc(f.receiver || '')}" oninput="setFormField('deliver', 'receiver', this.value)">
        </div>
        <div class="field">
          <label for="deliver-doc">Cédula <span class="opt">(opcional)</span></label>
          <input id="deliver-doc" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="Número" value="${esc(f.receiverDoc || '')}" oninput="setFormField('deliver', 'receiverDoc', this.value)">
        </div>
      </div>
      <div class="field">
        <label for="deliver-notes">Observaciones <span class="opt">(opcional)</span></label>
        <textarea id="deliver-notes" class="input" placeholder="Ej.: recibió el celular del local" oninput="setFormField('deliver', 'notes', this.value)">${esc(f.notes || '')}</textarea>
      </div>
      ${fieldError(f.error)}
      <button type="button" class="btn primary block" onclick="saveDeliver()">${I('check', 16)} Guardar entrega</button>
      <div class="helper text-center">${I('lock', 12)} Se guarda en el teléfono; si no hay señal, se sube después.</div>
    </div>
  </div>`;
}

/* ---------- No entrega ---------- */
function nodropCaptureHTML(f) {
  if (f.photo) {
    return `<div class="evi-photo">
      <span class="stamp">${I('check', 11)} Foto lista</span>
      <button type="button" class="remove-photo" onclick="removeNoDropPhoto()">Quitar</button>
      <div class="photo-art">${I('image', 24)}</div>
      <div class="cap">${I('image', 12)} Foto de la novedad · guardada en el teléfono</div>
    </div>`;
  }
  return `<button type="button" class="capture" onclick="takeNoDropPhoto()">
    <span class="c-ic">${I('camera', 18)}</span>
    <span><span class="c-t">Tomar foto (opcional)</span><span class="c-s">Ej.: local cerrado o fachada. Tocá para simular la cámara.</span></span>
  </button>`;
}

function screenNoDrop() {
  const s = currentStop();
  if (!s) return screenRoute();
  const f = state.forms.nodrop;
  const options = REASONS_NO_DELIVERY.map(r => `<option value="${esc(r)}" ${f.reason === r ? 'selected' : ''}>${esc(r)}</option>`).join('');
  return `${topbar('No entrega', `Parada ${s.order} · ${esc(s.client)}`, `openStop('${s.id}')`)}
  <div class="d-body">
    <div class="alert-box red">${I('x', 15)}<div><b>No se entregó.</b> Esta parada no suma a la caja; queda para que el coordinador la reprograme o gestione la devolución.</div></div>
    <div class="pcard d-form">
      <div class="field">
        <label for="nodrop-reason">Motivo <span class="req">*</span></label>
        <select id="nodrop-reason" class="input" onchange="setFormField('nodrop', 'reason', this.value)">
          <option value="">Elegí qué pasó</option>${options}
        </select>
      </div>
      <div class="field">
        <label>Foto <span class="opt">(opcional)</span></label>
        <div id="nodrop-capture">${nodropCaptureHTML(f)}</div>
      </div>
      <div class="field">
        <label for="nodrop-notes">Observaciones <span class="opt">(obligatorias si el motivo es “Otro”)</span></label>
        <textarea id="nodrop-notes" class="input" placeholder="Contale al coordinador qué pasó" oninput="setFormField('nodrop', 'notes', this.value)">${esc(f.notes || '')}</textarea>
      </div>
      ${fieldError(f.error)}
      <button type="button" class="btn danger block" onclick="saveNoDrop()">${I('x', 16)} Guardar no entrega</button>
      <div class="helper text-center">${I('lock', 12)} Se guarda en el teléfono; si no hay señal, se sube después.</div>
    </div>
  </div>`;
}

/* ---------- Combustible ---------- */
function lastFuelOdometer() {
  return Math.max(state.route.lastFuelOdometer, ...state.fuelLogs.map(l => l.odometer));
}

function fuelTicketHTML(f) {
  if (f.ticket) {
    return `<div class="evi-photo">
      <span class="stamp">${I('check', 11)} Ticket listo</span>
      <button type="button" class="remove-photo" onclick="removeFuelTicket()">Quitar</button>
      <div class="photo-art">${I('receipt', 24)}</div>
      <div class="cap">${I('image', 12)} Ticket · guardado en el teléfono</div>
    </div>`;
  }
  return `<button type="button" class="capture required" onclick="takeFuelTicket()">
    <span class="c-ic">${I('camera', 18)}</span>
    <span><span class="c-t">Tomar foto del ticket</span><span class="c-s">Obligatoria: que se vean placa, galones, total y odómetro.</span></span>
  </button>`;
}

function fuelMethodHelp(method) {
  if (method === 'tarjeta_empresa') return 'No toca la caja de la ruta. La carga queda pendiente de validación.';
  if (method === 'plata_propia') return 'No toca la caja. Queda como reembolso pendiente para que el coordinador te lo pague.';
  return 'Sale de la caja de la ruta y se descuenta del efectivo a rendir.';
}

function fuelWarnings(f) {
  const out = [];
  const amt = parseNum(f.amount);
  const gal = parseDec(f.gallons);
  const odo = parseNum(f.odometer);
  const lastOdo = lastFuelOdometer();
  if (odo > 0 && odo <= lastOdo) {
    out.push(`El odómetro (${odo.toLocaleString('es-CO')} km) es menor o igual al último conocido (${lastOdo.toLocaleString('es-CO')} km).`);
  }
  if (amt > 0 && gal > 0) {
    const perGal = amt / gal;
    if (Math.abs(perGal - FUEL_REF_PRICE) / FUEL_REF_PRICE > 0.15) {
      out.push(`El valor por galón (${money(perGal)}) se aleja más del 15 % del precio de referencia (${money(FUEL_REF_PRICE)}).`);
    }
  }
  if (gal > 0 && odo > lastOdo) {
    const kmPerGal = (odo - lastOdo) / gal;
    if (kmPerGal < 8 || kmPerGal > 14) {
      out.push(`El consumo calculado (${kmPerGal.toLocaleString('es-CO', { maximumFractionDigits: 1 })} km/gal) está fuera del rango habitual de la van (8–14 km/gal).`);
    }
  }
  if (amt > 0 && gal > 0 && state.fuelLogs.some(l => l.amount === amt && Math.abs(l.gallons - gal) < 0.01)) {
    out.push('Puede ser una carga duplicada: ya hay una carga de hoy con el mismo monto y galones.');
  }
  return out;
}

function fuelWarningsHTML(f) {
  const list = fuelWarnings(f);
  if (!list.length) return '';
  return `<div class="alert-box amber">${I('alert', 15)}<div><b>Avisos (no bloquean el guardado)</b><ul>${list.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div></div>`;
}

function fuelLogCard(l) {
  const methodPill = l.method === 'efectivo_caja'
    ? pill('Efectivo de caja', 'amber', 'cash')
    : l.method === 'plata_propia'
      ? pill('Plata propia', 'blue', 'wallet')
      : pill('Tarjeta empresa', 'gray', 'card');
  const statusPill = l.status === 'aprobada' ? pill('Aprobada', 'green', 'check') : pill('Pendiente de validación', 'orange', 'clock');
  const refund = l.method === 'plata_propia' ? pill('Reembolso pendiente', 'blue', 'clock') : '';
  return `<div class="pcard load-card">
    <div class="between gap8">
      <div class="load-title">${I('fuel', 15)} ${esc(l.station)}</div>
      <div class="fw-800">${money(l.amount)}</div>
    </div>
    <div class="load-meta">${fmtGal(l.gallons)} gal · ${l.odometer.toLocaleString('es-CO')} km · ${esc(l.at)} ${l.ticket ? '· ticket adjunto' : ''}</div>
    <div class="pill-row" style="margin-top:8px">${statusPill}${methodPill}${refund}</div>
  </div>`;
}

function screenFuel() {
  const head = `<div class="topbar-sub"><div><div class="topbar-title" style="font-size:17px">Combustible</div><div class="topbar-subtitle">${esc(state.route.van.plate)} · ${esc(state.route.van.model)}</div></div></div>`;
  if (state.closed) {
    return `${head}<div class="d-body">
      <div class="pcard locked-card">
        <div class="big-ic gray">${I('lock', 24)}</div>
        <h3>La ruta ya está cerrada</h3>
        <p>No se pueden registrar más cargas de combustible en esta ruta. El efectivo se rinde mañana.</p>
        <button type="button" class="btn primary" onclick="go('route')">Volver a la ruta</button>
      </div>
    </div>`;
  }
  const f = state.forms.fuel;
  const lastOdo = lastFuelOdometer();
  const stations = FUEL_STATIONS.map(st => `<option value="${esc(st)}" ${f.station === st ? 'selected' : ''}>${esc(st)}</option>`).join('');
  const methodBtn = (m, icon, label) => `<button type="button" id="fuel-m-${m}" class="${f.method === m ? 'sel-mid' : ''}" onclick="setFuelMethod('${m}')">${I(icon, 17)}<span>${label}</span></button>`;
  return `${head}
  <div class="d-body">
    <div class="pcard vehicle-card">
      <div class="van-ico">${I('truck', 20)}</div>
      <div class="grow">
        <div class="row" style="gap:7px;align-items:center;flex-wrap:wrap"><span class="plate">${esc(state.route.van.plate)}</span><span class="small fw">${esc(state.route.van.model)}</span></div>
        <div class="tiny muted" style="margin-top:4px">Vehículo fijo de tu ruta · último odómetro ${lastOdo.toLocaleString('es-CO')} km</div>
      </div>
    </div>
    <div class="pcard d-form">
      <div class="field">
        <label>Foto del ticket <span class="req">*</span></label>
        <div id="fuel-ticket">${fuelTicketHTML(f)}</div>
      </div>
      <div class="input-row">
        <div class="field">
          <label for="fuel-amount">Monto total <span class="req">*</span></label>
          <div class="input-affix"><span class="affix">$</span><input id="fuel-amount" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(inputNum(f.amount))}" oninput="setFuelFieldLive('amount', this.value)"></div>
        </div>
        <div class="field">
          <label for="fuel-gallons">Galones <span class="req">*</span></label>
          <div class="input-suffix"><input id="fuel-gallons" class="input" type="text" inputmode="decimal" autocomplete="off" placeholder="0,0" value="${esc(f.gallons)}" oninput="setFuelFieldLive('gallons', this.value)"><span class="suf">gal</span></div>
        </div>
      </div>
      <div class="field">
        <label for="fuel-odometer">Odómetro <span class="req">*</span></label>
        <div class="input-suffix"><input id="fuel-odometer" class="input" type="text" inputmode="numeric" autocomplete="off" placeholder="Ej.: 42910" value="${esc(f.odometer)}" oninput="setFuelFieldLive('odometer', this.value)"><span class="suf">km</span></div>
        <div class="helper">Último odómetro conocido: <b>${lastOdo.toLocaleString('es-CO')} km</b>. Copialo de la bomba o del tablero.</div>
      </div>
      <div class="field">
        <label for="fuel-station">Estación <span class="req">*</span></label>
        <select id="fuel-station" class="input" onchange="setFuelFieldLive('station', this.value)">
          <option value="">Elegí la estación</option>${stations}
        </select>
      </div>
      <div class="field">
        <label>Medio de pago <span class="req">*</span></label>
        <div class="choice-grid cols3">
          ${methodBtn('efectivo_caja', 'cash', 'Efectivo caja')}
          ${methodBtn('tarjeta_empresa', 'card', 'Tarjeta empresa')}
          ${methodBtn('plata_propia', 'wallet', 'Plata propia')}
        </div>
        <div class="helper" id="fuel-method-help">${fuelMethodHelp(f.method)}</div>
      </div>
      <div id="fuel-warnings">${fuelWarningsHTML(f)}</div>
      ${fieldError(f.error)}
      <button type="button" class="btn primary block" onclick="saveFuel()">${I('check', 16)} Guardar carga</button>
      <div class="helper text-center">${I('info', 12)} Los avisos no bloquean el guardado: el coordinador valida la carga con el ticket.</div>
    </div>
    <div class="d-section-label"><span>Cargas de hoy · ${state.fuelLogs.length}</span></div>
    ${state.fuelLogs.slice().reverse().map(fuelLogCard).join('')}
  </div>`;
}
