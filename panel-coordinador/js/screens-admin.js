/* ================= WJ Logistic · Mockup Panel — clientes, reportes y configuración ================= */

const ZONE_COLORS = { Norte: 'blue', Occidente: 'violet', Oriente: 'amber', Sur: 'green' };

/* ================= CLIENTES ================= */
function renderClientes() {
  const zone = state.ui.clientZone;
  const clients = state.clients.slice().sort((a, b) => a.zone.localeCompare(b.zone) || a.name.localeCompare(b.name));
  const byZone = z => clients.filter(c => c.zone === z).length;
  const conIndicaciones = clients.filter(c => c.notes && c.notes.trim()).length;

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Clientes', icon: 'store', tint: 'tint-blue', val: clients.length, sub: 'Directorio del piloto' })}
    ${kpi({ lab: 'Zona Norte', icon: 'pin', tint: 'tint-blue', val: byZone('Norte'), sub: `Occidente ${byZone('Occidente')} · Oriente ${byZone('Oriente')} · Sur ${byZone('Sur')}` })}
    ${kpi({ lab: 'Con indicaciones', icon: 'note', tint: 'tint-violet', val: conIndicaciones, sub: 'Notas de entrega o cobro para el conductor' })}
    ${kpi({ lab: 'Ciudades', icon: 'map', tint: 'tint-green', val: new Set(clients.map(c => c.city)).size, sub: 'Municipios del Valle de Aburrá y Oriente' })}
  </div>`;

  const zoneChips = `<div class="row wrap gap8" id="client-zone-chips">${['todas'].concat(ZONES).map(z => `<button type="button" class="fchip${zone === z ? ' active' : ''}" data-zone="${z}" onclick="setClientZone('${z}')">${z === 'todas' ? 'Todas' : z} (${z === 'todas' ? clients.length : byZone(z)})</button>`).join('')}</div>`;

  const rows = clients.map(c => {
    const initials = c.name.replace(/^(Tienda|Supermercado|Minimercado|Autoservicio|Panadería|Distribuidora|Frutería|Tiendita)\s+/i, '').slice(0, 2).toUpperCase();
    const hay = `${c.name} ${c.address} ${c.city} ${c.contact || ''} ${c.phone || ''}`.toLowerCase();
    return `<tr class="clickable client-row" data-zone="${c.zone}" data-search="${esc(hay)}" onclick="openClient('${c.id}')">
      <td><div class="client-cell"><span class="avatar soft">${esc(initials)}</span><div><div class="t-main t-name">${esc(c.name)}</div><div class="t-sub">${esc(c.contact || 'Sin contacto')} · ${esc(c.phone || 'sin teléfono')}</div></div></div></td>
      <td><span class="pill ${ZONE_COLORS[c.zone] || 'gray'}">${esc(c.zone)}</span></td>
      <td><div class="t-main">${esc(c.address)}</div><div class="t-sub">${esc(c.city)}</div></td>
      <td>${c.notes ? `<span class="note-cell">${esc(c.notes)}</span>` : '<span class="muted">—</span>'}</td>
      <td class="chev"><span class="chev-ic">${I('chevronRight', 16)}</span></td>
    </tr>`;
  }).join('');

  return `${pHead('Clientes', 'Directorio de tiendas y autoservicios que atiende la operación', `<button class="btn primary sm" onclick="openClientModal(null)">${I('plus', 15)} Nuevo cliente</button>`)}
    ${kpis}
    <div class="pcard">
      <div class="pcard-h">
        <div class="client-tools">
          ${zoneChips}
          <label class="search-box">${I('search', 15)}<input id="client-search" type="search" placeholder="Buscar por nombre, dirección o contacto…" autocomplete="off" oninput="applyClientFilter()" aria-label="Buscar clientes"></label>
        </div>
        <span class="pill gray" id="client-count">${plural(clients.length, 'cliente', 'clientes')}</span>
      </div>
      <div class="tbl-wrap"><table class="tbl tbl-clients">
        <thead><tr><th>Cliente</th><th>Zona</th><th>Dirección</th><th>Indicaciones para la entrega</th><th></th></tr></thead>
        <tbody id="client-rows">${rows}<tr id="client-empty" style="display:none"><td colspan="5"><div class="empty">Ningún cliente coincide con la búsqueda.</div></td></tr></tbody>
      </table></div>
    </div>
    <div class="hint-box">${I('info', 14)} <span>Los clientes se crean y editan aquí; en el piloto la integración con el sistema de pedidos solo trae <b>clientes y pedidos</b>. Las indicaciones que escribas se muestran al conductor en el detalle de la parada.</span></div>`;
}

function renderCliente(view) {
  const id = view.replace(/^cliente-/, '');
  const c = getClient(id);
  if (!c) return `${backLink('Clientes', 'clientes')}${pHead('Cliente no encontrado', 'El cliente solicitado no existe')}<div class="pcard"><div class="empty">Vuelve a <button class="link-inline" onclick="go('clientes')">Clientes</button>.</div></div>`;
  const initials = c.name.replace(/^(Tienda|Supermercado|Minimercado|Autoservicio|Panadería|Distribuidora|Frutería|Tiendita)\s+/i, '').slice(0, 2).toUpperCase();
  const hits = [];
  state.routes.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(r => {
    (r.stops || []).forEach(s => {
      if (s.clientId === c.id || (s.client === c.name && s.clientId === null)) hits.push({ r, s });
    });
  });
  const totalEsperado = hits.reduce((a, h) => a + (h.s.expected || 0), 0);
  const totalCobrado = hits.reduce((a, h) => a + (h.s.collected || 0), 0);

  const hitRows = hits.length ? hits.map(({ r, s }) => `<tr>
      <td><div class="t-main">${esc(r.name)}</div><div class="t-sub">${r.id} · ${relDay(r.date)} · ${esc(getDriver(r.driverId).short)}</div></td>
      <td class="num"><div class="t-main">${money(s.expected)}</div><div class="t-sub">${methodLabel(s.method)}</div></td>
      <td class="num">${s.status === 'entregada' ? `<div class="t-main">${money(s.collected)}</div>` : '<span class="muted">—</span>'}</td>
      <td>${s.status === 'entregada' ? pill('Entregada', 'green') : s.status === 'no_entregada' ? pill('No entregada', 'red') : pill('Pendiente', 'gray')}</td>
    </tr>`).join('') : emptyRow(4, 'Sin paradas en las rutas de ejemplo (25 y 26 de diciembre).');

  return `${backLink('Clientes', 'clientes')}
    <div class="phead">
      <div class="phead-main">
        <div class="phead-title-row"><span class="avatar soft xl">${esc(initials)}</span><h1 class="p-title">${esc(c.name)}</h1><span class="pill ${ZONE_COLORS[c.zone] || 'gray'}">${I('pin', 12)} ${esc(c.zone)}</span></div>
        <div class="p-sub">${esc(c.city)} · ${esc(c.contact || 'Sin contacto')} · ${esc(c.phone || 'Sin teléfono')}</div>
      </div>
      <div class="phead-actions"><button class="btn soft sm" onclick="openClientModal('${c.id}')">${I('edit', 14)} Editar cliente</button></div>
    </div>
    <div class="grid-route">
      <div class="col-main">
        <div class="pcard">
          <div class="pcard-h"><div><h3>Datos del cliente</h3><div class="sub">Lo que ve el conductor en el detalle de la parada</div></div></div>
          <div class="kv-list two">
            <div><span>Contacto</span><b>${esc(c.contact || 'Sin contacto')}</b></div>
            <div><span>Teléfono</span><b>${esc(c.phone || 'Sin teléfono')}</b></div>
            <div><span>Dirección</span><b>${esc(c.address)}</b></div>
            <div><span>Municipio</span><b>${esc(c.city)}</b></div>
            <div><span>Zona</span><b>${esc(c.zone)}</b></div>
            <div><span>Código</span><b>${esc(c.id)}</b></div>
          </div>
          <div class="client-note${c.notes ? '' : ' empty-note'}">${I('note', 14)}<div><b>Indicaciones para la entrega</b><span>${c.notes ? esc(c.notes) : 'Sin indicaciones. Agrega notas de cobro, horario o contacto en «Editar cliente».'}</span></div></div>
        </div>
        <div class="pcard">
          <div class="pcard-h"><div><h3>Paradas de este cliente</h3><div class="sub">${hits.length ? `${plural(hits.length, 'parada', 'paradas')} en las rutas de ejemplo` : 'Rutas del 25 y 26 de diciembre'}</div></div>${hits.length ? pill(`${money(totalCobrado)} cobrado de ${money(totalEsperado)}`, 'gray', 'cash') : ''}</div>
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Ruta</th><th class="num">Esperado</th><th class="num">Cobrado</th><th>Estado</th></tr></thead>
            <tbody>${hitRows}</tbody>
          </table></div>
        </div>
      </div>
      <div class="col-side">
        <div class="pcard">
          <div class="pcard-h"><h3>Resumen del piloto</h3></div>
          <div class="kv-list">
            <div><span>Paradas registradas</span><b>${hits.length}</b></div>
            <div><span>Valor esperado</span><b>${money(totalEsperado)}</b></div>
            <div><span>Cobrado</span><b>${money(totalCobrado)}</b></div>
            <div><span>Zona</span><b>${esc(c.zone)}</b></div>
          </div>
          <div class="hint">${I('info', 13)} En el piloto la integración con pedidos solo cubre <b>clientes y pedidos</b>. Cuando se conecte, aquí aparecerán los pedidos del cliente y se podrán armar rutas con ellos.</div>
        </div>
      </div>
    </div>`;
}

/* ================= REPORTES ================= */
function reportData(period) {
  let routes, fuel, expenses, rbs, dates;
  if (period === 'hoy') { dates = [TODAY_ISO]; }
  else if (period === 'ayer') { dates = [YDAY_ISO]; }
  else { dates = null; }
  routes = state.routes.filter(r => !dates || dates.indexOf(r.date) >= 0);
  fuel = state.fuelLoads.filter(f => !dates || dates.indexOf(f.date) >= 0);
  expenses = state.expenses.filter(e => !dates || dates.indexOf(e.date) >= 0);
  rbs = state.reimbursements.filter(r => !dates || dates.indexOf(r.date) >= 0);
  const sums = routes.map(r => ({ r, s: routeSummary(r) }));
  const closed = sums.filter(x => x.s.closed);
  const proc = closed.filter(x => x.s.recibido !== null);
  const delivered = sums.reduce((a, x) => a + x.s.delivered, 0);
  const totalStops = sums.reduce((a, x) => a + x.s.total, 0);
  const noEnt = sums.reduce((a, x) => a + x.s.noEnt, 0);
  const cash = sums.reduce((a, x) => a + x.s.cash, 0);
  const transfers = sums.reduce((a, x) => a + x.s.transfers, 0);
  const cashFuel = sums.reduce((a, x) => a + x.s.cashFuel, 0);
  const cashOther = sums.reduce((a, x) => a + x.s.cashOther, 0);
  const aRendirLive = sums.reduce((a, x) => a + x.s.aRendir, 0);
  const aRendirClosed = closed.reduce((a, x) => a + x.s.aRendir, 0);
  const recibido = proc.reduce((a, x) => a + x.s.recibido, 0);
  const diff = proc.reduce((a, x) => a + x.s.diffRend, 0);
  const validadas = proc.filter(x => x.r.status === 'validada').length;
  const observadas = proc.filter(x => x.r.status === 'observada').length;
  const fuelAmount = fuel.reduce((a, f) => a + f.amount, 0);
  const fuelGal = fuel.reduce((a, f) => a + f.gallons, 0);
  const fuelCash = fuel.filter(f => f.method === 'efectivo_caja').reduce((a, f) => a + f.amount, 0);
  const fuelOwn = fuel.filter(f => f.method === 'plata_propia').reduce((a, f) => a + f.amount, 0);
  const fuelCard = fuel.filter(f => f.method === 'tarjeta_empresa').reduce((a, f) => a + f.amount, 0);
  const ownExp = expenses.filter(e => e.method === 'plata_propia').reduce((a, e) => a + e.amount, 0);
  const expTotal = expenses.reduce((a, e) => a + e.amount, 0);
  const rbTotal = rbs.reduce((a, r) => a + r.amount, 0);
  const rbPaid = rbs.filter(r => r.status === 'reembolsado').reduce((a, r) => a + r.amount, 0);
  const rbPend = rbs.filter(r => r.status !== 'reembolsado').reduce((a, r) => a + r.amount, 0);
  return { routes, fuel, expenses, rbs, sums, closed, proc, delivered, totalStops, noEnt, cash, transfers, cashFuel, cashOther, aRendirLive, aRendirClosed, recibido, diff, validadas, observadas, fuelAmount, fuelGal, fuelCash, fuelOwn, fuelCard, ownExp, expTotal, rbTotal, rbPaid, rbPend };
}

function renderReportes() {
  const period = state.ui.reportPeriod;
  const d = reportData(period);
  const labels = { ayer: 'Viernes 25 de diciembre', hoy: 'Sábado 26 de diciembre (en curso)', mes: 'Diciembre de 2026 (25 y 26 dic de ejemplo)' };
  const pct = d.totalStops ? Math.round(d.delivered / d.totalStops * 100) : 0;

  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Rutas del periodo', icon: 'route', tint: 'tint-blue', val: d.routes.length, sub: `${d.closed.length} cerradas · ${d.routes.length - d.closed.length} en curso o planificadas` })}
    ${kpi({ lab: 'Entregas', icon: 'check', tint: 'tint-blue', val: `${d.delivered}<span class="k-of"> / ${d.totalStops}</span>`, sub: `${pct} % de avance${d.noEnt ? ` · ${plural(d.noEnt, 'no entregada', 'no entregadas')}` : ''}` })}
    ${kpi({ lab: 'Recaudado en efectivo', icon: 'cash', tint: 'tint-green', sm: true, val: money(d.cash), sub: `Transferencias aparte: ${money(d.transfers)}` })}
    ${kpi({ lab: 'Descuadre de rendiciones', icon: d.diff === 0 ? 'check' : 'alert', tint: d.diff === 0 ? 'tint-green' : 'tint-red', sm: true, val: signed(d.diff), valCls: d.diff === 0 ? 'green-t' : d.diff < 0 ? 'red-t' : 'amber-t', sub: `${plural(d.validadas, 'validada', 'validadas')} · ${plural(d.observadas, 'observada', 'observadas')} · ${d.closed.length - d.proc.length} por rendir` })}
  </div>`;

  const cajaCard = `<div class="pcard">
    <div class="pcard-h"><div><h3>Resumen de caja</h3><div class="sub">${labels[period]}</div></div>${pill('COP', 'gray')}</div>
    <div class="calc">
      <div class="ln"><span>Recaudado en efectivo</span><b>${money(d.cash)}</b></div>
      <div class="ln sub"><span>− Combustible pagado con caja</span><b>− ${money(d.cashFuel)}</b></div>
      <div class="ln sub"><span>− Otros gastos de caja</span><b>− ${money(d.cashOther)}</b></div>
      <div class="ln total"><span>Efectivo a rendir<small>${d.closed.length === d.routes.length ? 'Todas las rutas cerradas' : 'Incluye parcial de rutas en curso'}</small></span><b>${money(d.aRendirLive)}</b></div>
      ${d.closed.length ? `<div class="ln sub"><span>Efectivo recibido en rendiciones <em>${plural(d.proc.length, 'ruta procesada', 'rutas procesadas')}</em></span><b>${money(d.recibido)}</b></div>
      <div class="ln"><span>Descuadre oficial <em>recibido − a rendir de rutas cerradas</em></span><b class="${d.diff === 0 ? 'zero' : d.diff < 0 ? 'neg' : 'pos'}">${signed(d.diff)}</b></div>` : ''}
    </div>
    <div class="mini-grid">
      <div class="mini"><span>Transferencias <em>no entran a la caja</em></span><b>${money(d.transfers)}</b></div>
      <div class="mini"><span>Gastos de ruta <em>de caja y plata propia</em></span><b>${money(d.expTotal)}</b></div>
    </div>
  </div>`;

  const fuelCard = `<div class="pcard">
    <div class="pcard-h"><div><h3>Combustible y reembolsos</h3><div class="sub">${plural(d.fuel.length, 'carga', 'cargas')} · ${fmtGal(d.fuelGal)} gal</div></div>${pill(`Prom. ${money(d.fuelGal ? Math.round(d.fuelAmount / d.fuelGal) : 0)}/gal`, 'gray')}</div>
    <div class="calc">
      <div class="ln"><span>Total combustible</span><b>${money(d.fuelAmount)}</b></div>
      <div class="ln sub"><span>Efectivo de caja</span><b>${money(d.fuelCash)}</b></div>
      <div class="ln sub"><span>Plata propia del conductor</span><b>${money(d.fuelOwn)}</b></div>
      <div class="ln sub"><span>Tarjeta empresa</span><b>${money(d.fuelCard)}</b></div>
      <div class="ln total"><span>Reembolsos del periodo<small>Combustible y gastos con plata propia</small></span><b>${money(d.rbTotal)}</b></div>
      <div class="ln sub"><span>Pagados</span><b>${money(d.rbPaid)}</b></div>
      <div class="ln sub"><span>Pendientes o en espera</span><b>${money(d.rbPend)}</b></div>
    </div>
    <div class="mini-grid single"><div class="mini"><span>Gastos pagados con plata propia <em>aparte del combustible</em></span><b>${money(d.ownExp)}</b></div></div>
  </div>`;

  const closedRows = d.closed.slice().sort((a, b) => a.r.id.localeCompare(b.r.id)).map(({ r, s }) => {
    const dif = s.recibido === null ? '<span class="t-sub muted">Por recibir</span>' : s.diffRend === 0 ? `<span class="zero">${money(0)}</span>` : `<span class="${s.diffRend < 0 ? 'neg' : 'pos'}">${signed(s.diffRend)}</span>`;
    return `<tr class="clickable" onclick="go('ruta-${r.id}')">
      <td><div class="t-main">${r.name} <span class="th-light">· ${r.id}</span></div><div class="t-sub">${relDay(r.date)} · ${esc(r.zone)}</div></td>
      <td><div class="t-main t-name">${esc(getDriver(r.driverId).name)}</div><div class="t-sub"><span class="plate">${r.van}</span></div></td>
      <td class="num"><div class="t-main">${money(s.aRendir)}</div><div class="t-sub">declaró ${money(s.declarado)}</div></td>
      <td class="num">${s.recibido === null ? '<span class="muted">—</span>' : `<div class="t-main">${money(s.recibido)}</div>`}</td>
      <td class="num">${dif}</td>
      <td>${statusPill(r.status)}</td>
    </tr>`;
  }).join('');

  const stations = {};
  d.fuel.forEach(f => {
    const s = stations[f.station] || (stations[f.station] = { station: f.station, n: 0, gal: 0, amount: 0 });
    s.n++; s.gal += f.gallons; s.amount += f.amount;
  });
  const stRows = Object.values(stations).sort((a, b) => b.amount - a.amount).map(s => {
    const ppg = s.amount / s.gal;
    const vs = Math.round((ppg / state.cfg.fuelRef - 1) * 100);
    return `<tr>
      <td><div class="t-main">${esc(s.station)}</div></td>
      <td class="num">${s.n}</td>
      <td class="num">${fmtGal(s.gal)}</td>
      <td class="num"><div class="t-main">${money(s.amount)}</div></td>
      <td class="num">${money(Math.round(ppg))}</td>
      <td class="num"><span class="${vs > 0 ? 'amber-t fw' : vs < 0 ? 'green-t fw' : 'muted'}">${vs === 0 ? '= ref.' : vs > 0 ? '+' + vs + ' %' : vs + ' %'}</span></td>
    </tr>`;
  }).join('') || emptyRow(6, 'Sin cargas de combustible en el periodo.');

  const expRows = d.expenses.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map(e => `<tr>
      <td><div class="t-main">${dayTag(e.date, e.time)}</div><div class="t-sub">${e.routeId}</div></td>
      <td><div class="t-main">${esc(getDriver(e.driverId).short)}</div><div class="t-sub"><span class="plate">${e.vehicle}</span></div></td>
      <td><div class="t-main">${esc(e.type)}</div><div class="t-sub">${esc(e.desc)}</div></td>
      <td><span class="method-tag m-${e.method}">${methodLabel(e.method)}</span></td>
      <td class="num"><div class="t-main">${money(e.amount)}</div><div class="t-sub">${e.receipt ? 'con soporte' : 'sin soporte'}</div></td>
    </tr>`).join('') || emptyRow(5, 'Sin gastos de ruta en el periodo.');

  const periodChips = `<div class="row wrap gap8">${chipsHTML([['ayer', 'Ayer · 25 dic', d ? undefined : 0], ['hoy', 'Hoy · 26 dic'], ['mes', 'Diciembre']], period, 'setReportPeriod')}</div>`;

  return `${pHead('Reportes', 'Caja, rendiciones, combustible y gastos por periodo', `<button class="btn ghost sm" onclick="downloadReport('rendiciones')">${I('download', 14)} Rendiciones CSV</button><button class="btn ghost sm" onclick="downloadReport('combustible')">${I('download', 14)} Combustible CSV</button>`)}
    <div class="pcard mb14 report-bar"><div class="pcard-h"><div class="row wrap gap8">${periodChips}</div><span class="t-sub">${labels[period]}</span></div></div>
    ${kpis}
    <div class="grid-2 mb14">${cajaCard}${fuelCard}</div>
    <div class="pcard mb14">
      <div class="pcard-h"><div><h3>Rendiciones por ruta</h3><div class="sub">Solo rutas cerradas del periodo · descuadre oficial = recibido − a rendir</div></div>${pill(`${d.closed.length} cerradas`, 'gray')}</div>
      <div class="tbl-wrap"><table class="tbl tbl-rend">
        <thead><tr><th>Ruta</th><th>Conductor / Van</th><th class="num">A rendir</th><th class="num">Recibido</th><th class="num">Diferencia</th><th>Estado</th></tr></thead>
        <tbody>${closedRows || emptyRow(6, 'No hay rutas cerradas en el periodo. Las rutas en curso aparecen cuando el conductor cierra y declara el efectivo.')}</tbody>
      </table></div>
    </div>
    <div class="grid-2 mb14">
      <div class="pcard">
        <div class="pcard-h"><div><h3>Combustible por estación</h3><div class="sub">Precio por galón vs. referencia (${money(state.cfg.fuelRef)})</div></div></div>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Estación</th><th class="num">Cargas</th><th class="num">Galones</th><th class="num">Valor</th><th class="num">$/gal</th><th class="num">Vs. ref.</th></tr></thead>
          <tbody>${stRows}</tbody>
        </table></div>
      </div>
      <div class="pcard">
        <div class="pcard-h"><div><h3>Reembolsos del periodo</h3><div class="sub">Plata propia de los conductores</div></div>${pill(`${money(d.rbPend)} por pagar`, d.rbPend ? 'amber' : 'green', 'wallet')}</div>
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Concepto</th><th>Conductor</th><th class="num">Monto</th><th>Estado</th></tr></thead>
          <tbody>${d.rbs.length ? d.rbs.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map(r => `<tr>
            <td><div class="t-main">${esc(r.concept)}</div><div class="t-sub">${r.routeId} · ${relDay(r.date)}</div></td>
            <td>${esc(getDriver(r.driverId).short)}</td>
            <td class="num">${money(r.amount)}</td>
            <td><span class="pill ${RB_STATUS[r.status].pill}">${RB_STATUS[r.status].label}</span></td>
          </tr>`).join('') : emptyRow(4, 'Sin reembolsos en el periodo.')}</tbody>
        </table></div>
      </div>
    </div>
    <div class="pcard">
      <div class="pcard-h"><div><h3>Gastos de ruta</h3><div class="sub">Peajes, parqueaderos y otros gastos del periodo</div></div>${pill(money(d.expTotal), 'gray', 'receipt')}</div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Fecha</th><th>Conductor / Van</th><th>Gasto</th><th>Medio</th><th class="num">Monto</th></tr></thead>
        <tbody>${expRows}</tbody>
      </table></div>
    </div>
    <div class="hint-box">${I('info', 14)} <span>Los reportes de ejemplo usan la operación del <b>25 y 26 de diciembre de 2026</b>. El descuadre oficial solo cuenta rutas con efectivo recibido; las diferencias de cierre (aviso del conductor) no son descuadre hasta que registras lo recibido.</span></div>`;
}

/* ================= CONFIGURACIÓN ================= */
function renderConfiguracion() {
  const cfg = state.cfg, co = cfg.company || {};
  const d1 = cfg.docDays[0], d2 = cfg.docDays[1], d3 = cfg.docDays[2];

  const empresa = `<div class="pcard">
    <div class="pcard-h"><div><h3>Datos de la empresa</h3><div class="sub">Aparecen en el panel y en los reportes</div></div><span class="pill gray">${I('store', 12)} Emisor</span></div>
    <div class="cfg-grid">
      <div class="field span2"><label class="field-lab" for="cfg-co-name">Razón social</label><input class="input" id="cfg-co-name" type="text" value="${esc(co.name || '')}"></div>
      <div class="field"><label class="field-lab" for="cfg-co-nit">NIT</label><input class="input" id="cfg-co-nit" type="text" value="${esc(co.nit || '')}"></div>
      <div class="field"><label class="field-lab" for="cfg-co-phone">Teléfono</label><input class="input" id="cfg-co-phone" type="text" value="${esc(co.phone || '')}"></div>
      <div class="field span2"><label class="field-lab" for="cfg-co-address">Dirección de la bodega</label><input class="input" id="cfg-co-address" type="text" value="${esc(co.address || '')}"></div>
    </div>
    <div class="cfg-foot"><span class="field-err" id="cfg-err-empresa"></span><button class="btn primary sm" onclick="saveCfg('empresa')">${I('check', 14)} Guardar datos</button></div>
  </div>`;

  const reglas = `<div class="pcard">
    <div class="pcard-h"><div><h3>Reglas de caja y rendición</h3><div class="sub">Decisiones cerradas el 26/12/2026</div></div></div>
    <div class="rule-list">
      <div class="rule-row"><span class="rule-ic">${I('clock', 15)}</span><div><b>Rendición al día siguiente</b><span>El conductor cierra y declara lo que lleva; tú registras el efectivo recibido y validas u observas al día siguiente. No editable.</span></div><span class="lock-pill">${I('lock', 11)} Fija</span></div>
      <div class="rule-row"><span class="rule-ic">${I('cash', 15)}</span><div><b>Medios de pago: efectivo y transferencia</b><span>Solo esos dos. Sin cuenta corriente ni crédito. No editable.</span></div><span class="lock-pill">${I('lock', 11)} Fija</span></div>
      <div class="rule-row"><span class="rule-ic">${I('camera', 15)}</span><div><b>Evidencias</b><span>Foto opcional; obligatoria si el monto cobrado difiere del esperado. En transferencia, comprobante obligatorio. Sin firma. No editable.</span></div><span class="lock-pill">${I('lock', 11)} Fija</span></div>
    </div>
    <div class="cfg-tol">
      <div class="field"><label class="field-lab" for="cfg-tol">Tolerancia de descuadre <span class="opt">(COP)</span></label><div class="money-input sm"><span>$</span><input id="cfg-tol" inputmode="numeric" autocomplete="off" value="${Number(cfg.tolerance) ? inputNum(cfg.tolerance) : '0'}" oninput="this.value = inputNum(this.value)"></div><div class="field-help">Diferencia máxima entre efectivo recibido y a rendir que se considera cuadre exacto. Por defecto $ 0: cualquier diferencia queda observada.</div></div>
    </div>
    <div class="cfg-foot"><span class="field-err" id="cfg-err-caja"></span><button class="btn primary sm" onclick="saveCfg('caja')">${I('check', 14)} Guardar tolerancia</button></div>
  </div>`;

  const docs = `<div class="pcard">
    <div class="pcard-h"><div><h3>Avisos de documentos</h3><div class="sub">Días antes del vencimiento para el primer aviso, el segundo y el crítico</div></div></div>
    <div class="cfg-row3">
      <div class="field"><label class="field-lab" for="cfg-doc1">Primer aviso</label><div class="unit-input"><input id="cfg-doc1" inputmode="numeric" autocomplete="off" value="${d1}" oninput="this.value = this.value.replace(/\\D/g,'')"><span>días</span></div></div>
      <div class="field"><label class="field-lab" for="cfg-doc2">Segundo aviso</label><div class="unit-input"><input id="cfg-doc2" inputmode="numeric" autocomplete="off" value="${d2}" oninput="this.value = this.value.replace(/\\D/g,'')"><span>días</span></div></div>
      <div class="field"><label class="field-lab" for="cfg-doc3">Aviso crítico</label><div class="unit-input"><input id="cfg-doc3" inputmode="numeric" autocomplete="off" value="${d3}" oninput="this.value = this.value.replace(/\\D/g,'')"><span>días</span></div></div>
    </div>
    <div class="field-help">Deben ir de mayor a menor (ej.: 30 · 15 · 7). El tablero, la app del conductor y la lista de documentos usan estos umbrales.</div>
    <div class="cfg-foot"><span class="field-err" id="cfg-err-docs"></span><button class="btn primary sm" onclick="saveCfg('docs')">${I('check', 14)} Guardar avisos</button></div>
  </div>`;

  const fuel = `<div class="pcard">
    <div class="pcard-h"><div><h3>Precio de referencia del combustible</h3><div class="sub">Base para las alertas de precio por galón</div></div></div>
    <div class="cfg-fuel">
      <div class="field"><label class="field-lab" for="cfg-fuel">Precio de referencia por galón <span class="opt">(COP)</span></label><div class="money-input sm"><span>$</span><input id="cfg-fuel" inputmode="numeric" autocomplete="off" value="${inputNum(cfg.fuelRef)}" oninput="this.value = inputNum(this.value)"></div></div>
      <div class="cfg-fuel-note">${I('info', 14)}<span>Si una carga supera en <b>10 % o más</b> este precio, la app avisa al conductor y la carga llega marcada con alerta al panel.</span></div>
    </div>
    <div class="cfg-foot"><span class="field-err" id="cfg-err-fuel"></span><button class="btn primary sm" onclick="saveCfg('fuel')">${I('check', 14)} Guardar precio</button></div>
  </div>`;

  const userRows = state.users.map(u => `<tr>
      <td><div class="client-cell"><span class="avatar soft">${esc(u.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><div><div class="t-main t-name">${esc(u.name)}${u.id === 'u1' ? ' <span class="th-light">· tú</span>' : ''}</div><div class="t-sub">${esc(u.email)}</div></div></div></td>
      <td><span class="pill ${u.role === 'Administrador' ? 'blue' : 'gray'}">${esc(u.role)}</span></td>
      <td><span class="pill ${u.status === 'activo' ? 'green' : 'gray'}">${u.status === 'activo' ? 'Activo' : 'Invitación enviada'}</span></td>
    </tr>`).join('');

  const usuarios = `<div class="pcard">
    <div class="pcard-h"><div><h3>Usuarios y roles</h3><div class="sub">Quiénes entran al panel del coordinador</div></div><button class="btn soft sm" onclick="openUserModal()">${I('plus', 15)} Invitar usuario</button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th></tr></thead>
      <tbody>${userRows}</tbody>
    </table></div>
    <div class="hint">${I('info', 13)} <b>Administrador:</b> todo el panel, incluida esta configuración. <b>Coordinador:</b> operación, flota, clientes y reportes. <b>Auxiliar de caja:</b> rendiciones, combustible y reembolsos. Los conductores solo usan la app del celular con PIN.</div>
  </div>`;

  const integracion = `<div class="pcard">
    <div class="pcard-h"><div><h3>Integración del piloto</h3><div class="sub">Alcance acordado: solo clientes y pedidos</div></div><span class="pill green">${I('plug', 12)} Piloto</span></div>
    <div class="int-rows">
      <div class="int-row"><span class="int-ic on">${I('store', 16)}</span><div><b>Clientes</b><span>Sincroniza el directorio y sus datos de contacto.</span></div><span class="pill green">${I('check', 12)} Incluido</span></div>
      <div class="int-row"><span class="int-ic on">${I('receipt', 16)}</span><div><b>Pedidos</b><span>Trae los pedidos del día para armar rutas y paradas.</span></div><span class="pill green">${I('check', 12)} Incluido</span></div>
      <div class="int-row muted-row"><span class="int-ic">${I('file', 16)}</span><div><b>Facturación y cartera</b><span>Fuera del piloto: la app no emite facturas ni maneja cuentas por cobrar.</span></div><span class="pill gray">Fuera</span></div>
    </div>
    <div class="hint">${I('info', 13)} En el mockup la integración es ilustrativa: los pedidos aún se cargan a mano al crear una ruta.</div>
  </div>`;

  return `${pHead('Configuración', 'Reglas del negocio, avisos, usuarios e integración del piloto', pill('Solo administradores', 'gray', 'lock'))}
    <div class="grid-2 cfg-cols">
      <div class="cfg-col">${empresa}${reglas}${docs}${fuel}</div>
      <div class="cfg-col">${usuarios}${integracion}
        <div class="pcard cfg-dev">
          <div class="pcard-h"><h3>Sesión y demo</h3></div>
          <div class="kv-list">
            <div><span>Usuario</span><b>Catalina Ruiz · Administradora</b></div>
            <div><span>Rol</span><b>Coordinadora de operación</b></div>
            <div><span>Datos de ejemplo</span><b>25 y 26 de diciembre de 2026</b></div>
          </div>
          <div class="hint">${I('info', 13)} Este es un mockup navegable: nada se guarda al recargar. Usa <b>Reiniciar demo</b> en la barra superior para volver al estado inicial.</div>
        </div>
      </div>
    </div>`;
}
