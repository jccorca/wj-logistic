/* ================= Modales del panel, acciones y exportación ================= */

function closeModal() { ui.modal = null; ui.comment = ''; ui.modalError = ''; ui.fuelComment = ''; ui.fuelError = ''; renderModal(); }
function overlayClose(e) { if (e.target === e.currentTarget) closeModal(); }
function openRoute(id) { ui.modal = { type: 'route', id }; ui.comment = ''; ui.modalError = ''; renderModal(); }
function openFuelModal(id) { ui.modal = { type: 'fuel', id }; ui.fuelComment = ''; ui.fuelError = ''; renderModal(); }
function openVehicle(placa) { ui.modal = { type: 'vehicle', placa }; renderModal(); }

function renderModal() {
  const host = $('modal-root'); if (!host) return;
  const m = ui.modal;
  if (!m) { host.innerHTML = ''; return; }
  let html = '';
  if (m.type === 'confirmClose') html = modalConfirmClose(m.count);
  else if (m.type === 'route') html = modalRoute(m.id);
  else if (m.type === 'fuel') html = modalFuel(m.id);
  else if (m.type === 'vehicle') html = modalVehicle(m.placa);
  host.innerHTML = html;
}

/* ---------- Confirmar cierre con paradas pendientes ---------- */
function modalConfirmClose(count) {
  return `<div class="overlay" onclick="overlayClose(event)"><div class="modal sm">
    <div class="modal-head"><div><h3>¿Cerrar la ruta?</h3><div class="msub">Quedan ${count} parada${count === 1 ? '' : 's'} sin registrar</div></div><button class="modal-close" onclick="closeModal()">${I('x', 16)}</button></div>
    <div class="modal-body"><div class="alert-box amber">${I('alert', 16)}<div>Se van a marcar como <b>no visitadas</b> y no suman al efectivo esperado. Si después necesitás registrarlas, primero reabrí el cierre desde <b>Caja</b>.</div></div></div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn primary" onclick="doCloseRoute()">Cerrar ruta igual</button></div>
  </div></div>`;
}

/* ---------- Detalle de ruta ---------- */
function modalRoute(id) {
  const r = allRoutes().find(x => x.id === id); if (!r) return '';
  const ref = routeRef(id); const cl = ref.closing;
  const closed = !!cl;
  const head = `<div class="modal-head"><div><h3>${r.name} <span style="font-weight:600;color:var(--muted);font-size:13px">· ${r.id}</span></h3><div class="msub">${r.driver} · ${r.vehicle} · ${r.zone}</div></div><button class="modal-close" onclick="closeModal()">${I('x', 16)}</button></div>`;
  let body = `<div class="row wrap">${pillStatus(r.status)}<span class="pill gray">${I(closesyncIcon(r), 12)} ${r.lastSync}</span>${r.offline ? `<span class="pill amber">${I('wifiOff', 12)} Celular sin señal</span>` : ''}</div>
    <div class="kv-grid">
      <div class="kv"><span>Paradas</span><b>${r.delivered}/${r.total} entregadas</b></div>
      <div class="kv"><span>No entregadas</span><b>${r.noEnt}</b></div>
      <div class="kv"><span>Evidencias</span><b>${r.evid} archivos</b></div>
      <div class="kv"><span>Km recorridos</span><b>${r.km === null ? '—' : fmtNum(r.km) + ' km'}</b></div>
      <div class="kv"><span>Cerrada a las</span><b>${r.closingAt || '—'}</b></div>
      <div class="kv"><span>Vehículo</span><b><span class="plate">${r.vehicle}</span></b></div>
    </div>
    <div class="pcard-w" style="background:#f8fafd;box-shadow:none">
      <div class="pcard-h"><h3>Caja de la ruta</h3>${closed ? '' : `<span class="pill blue">Parcial</span>`}</div>
      <div class="summary-lines">
        <div class="ln"><span>Recaudado en efectivo</span><b>${fmt(r.cash)}</b></div>
        ${r.expensesList.map(it => `<div class="ln sub"><span>− ${esc(it.label)}</span><b>− ${fmt(it.amount)}</b></div>`).join('')}
        <div class="ln"><span>Total gastos en efectivo</span><b>− ${fmt(r.expenses)}</b></div>
        <div class="ln total"><span>Efectivo a rendir</span><b>${fmt(r.aRendir)}</b></div>
        ${closed ? `<div class="ln"><span>Efectivo rendido por el conductor</span><b>${fmt(r.rendido)}</b></div>` : ''}
      </div>
      ${closed ? `<div class="diff-pill ${r.diff === 0 ? 'ok' : r.diff < 0 ? 'bad' : 'warn'}" style="margin-top:11px">${I(r.diff === 0 ? 'check' : 'alert', 16)} ${r.diff === 0 ? 'Cuadre exacto: el efectivo entregado coincide con lo esperado.' : r.diff < 0 ? `Faltan ${fmt(-r.diff)} · descuadre a revisar` : `Sobran ${fmt(r.diff)} respecto a lo esperado`}</div>` : `<div class="tiny muted" style="margin-top:9px">Ruta en curso: el cierre y la diferencia se calculan cuando el conductor cierra la ruta.</div>`}
    </div>`;

  if (!closed) {
    if (id === 'R3' && state.driverRoute.status === 'en_curso') {
      const pend = state.driverRoute.stops.filter(s => s.status === 'pendiente').length;
      body += `<div class="row between wrap" style="background:#f8fafd;border:1px solid #e9edf5;border-radius:12px;padding:10px 12px;gap:10px">
        <div><b class="small">${I('map', 14)} Optimizar paradas pendientes</b><div class="tiny muted">${pend} pendientes · ordena el recorrido con mapa y ahorra km y tiempo</div></div>
        <button class="btn soft sm" onclick="goOptimize()">${I('navigation', 14)} Abrir optimizador</button>
      </div>`;
    }
    body += `${r.offline ? `<div class="alert-box amber">${I('wifiOff', 16)}<div><b>Celular sin señal.</b> Última sincronización ${r.lastSync}. Los datos de esta ruta pueden estar incompletos.</div></div>` : ''}
      <div class="alert-box blue">${I('info', 16)}<div>Cuando el conductor cierre la ruta, acá vas a poder <b>validar el cierre</b> u <b>observarlo</b> con un comentario.</div></div>`;
  } else if (r.status === 'validada') {
    body += `<div class="alert-box green">${I('check', 16)}<div><b>Cierre validado.</b> El efectivo recibido quedó confirmado.${cl.comment ? `<br>Comentario: ${esc(cl.comment)}` : ''}</div></div>`;
  } else {
    if (r.status === 'observada' && cl.comment) body += `<div class="alert-box red">${I('alert', 16)}<div><b>Observada:</b> ${esc(cl.comment)}</div></div>`;
    body += `<div class="field"><label>Comentario para el conductor ${r.status === 'cerrada' ? '(obligatorio si marcás observada)' : ''}</label><textarea class="input" oninput="ui.comment=this.value" placeholder="Ej.: revisé el ticket y la diferencia de caja...">${esc(ui.comment || '')}</textarea></div>`;
    if (ui.modalError) body += `<div class="alert-box red">${I('alert', 16)}<div>${esc(ui.modalError)}</div></div>`;
    body += `<div class="row wrap" style="justify-content:flex-end">
      ${r.status === 'cerrada' ? `<button class="btn danger" onclick="observeRoute('${r.id}')">${I('alert', 16)} Marcar observada</button>` : ''}
      <button class="btn green" onclick="validateRoute('${r.id}')">${I('check', 16)} ${r.status === 'observada' ? 'Validar cierre igualmente' : 'Validar cierre'}</button>
    </div>`;
  }
  return `<div class="overlay" onclick="overlayClose(event)"><div class="modal">${head}<div class="modal-body">${body}</div><div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div></div></div>`;
}
function closesyncIcon(r) { return r.offline || r.offlinePending > 0 ? 'wifiOff' : 'clock'; }

function validateRoute(id) {
  const ref = routeRef(id); if (!ref || !ref.closing) return;
  const cl = ref.closing;
  cl.comment = (ui.comment || '').trim() || cl.comment || '';
  ref.status = 'validada'; ui.comment = ''; ui.modalError = '';
  toast('Cierre validado ✓'); renderApp(true);
}
function observeRoute(id) {
  const ref = routeRef(id); if (!ref || !ref.closing) return;
  const c = (ui.comment || '').trim();
  if (!c) { ui.modalError = 'Escribí el motivo de la observación: el conductor lo va a ver en su app.'; renderModal(); return; }
  ref.closing.comment = c; ref.status = 'observada'; ui.comment = ''; ui.modalError = '';
  toast('Cierre marcado como observado'); renderApp(true);
}

/* ---------- Detalle de carga de combustible ---------- */
function receiptHTML(f) {
  const price = f.price || (f.gallons ? f.amount / f.gallons : 0);
  return `<div class="receipt">
    <div class="rc rb">${esc(f.station).toUpperCase()}</div>
    <div class="rc">Estación de servicio · ${esc(f.place || 'Valle de Aburrá')}</div>
    <div class="rc" style="font-size:10px;color:#64748b">NIT 900.123.456-7</div>
    <div class="rd"></div>
    <div class="rr"><span>DIÉSEL</span><span>${fmtGal(f.gallons)} gal</span></div>
    <div class="rr"><span>Precio/gal</span><span>${fmt(price)}</span></div>
    <div class="rd"></div>
    <div class="rr rt"><span>TOTAL</span><span>${fmt(f.amount)}</span></div>
    <div class="rd"></div>
    <div class="rr"><span>PLACA</span><span>${esc(f.vehicle)}</span></div>
    <div class="rr"><span>ODÓMETRO</span><span>${fmtNum(f.odo)} km</span></div>
    <div class="rr"><span>FECHA</span><span>${dateLabel(f.date)} ${f.time}</span></div>
    <div class="rc" style="margin-top:6px;font-size:10px;color:#64748b">Gracias por su compra</div>
  </div>`;
}
function modalFuel(id) {
  const f = state.fuelLoads.find(x => x.id === id); if (!f) return '';
  const st = FUEL_STATUS[f.status];
  const head = `<div class="modal-head"><div><h3>Carga de combustible <span style="font-weight:600;color:var(--muted);font-size:13px">· ${f.id}</span></h3><div class="msub">${f.conductor} · ${f.vehicle} · ${isToday(f.date) ? 'hoy' : dateLabel(f.date)} ${f.time}</div></div><button class="modal-close" onclick="closeModal()">${I('x', 16)}</button></div>`;
  const reemb = f.method === 'plata_propia'
    ? `<span class="pill ${f.reembolso === 'pendiente' ? 'amber' : 'green'}">${f.reembolso === 'pendiente' ? 'Reembolso pendiente: ' + fmt(f.amount) : 'Reembolsado'}</span>` : '';
  let body = `<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
      <div class="ticket-wrap" style="flex:1 1 250px;min-width:240px">${receiptHTML(f)}</div>
      <div style="flex:2 1 300px;min-width:260px;display:flex;flex-direction:column;gap:11px">
        <div class="row wrap"><span class="pill ${st.pill}">${st.label}</span><span class="pill ${f.method === 'efectivo_caja' ? 'green' : f.method === 'tarjeta_empresa' ? 'blue' : 'violet'}">${METHOD_LABEL[f.method]}</span>${reemb}${f.synced === false ? `<span class="pill amber">${I('wifiOff', 12)} Sin sincronizar</span>` : ''}</div>
        <div class="kv-grid">
          <div class="kv"><span>Galones</span><b>${fmtGal(f.gallons)}</b></div>
          <div class="kv"><span>Precio por galón</span><b>${fmt(f.price || f.amount / f.gallons)}</b></div>
          <div class="kv"><span>Monto total</span><b>${fmt(f.amount)}</b></div>
          <div class="kv"><span>Odómetro</span><b>${fmtNum(f.odo)} km</b></div>
          <div class="kv"><span>Rendimiento</span><b>${f.kmPerGal ? fmtNum(f.kmPerGal, 1) + ' km/gal' : '—'}</b></div>
          <div class="kv"><span>Estación</span><b>${esc(f.station)} · ${esc(f.place || '')}</b></div>
        </div>
        ${f.alerts && f.alerts.length ? `<div class="alert-box amber">${I('alert', 16)}<div><b>Alertas automáticas:</b><ul>${f.alerts.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div></div>` : `<div class="alert-box green">${I('check', 16)}<div>Sin alertas automáticas: precio, odómetro y rendimiento dentro de lo habitual.</div></div>`}
        ${f.obsComment ? `<div class="alert-box red">${I('alert', 16)}<div><b>Observada:</b> ${esc(f.obsComment)}</div></div>` : ''}
        ${f.method === 'efectivo_caja' && f.routeId === 'R3' && f.status !== 'observada' ? `<div class="tiny muted">Esta carga se descuenta del efectivo a rendir de la Ruta Norte.</div>` : ''}
      </div>
    </div>`;

  if (f.status === 'pendiente' || f.status === 'observada') {
    body += `<div class="field"><label>Comentario ${f.status === 'pendiente' ? '(obligatorio si marcás observada)' : ''}</label><textarea class="input" oninput="ui.fuelComment=this.value" placeholder="Ej.: el ticket no coincide con el odómetro declarado...">${esc(ui.fuelComment || '')}</textarea></div>`;
    if (ui.fuelError) body += `<div class="alert-box red">${I('alert', 16)}<div>${esc(ui.fuelError)}</div></div>`;
    body += `<div class="row wrap" style="justify-content:flex-end">
      <button class="btn danger" onclick="observeFuel('${f.id}')">${I('alert', 16)} Marcar observada</button>
      <button class="btn green" onclick="approveFuel('${f.id}')">${I('check', 16)} ${f.status === 'observada' ? 'Aprobar igualmente' : 'Aprobar carga'}</button>
    </div>`;
  } else if (f.method === 'plata_propia' && f.reembolso === 'pendiente') {
    body += `<div class="row" style="justify-content:flex-end"><button class="btn soft" onclick="markReimbursed('${f.id}')">${I('cash', 16)} Marcar reembolso entregado a ${esc(f.conductor.split(' ')[0])}</button></div>`;
  } else if (f.status === 'aprobada') {
    body += `<div class="alert-box green">${I('check', 16)}<div>Carga aprobada por el coordinador.${f.method === 'plata_propia' && f.reembolso === 'reembolsado' ? ' Reembolso entregado.' : ''}</div></div>`;
  }
  return `<div class="overlay" onclick="overlayClose(event)"><div class="modal" style="max-width:780px">${head}<div class="modal-body">${body}</div><div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div></div></div>`;
}
function approveFuel(id) {
  const f = state.fuelLoads.find(x => x.id === id); if (!f) return;
  f.status = 'aprobada'; f.obsComment = ''; ui.fuelComment = ''; ui.fuelError = '';
  toast('Carga aprobada ✓'); renderApp(true);
}
function observeFuel(id) {
  const f = state.fuelLoads.find(x => x.id === id); if (!f) return;
  const c = (ui.fuelComment || '').trim();
  if (!c) { ui.fuelError = 'Escribí el motivo de la observación para el conductor.'; renderModal(); return; }
  f.status = 'observada'; f.obsComment = c; ui.fuelComment = ''; ui.fuelError = '';
  toast('Carga observada · el conductor la verá en su app'); renderApp(true);
}
function markReimbursed(id) {
  const f = state.fuelLoads.find(x => x.id === id); if (!f) return;
  f.reembolso = 'reembolsado'; toast('Reembolso marcado como entregado ✓'); renderApp(true);
}

/* ---------- Detalle de vehículo ---------- */
function modalVehicle(placa) {
  const v = getVehicle(placa); if (!v) return '';
  const m = v.maintenance, left = m.nextKm - v.odo;
  const pct = Math.max(0, Math.min(100, Math.round((v.odo - m.lastKm) / (m.nextKm - m.lastKm) * 100)));
  const docs = docsForVehicle(placa);
  const loads = state.fuelLoads.filter(f => f.vehicle === placa).sort((a, b) => b.odo - a.odo).slice(0, 3);
  const novs = state.novelties.filter(n => n.vehicle === placa);
  const head = `<div class="modal-head"><div><h3><span class="plate" style="font-size:15px">${v.placa}</span> &nbsp;${v.brand} ${v.year}</h3><div class="msub">${v.type} · ${v.driver === 'Sin asignar' ? 'Sin conductor asignado' : 'Conductor habitual: ' + v.driver}</div></div><button class="modal-close" onclick="closeModal()">${I('x', 16)}</button></div>`;
  let body = `<div class="row wrap"><span class="pill ${v.status === 'activo' ? 'green' : 'amber'}">${v.status === 'activo' ? 'Activa · disponible' : 'En taller · no asignable'}</span><span class="pill gray"><span class="dot"></span>${fmtNum(v.kmMonth)} km este mes</span><span class="pill gray">${fmtNum(v.kmPerGal, 1)} km/gal</span></div>
    ${v.status === 'en_taller' ? `<div class="alert-box amber">${I('wrench', 16)}<div><b>En taller:</b> no disponible para asignar rutas. Se habilita automáticamente al marcar como resuelta la novedad en reparación.</div></div>` : ''}
    <div class="kv-grid">
      <div class="kv"><span>Odómetro actual</span><b>${fmtNum(v.odo)} km</b></div>
      <div class="kv"><span>Km del mes</span><b>${fmtNum(v.kmMonth)} km</b></div>
      <div class="kv"><span>Rendimiento</span><b>${fmtNum(v.kmPerGal, 1)} km/gal</b></div>
      <div class="kv"><span>Año</span><b>${v.year}</b></div>
      <div class="kv"><span>Tipo</span><b>${v.type}</b></div>
      <div class="kv"><span>Placa</span><b><span class="plate">${v.placa}</span></b></div>
    </div>
    <div class="pcard-w" style="background:#f8fafd;box-shadow:none">
      <div class="pcard-h"><h3>${I('wrench', 15)} Mantenimiento</h3><span class="tiny muted">Último: ${fmtNum(m.lastKm)} km · Próximo: ${fmtNum(m.nextKm)} km</span></div>
      <div class="progress ${left <= 1000 ? 'red' : left <= 2000 ? '' : 'blue'}"><i style="width:${pct}%"></i></div>
      <div class="mini-label" style="margin-top:6px"><span>${left > 0 ? `Faltan ${fmtNum(left)} km para el service de ${fmtNum(m.intervalKm)} km` : 'Service vencido'}</span><span>${pct}% del intervalo</span></div>
    </div>
    <div class="pcard-w" style="background:#f8fafd;box-shadow:none">
      <div class="pcard-h"><h3>${I('file', 15)} Documentos</h3></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Documento</th><th>Entidad</th><th>Vence</th><th>Estado</th></tr></thead><tbody>
        ${docs.map(d => { const info = docInfo(d); return `<tr><td class="t-main">${d.type}</td><td>${d.entity}</td><td>${dateLabel(d.expiry)}</td><td><span class="pill ${info.pill}">${info.label}</span></td></tr>`; }).join('') || '<tr><td colspan="4"><div class="empty">Sin documentos cargados.</div></td></tr>'}
      </tbody></table></div>
    </div>
    <div class="pcard-w" style="background:#f8fafd;box-shadow:none">
      <div class="pcard-h"><h3>${I('fuel', 15)} Últimas cargas</h3></div>
      ${loads.length ? loads.map(f => `<div class="row between" style="padding:6px 0;border-bottom:1px solid #eef1f6;gap:10px"><div><div class="small fw">${esc(f.station)} · ${fmtGal(f.gallons)} gal · ${fmt(f.amount)}</div><div class="tiny muted">${isToday(f.date) ? 'Hoy' : dateLabel(f.date)} ${f.time} · ${esc(f.conductor)} · ${fmtNum(f.odo)} km · ${f.kmPerGal ? fmtNum(f.kmPerGal, 1) + ' km/gal' : '—'}</div></div><span class="pill ${FUEL_STATUS[f.status].pill}">${FUEL_STATUS[f.status].label}</span></div>`).join('') : '<div class="empty">Sin cargas registradas.</div>'}
    </div>
    ${novs.length ? `<div class="pcard-w" style="background:#f8fafd;box-shadow:none"><div class="pcard-h"><h3>${I('alert', 15)} Novedades</h3></div>${novs.map(n => `<div class="row between" style="padding:6px 0;border-bottom:1px solid #eef1f6;gap:10px"><div><div class="small fw">${NOV_TYPES[n.type].label} · ${dateLabel(n.date)}</div><div class="tiny muted">${esc(n.desc)}</div></div><span class="pill ${NOV_STATES[n.status].pill}">${NOV_STATES[n.status].label}</span></div>`).join('')}</div>` : ''}`;
  return `<div class="overlay" onclick="overlayClose(event)"><div class="modal">${head}<div class="modal-body">${body}</div><div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div></div></div>`;
}

/* ---------- Novedades: cambio de estado (sincroniza vehículo en taller) ---------- */
function setNoveltyStatus(id, status) {
  const n = state.novelties.find(x => x.id === id); if (!n) return;
  n.status = status;
  if (status === 'resuelta' && !n.resolution) n.resolution = 'Resuelta por el coordinador.';
  const v = getVehicle(n.vehicle);
  if (v) {
    const anyRepair = state.novelties.some(x => x.vehicle === v.placa && x.status === 'en_reparacion');
    if (status === 'en_reparacion') v.status = 'en_taller';
    if (status === 'resuelta' && !anyRepair) v.status = 'activo';
  }
  toast(status === 'en_reparacion' ? `${n.vehicle} pasa a «en taller»` : status === 'resuelta' ? 'Novedad resuelta ✓' : 'Novedad actualizada');
  renderApp(true);
}

/* ---------- Exportar rutas a CSV (se abre en Excel) ---------- */
function exportRoutesCSV() {
  const rows = [['Ruta', 'Zona', 'Conductor', 'Placa', 'Estado', 'Paradas', 'Entregadas', 'No entregadas', 'Evidencias', 'Km', 'Recaudado efectivo', 'Gastos efectivo', 'A rendir', 'Rendido', 'Diferencia']];
  allRoutes().forEach(r => rows.push([r.name, r.zone, r.driver, r.vehicle, ROUTE_STATUS[r.status].label, r.total, r.delivered, r.noEnt, r.evid, r.km ?? '', r.cash, r.expenses, r.aRendir, r.rendido ?? '', r.diff ?? '']));
  const csv = '\ufeff' + rows.map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rutas-wj-logistic-${offsetISO(0)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2500);
  toast('Archivo CSV generado ✓ · abrilo con Excel');
}
