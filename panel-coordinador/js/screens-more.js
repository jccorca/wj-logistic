/* ================= WJ Logistic · Mockup Panel — combustible, reembolsos, flota, documentos y novedades ================= */

function chipsHTML(defs, active, fn) {
  return defs.filter(c => c[2] === undefined || c[2] > 0)
    .map(c => `<button type="button" class="fchip${active === c[0] ? ' active' : ''}" onclick="${fn}('${c[0]}')">${c[1]}${c[2] === undefined ? '' : ` (${c[2]})`}</button>`).join('');
}
function dayTag(iso, time) {
  const day = iso === TODAY_ISO ? 'Hoy' : iso === YDAY_ISO ? 'Ayer' : dateShort(iso);
  return `${day}${time ? ` · ${time}` : ''}`;
}
function moneyInputVal(v) { return v ? inputNum(v) : ''; }

/* ================= COMBUSTIBLE Y REEMBOLSOS ================= */
function renderCombustible() {
  const tab = state.view === 'reembolsos' ? 'reembolsos' : 'cargas';
  const fmt = state.ui.fuelFilter, rbf = state.ui.rbFilter;
  const fuel = state.fuelLoads.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time) || b.id.localeCompare(a.id));
  const rbs = state.reimbursements.slice().sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  const pend = fuel.filter(f => f.status === 'pendiente');
  const todayLoads = fuel.filter(f => f.date === TODAY_ISO);
  const todayTotal = todayLoads.reduce((a, f) => a + f.amount, 0);
  const todayGal = todayLoads.reduce((a, f) => a + f.gallons, 0);
  const rbPend = rbs.filter(r => r.status === 'pendiente');
  const rbBlocked = rbs.filter(r => r.status === 'bloqueado');
  const rbPaid = rbs.filter(r => r.status === 'reembolsado');

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Cargas por validar', icon: 'fuel', tint: pend.length ? 'tint-amber' : 'tint-green', val: pend.length, sub: pend.length ? `${money(pend.reduce((a, f) => a + f.amount, 0))} en juego` : 'Todo revisado', click: `setFuelFilter('pendiente')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Combustible del día', icon: 'receipt', tint: 'tint-violet', sm: true, val: money(todayTotal), sub: `${fmtGal(todayGal)} gal · ${plural(todayLoads.length, 'carga', 'cargas')} hoy` })}
    ${kpi({ lab: 'Reembolsos por pagar', icon: 'wallet', tint: rbPend.length ? 'tint-blue' : 'tint-green', sm: true, val: money(rbPend.reduce((a, r) => a + r.amount, 0)), sub: `${plural(rbPend.length, 'listo para pagar', 'listos para pagar')}${rbBlocked.length ? ` · ${rbBlocked.length} en espera` : ''}`, click: `go('reembolsos')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Reembolsado hoy', icon: 'check', tint: 'tint-green', sm: true, val: money(rbPaid.reduce((a, r) => a + r.amount, 0)), sub: `${plural(rbPaid.length, 'pago registrado', 'pagos registrados')}` })}
  </div>`;

  const tabs = `<div class="seg-tabs" role="tablist">
    <button type="button" role="tab" class="seg-tab${tab === 'cargas' ? ' active' : ''}" onclick="go('combustible')">${I('fuel', 15)} Cargas${pend.length ? ` <span class="nbadge-inline">${pend.length}</span>` : ''}</button>
    <button type="button" role="tab" class="seg-tab${tab === 'reembolsos' ? ' active' : ''}" onclick="go('reembolsos')">${I('wallet', 15)} Reembolsos de plata propia${rbPend.length ? ` <span class="nbadge-inline">${rbPend.length}</span>` : ''}</button>
  </div>`;

  let body = '';
  if (tab === 'cargas') {
    const counts = { todas: fuel.length, pendiente: pend.length, aprobada: fuel.filter(f => f.status === 'aprobada').length, observada: fuel.filter(f => f.status === 'observada').length };
    const list = fuel.filter(f => fmt === 'todas' || f.status === fmt);
    const rows = list.map(f => {
      const d = getDriver(f.driverId), st = FUEL_STATUS[f.status];
      const ppg = f.amount / f.gallons;
      return `<tr class="clickable" onclick="openFuelModal('${f.id}')">
        <td><div class="t-main">${dayTag(f.date, f.time)}</div><div class="t-sub">${f.routeId} · ${esc(getRoute(f.routeId) ? getRoute(f.routeId).name : '')}</div></td>
        <td><div class="t-main t-name">${esc(d.name)}</div><div class="t-sub"><span class="plate">${f.vehicle}</span></div></td>
        <td><div class="t-main">${esc(f.station)}</div><div class="t-sub">${esc(f.place)}</div></td>
        <td class="num"><div class="t-main">${fmtGal(f.gallons)} gal</div><div class="t-sub">${fmtNum(f.kmPerGal, 1)} km/gal</div></td>
        <td class="num"><div class="t-main">${money(f.amount)}</div><div class="t-sub">${money(Math.round(ppg))}/gal</div></td>
        <td><span class="method-tag m-${f.method}">${methodLabel(f.method)}</span></td>
        <td>${f.alerts && f.alerts.length && f.status === 'pendiente' ? `<span class="pill amber" title="${esc(f.alerts.join(' '))}">${I('alert', 12)} ${f.alerts.length} ${f.alerts.length === 1 ? 'alerta' : 'alertas'}</span>` : `<span class="pill ${st.pill}">${st.label}</span>`}</td>
        <td class="chev"><span class="chev-ic">${I('chevronRight', 16)}</span></td>
      </tr>`;
    }).join('');
    body = `<div class="pcard">
      <div class="pcard-h"><div class="row wrap gap8">${chipsHTML([['pendiente', 'Por validar', counts.pendiente], ['aprobada', 'Aprobadas', counts.aprobada], ['observada', 'Observadas', counts.observada], ['todas', 'Todas', counts.todas]], fmt, 'setFuelFilter')}</div>${fmt === 'pendiente' && counts.pendiente ? pill(`${counts.pendiente} esperando revisión`, 'amber', 'clock') : ''}</div>
      <div class="tbl-wrap"><table class="tbl tbl-fuel">
        <thead><tr><th>Fecha</th><th>Conductor / Van</th><th>Estación</th><th class="num">Galones / Rend.</th><th class="num">Valor / Precio</th><th>Medio</th><th>Estado</th><th></th></tr></thead>
        <tbody>${rows || emptyRow(8, fmt === 'pendiente' ? 'No hay cargas pendientes de validar. Todo al día.' : 'No hay cargas en este filtro.')}</tbody>
      </table></div>
    </div>
    <div class="hint-box">${I('info', 14)} <span>El conductor carga desde su app <b>antes o durante la ruta</b> y adjunta la foto del ticket. Tú apruebas u observas: <b>si observas, escribe el motivo</b>. Si pagó con <b>plata propia</b>, al aprobar la carga el reembolso pasa a pendiente de pago. Precio de referencia: <b>${money(state.cfg.fuelRef)}/gal</b>.</span></div>`;
  } else {
    const counts = { todas: rbs.length, pendiente: rbPend.length, bloqueado: rbBlocked.length, reembolsado: rbPaid.length };
    const list = rbs.filter(r => rbf === 'todas' || r.status === rbf);
    const rows = list.map(r => {
      const d = getDriver(r.driverId), st = RB_STATUS[r.status];
      let accion = '';
      if (r.status === 'pendiente') accion = `<button type="button" class="btn green sm" onclick="openRbModal('${r.id}')">${I('check', 14)} Marcar reembolsado</button>`;
      else if (r.status === 'bloqueado') accion = `<button type="button" class="btn ghost sm" onclick="openFuelModal('${r.fuelId}')">${I('fuel', 14)} Revisar carga</button>`;
      else accion = `<span class="t-sub">${esc(r.payMethod ? PAY_METHODS[r.payMethod] || 'Efectivo' : 'Efectivo')} · ${esc(r.paidAt || '')}</span>`;
      return `<tr>
        <td><div class="t-main t-name">${esc(d.name)}</div><div class="t-sub"><span class="plate">${r.vehicle}</span> · ${r.routeId}</div></td>
        <td><div class="t-main">${esc(r.concept)}</div><div class="t-sub">${esc(r.source)} · ${dayTag(r.date, r.time)}</div></td>
        <td class="num"><div class="t-main">${money(r.amount)}</div></td>
        <td><span class="pill ${st.pill}">${st.label}</span>${r.status === 'bloqueado' ? `<div class="t-sub t-obs">${esc(r.note || '')}</div>` : ''}${r.status === 'reembolsado' && r.note ? `<div class="t-sub">${esc(r.note)}</div>` : ''}</td>
        <td class="right">${accion}</td>
      </tr>`;
    }).join('');
    body = `<div class="pcard">
      <div class="pcard-h"><div class="row wrap gap8">${chipsHTML([['pendiente', 'Por pagar', counts.pendiente], ['bloqueado', 'En espera', counts.bloqueado], ['reembolsado', 'Reembolsados', counts.reembolsado], ['todas', 'Todos', counts.todas]], rbf, 'setRbFilter')}</div>${pill('Pagado a la fecha: ' + money(rbPaid.reduce((a, r) => a + r.amount, 0)), 'green', 'wallet')}</div>
      <div class="tbl-wrap"><table class="tbl tbl-rb">
        <thead><tr><th>Conductor / Van</th><th>Concepto</th><th class="num">Monto</th><th>Estado</th><th></th></tr></thead>
        <tbody>${rows || emptyRow(5, 'No hay reembolsos en este filtro.')}</tbody>
      </table></div>
    </div>
    <div class="steps-card">
      <div class="step"><span class="step-n">1</span><div><b>El conductor paga con plata propia</b><span>Combustible o gastos de ruta. La app suma el valor como reembolso pendiente y lo muestra en «Más».</span></div></div>
      <div class="step"><span class="step-n">2</span><div><b>Se habilita para pago</b><span>Los gastos quedan pendientes de una vez. El combustible pagado con plata propia queda <i>en espera</i> hasta que apruebas la carga.</span></div></div>
      <div class="step"><span class="step-n">3</span><div><b>Marcas reembolsado</b><span>Registras si se pagó en efectivo, por nómina o por transferencia. Queda con tu nombre y la hora; no se puede deshacer.</span></div></div>
    </div>`;
  }

  return `${pHead('Combustible y reembolsos', 'Cargas con ticket, plata propia de los conductores y su pago', tab === 'reembolsos' ? `<button class="btn soft sm" onclick="go('combustible')">${I('fuel', 14)} Ver cargas</button>` : `<button class="btn soft sm" onclick="go('reembolsos')">${I('wallet', 14)} Ver reembolsos</button>`)}
    ${kpis}${tabs}${body}`;
}

/* ================= FLOTA ================= */
function maintInfo(v) {
  if (!v.maint) return null;
  const left = v.maint.nextKm - v.odo;
  const pct = Math.max(0, Math.min(100, Math.round((v.odo - v.maint.lastKm) / (v.maint.nextKm - v.maint.lastKm) * 100)));
  return { left, pct, cls: left <= 1000 ? 'danger' : left <= 2000 ? 'warn' : '' };
}
function renderFlota() {
  const vans = state.vans.slice().sort((a, b) => {
    const ord = { activa: 0, en_taller: 1, baja: 2 };
    return ord[a.status] - ord[b.status] || a.placa.localeCompare(b.placa);
  });
  const activas = vans.filter(v => v.status === 'activa');
  const taller = vans.filter(v => v.status === 'en_taller');
  const activasConDatos = activas.filter(v => v.kmPerGal > 0);
  const avgKpg = activasConDatos.length ? activasConDatos.reduce((a, v) => a + v.kmPerGal, 0) / activasConDatos.length : 0;
  const kmMonth = vans.reduce((a, v) => a + v.kmMonth, 0);

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Vans activas', icon: 'truck', tint: 'tint-green', val: `${activas.length}<span class="k-of"> / ${vans.length - vans.filter(v => v.status === 'baja').length}</span>`, sub: `${plural(taller.length, 'en taller', 'en taller')} · ${plural(vans.filter(v => v.status === 'baja').length, 'dada de baja', 'dadas de baja')}` })}
    ${kpi({ lab: 'Km del mes', icon: 'route', tint: 'tint-blue', sm: true, val: `${fmtNum(kmMonth)} km`, sub: 'Flota completa · diciembre' })}
    ${kpi({ lab: 'Rendimiento promedio', icon: 'fuel', tint: 'tint-violet', sm: true, val: `${fmtNum(avgKpg, 1)} km/gal`, sub: 'Solo vans activas' })}
    ${kpi({ lab: 'Service próximos', icon: 'wrench', tint: vans.some(v => v.status === 'activa' && v.maint && v.maint.nextKm - v.odo <= 2000) ? 'tint-amber' : 'tint-gray', val: vans.filter(v => v.status === 'activa' && v.maint && v.maint.nextKm - v.odo <= 2000).length, sub: 'A 2.000 km o menos' })}
  </div>`;

  const cards = vans.map(v => {
    const st = VAN_STATUS[v.status];
    const d = v.driverId ? getDriver(v.driverId) : null;
    const m = maintInfo(v);
    const alertDocs = docsFor(v.placa).map(x => ({ doc: x, st: docState(x) })).filter(o => o.st.key !== 'vigente');
    const anyVenc = alertDocs.some(o => o.st.key === 'vencido');
    return `<button type="button" class="fleet-card${v.status === 'baja' ? ' is-baja' : ''}" onclick="openVan('${v.placa}')">
      <div class="fc-top">
        <div><span class="plate big">${v.placa}</span><div class="fc-model">${esc(v.brand)} ${v.year}</div><div class="fc-drv">${I('user', 12)} ${d ? esc(d.name) : 'Sin conductor asignado'}</div></div>
        <span class="pill ${st.pill}">${st.label}</span>
      </div>
      <div class="fc-stats">
        <div><span>Odómetro</span><b>${fmtNum(v.odo)} km</b></div>
        <div><span>Km del mes</span><b>${fmtNum(v.kmMonth)}</b></div>
        <div><span>Rendimiento</span><b>${v.kmPerGal ? fmtNum(v.kmPerGal, 1) + ' km/gal' : '—'}</b></div>
      </div>
      ${m ? `<div class="fc-maint"><div class="fc-maint-top"><span>Próximo service · ${fmtNum(v.maint.nextKm)} km</span><b class="${m.cls === 'danger' ? 'red-t' : m.cls === 'warn' ? 'amber-t' : ''}">${m.left <= 0 ? 'vencido' : `faltan ${fmtNum(m.left)} km`}</b></div>${progressBar(m.pct, m.cls)}</div>` : `<div class="fc-maint"><div class="fc-maint-top"><span>${esc(v.bajaNote || 'Fuera de servicio')}</span></div></div>`}
      ${alertDocs.length ? `<div class="fc-alert${anyVenc ? ' red' : ''}">${I('alert', 13)} ${alertDocs.map(o => `${esc(o.doc.type)} ${o.st.key === 'vencido' ? 'vencido' : 'por vencer'}`).join(' · ')}</div>` : ''}
    </button>`;
  }).join('');

  return `${pHead('Flota', 'Vans, mantenimiento y documentos de cada vehículo', `<button class="btn soft sm" onclick="go('documentos')">${I('file', 14)} Documentos</button>`)}
    ${kpis}
    <div class="fleet-grid">${cards}</div>
    <div class="hint-box">${I('info', 14)} <span>Clic en una van para ver su ficha, el avance del mantenimiento preventivo y sus documentos. Las vans <b>en taller</b> o <b>dadas de baja</b> no se pueden asignar a rutas nuevas.</span></div>`;
}

function renderVan(view) {
  const placa = view.replace(/^van-/, '');
  const v = getVan(placa);
  if (!v) return `${backLink('Flota', 'flota')}${pHead('Van no encontrada', `No existe una van con placa ${esc(placa)}`)}<div class="pcard"><div class="empty">Vuelve a <button class="link-inline" onclick="go('flota')">Flota</button>.</div></div>`;
  const st = VAN_STATUS[v.status], d = v.driverId ? getDriver(v.driverId) : null, m = maintInfo(v);
  const docs = docsFor(v.placa);
  const novs = state.novelties.filter(n => n.vehicle === v.placa).slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const loads = state.fuelLoads.filter(f => f.vehicle === v.placa).slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Odómetro', icon: 'route', tint: 'tint-blue', sm: true, val: `${fmtNum(v.odo)} km`, sub: `${fmtNum(v.kmMonth)} km este mes` })}
    ${kpi({ lab: 'Rendimiento', icon: 'fuel', tint: 'tint-violet', sm: true, val: v.kmPerGal ? `${fmtNum(v.kmPerGal, 1)} km/gal` : '—', sub: v.kmPerGal ? 'Promedio de la van' : 'Sin datos de consumo' })}
    ${kpi({ lab: 'Próximo service', icon: 'wrench', tint: m && m.left <= 1000 ? 'tint-red' : m && m.left <= 2000 ? 'tint-amber' : 'tint-green', val: m ? (m.left <= 0 ? 'Vencido' : `${fmtNum(m.left)} km`) : '—', valCls: m && m.left <= 2000 ? 'amber-t' : '', sub: m ? `Meta ${fmtNum(v.maint.nextKm)} km · último ${fmtNum(v.maint.lastKm)} km` : (v.bajaNote || 'Fuera de servicio') })}
    ${kpi({ lab: 'Documentos por atender', icon: 'file', tint: docs.some(x => docState(x).key !== 'vigente') ? 'tint-amber' : 'tint-green', val: docs.filter(x => docState(x).key !== 'vigente').length, sub: `de ${docs.length} documentos` })}
  </div>`;

  const docRows = docs.map(dc => {
    const ds = docState(dc);
    return `<div class="doc-line">
      <span class="doc-ic${ds.key !== 'vigente' ? ' warn' : ''}">${I('file', 16)}</span>
      <div class="doc-info"><b>${esc(dc.type)}</b><span>${esc(dc.entity)} · vence ${dateWithYear(dc.expiry)}</span></div>
      <span class="pill ${ds.pill}">${ds.label}</span>
    </div>`;
  }).join('') || '<div class="empty">Esta van no tiene documentos cargados.</div>';

  const novHTML = novs.length ? novs.map(n => {
    const ns = NOV_STATUS[n.status], tp = NOV_TYPES[n.type] || NOV_TYPES.otro;
    return `<div class="mini-nov"><span class="nov-ic">${I(tp.icon, 16)}</span><div class="grow"><b>${tp.label} · ${dateShort(n.date)}</b><span>${esc(n.desc)}</span></div><span class="pill ${ns.pill}">${ns.label}</span></div>`;
  }).join('') : '<div class="empty">Sin novedades reportadas para esta van.</div>';

  const loadHTML = loads.length ? loads.map(f => `<div class="doc-line">
      <span class="doc-ic">${I('fuel', 16)}</span>
      <div class="doc-info"><b>${esc(f.station)} · ${fmtGal(f.gallons)} gal</b><span>${dayTag(f.date, f.time)} · ${esc(getDriver(f.driverId).short)} · ${methodLabel(f.method)}</span></div>
      <div class="right"><b>${money(f.amount)}</b><div class="t-sub">${FUEL_STATUS[f.status].label}</div></div>
    </div>`).join('') : '<div class="empty">Sin cargas de combustible registradas.</div>';

  return `${backLink('Flota', 'flota')}
    <div class="phead">
      <div class="phead-main">
        <div class="phead-title-row"><span class="plate big">${v.placa}</span><h1 class="p-title">${esc(v.brand)} ${v.year}</h1>${pill(st.label, st.pill)}</div>
        <div class="p-sub">${esc(v.color)} · ${d ? `Conductor asignado: ${esc(d.name)}` : 'Sin conductor asignado'} · ${esc(v.bajaNote || 'Vehículo de la flota WJ Logistic')}</div>
      </div>
      <div class="phead-actions">${v.status !== 'baja' && m ? `<button class="btn soft sm" onclick="openVanService('${v.placa}')">${I('wrench', 14)} Registrar service</button>` : ''}<button class="btn ghost sm" onclick="go('flota')">${I('truck', 14)} Ver flota</button></div>
    </div>
    ${v.status === 'en_taller' ? `<div class="alert-box amber">${I('wrench', 16)}<div><b>${v.placa} está en taller.</b> No se puede asignar a rutas nuevas hasta que se resuelva la novedad abierta. <button class="link-inline" onclick="go('novedades')">Ver novedades</button></div></div>` : ''}
    ${kpis}
    <div class="grid-route">
      <div class="col-main">
        <div class="pcard">
          <div class="pcard-h"><div><h3>Mantenimiento preventivo</h3><div class="sub">${m ? `Último service en ${fmtNum(v.maint.lastKm)} km · próximo en ${fmtNum(v.maint.nextKm)} km` : 'Sin plan de mantenimiento'}</div></div>${m ? pill(m.cls === 'danger' ? 'Urgente' : m.cls === 'warn' ? 'Próximo' : 'Al día', m.cls === 'danger' ? 'red' : m.cls === 'warn' ? 'amber' : 'green') : ''}</div>
          ${m ? `<div class="maint-big">${progressBar(m.pct, m.cls)}<div class="maint-labels"><span>${fmtNum(v.maint.lastKm)} km</span><b>${fmtNum(v.odo)} km hoy</b><span>${fmtNum(v.maint.nextKm)} km</span></div></div>
          <div class="hint">${I('info', 13)} ${m.left <= 0 ? 'La van pasó el kilometraje del próximo service. Programa el mantenimiento antes de asignarla.' : `Faltan ${fmtNum(m.left)} km para el próximo service. Al registrarlo, el contador arranca de nuevo desde el odómetro actual.`}</div>` : `<div class="empty">${esc(v.bajaNote || 'Sin datos de mantenimiento.')}</div>`}
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Documentos</h3><div class="sub">SOAT, tecnomecánica, impuesto y póliza</div></div><button class="btn ghost sm" onclick="go('documentos')">Gestionar documentos ${I('arrowRight', 14)}</button></div>
          <div class="doc-list">${docRows}</div>
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Cargas de combustible</h3><div class="sub">Historial reciente de esta van</div></div></div>
          <div class="doc-list">${loadHTML}</div>
        </div>
      </div>
      <div class="col-side">
        <div class="pcard">
          <div class="pcard-h"><h3>Ficha de la van</h3></div>
          <div class="kv-list">
            <div><span>Placa</span><b>${v.placa}</b></div>
            <div><span>Marca y año</span><b>${esc(v.brand)} ${v.year}</b></div>
            <div><span>Color</span><b>${esc(v.color)}</b></div>
            <div><span>Estado</span><b>${st.label}</b></div>
            <div><span>Conductor</span><b>${d ? esc(d.name) : '<span class="muted">Sin asignar</span>'}</b></div>
            ${d ? `<div><span>Teléfono</span><b>${esc(d.phone)}</b></div>` : ''}
          </div>
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Novedades de la van</h3><div class="sub">${plural(novs.length, 'registro', 'registros')}</div></div><button class="btn ghost sm" onclick="go('novedades')">Ver todas</button></div>
          <div class="nov-mini-list">${novHTML}</div>
        </div>
      </div>
    </div>`;
}

/* ================= DOCUMENTOS ================= */
function renderDocumentos() {
  const f = state.ui.docFilter;
  const docs = docsSorted();
  const withState = docs.map(d => ({ d, st: docState(d) }));
  const vencidos = withState.filter(x => x.st.key === 'vencido');
  const porVencer = withState.filter(x => x.st.key === 'por_vencer');
  const vigentes = withState.filter(x => x.st.key === 'vigente');
  const vehiculosAfectados = new Set(vencidos.concat(porVencer).map(x => x.d.vehicle)).size;
  const ds = state.cfg.docDays;

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Documentos vencidos', icon: 'alert', tint: vencidos.length ? 'tint-red' : 'tint-green', val: vencidos.length, valCls: vencidos.length ? 'red-t' : 'green-t', sub: vencidos.length ? `${plural(vencidos.length, 'documento requiere', 'documentos requieren')} renovación ya` : 'Ninguno vencido', click: `setDocFilter('vencido')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Por vencer', icon: 'clock', tint: porVencer.length ? 'tint-amber' : 'tint-green', val: porVencer.length, sub: `Aviso en ${ds[0]} · ${ds[1]} · ${ds[2]} días`, click: `setDocFilter('por_vencer')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Vigentes', icon: 'shield', tint: 'tint-green', val: vigentes.length, sub: `de ${docs.length} documentos de la flota`, click: `setDocFilter('vigente')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Vehículos con alerta', icon: 'truck', tint: vehiculosAfectados ? 'tint-amber' : 'tint-green', val: vehiculosAfectados, sub: 'Con al menos un documento vencido o por vencer' })}
  </div>`;

  const counts = { todos: docs.length, vencido: vencidos.length, por_vencer: porVencer.length, vigente: vigentes.length };
  const list = withState.filter(x => f === 'todos' || x.st.key === f);
  const rows = list.map(({ d, st }) => {
    const daysTxt = st.days < 0 ? `Venció hace ${plural(Math.abs(st.days), 'día', 'días')}` : st.days === 0 ? 'Vence hoy' : `Faltan ${plural(st.days, 'día', 'días')}`;
    return `<tr class="${st.key !== 'vigente' ? 'clickable' : ''}" ${st.key !== 'vigente' ? `onclick="openDocModal('${d.id}')"` : ''}>
      <td><span class="plate">${d.vehicle}</span><div class="t-sub">${esc(getVan(d.vehicle) ? getVan(d.vehicle).brand : '')}</div></td>
      <td><div class="t-main">${esc(d.type)}</div><div class="t-sub">${esc(d.desc)}</div></td>
      <td>${esc(d.entity)}</td>
      <td><div class="t-main">${dateWithYear(d.expiry)}</div><div class="t-sub">${daysTxt}</div></td>
      <td><span class="pill ${st.pill}">${I(st.key === 'vigente' ? 'shield' : 'alert', 12)} ${st.label}</span></td>
      <td class="right"><button type="button" class="btn ${st.key === 'vigente' ? 'ghost' : 'primary'} sm" onclick="event.stopPropagation();openDocModal('${d.id}')">${st.key === 'vigente' ? 'Renovar' : 'Renovar ahora'}</button></td>
    </tr>`;
  }).join('');

  return `${pHead('Documentos', 'SOAT, tecnomecánica, impuesto vehicular y pólizas de la flota', `<button class="btn soft sm" onclick="go('configuracion')">${I('settings', 14)} Avisos: ${ds.join(' · ')} días</button>`)}
    ${kpis}
    <div class="pcard">
      <div class="pcard-h"><div class="row wrap gap8">${chipsHTML([['vencido', 'Vencidos', counts.vencido], ['por_vencer', 'Por vencer', counts.por_vencer], ['vigente', 'Vigentes', counts.vigente], ['todos', 'Todos', counts.todos]], f, 'setDocFilter')}</div>${vencidos.length ? pill(`${vencidos.length} requieren acción inmediata`, 'red', 'alert') : porVencer.length ? pill(`${porVencer.length} por vencer`, 'amber', 'clock') : pill('Todo vigente', 'green', 'shield')}</div>
      <div class="tbl-wrap"><table class="tbl tbl-docs">
        <thead><tr><th>Vehículo</th><th>Documento</th><th>Entidad</th><th>Vencimiento</th><th>Estado</th><th></th></tr></thead>
        <tbody>${rows || emptyRow(6, 'No hay documentos en este filtro.')}</tbody>
      </table></div>
    </div>
    <div class="hint-box">${I('info', 14)} <span>Los avisos también aparecen en el tablero y en la app del conductor cuando abre su ruta. Al registrar la renovación solo cambian la entidad y la fecha de vencimiento; queda con tu nombre y la hora. Los días de aviso se ajustan en <button class="link-inline" onclick="go('configuracion')">Configuración</button>.</span></div>`;
}

/* ================= NOVEDADES ================= */
function renderNovedades() {
  const f = state.ui.novFilter;
  const novs = state.novelties.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const counts = { todas: novs.length, reportada: novs.filter(n => n.status === 'reportada').length, en_reparacion: novs.filter(n => n.status === 'en_reparacion').length, resuelta: novs.filter(n => n.status === 'resuelta').length };
  const abiertas = novs.filter(n => n.status !== 'resuelta');
  const costoAbierto = abiertas.reduce((a, n) => a + (Number(n.cost) || 0), 0);
  const costoResuelto = novs.filter(n => n.status === 'resuelta').reduce((a, n) => a + (Number(n.cost) || 0), 0);

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Reportadas sin revisar', icon: 'alert', tint: counts.reportada ? 'tint-amber' : 'tint-green', val: counts.reportada, sub: counts.reportada ? 'Decide si pasan a reparación' : 'Ninguna esperando decisión', click: `setNovFilter('reportada')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'En reparación', icon: 'wrench', tint: 'tint-blue', val: counts.en_reparacion, sub: 'Vans en taller mientras tanto' })}
    ${kpi({ lab: 'Costo estimado abierto', icon: 'cash', tint: costoAbierto ? 'tint-amber' : 'tint-green', sm: true, val: money(costoAbierto), sub: 'Novedades sin resolver' })}
    ${kpi({ lab: 'Costo resuelto', icon: 'check', tint: 'tint-green', sm: true, val: money(costoResuelto), sub: `${plural(counts.resuelta, 'novedad resuelta', 'novedades resueltas')}` })}
  </div>`;

  const list = novs.filter(n => f === 'todas' || n.status === f);
  const cards = list.map(n => {
    const tp = NOV_TYPES[n.type] || NOV_TYPES.otro, ns = NOV_STATUS[n.status], d = getDriver(n.driverId), v = getVan(n.vehicle);
    let actions = '';
    if (n.status === 'reportada') {
      actions = `<button class="btn primary sm" onclick="openNovModal('${n.id}','en_reparacion')">${I('wrench', 14)} Pasar a reparación</button><button class="btn ghost sm" onclick="openNovModal('${n.id}','resuelta')">${I('check', 14)} Marcar resuelta</button>`;
    } else if (n.status === 'en_reparacion') {
      actions = `<button class="btn green sm" onclick="openNovModal('${n.id}','resuelta')">${I('check', 14)} Marcar resuelta</button>`;
    }
    const hist = (n.history || []).map(h => `<div class="tl-item"><span class="tl-time tl-at">${esc(h.at)}</span><span class="tl-dot t-navy">${I('check', 11, 2.4)}</span><span class="tl-text"><b>${esc(h.by)}</b> · ${esc(h.text)}</span></div>`).join('');
    return `<div class="pcard nov-card">
      <div class="nov-head">
        <div class="nov-title"><span class="nov-ic big">${I(tp.icon, 20)}</span><div><div class="nov-name">${tp.label} · <span class="plate">${n.vehicle}</span> ${v ? `<span class="th-light">${esc(v.brand)} ${v.year}</span>` : ''}</div><div class="sub">${esc(d.name)} · ${dayTag(n.date, n.time)}</div></div></div>
        <div class="row gap8">${pill(money(n.cost), 'gray', 'cash')}${pill(ns.label, ns.pill)}</div>
      </div>
      <p class="nov-desc">${esc(n.desc)}</p>
      ${n.status === 'en_reparacion' && n.repairNote ? `<div class="rec-result warn">${I('wrench', 15)}<div><b>En reparación:</b> ${esc(n.repairNote).replace(/[.\s]+$/, '')}${n.vehicle && getVan(n.vehicle) && getVan(n.vehicle).status === 'en_taller' ? '. La van queda en taller y no se puede asignar.' : '.'}</div></div>` : ''}
      ${n.status === 'resuelta' ? `<div class="rec-result ok">${I('check', 15)}<div><b>Resuelta ${esc(n.resolvedAt || '')}:</b> ${esc(n.resolution || '')}</div></div>` : ''}
      <div class="nov-foot">
        <span class="row gap8">${n.photo ? `<span class="pill gray">${I('camera', 12)} Foto adjunta</span>` : ''}<span class="pill gray">${I('truck', 12)} ${n.vehicle}</span></span>
        <span class="row gap8">${actions || `<span class="t-sub">Sin acciones pendientes</span>`}</span>
      </div>
      ${hist ? `<details class="nov-hist"><summary>Historial (${n.history.length})</summary><div class="tl">${hist}</div></details>` : ''}
    </div>`;
  }).join('');

  return `${pHead('Novedades', 'Reportes del vehículo que hacen los conductores desde la app', counts.reportada ? pill(`${counts.reportada} por revisar`, 'amber', 'alert') : pill('Al día', 'green', 'check'))}
    ${kpis}
    <div class="pcard mb14"><div class="pcard-h"><div class="row wrap gap8">${chipsHTML([['todas', 'Todas', counts.todas], ['reportada', 'Reportadas', counts.reportada], ['en_reparacion', 'En reparación', counts.en_reparacion], ['resuelta', 'Resueltas', counts.resuelta]], f, 'setNovFilter')}</div></div></div>
    ${cards || `<div class="pcard"><div class="empty">No hay novedades en este filtro.</div></div>`}`;
}
