/* ================= WJ Logistic · Mockup Panel — barra lateral, tablero, rutas y rendiciones ================= */

function pHead(title, sub, extra = '') {
  return `<div class="phead">
    <div class="phead-main"><h1 class="p-title">${title}</h1><div class="p-sub">${sub}</div></div>
    <div class="phead-actions"><span class="pill gray date-pill">${I('calendar', 13)} ${dateTitle(TODAY_ISO)} · ${timeLabel()}</span>${extra}</div>
  </div>`;
}

function navSectionFor(view) {
  if (view === 'rutas' || view === 'rendiciones' || view === 'nueva-ruta' || view.indexOf('ruta-') === 0) return 'rutas';
  if (view.indexOf('van-') === 0) return 'flota';
  if (view.indexOf('cliente-') === 0) return 'clientes';
  if (view === 'reembolsos') return 'combustible';
  return view;
}

function sideNavHTML() {
  const b = badgeCounts();
  const active = navSectionFor(state.view);
  const groups = [
    { title: 'Operación', items: [
      ['tablero', 'Tablero', 'grid'], ['rutas', 'Rutas', 'route', b.rutas], ['optimizador', 'Optimizar ruta', 'navigation'],
      ['combustible', 'Combustible', 'fuel', b.combustible], ['novedades', 'Novedades', 'alert', b.novedades]
    ] },
    { title: 'Flota', items: [['flota', 'Flota', 'truck'], ['documentos', 'Documentos', 'file', b.documentos]] },
    { title: 'Administración', items: [['clientes', 'Clientes', 'store'], ['reportes', 'Reportes', 'chart'], ['configuracion', 'Configuración', 'settings']] }
  ];
  const nav = groups.map(g => `<div class="side-group-title">${g.title}</div>${g.items.map(it => {
    const cls = 'side-item' + (active === it[0] ? ' active' : '');
    return `<button type="button" class="${cls}" title="${it[1]}" onclick="go('${it[0]}')">${I(it[2], 18)}<span class="si-label">${it[1]}</span>${it[3] ? `<span class="nbadge">${it[3]}</span>` : ''}</button>`;
  }).join('')}`).join('');
  return `<aside class="p-side">
    <div class="side-brand"><div class="logo">WJ</div><div class="sb-t"><strong>WJ Logistic</strong><span>Panel coordinador</span></div></div>
    <nav class="side-nav" aria-label="Secciones del panel">${nav}</nav>
    <div class="side-foot"><span class="avatar amber">CR</span><div class="sf-t"><b>Catalina Ruiz</b><span>Coordinadora</span></div></div>
  </aside>`;
}

/* ---------- Alertas del tablero ---------- */
function dashboardAlerts() {
  const list = [];
  routesForDate(YDAY_ISO).forEach(r => {
    const s = routeSummary(r), d = getDriver(r.driverId);
    if (r.status === 'cerrada' && s.diffCierre !== 0) {
      list.push({ icon: 'alert', tint: s.diffCierre < 0 ? 'tint-red' : 'tint-amber', title: `${r.name} · ${d.name}: declaró ${money(Math.abs(s.diffCierre))} ${s.diffCierre < 0 ? 'menos' : 'más'} de lo esperado`, sub: `Diferencia de cierre ${signed(s.diffCierre)}. Se confirma hoy al recibir el efectivo.`, action: `go('ruta-${r.id}')` });
    }
  });
  if (!state.phoneOnline) {
    list.push({ icon: 'wifiOff', tint: 'tint-amber', title: `Andrés Pérez · Ruta Norte: celular sin señal`, sub: `Última sincronización ${getRoute('R1').lastSync}. Los datos de la ruta pueden estar incompletos.`, action: `go('ruta-R1')` });
  }
  state.novelties.filter(n => n.status === 'reportada').forEach(n => {
    list.push({ icon: 'alert', tint: 'tint-amber', title: `${n.vehicle} · novedad reportada: ${n.desc.length > 58 ? n.desc.slice(0, 56) + '…' : n.desc}`, sub: `${getDriver(n.driverId).name} · costo estimado ${money(n.cost)} · decide si pasa a reparación.`, action: `go('novedades')` });
  });
  state.fuelLoads.filter(f => f.status === 'pendiente').slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(f => {
    const who = getDriver(f.driverId).name;
    if (f.alerts && f.alerts.length) {
      list.push({ icon: 'fuel', tint: 'tint-amber', title: `${who} · ${f.vehicle}: carga con ${plural(f.alerts.length, 'alerta', 'alertas')}`, sub: `${f.alerts[0]}`, action: `openFuelModal('${f.id}')` });
    } else {
      list.push({ icon: 'fuel', tint: 'tint-amber', title: `${who} · ${f.vehicle}: carga${f.date === YDAY_ISO ? ' de ayer' : ''} pendiente de validar`, sub: `${f.station} ${f.place} · ${money(f.amount)} · ${methodLabel(f.method)}.`, action: `openFuelModal('${f.id}')` });
    }
  });
  state.docs.filter(d => docState(d).key !== 'vigente').sort((a, b) => docState(a).sev - docState(b).sev).forEach(d => {
    const st = docState(d);
    list.push({ icon: 'file', tint: st.key === 'vencido' || st.pill === 'red' ? 'tint-red' : 'tint-amber', title: `${d.vehicle} · ${d.type}: ${st.label.toLowerCase()}`, sub: `${d.entity} · vence ${dateWithYear(d.expiry)}`, action: `go('documentos')` });
  });
  state.vans.filter(v => v.status === 'en_taller').forEach(v => {
    list.push({ icon: 'wrench', tint: 'tint-blue', title: `${v.placa} en taller`, sub: `No asignable hasta que se resuelva la novedad.`, action: `go('novedades')` });
  });
  state.vans.filter(v => v.status === 'activa' && v.maint && v.maint.nextKm - v.odo <= 2000).forEach(v => {
    const left = v.maint.nextKm - v.odo;
    list.push({ icon: 'wrench', tint: left <= 1000 ? 'tint-red' : 'tint-amber', title: `${v.placa} · próximo service en ${fmtNum(left)} km`, sub: `${v.brand} ${v.year} · meta ${fmtNum(v.maint.nextKm)} km`, action: `openVan('${v.placa}')` });
  });
  const rb = state.reimbursements.filter(x => x.status === 'pendiente');
  if (rb.length) list.push({ icon: 'wallet', tint: 'tint-blue', title: `${plural(rb.length, 'reembolso pendiente', 'reembolsos pendientes')} por pagar: ${money(rb.reduce((a, x) => a + x.amount, 0))}`, sub: `Plata propia de ${rb.length === 1 ? getDriver(rb[0].driverId).name : 'los conductores'} (combustible y gastos).`, action: `go('reembolsos')` });
  return list;
}

/* ---------------- Tablero ---------------- */
function renderTablero() {
  const today = routesForDate(TODAY_ISO);
  const active = today.filter(r => r.status === 'en_curso');
  const planned = today.filter(r => r.status === 'planificada');
  const sums = today.map(r => ({ r, s: routeSummary(r) }));
  const aRendirHoy = sums.reduce((a, x) => a + x.s.aRendir, 0);
  const delivered = sums.reduce((a, x) => a + x.s.delivered, 0);
  const noEnt = sums.reduce((a, x) => a + x.s.noEnt, 0);
  const totalStops = sums.reduce((a, x) => a + x.s.total, 0);
  const pct = totalStops ? Math.round(delivered / totalStops * 100) : 0;

  const yday = routesForDate(YDAY_ISO);
  const pend = yday.filter(r => r.status === 'cerrada');
  const porRendir = pend.reduce((a, r) => a + routeSummary(r).aRendir, 0);
  const proc = yday.filter(r => r.status === 'validada' || r.status === 'observada');
  const recibidoHoy = proc.reduce((a, r) => a + routeSummary(r).recibido, 0);
  const diffHoy = proc.reduce((a, r) => a + routeSummary(r).diffRend, 0);
  const valCount = proc.filter(r => r.status === 'validada').length;
  const obsCount = proc.filter(r => r.status === 'observada').length;

  const fuelToday = state.fuelLoads.filter(f => f.date === TODAY_ISO);
  const fuelTotal = fuelToday.reduce((a, f) => a + f.amount, 0);
  const fuelGal = fuelToday.reduce((a, f) => a + f.gallons, 0);
  const pendFuelToday = fuelToday.filter(f => f.status === 'pendiente').length;

  const docsAlert = state.docs.filter(d => docState(d).key !== 'vigente');
  const vencidos = docsAlert.filter(d => docState(d).key === 'vencido').length;

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Rutas del día', icon: 'route', tint: 'tint-blue', val: today.length, sub: `${active.length} en curso · ${planned.length} planificada`, click: `go('rutas')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Efectivo a rendir hoy', icon: 'cash', tint: 'tint-green', sm: true, val: money(aRendirHoy), sub: `Parcial de ${plural(active.length, 'ruta en curso', 'rutas en curso')}`, click: `go('rutas')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Por rendir de ayer', icon: 'clock', tint: 'tint-amber', sm: true, val: money(porRendir), sub: `${plural(pend.length, 'ruta espera', 'rutas esperan')} rendición · vie 25 dic`, click: `go('rendiciones')`, cls: 'kpi-link kpi-hl' })}
    ${kpi({ lab: 'Recibido hoy de ayer', icon: 'wallet', tint: 'tint-blue', sm: true, val: money(recibidoHoy), sub: `${plural(valCount, 'validada', 'validadas')} · ${plural(obsCount, 'observada', 'observadas')} · ${pend.length} por rendir`, click: `go('rendiciones')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Descuadre de rendiciones', icon: diffHoy === 0 ? 'check' : 'alert', tint: diffHoy === 0 ? 'tint-green' : 'tint-red', sm: true, val: signed(diffHoy), valCls: diffHoy === 0 ? 'green-t' : diffHoy < 0 ? 'red-t' : 'amber-t', sub: obsCount ? `${plural(obsCount, 'ruta observada', 'rutas observadas')} hoy` : 'Sin diferencias en rendiciones de hoy', click: `go('rendiciones')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Combustible del día', icon: 'fuel', tint: 'tint-violet', sm: true, val: money(fuelTotal), sub: `${fmtGal(fuelGal)} gal · ${plural(pendFuelToday, 'carga por validar', 'cargas por validar')}`, click: `go('combustible')`, cls: 'kpi-link' })}
    ${kpi({ lab: 'Entregas del día', icon: 'check', tint: 'tint-blue', val: `${delivered}<span class="k-of"> / ${totalStops}</span>`, sub: `${pct} % de avance${noEnt ? ` · ${plural(noEnt, 'no entregada', 'no entregadas')}` : ''}` })}
    ${kpi({ lab: 'Documentos por atender', icon: 'file', tint: vencidos ? 'tint-red' : 'tint-amber', val: docsAlert.length, valCls: docsAlert.length ? '' : 'green-t', sub: vencidos ? `${plural(vencidos, 'vencido', 'vencidos')} · ${docsAlert.length - vencidos} por vencer` : 'Todo vigente', click: `go('documentos')`, cls: 'kpi-link' })}
  </div>`;

  /* Rendiciones de ayer */
  const order = { cerrada: 0, observada: 1, validada: 2 };
  const yRows = yday.slice().sort((a, b) => order[a.status] - order[b.status] || a.id.localeCompare(b.id)).map(r => {
    const s = routeSummary(r), d = getDriver(r.driverId);
    const dif = s.recibido === null ? '<span class="muted">—</span>' : s.diffRend === 0 ? `<span class="zero">${money(0)}</span>` : `<span class="${s.diffRend < 0 ? 'neg' : 'pos'}">${signed(s.diffRend)}</span>`;
    return `<tr class="clickable" onclick="go('ruta-${r.id}')">
      <td><div class="t-main">${r.name}</div><div class="t-sub">${r.zone}</div></td>
      <td><div class="t-main t-name">${d.name}</div><div class="t-sub"><span class="plate">${r.van}</span></div></td>
      <td class="num"><div class="t-main">${money(s.aRendir)}</div><div class="t-sub">Declaró ${money(s.declarado)}</div></td>
      <td class="num">${s.recibido === null ? '<span class="muted">Sin recibir</span>' : `<div class="t-main">${money(s.recibido)}</div><div class="t-sub">${s.adj ? 'con ajustes' : (r.status === 'observada' ? 'recibido hoy' : 'recibido hoy')}</div>`}</td>
      <td class="num">${dif}</td>
      <td>${statusPill(r.status)}</td>
      <td class="chev"><span class="chev-ic">${I('chevronRight', 16)}</span></td>
    </tr>`;
  }).join('');

  /* Rutas de hoy */
  const tRows = sums.map(({ r, s }) => {
    const d = getDriver(r.driverId);
    const av = s.total ? Math.round(s.delivered / s.total * 100) : 0;
    const aR = r.status === 'planificada' ? `<span class="muted">—</span><div class="t-sub">Esperado ${money(s.expectedTotal)}</div>` : `<div class="t-main">${money(s.aRendir)}</div><div class="t-sub">${r.status === 'en_curso' ? 'parcial' : ''}</div>`;
    return `<tr class="clickable" onclick="go('ruta-${r.id}')">
      <td><div class="t-main">${r.name}</div><div class="t-sub">${r.zone}</div></td>
      <td><div class="t-main t-name">${d.name}</div><div class="t-sub"><span class="plate">${r.van}</span></div></td>
      <td><div class="t-main t-strong">${s.delivered}/${s.total}</div>${progressBar(av)}</td>
      <td>${statusPill(r.status)}</td>
      <td class="num">${aR}</td>
      <td class="chev"><span class="chev-ic">${I('chevronRight', 16)}</span></td>
    </tr>`;
  }).join('');

  const alerts = dashboardAlerts();
  const alertHTML = alerts.length ? alerts.map(a => `<button type="button" class="alert-item" onclick="${a.action}">
      <span class="ai ${a.tint}">${I(a.icon, 16)}</span>
      <span class="ai-txt"><b>${esc(a.title)}</b><span>${esc(a.sub)}</span></span>
      <span class="chev-ic">${I('chevronRight', 15)}</span>
    </button>`).join('') : `<div class="empty">Sin alertas pendientes. Todo al día.</div>`;

  return `${pHead('Tablero del día', 'Rutas, caja, combustible y flota de un vistazo')}
    ${kpis}
    <div class="pcard mb14">
      <div class="pcard-h"><div><h3>Rendiciones de ayer <span class="th-light">· viernes 25 de diciembre</span></h3><div class="sub">El efectivo se recibe y se valida al día siguiente del cierre</div></div>
        <div class="pcard-tools">${pend.length ? pill(`${pend.length} por rendir`, 'amber', 'clock') : pill('Todas rendidas', 'green', 'check')}<button class="btn ghost sm" onclick="go('rendiciones')">Ver rendiciones ${I('arrowRight', 14)}</button></div></div>
      <div class="tbl-wrap"><table class="tbl tbl-ren">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th class="num">A rendir</th><th class="num">Recibido</th><th class="num">Diferencia</th><th>Estado</th><th></th></tr></thead>
        <tbody>${yRows}</tbody>
      </table></div>
    </div>
    <div class="pcard mb14">
      <div class="pcard-h"><div><h3>Rutas de hoy</h3><div class="sub">Sigue el avance, el optimizador y las evidencias</div></div>
        <div class="pcard-tools">${pill(`${active.length} en curso`, 'blue')}<button class="btn ghost sm" onclick="go('rutas')">Ver rutas ${I('arrowRight', 14)}</button></div></div>
      <div class="tbl-wrap"><table class="tbl tbl-today">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th>Avance</th><th>Estado</th><th class="num">A rendir</th><th></th></tr></thead>
        <tbody>${tRows || emptyRow(6, 'Hoy no hay rutas programadas.')}</tbody>
      </table></div>
    </div>
    <div class="pcard">
      <div class="pcard-h"><div><h3>Alertas y pendientes</h3><div class="sub">${alerts.length ? `${plural(alerts.length, 'punto', 'puntos')} para revisar · clic para ir al detalle` : 'Nada urgente por ahora'}</div></div>${alerts.length ? pill(String(alerts.length), 'amber') : ''}</div>
      <div class="alert-grid">${alertHTML}</div>
    </div>`;
}

/* ---------------- Rutas del día ---------------- */
function renderRutas() {
  const date = state.ui.rutasDate;
  const all = routesForDate(date).slice();
  if (date === TODAY_ISO) { /* orden natural */ }
  const counts = { todas: all.length, en_curso: 0, planificada: 0, cerrada: 0, validada: 0, observada: 0 };
  all.forEach(r => { counts[r.status] = (counts[r.status] || 0) + 1; });
  const filter = state.ui.routeFilter;
  const list = all.filter(r => filter === 'todas' || r.status === filter).sort((a, b) => {
    const ord = { en_curso: 0, planificada: 1, cerrada: 2, observada: 3, validada: 4 };
    return (ord[a.status] - ord[b.status]) || a.id.localeCompare(b.id);
  });
  const dateOpts = [[TODAY_ISO, 'Sáb 26 dic · hoy'], [YDAY_ISO, 'Vie 25 dic · ayer'], [NEXT_ISO, 'Lun 28 dic']].map(o => `<option value="${o[0]}" ${date === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('');
  const chips = [['todas', 'Todas'], ['en_curso', 'En curso'], ['planificada', 'Planificadas'], ['cerrada', 'Cerradas'], ['validada', 'Validadas'], ['observada', 'Observadas']]
    .filter(c => c[0] === 'todas' || counts[c[0]] > 0)
    .map(c => `<button class="fchip ${filter === c[0] ? 'active' : ''}" onclick="setRutasFilter('${c[0]}')">${c[1]} (${counts[c[0]]})</button>`).join('');

  const rows = list.map(r => {
    const s = routeSummary(r), d = getDriver(r.driverId);
    const av = s.total ? Math.round(s.delivered / s.total * 100) : 0;
    const closed = isClosed(r);
    let aCell, difCell;
    if (r.status === 'planificada') {
      aCell = `<span class="muted">—</span><div class="t-sub">Esperado ${money(s.expectedTotal)}</div>`;
      difCell = '<span class="muted">—</span>';
    } else if (r.status === 'en_curso') {
      aCell = `<div class="t-main">${money(s.aRendir)}</div><div class="t-sub">parcial</div>`;
      difCell = '<span class="muted">—</span>';
    } else {
      aCell = `<div class="t-main">${money(s.aRendir)}</div>`;
      if (s.recibido === null) difCell = '<span class="t-sub amber-t fw">Por recibir</span>';
      else if (s.diffRend === 0) difCell = `<span class="zero">${money(0)}</span>`;
      else difCell = `<span class="${s.diffRend < 0 ? 'neg' : 'pos'}">${signed(s.diffRend)}</span>`;
    }
    return `<tr class="clickable" onclick="go('ruta-${r.id}')">
      <td><div class="t-main">${r.name}</div><div class="t-sub">${r.id} · ${r.zone}</div></td>
      <td><div class="t-main t-name">${d.name}</div><div class="t-sub"><span class="plate">${r.van}</span></div></td>
      <td><div class="t-main t-strong">${s.delivered}/${s.total}</div>${progressBar(av)}${s.noEnt ? `<div class="t-sub">${plural(s.noEnt, 'no entregada', 'no entregadas')}</div>` : ''}</td>
      <td>${statusPill(r.status)}</td>
      <td class="num">${aCell}</td>
      <td class="num hide-sm">${difCell}</td>
      <td class="chev"><span class="chev-ic">${I('chevronRight', 16)}</span></td>
    </tr>`;
  }).join('');

  return `${pHead('Rutas del día', 'Planificación y seguimiento de las rutas', `<label class="sel-wrap"><span class="sel-lab">Fecha</span><select class="select" onchange="setRutasDate(this.value)">${dateOpts}</select></label><button class="btn primary sm" onclick="go('nueva-ruta')">${I('plus', 15)} Nueva ruta</button>`)}
    <div class="pcard">
      <div class="pcard-h"><div class="row wrap gap8">${chips}</div>${closedCount(counts, filter)}</div>
      <div class="tbl-wrap"><table class="tbl tbl-rutas">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th>Avance</th><th>Estado</th><th class="num">A rendir</th><th class="num hide-sm">Diferencia de rendición</th><th></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="7"><div class="empty">No hay rutas ${filter === 'todas' ? '' : 'en estado «' + (ROUTE_STATUS[filter] ? ROUTE_STATUS[filter].label : filter) + '» '}para ${relDay(date).toLowerCase()}.${date === NEXT_ISO ? ' <button class="link-inline" onclick="go(\'nueva-ruta\')">Crear la primera ruta</button>' : ''}</div></td></tr>`}</tbody>
      </table></div>
    </div>
    <div class="hint-box">${I('info', 14)} <span>Una ruta por conductor y fecha. Las rutas <b>planificadas</b> se envían al celular del conductor cuando sincroniza; las <b>cerradas</b> pasan a rendición al día siguiente; si el efectivo recibido no coincide con lo esperado, la ruta queda <b>observada</b> con comentario.</span></div>`;
}
function closedCount(counts, filter) {
  if (filter === 'cerrada') return pill(`${counts.cerrada} por rendir`, 'amber', 'clock');
  if (filter === 'observada') return pill(`${counts.observada} con diferencia`, 'red', 'alert');
  if (filter === 'validada') return pill(`${counts.validada} validadas`, 'green', 'check');
  return '';
}

/* ---------------- Rendiciones de ayer ---------------- */
function renderRendiciones() {
  const yday = routesForDate(YDAY_ISO);
  const pend = yday.filter(r => r.status === 'cerrada');
  const proc = yday.filter(r => r.status === 'validada' || r.status === 'observada');
  const sum = r => routeSummary(r);
  const porRendir = pend.reduce((a, r) => a + sum(r).aRendir, 0);
  const recibidoHoy = proc.reduce((a, r) => a + sum(r).recibido, 0);
  const diffHoy = proc.reduce((a, r) => a + sum(r).diffRend, 0);
  const valCount = proc.filter(r => r.status === 'validada').length;
  const obsCount = proc.filter(r => r.status === 'observada').length;
  const filter = state.ui.rendFilter;
  const fin = r => r.status === 'cerrada' ? 'pendiente' : 'procesada';
  let list = yday.slice();
  if (filter === 'pendiente') list = list.filter(r => fin(r) === 'pendiente');
  else if (filter === 'procesada') list = list.filter(r => fin(r) === 'procesada');
  list.sort((a, b) => (fin(a) === 'pendiente' ? 0 : 1) - (fin(b) === 'pendiente' ? 0 : 1) || a.id.localeCompare(b.id));

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Por rendir', icon: 'clock', tint: 'tint-amber', sm: true, val: money(porRendir), sub: `${plural(pend.length, 'ruta pendiente', 'rutas pendientes')} · efectivo de ayer`, cls: 'kpi-hl' })}
    ${kpi({ lab: 'Recibido hoy de ayer', icon: 'wallet', tint: 'tint-blue', sm: true, val: money(recibidoHoy), sub: `${plural(proc.length, 'ruta rendida', 'rutas rendidas')} hoy` })}
    ${kpi({ lab: 'Descuadre de rendiciones de hoy', icon: diffHoy === 0 ? 'check' : 'alert', tint: diffHoy === 0 ? 'tint-green' : 'tint-red', sm: true, val: signed(diffHoy), valCls: diffHoy === 0 ? 'green-t' : diffHoy < 0 ? 'red-t' : 'amber-t', sub: `${plural(valCount, 'validada', 'validadas')} · ${plural(obsCount, 'observada', 'observadas')}` })}
    ${kpi({ lab: 'Rutas de ayer', icon: 'route', tint: 'tint-violet', val: yday.length, sub: `${pend.length} por rendir · ${proc.length} procesadas` })}
  </div>`;

  const rows = list.map(r => {
    const s = sum(r), d = getDriver(r.driverId);
    const isPend = r.status === 'cerrada';
    const dif = isPend ? '<span class="t-sub muted">Por recibir</span>'
      : (s.diffRend === 0 ? `<span class="zero">${money(0)}</span>` : `<span class="${s.diffRend < 0 ? 'neg' : 'pos'}">${signed(s.diffRend)}</span>`);
    return `<tr class="${isPend ? '' : 'clickable'}" ${isPend ? '' : `onclick="go('ruta-${r.id}')"`}>
      <td><div class="t-main">${r.name} <span class="th-light">· ${r.id}</span></div><div class="t-sub">${r.zone}</div></td>
      <td><div class="t-main t-name">${d.name}</div><div class="t-sub"><span class="plate">${r.van}</span></div></td>
      <td class="num hide-sm">${r.closedAt}</td>
      <td class="num"><div class="t-main">${money(s.aRendir)}</div></td>
      <td class="num">${money(s.declarado)}${s.diffCierre !== 0 ? `<div class="t-sub ${s.diffCierre < 0 ? 'red-t' : 'amber-t'} fw">${signed(s.diffCierre)} al cerrar</div>` : ''}</td>
      <td class="num">${s.recibido === null ? '<span class="muted">—</span>' : `<div class="t-main">${money(s.recibido)}</div><div class="t-sub">hoy ${r.closing.recibidoAt ? r.closing.recibidoAt.split('· ')[1] : ''}</div>`}</td>
      <td class="num">${dif}</td>
      <td>${statusPill(r.status)}</td>
      <td class="right">${isPend ? `<button class="btn primary sm" onclick="go('ruta-${r.id}')">Registrar rendición</button>` : `<span class="chev-ic">${I('chevronRight', 16)}</span>`}</td>
    </tr>`;
  }).join('');

  const chip = (id, label, n) => `<button class="fchip ${filter === id ? 'active' : ''}" onclick="setRendFilter('${id}')">${label} (${n})</button>`;

  return `${pHead('Rendiciones de ayer', 'Viernes 25 de diciembre · el efectivo se recibe y se valida al día siguiente del cierre', pend.length ? pill(`${pend.length} por rendir`, 'amber', 'clock') : pill('Todas rendidas', 'green', 'check'))}
    ${kpis}
    <div class="pcard mb14">
      <div class="pcard-h"><div class="row wrap gap8">${chip('pendiente', 'Por rendir', pend.length)}${chip('procesada', 'Procesadas hoy', proc.length)}${chip('todas', 'Todas', yday.length)}</div></div>
      <div class="tbl-wrap"><table class="tbl tbl-rend">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th class="num hide-sm">Cerrada</th><th class="num">A rendir</th><th class="num">Declarado</th><th class="num">Recibido</th><th class="num">Diferencia de rendición</th><th>Estado</th><th></th></tr></thead>
        <tbody>${rows || emptyRow(9, 'No hay rutas en esta bandeja.')}</tbody>
      </table></div>
    </div>
    <div class="steps-card">
      <div class="step"><span class="step-n">1</span><div><b>El conductor cierra (día D)</b><span>Declara el efectivo que lleva. La ruta queda <i>Cerrada · pendiente de rendición</i>; un aviso de diferencia no es todavía un descuadre.</span></div></div>
      <div class="step"><span class="step-n">2</span><div><b>Registras el efectivo recibido (día D+1)</b><span>Cuentas lo que recibes y lo escribes en la ruta. La diferencia de rendición es <i>recibido − a rendir</i>.</span></div></div>
      <div class="step"><span class="step-n">3</span><div><b>Validar u observar</b><span>Si la diferencia es $ 0 (o está dentro de la tolerancia) queda <b>Validada</b>. Si no, <b>Observada</b> con comentario para el conductor, hasta resolverla con un ajuste.</span></div></div>
    </div>`;
}
