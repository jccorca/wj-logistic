/* ================= Panel del coordinador ================= */

function routeRef(id) { return id === 'R3' ? state.driverRoute : state.otherRoutes.find(r => r.id === id); }
function diffCell(r) {
  if (r.rendido === null) return '<span class="muted">—</span>';
  if (r.diff === 0) return `<span class="zero">${fmt(0)}</span>`;
  return `<span class="${r.diff < 0 ? 'neg' : 'pos'}">${signed(r.diff)}</span>`;
}
function pillStatus(status) { const st = ROUTE_STATUS[status]; return `<span class="pill ${st.pill}"><span class="dot"></span>${st.label}</span>`; }

function setPanel(p) { ui.panel = p; ui.modal = null; renderApp(true); }
function setRouteFilter(f) { ui.routeFilter = f; renderApp(); }

function renderPanel() {
  const pendFuel = state.fuelLoads.filter(f => f.status === 'pendiente').length;
  const docAl = state.docs.filter(d => daysLeft(d.expiry) <= 30).length;
  const novAl = state.novelties.filter(n => n.status === 'reportada').length;
  const items = [
    ['tablero', 'Tablero', 'grid'], ['rutas', 'Rutas', 'route'], ['optimizador', 'Optimizar ruta', 'map'], ['combustible', 'Combustible', 'fuel', pendFuel],
    ['flota', 'Flota', 'truck'], ['documentos', 'Documentos', 'file', docAl], ['novedades', 'Novedades', 'alert', novAl], ['reportes', 'Reportes', 'chart']
  ];
  const nav = items.map(it => `<button class="side-item ${ui.panel === it[0] ? 'active' : ''}" onclick="setPanel('${it[0]}')">${I(it[2], 17)}<span>${it[1]}</span>${it[3] ? `<span class="nbadge">${it[3]}</span>` : ''}</button>`).join('');
  const views = { tablero: renderTablero, rutas: renderRutas, optimizador: renderOptimizador, combustible: renderCombustible, flota: renderFlota, documentos: renderDocumentos, novedades: renderNovedades, reportes: renderReportes };
  return `<div class="panel-wrap"><div class="panel-shell">
    <aside class="sidebar">
      <div class="side-brand"><div class="logo">WJ</div><div><strong>WJ Logistic</strong><span>Panel coordinador</span></div></div>
      <nav class="side-nav">${nav}</nav>
      <div class="side-foot"><div class="avatar">CO</div><div><b>Coordinador</b><span>Valle de Aburrá</span></div></div>
    </aside>
    <section class="p-main">${(views[ui.panel] || renderTablero)()}</section>
  </div></div>`;
}
function pHead(title, sub, extra = '') {
  return `<div class="p-head"><div><div class="p-title">${title}</div><div class="p-sub">${sub}</div></div><div class="row wrap"><span class="pill gray">${I('calendar', 13)} ${todayLong()}</span>${extra}</div></div>`;
}

/* ---------------- Tablero ---------------- */
function dashboardAlerts() {
  const list = [];
  docsSorted().filter(d => daysLeft(d.expiry) <= 30).forEach(d => {
    const info = docInfo(d);
    list.push({ icon: 'file', tint: info.pill === 'red' ? 'tint-red' : 'tint-amber', title: `${d.vehicle} · ${d.type}: ${info.label}`, sub: `${d.entity} · vence ${dateLabel(d.expiry)}`, action: "setPanel('documentos')" });
  });
  state.fuelLoads.filter(f => f.status === 'pendiente' && f.alerts && f.alerts.length).forEach(f => {
    list.push({ icon: 'fuel', tint: 'tint-amber', title: `${f.conductor} · ${f.vehicle}: carga con ${f.alerts.length === 1 ? '1 alerta' : f.alerts.length + ' alertas'}`, sub: f.alerts[0], action: `openFuelModal('${f.id}')` });
  });
  const pendNoAlert = state.fuelLoads.filter(f => f.status === 'pendiente' && !(f.alerts && f.alerts.length)).length;
  if (pendNoAlert) list.push({ icon: 'fuel', tint: 'tint-amber', title: `${pendNoAlert} carga${pendNoAlert > 1 ? 's' : ''} de combustible pendiente${pendNoAlert > 1 ? 's' : ''} de validar`, sub: 'Revisá el ticket y aprobá o marcá observada.', action: "setPanel('combustible')" });
  state.vehicles.filter(v => v.status === 'activo').forEach(v => {
    const left = v.maintenance.nextKm - v.odo;
    if (left <= 2000) list.push({ icon: 'wrench', tint: left <= 1000 ? 'tint-red' : 'tint-amber', title: `${v.placa} · próximo mantenimiento en ${fmtNum(left)} km`, sub: `Service de ${fmtNum(v.maintenance.intervalKm)} km · meta ${fmtNum(v.maintenance.nextKm)} km`, action: `openVehicle('${v.placa}')` });
  });
  state.novelties.filter(n => n.status === 'en_reparacion').forEach(n => {
    list.push({ icon: 'wrench', tint: 'tint-blue', title: `${n.vehicle} en taller · ${NOV_TYPES[n.type].label.toLowerCase()}`, sub: 'No disponible para asignar rutas hasta que se resuelva.', action: "setPanel('novedades')" });
  });
  state.otherRoutes.filter(r => r.status === 'en_curso' && r.offline).forEach(r => {
    list.push({ icon: 'wifiOff', tint: 'tint-gray', title: `${r.driver} · ${r.name}: celular sin señal`, sub: `Última sincronización ${r.lastSync}. Los datos pueden estar incompletos.`, action: "setPanel('rutas')" });
  });
  const r3 = r3Summary();
  if (r3.offlinePending > 0) list.push({ icon: 'wifiOff', tint: 'tint-amber', title: `${r3.driver} · ${r3.name}: ${r3.offlinePending} registro${r3.offlinePending > 1 ? 's' : ''} sin sincronizar`, sub: 'El celular está sin señal. Cuando vuelva la conexión se suben solos.', action: "setPanel('rutas')" });
  return list;
}

function renderTablero() {
  const routes = allRoutes();
  const active = routes.filter(r => r.status === 'en_curso').length;
  const toVal = routes.filter(r => r.status === 'cerrada').length;
  const valid = routes.filter(r => r.status === 'validada').length;
  const obs = routes.filter(r => r.status === 'observada').length;
  const totalARendir = routes.reduce((a, r) => a + r.aRendir, 0);
  const totalRendido = routes.reduce((a, r) => a + (r.rendido || 0), 0);
  const closed = routes.filter(r => r.rendido !== null);
  const netDiff = closed.reduce((a, r) => a + r.diff, 0);
  const diffCount = closed.filter(r => r.diff !== 0).length;
  const fuelToday = state.fuelLoads.filter(f => isToday(f.date));
  const fuelTotal = fuelToday.reduce((a, f) => a + f.amount, 0);
  const fuelGal = fuelToday.reduce((a, f) => a + f.gallons, 0);
  const pendFuel = fuelToday.filter(f => f.status === 'pendiente').length;
  const totalStops = routes.reduce((a, r) => a + r.total, 0);
  const totalDel = routes.reduce((a, r) => a + r.delivered, 0);
  const docAl = state.docs.filter(d => daysLeft(d.expiry) <= 30);
  const expired = docAl.filter(d => daysLeft(d.expiry) < 0).length;
  const soon = docAl.length - expired;
  const alerts = dashboardAlerts();

  const kpis = `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><div class="k-lab">Rutas del día</div><div class="k-ic tint-blue">${I('route', 16)}</div></div><div class="k-val">${routes.length}</div><div class="k-sub">${active} en curso · ${toVal} por validar · ${valid} validadas${obs ? ` · ${obs} observadas` : ''}</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Efectivo a rendir</div><div class="k-ic tint-amber">${I('cash', 16)}</div></div><div class="k-val sm">${fmt(totalARendir)}</div><div class="k-sub">Rendido hasta ahora: ${fmt(totalRendido)}</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Descuadre neto</div><div class="k-ic ${netDiff < 0 ? 'tint-red' : 'tint-green'}">${I(netDiff < 0 ? 'alert' : 'check', 16)}</div></div><div class="k-val ${netDiff < 0 ? 'red-t' : 'green-t'}">${netDiff === 0 ? fmt(0) : signed(netDiff)}</div><div class="k-sub">${diffCount ? `${diffCount} ruta${diffCount > 1 ? 's' : ''} cerrada${diffCount > 1 ? 's' : ''} con diferencia` : 'Sin diferencias en cierres'}</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Combustible del día</div><div class="k-ic tint-violet">${I('fuel', 16)}</div></div><div class="k-val sm">${fmt(fuelTotal)}</div><div class="k-sub">${fmtGal(fuelGal)} gal · ${pendFuel} por validar</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Paradas entregadas</div><div class="k-ic tint-green">${I('package', 16)}</div></div><div class="k-val">${totalDel}<span style="font-size:14px;color:var(--muted);font-weight:700"> / ${totalStops}</span></div><div class="k-sub">${Math.round(totalDel / totalStops * 100)} % de las paradas del día</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Documentos por atender</div><div class="k-ic ${expired ? 'tint-red' : 'tint-amber'}">${I('file', 16)}</div></div><div class="k-val">${docAl.length}</div><div class="k-sub">${expired} vencido${expired === 1 ? '' : 's'} · ${soon} por vencer</div></div>
    </div>`;

  const rows = routes.map(r => `<tr class="clickable" onclick="openRoute('${r.id}')">
      <td><div class="t-main">${r.name}</div><div class="t-sub" style="max-width:170px;overflow:hidden;text-overflow:ellipsis" title="${esc(r.zone)}">${r.zone}</div></td>
      <td><div class="t-main" style="font-weight:600">${r.driver}</div><div class="t-sub"><span class="plate" style="font-size:10px;padding:0 4px">${r.vehicle}</span></div></td>
      <td><div class="t-main" style="font-weight:600">${r.delivered}/${r.total}</div><div class="progress" style="height:5px;width:56px;margin-top:4px"><i style="width:${Math.round(r.delivered / r.total * 100)}%"></i></div></td>
      <td>${pillStatus(r.status)}</td>
      <td class="num"><div class="t-main">${fmt(r.aRendir)}</div><div class="t-sub">${r.rendido === null ? 'parcial' : 'Rendido ' + fmt(r.rendido)}</div></td>
      <td class="num">${diffCell(r)}</td>
      <td class="right" style="color:#94a3b8;padding-left:0">${I('chevronRight', 16)}</td>
    </tr>`).join('');

  const alertHTML = alerts.length ? alerts.map(a => `<button class="alert-item" onclick="${a.action}"><span class="ai ${a.tint}">${I(a.icon, 15)}</span><span class="grow"><b>${esc(a.title)}</b><span>${esc(a.sub)}</span></span><span class="go">${I('chevronRight', 15)}</span></button>`).join('')
    : `<div class="empty">Sin alertas pendientes. Todo al día.</div>`;

  return `${pHead('Tablero del día', 'Resumen de rutas, caja, combustible y flota')}
    ${kpis}
    <div class="pcard-w" style="margin-bottom:14px">
      <div class="pcard-h"><div><h3>Rutas de hoy</h3><div class="sub">Clic en una ruta para ver el detalle y validar el cierre</div></div><span class="pill ${toVal ? 'amber' : 'green'}">${toVal ? `${toVal} por validar` : 'Todo validado'}</span></div>
      <div class="tbl-wrap"><table class="tbl compact">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th>Avance</th><th>Estado</th><th class="num">A rendir</th><th class="num">Diferencia</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </div>
    <div class="pcard-w">
      <div class="pcard-h"><div><h3>Alertas y pendientes</h3><div class="sub">${alerts.length} punto${alerts.length === 1 ? '' : 's'} para revisar · clic para ir al detalle</div></div>${alerts.length ? `<span class="pill amber">${alerts.length}</span>` : ''}</div>
      <div class="alert-grid">${alertHTML}</div>
    </div>`;
}

/* ---------------- Rutas ---------------- */
function renderRutas() {
  const all = allRoutes();
  const filters = [['todas', 'Todas'], ['en_curso', 'En curso'], ['cerrada', 'Por validar'], ['validada', 'Validadas'], ['observada', 'Observadas']];
  const rows = all.filter(r => ui.routeFilter === 'todas' || r.status === ui.routeFilter).map(r => `<tr class="clickable" onclick="openRoute('${r.id}')">
      <td><div class="t-main">${r.name}</div><div class="t-sub">${r.zone}</div></td>
      <td><div class="t-main" style="font-weight:600">${r.driver}</div><div class="t-sub"><span class="plate" style="font-size:10px;padding:0 4px">${r.vehicle}</span></div></td>
      <td><div class="t-main" style="font-weight:600">${r.delivered}/${r.total}</div><div class="t-sub">${r.noEnt} no entregada${r.noEnt === 1 ? '' : 's'}</div></td>
      <td class="num">${r.evid}</td>
      <td class="num">${r.km === null ? '<span class="muted">—</span>' : fmtNum(r.km) + ' km'}</td>
      <td>${pillStatus(r.status)}</td>
      <td class="num">${fmt(r.aRendir)}</td>
      <td class="num">${r.rendido === null ? '<span class="muted">—</span>' : fmt(r.rendido)}</td>
      <td class="num">${diffCell(r)}</td>
      <td class="right" style="color:#94a3b8">${I('chevronRight', 16)}</td>
    </tr>`).join('');
  return `${pHead('Rutas', 'Seguimiento de las rutas del día, evidencias y cierres')}
    <div class="pcard-w">
      <div class="pcard-h"><div class="row wrap">${filters.map(f => `<button class="fchip ${ui.routeFilter === f[0] ? 'active' : ''}" onclick="setRouteFilter('${f[0]}')">${f[1]} (${f[0] === 'todas' ? all.length : all.filter(r => r.status === f[0]).length})</button>`).join('')}</div><button class="btn ghost sm" onclick="exportRoutesCSV()">${I('file', 14)} Exportar rutas (CSV)</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th>Paradas</th><th class="num">Evidencias</th><th class="num">Km</th><th>Estado</th><th class="num">A rendir</th><th class="num">Rendido</th><th class="num">Diferencia</th><th></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="10"><div class="empty">No hay rutas en este estado.</div></td></tr>`}</tbody>
      </table></div>
    </div>`;
}

/* ---------------- Combustible ---------------- */
function fuelRowHTML(f, showDate) {
  const st = FUEL_STATUS[f.status];
  const alertTxt = f.alerts && f.alerts.length ? ` · <span class="amber-t fw">${I('alert', 10)} ${f.alerts.length} alerta${f.alerts.length > 1 ? 's' : ''}</span>` : '';
  const dateCell = showDate ? `<td><div class="t-main" style="font-weight:600">${f.time}</div></td>` : `<td><div class="t-main" style="font-weight:600">${dateLabel(f.date)}</div><div class="t-sub">${f.time}</div></td>`;
  return `<tr class="clickable" onclick="openFuelModal('${f.id}')">
    ${dateCell}
    <td><div class="t-main" style="font-weight:600">${f.conductor}</div></td>
    <td><span class="plate">${f.vehicle}</span></td>
    <td><div class="t-main" style="font-weight:600">${esc(f.station)}</div><div class="t-sub">${esc(f.place || '')}${alertTxt}</div></td>
    <td class="num">${fmtGal(f.gallons)}</td>
    <td class="num">${fmt(f.amount)}</td>
    <td class="num">${fmtNum(f.odo)}</td>
    <td class="num">${f.kmPerGal ? fmtNum(f.kmPerGal, 1) + ' km/gal' : '<span class="muted">—</span>'}</td>
    <td><div class="t-main" style="font-weight:600">${METHOD_SHORT[f.method]}</div>${f.method === 'plata_propia' ? `<div class="t-sub ${f.reembolso === 'pendiente' ? 'amber-t fw' : ''}">${f.reembolso === 'pendiente' ? 'Reembolso pendiente' : 'Reembolsado'}</div>` : ''}</td>
    <td><span class="pill ${st.pill}">${st.label}</span>${f.synced === false ? '<div class="t-sub amber-t fw">Sin sincronizar</div>' : ''}</td>
    <td class="right" style="color:#94a3b8">${I('chevronRight', 16)}</td>
  </tr>`;
}
function renderCombustible() {
  const today = state.fuelLoads.filter(f => isToday(f.date));
  const prev = state.fuelLoads.filter(f => !isToday(f.date)).sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  const total = today.reduce((a, f) => a + f.amount, 0), gal = today.reduce((a, f) => a + f.gallons, 0);
  const pend = today.filter(f => f.status === 'pendiente').length;
  const withAlerts = state.fuelLoads.filter(f => f.status === 'pendiente' && f.alerts && f.alerts.length).length;
  const kpis = `<div class="kpis">
    <div class="kpi"><div class="k-top"><div class="k-lab">Gasto de hoy</div><div class="k-ic tint-violet">${I('fuel', 16)}</div></div><div class="k-val sm">${fmt(total)}</div><div class="k-sub">${fmtGal(gal)} galones · ${today.length} carga${today.length === 1 ? '' : 's'}</div></div>
    <div class="kpi"><div class="k-top"><div class="k-lab">Pendientes de validar</div><div class="k-ic tint-amber">${I('clock', 16)}</div></div><div class="k-val">${pend}</div><div class="k-sub">${withAlerts} con alertas automáticas</div></div>
    <div class="kpi"><div class="k-top"><div class="k-lab">Reembolsos pendientes</div><div class="k-ic tint-blue">${I('cash', 16)}</div></div><div class="k-val sm">${fmt(today.filter(f => f.method === 'plata_propia' && f.reembolso === 'pendiente').reduce((a, f) => a + f.amount, 0))}</div><div class="k-sub">Cargas pagadas por conductores</div></div>
    <div class="kpi"><div class="k-top"><div class="k-lab">Rendimiento promedio</div><div class="k-ic tint-green">${I('chart', 16)}</div></div><div class="k-val">${fmtNum(state.vehicles.reduce((a, v) => a + v.kmPerGal, 0) / state.vehicles.length, 1)} <span style="font-size:12px;color:var(--muted)">km/gal</span></div><div class="k-sub">Flota de vans · referencia 26–46</div></div>
  </div>`;
  const head = `<thead><tr><th>Hora</th><th>Conductor</th><th>Placa</th><th>Estación</th><th class="num">Galones</th><th class="num">Monto</th><th class="num">Odómetro</th><th class="num">Rendim.</th><th>Medio de pago</th><th>Validación</th><th></th></tr></thead>`;
  const headPrev = `<thead><tr><th>Fecha</th><th>Conductor</th><th>Placa</th><th>Estación</th><th class="num">Galones</th><th class="num">Monto</th><th class="num">Odómetro</th><th class="num">Rendim.</th><th>Medio de pago</th><th>Validación</th><th></th></tr></thead>`;
  return `${pHead('Combustible', 'Cargas reportadas por los conductores · clic en una fila para ver el ticket')}
    ${kpis}
    <div class="pcard-w" style="margin-bottom:14px">
      <div class="pcard-h"><div><h3>Cargas de hoy</h3><div class="sub">Cada carga llega con foto del ticket, placa y odómetro</div></div>${pend ? `<span class="pill amber">${pend} por validar</span>` : `<span class="pill green">Todas validadas</span>`}</div>
      <div class="tbl-wrap"><table class="tbl">${head}<tbody>${today.map(f => fuelRowHTML(f, true)).join('') || '<tr><td colspan="11"><div class="empty">Todavía no hay cargas hoy.</div></td></tr>'}</tbody></table></div>
    </div>
    <div class="pcard-w">
      <div class="pcard-h"><div><h3>Días anteriores</h3><div class="sub">Historial reciente</div></div></div>
      <div class="tbl-wrap"><table class="tbl">${headPrev}<tbody>${prev.map(f => fuelRowHTML(f, false)).join('') || '<tr><td colspan="11"><div class="empty">Sin registros anteriores.</div></td></tr>'}</tbody></table></div>
    </div>`;
}

/* ---------------- Flota ---------------- */
function renderFlota() {
  const activos = state.vehicles.filter(v => v.status === 'activo').length;
  const taller = state.vehicles.filter(v => v.status === 'en_taller').length;
  const cards = state.vehicles.map(v => {
    const m = v.maintenance;
    const left = m.nextKm - v.odo;
    const pct = Math.max(0, Math.min(100, Math.round((v.odo - m.lastKm) / (m.nextKm - m.lastKm) * 100)));
    const docsAl = docsForVehicle(v.placa).filter(d => daysLeft(d.expiry) <= 30);
    const worst = docsAl[0] ? docInfo(docsAl[0]) : null;
    const progCls = left <= 1000 ? 'red' : left <= 2000 ? '' : 'blue';
    return `<button class="fleet-card" onclick="openVehicle('${v.placa}')">
      <div class="fc-top">
        <div><span class="plate">${v.placa}</span><div class="fc-model">${v.brand} ${v.year}</div><div class="fc-drv">${I('user', 12)} ${v.driver}</div></div>
        <span class="pill ${v.status === 'activo' ? 'green' : 'amber'}">${v.status === 'activo' ? 'Activa' : 'En taller'}</span>
      </div>
      <div class="fc-stats">
        <div><span>Odómetro</span><b>${fmtNum(v.odo)} km</b></div>
        <div><span>Km del mes</span><b>${fmtNum(v.kmMonth)}</b></div>
        <div><span>Rendimiento</span><b>${fmtNum(v.kmPerGal, 1)} km/gal</b></div>
      </div>
      <div>
        <div class="mini-label"><span>${I('wrench', 12)} Próximo service · ${fmtNum(m.nextKm)} km</span><span class="${left <= 1000 ? 'red-t fw' : left <= 2000 ? 'amber-t fw' : ''}">${left > 0 ? `faltan ${fmtNum(left)} km` : 'vencido'}</span></div>
        <div class="progress ${progCls}"><i style="width:${pct}%"></i></div>
      </div>
      <div class="row between"><span class="tiny ${worst ? (worst.pill === 'red' ? 'red-t fw' : 'amber-t fw') : 'muted'}">${worst ? `${I('file', 12)} ${worst.short === 'Por vencer' ? 'Doc. por vencer' : worst.short === 'Vencido' ? 'Documento vencido' : 'Vence hoy'} (${docsAl[0].type})` : `${I('shield', 12)} Documentos al día`}</span><span class="tiny fw" style="color:var(--navy3)">Ver detalle →</span></div>
    </button>`;
  }).join('');
  return `${pHead('Flota', `${state.vehicles.length} vans propias · ${activos} activas · ${taller} en taller`)}
    <div class="kpis">
      <div class="kpi"><div class="k-top"><div class="k-lab">Vehículos activos</div><div class="k-ic tint-green">${I('truck', 16)}</div></div><div class="k-val">${activos}<span style="font-size:14px;color:var(--muted)"> / ${state.vehicles.length}</span></div><div class="k-sub">${taller} en taller (no asignable)</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Km recorridos del mes</div><div class="k-ic tint-blue">${I('route', 16)}</div></div><div class="k-val sm">${fmtNum(state.vehicles.reduce((a, v) => a + v.kmMonth, 0))} km</div><div class="k-sub">Flota completa</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Rendimiento promedio</div><div class="k-ic tint-violet">${I('fuel', 16)}</div></div><div class="k-val">${fmtNum(state.vehicles.reduce((a, v) => a + v.kmPerGal, 0) / state.vehicles.length, 1)} <span style="font-size:12px;color:var(--muted)">km/gal</span></div><div class="k-sub">Combustible · último mes</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Mantenimientos próximos</div><div class="k-ic tint-amber">${I('wrench', 16)}</div></div><div class="k-val">${state.vehicles.filter(v => v.status === 'activo' && v.maintenance.nextKm - v.odo <= 2000).length}</div><div class="k-sub">Vans con service a menos de 2.000 km</div></div>
    </div>
    <div class="fleet-grid">${cards}</div>`;
}

/* ---------------- Documentos ---------------- */
function renderDocumentos() {
  const docs = docsSorted();
  const expired = docs.filter(d => daysLeft(d.expiry) < 0).length;
  const soon = docs.filter(d => daysLeft(d.expiry) >= 0 && daysLeft(d.expiry) <= 30).length;
  const ok = docs.length - expired - soon;
  const rows = docs.map(d => {
    const info = docInfo(d);
    return `<tr>
      <td><span class="plate">${d.vehicle}</span><div class="t-sub" style="margin-top:3px">${getVehicle(d.vehicle) ? getVehicle(d.vehicle).brand : ''}</div></td>
      <td><div class="t-main">${d.type}</div><div class="t-sub">${d.entity}</div></td>
      <td>${dateLabel(d.expiry)}</td>
      <td class="num">${info.d < 0 ? `<span class="red-t fw">${info.d} d</span>` : info.d === 0 ? '<span class="red-t fw">hoy</span>' : `${info.d} d`}</td>
      <td><span class="pill ${info.pill}">${info.label}</span></td>
    </tr>`;
  }).join('');
  return `${pHead('Documentos', 'SOAT, tecnomecánica, pólizas e impuestos · alertas a 30, 15 y 7 días')}
    <div class="kpis">
      <div class="kpi"><div class="k-top"><div class="k-lab">Documentos cargados</div><div class="k-ic tint-gray">${I('file', 16)}</div></div><div class="k-val">${docs.length}</div><div class="k-sub">${state.vehicles.length} vehículos</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Vencidos</div><div class="k-ic tint-red">${I('alert', 16)}</div></div><div class="k-val red-t">${expired}</div><div class="k-sub">Requieren gestión inmediata</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Por vencer (30 días)</div><div class="k-ic tint-amber">${I('clock', 16)}</div></div><div class="k-val amber-t">${soon}</div><div class="k-sub">Aviso al dueño y al conductor</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Vigentes</div><div class="k-ic tint-green">${I('shield', 16)}</div></div><div class="k-val green-t">${ok}</div><div class="k-sub">Sin acción requerida</div></div>
    </div>
    <div class="pcard-w">
      <div class="pcard-h"><div><h3>Vencimientos</h3><div class="sub">Ordenados del más urgente al más lejano</div></div></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Vehículo</th><th>Documento / entidad</th><th>Vencimiento</th><th class="num">Días</th><th>Estado</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </div>`;
}

/* ---------------- Novedades ---------------- */
function renderNovedades() {
  const list = state.novelties.slice().sort((a, b) => b.date.localeCompare(a.date));
  const activas = state.novelties.filter(n => n.status !== 'resuelta').length;
  const costoTotal = state.novelties.reduce((a, n) => a + (n.cost || 0), 0);
  const cards = list.map(n => {
    const vt = NOV_TYPES[n.type], st = NOV_STATES[n.status];
    let actions = '';
    if (n.status === 'reportada') actions = `<button class="btn soft sm" onclick="setNoveltyStatus('${n.id}','en_reparacion')">${I('wrench', 14)} Pasar a reparación</button><button class="btn green sm" onclick="setNoveltyStatus('${n.id}','resuelta')">${I('check', 14)} Resolver</button>`;
    else if (n.status === 'en_reparacion') actions = `<button class="btn green sm" onclick="setNoveltyStatus('${n.id}','resuelta')">${I('check', 14)} Marcar resuelta</button>`;
    return `<div class="nov-card">
      <div class="row between">
        <div class="row wrap"><span class="pill gray">${I(vt.icon, 12)} ${vt.label}</span><span class="plate">${n.vehicle}</span>${n.synced === false ? '<span class="pill amber">Sin sincronizar</span>' : ''}</div>
        <span class="pill ${st.pill}">${st.label}</span>
      </div>
      <div class="nov-desc">${esc(n.desc)}</div>
      <div class="tiny muted">${esc(n.driver)} · ${dateLabel(n.date)} (${daysAgoLabel(n.date)}) · Costo est.: <b>${n.cost ? fmt(n.cost) : 'por definir'}</b></div>
      ${n.resolution ? `<div class="alert-box green">${I('check', 15)}<div><b>Resolución:</b> ${esc(n.resolution)}</div></div>` : ''}
      <div class="row wrap" style="margin-top:2px">${actions}<button class="btn ghost sm" onclick="openVehicle('${n.vehicle}')">${I('truck', 14)} Ver van</button></div>
    </div>`;
  }).join('');
  return `${pHead('Novedades de la flota', 'Reportes de conductores, daños, multas y reparaciones')}
    <div class="kpis">
      <div class="kpi"><div class="k-top"><div class="k-lab">Novedades activas</div><div class="k-ic tint-amber">${I('alert', 16)}</div></div><div class="k-val">${activas}</div><div class="k-sub">Reportadas o en reparación</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">En taller</div><div class="k-ic tint-blue">${I('wrench', 16)}</div></div><div class="k-val">${state.vehicles.filter(v => v.status === 'en_taller').length}</div><div class="k-sub">Van fuera de servicio</div></div>
      <div class="kpi"><div class="k-top"><div class="k-lab">Costo estimado acumulado</div><div class="k-ic tint-red">${I('cash', 16)}</div></div><div class="k-val sm">${fmt(costoTotal)}</div><div class="k-sub">Incluye novedades resueltas</div></div>
    </div>
    <div class="two-col">${cards}</div>`;
}

/* ---------------- Reportes ---------------- */
function renderReportes() {
  const vs = state.vehicles.slice().sort((a, b) => b.kmPerGal - a.kmPerGal);
  const maxK = Math.ceil(Math.max(...vs.map(v => v.kmPerGal)) / 5) * 5;
  const bars = vs.map(v => `<div class="bar-row"><div class="bl">${v.placa}</div><div class="btrack"><i style="width:${Math.round(v.kmPerGal / maxK * 100)}%"></i></div><div class="bv">${fmtNum(v.kmPerGal, 1)} km/gal</div></div>`).join('');
  const desc = [
    ['Andrés Gómez', 22, 2, -27500], ['Carlos Restrepo', 21, 0, 0], ['Marta Ospina', 23, 1, -4200], ['Luis Herrera', 20, 3, -18900], ['Jhon Jairo', 18, 1, 3200]
  ];
  const descRows = desc.map(d => `<tr><td class="t-main" style="font-weight:600">${d[0]}</td><td class="num">${d[1]}</td><td class="num">${d[2]}</td><td class="num">${d[3] === 0 ? `<span class="zero">${fmt(0)}</span>` : `<span class="${d[3] < 0 ? 'neg' : 'pos'}">${signed(d[3])}</span>`}</td></tr>`).join('');
  const costRows = state.vehicles.map(v => {
    const perKm = FUEL_REF_PRICE / v.kmPerGal;
    return `<tr><td><span class="plate">${v.placa}</span> <span class="small muted" style="margin-left:6px">${v.brand}</span></td><td class="num">${fmtNum(v.kmMonth)}</td><td class="num">${fmtNum(v.kmPerGal, 1)}</td><td class="num">${fmt(perKm)}</td><td class="num fw">${fmt(v.kmMonth * perKm)}</td></tr>`;
  }).join('');
  return `${pHead('Reportes', 'Indicadores para decidir · datos de ejemplo donde corresponde', `<button class="btn ghost sm" onclick="exportRoutesCSV()">${I('file', 14)} Exportar rutas (CSV)</button>`)}
    <div class="two-col" style="margin-bottom:14px">
      <div class="pcard-w">
        <div class="pcard-h"><div><h3>Consumo por vehículo</h3><div class="sub">Kilómetros por galón · promedio reciente</div></div><span class="pill gray">km/gal</span></div>
        ${bars}
        <div class="tiny muted" style="margin-top:8px">Rango habitual para estas vans: 26–46 km/gal. Una caída sostenida sugiere mantenimiento o fuga.</div>
      </div>
      <div class="pcard-w">
        <div class="pcard-h"><div><h3>Descuadres por conductor</h3><div class="sub">Últimos 30 días · ejemplo ilustrativo</div></div></div>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Conductor</th><th class="num">Rutas</th><th class="num">Con diferencia</th><th class="num">Neto</th></tr></thead>
          <tbody>${descRows}</tbody>
        </table></div>
        <div class="tiny muted" style="margin-top:8px">Sirve para conversar con cada conductor con datos, no con percepciones. Un cuadre negativo recurrente es una señal de alerta.</div>
      </div>
    </div>
    <div class="pcard-w">
      <div class="pcard-h"><div><h3>Kilometraje y costo de combustible del mes</h3><div class="sub">Estimado con precio de referencia de ${fmt(FUEL_REF_PRICE)}/gal</div></div></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Vehículo</th><th class="num">Km del mes</th><th class="num">Rendimiento</th><th class="num">Costo por km</th><th class="num">Costo combustible del mes</th></tr></thead>
        <tbody>${costRows}</tbody>
      </table></div>
    </div>`;
}
