/* ================= WJ Logistic · Mockup Panel — optimizador de paradas y mapa ================= */

const ROAD_FACTOR = 1.32;   // distancia vial aproximada ≈ línea recta × 1,32
const AVG_SPEED_KMH = 24;   // promedio urbano Valle de Aburrá

function roadKm(a, b) { return haversineKm(a, b) * ROAD_FACTOR; }
function sortedStops(r) { return (r.stops || []).slice().sort((a, b) => a.order - b.order); }
function pendingStops(r) { return sortedStops(r).filter(s => s.status === 'pendiente'); }
function doneStops(r) { return sortedStops(r).filter(s => s.status !== 'pendiente'); }
function startPoint(r) {
  const done = (r.stops || []).filter(s => s.status !== 'pendiente' && s.completedAt).slice().sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  return done.length ? done[done.length - 1] : BODEGA;
}
function seqMetrics(seq, start) {
  let km = 0, prev = start;
  seq.forEach(s => { km += roadKm(prev, s); prev = s; });
  km += roadKm(prev, BODEGA);
  return { km, min: km / AVG_SPEED_KMH * 60 };
}
function fmtKm(k) { return fmtNum(k, 1) + ' km'; }
function fmtMin(m) {
  m = Math.round(m);
  return m >= 60 ? `${Math.floor(m / 60)} h ${pad2(m % 60)} min` : `${m} min`;
}
function canOptimize(r) { return !!r && (r.status === 'en_curso' || r.status === 'planificada') && pendingStops(r).length >= 2; }
function optimizableRoutes() { return state.routes.filter(r => (r.status === 'en_curso' || r.status === 'planificada') && pendingStops(r).length >= 1); }

/* Vecino más cercano + mejora 2-opt (camino abierto, salida desde la última parada hecha y regreso a bodega) */
function computeOptimization(r) {
  const pending = pendingStops(r);
  const start = startPoint(r);
  const current = seqMetrics(pending, start);
  if (pending.length < 2) {
    return { seq: pending.map(s => s.id), pending, start, current, optimized: current, savedKm: 0, savedMin: 0 };
  }
  let remaining = pending.slice(), seq = [], prev = start;
  while (remaining.length) {
    let bi = 0, bd = Infinity;
    remaining.forEach((s, i) => { const d = roadKm(prev, s); if (d < bd) { bd = d; bi = i; } });
    const pick = remaining.splice(bi, 1)[0];
    seq.push(pick); prev = pick;
  }
  const lengthOf = arr => { let d = 0, p = start; arr.forEach(s => { d += roadKm(p, s); p = s; }); return d + roadKm(p, BODEGA); };
  let best = lengthOf(seq), improved = true, guard = 0;
  while (improved && guard++ < 40) {
    improved = false;
    for (let i = 0; i < seq.length - 1; i++) {
      for (let j = i + 1; j < seq.length; j++) {
        const cand = seq.slice(0, i).concat(seq.slice(i, j + 1).reverse(), seq.slice(j + 1));
        const l = lengthOf(cand);
        if (l < best - 0.005) { seq = cand; best = l; improved = true; }
      }
    }
  }
  const optimized = seqMetrics(seq, start);
  return {
    seq: seq.map(s => s.id), pending, start, current, optimized,
    savedKm: Math.max(0, current.km - optimized.km), savedMin: Math.max(0, Math.round(current.min - optimized.min))
  };
}

/* ---------- Mapa esquemático (SVG, sin dependencias externas) ---------- */
function renderOptMap(r, preview) {
  const W = 780, H = 520, padX = 58, padY = 52;
  const stops = (r.stops || []).filter(s => typeof s.lat === 'number' && typeof s.lng === 'number');
  const pts = stops.concat([BODEGA, startPoint(r)]);
  const minLat = Math.min(...pts.map(p => p.lat)) - 0.014, maxLat = Math.max(...pts.map(p => p.lat)) + 0.014;
  const minLng = Math.min(...pts.map(p => p.lng)) - 0.014, maxLng = Math.max(...pts.map(p => p.lng)) + 0.014;
  const x = lng => padX + (lng - minLng) / (maxLng - minLng) * (W - padX * 2);
  const y = lat => H - padY - (lat - minLat) / (maxLat - minLat) * (H - padY * 2);
  const P = p => [x(p.lng), y(p.lat)];
  const pathOf = arr => arr.map((p, i) => { const [px, py] = P(p); return `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; }).join(' ');

  const sorted = sortedStops(r);
  const fixed = sorted.filter(s => s.status !== 'pendiente');
  const pendingNow = sorted.filter(s => s.status === 'pendiente');
  const start = startPoint(r);
  const byId = Object.fromEntries((r.stops || []).map(s => [s.id, s]));
  const proposed = preview ? preview.seq.map(id => byId[id]).filter(s => s && s.status === 'pendiente') : null;
  const displayedPending = proposed || pendingNow;
  const delivered = sorted.filter(s => s.status === 'entregada');
  const applied = !!r.optimized && !preview;

  let lines = '';
  if (delivered.length) lines += `<path d="${pathOf([BODEGA].concat(delivered))}" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
  if (proposed) {
    lines += `<path d="${pathOf([start].concat(pendingNow))}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
    lines += `<path d="${pathOf([start].concat(proposed))}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`;
  } else if (pendingNow.length) {
    lines += `<path d="${pathOf([start].concat(pendingNow))}" fill="none" stroke="${applied ? '#2563eb' : '#1e3a8a'}" stroke-width="${applied ? 3 : 2.4}" stroke-linecap="round" stroke-linejoin="round" opacity="${applied ? '.9' : '.7'}"/>`;
  }

  const displayNum = {};
  fixed.forEach(s => { displayNum[s.id] = s.order; });
  displayedPending.forEach((s, i) => { displayNum[s.id] = fixed.length + i + 1; });
  const nextId = (displayedPending[0] || {}).id;

  const dots = sorted.map(s => {
    const [px, py] = P(s);
    const n = displayNum[s.id] === undefined ? s.order : displayNum[s.id];
    const st = s.status === 'entregada' ? 'done' : s.status === 'no_entregada' ? 'not' : (s.id === nextId ? 'next' : 'pend');
    const fill = st === 'done' ? '#059669' : st === 'not' ? '#94a3b8' : st === 'next' ? '#f59e0b' : '#1e3a8a';
    const txt = st === 'next' ? '#3b2503' : '#fff';
    const halo = st === 'next' ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="17" fill="#f59e0b" opacity=".22"/>` : '';
    return `<a class="map-dot" href="${mapsUrlTo(s.lat, s.lng)}" target="_blank" rel="noopener" aria-label="${esc(s.client)} · abrir en Google Maps"><title>${esc(s.client)} · ${esc(s.address)} · clic para abrir en Google Maps</title>${halo}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="${fill}" stroke="#fff" stroke-width="2"/><text x="${px.toFixed(1)}" y="${(py + 3.4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${txt}">${n}</text></a>`;
  }).join('');

  const [bx, by] = P(BODEGA);
  const baseMark = `<g><rect x="${(bx - 11).toFixed(1)}" y="${(by - 11).toFixed(1)}" width="22" height="22" rx="6" fill="#0b1730" stroke="#fff" stroke-width="2"/><text x="${bx.toFixed(1)}" y="${(by + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fbbf24">WJ</text><text x="${bx.toFixed(1)}" y="${(by + 25).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">Bodega</text></g>`;

  const cityLabels = r.id === 'R1' ? [
    ['MEDELLÍN', 64, 470, 'start'], ['BELLO', 282, 270, 'middle'], ['COPACABANA', 404, 231, 'middle'], ['GIRARDOTA', 504, 250, 'middle'], ['BARBOSA', 664, 148, 'middle']
  ].map(l => `<text x="${l[1]}" y="${l[2]}" text-anchor="${l[3]}" font-size="10.5" font-weight="800" letter-spacing="1.2" fill="#8ea0b5">${l[0]}</text>`).join('') : '';

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa esquemático de ${esc(r.name)}">
    <defs><pattern id="mapgrid" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" fill="#d7e0d9"/></pattern></defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="#f1f5f0"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#mapgrid)"/>
    <path d="M 24 512 C 110 480, 190 435, 250 392 S 312 350, 366 322 S 444 284, 498 248 S 588 190, 646 150 S 724 96, 768 52" fill="none" stroke="#cfe4f7" stroke-width="13" stroke-linecap="round" opacity=".9"/>
    <path d="M 46 520 C 130 492, 205 444, 274 398 S 338 345, 396 322 S 468 278, 518 250 S 606 192, 658 136 S 730 92, 774 50" fill="none" stroke="#d9e0e8" stroke-width="7" stroke-linecap="round"/>
    <path d="M 46 520 C 130 492, 205 444, 274 398 S 338 345, 396 322 S 468 278, 518 250 S 606 192, 658 136 S 730 92, 774 50" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="7 7" opacity=".9"/>
    <text x="58" y="70" font-size="11" font-weight="800" letter-spacing=".8" fill="#64748b">${esc(r.name.toUpperCase())} · ${esc(r.zone.toUpperCase())}</text>
    ${cityLabels}${lines}${baseMark}${dots}
    <g transform="translate(38,42)"><circle r="16" fill="#fff" opacity=".88"/><path d="M0 -9 L4.5 5 L0 2 L-4.5 5 Z" fill="#0b1730"/><text y="31" text-anchor="middle" font-size="9" font-weight="800" fill="#475569">N</text></g>
    <g transform="translate(626,492)">
      <line x1="0" y1="0" x2="100" y2="0" stroke="#475569" stroke-width="2"/><line x1="0" y1="-4" x2="0" y2="4" stroke="#475569" stroke-width="2"/><line x1="100" y1="-4" x2="100" y2="4" stroke="#475569" stroke-width="2"/>
      <text x="50" y="-7" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">5 km</text>
    </g>
  </svg>`;
}

/* ---------- Pantalla Optimizar ruta ---------- */
function renderOptimizador() {
  const list = optimizableRoutes();
  let r = getRoute(state.ui.optRouteId);
  if (!r || !(r.status === 'en_curso' || r.status === 'planificada')) { r = list[0] || getRoute('R1'); state.ui.optRouteId = r.id; }
  const stops = sortedStops(r);
  const pending = pendingStops(r);
  const registered = stops.length - pending.length;
  const start = startPoint(r);
  const startStop = start.id === 'BASE' ? null : start;
  let preview = state.ui.optPreview && state.ui.optPreview.routeId === r.id ? state.ui.optPreview : null;
  const opt = r.optimized;
  const applied = !!opt && !preview;
  const canOpt = canOptimize(r);
  const curMetrics = preview ? preview.current : seqMetrics(pending, start);
  const savedKm = preview ? preview.savedKm : (opt ? opt.savedKm : 0);
  const savedMin = preview ? preview.savedMin : (opt ? opt.savedMin : 0);
  const hasSaving = (preview || applied) && savedKm > 0.3;

  const options = optimizableRoutes().map(x => `<option value="${x.id}" ${x.id === r.id ? 'selected' : ''}>${esc(x.name)} · ${esc(getDriver(x.driverId).short)} (${pendingStops(x).length} pend.)</option>`).join('');
  const sel = `<label class="sel-wrap"><span class="sel-lab">Ruta</span><select class="select" onchange="setOptRoute(this.value)">${options}</select></label>`;

  const fixedStops = stops.filter(s => s.status !== 'pendiente');
  const byId = Object.fromEntries(stops.map(s => [s.id, s]));
  const displayPending = preview ? preview.seq.map(id => byId[id]).filter(s => s && s.status === 'pendiente') : pending;
  const nextId = (displayPending[0] || {}).id;

  const kpiSaving = hasSaving ? `−${fmtKm(savedKm)}` : '—';
  const kpiSavingSub = preview
    ? (savedKm > 0.3 ? `−${fmtMin(savedMin)} · propuesta sin aplicar` : 'La ruta ya está en orden óptimo')
    : applied ? (savedKm > 0.3 ? `−${fmtMin(savedMin)} · aplicado ${opt.at}` : `Aplicado ${opt.at} · sin ahorro adicional`) : 'Presiona «Optimizar paradas»';
  const kpis = `<div class="kpis k4">
    ${kpi({ lab: 'Paradas pendientes', icon: 'route', tint: 'tint-blue', val: pending.length, sub: `${registered} ya registradas · salida desde ${startStop ? `<b>${startStop.order}. ${esc(startStop.client)}</b> (${esc(startStop.city)})` : 'la bodega'}` })}
    ${kpi({ lab: 'Distancia del tramo', icon: 'map', tint: 'tint-violet', sm: true, val: fmtKm(curMetrics.km), sub: preview ? 'Orden actual, antes de optimizar' : applied ? 'Con el orden optimizado · incluye regreso' : 'Pendientes + regreso a la bodega' })}
    ${kpi({ lab: 'Tiempo de manejo', icon: 'clock', tint: 'tint-amber', sm: true, val: fmtMin(curMetrics.min), sub: `Ida y regreso a bodega · ≈ ${AVG_SPEED_KMH} km/h` })}
    ${kpi({ lab: 'Ahorro estimado', icon: 'navigation', tint: hasSaving ? 'tint-green' : 'tint-gray', sm: true, val: kpiSaving, valCls: hasSaving ? 'green-t' : '', sub: kpiSavingSub })}
  </div>`;

  let banners = '';
  if (preview) {
    banners += `<div class="alert-box ${savedKm > 0.3 ? 'green' : 'blue'}">${I(savedKm > 0.3 ? 'check' : 'info', 16)}<div class="grow">${savedKm > 0.3
      ? `<b>Propuesta optimizada:</b> el tramo pendiente baja de ${fmtKm(preview.current.km)} (${fmtMin(preview.current.min)}) a <b>${fmtKm(preview.optimized.km)} (${fmtMin(preview.optimized.min)})</b>. Ahorro estimado: <b>${fmtKm(savedKm)} y ${fmtMin(savedMin)}</b>.<div class="tiny" style="margin-top:3px">Aplica el orden para que ${esc(getDriver(r.driverId).short)} lo reciba en su app; nada cambia hasta entonces.</div>`
      : `<b>La ruta ya está en un orden óptimo.</b> No hay un ahorro significativo por reordenar las paradas pendientes.`}</div></div>`;
  }
  if (applied) {
    banners += `<div class="alert-box green">${I('check', 16)}<div class="grow"><b>Orden optimizado aplicado</b> (${opt.at}) · ${opt.savedKm > 0.3 ? `ahorró ~${fmtKm(opt.savedKm)} y ~${fmtMin(opt.savedMin)} en el tramo pendiente.` : 'las paradas quedaron en el mejor orden encontrado.'} ${r.id === 'R1' && !state.phoneOnline ? 'El celular de Andrés está sin señal: se enviará cuando vuelva la conexión.' : 'El conductor ya ve el nuevo orden en su app.'}</div></div>`;
  }
  if (!r || !(r.status === 'en_curso' || r.status === 'planificada')) {
    banners += `<div class="alert-box amber">${I('info', 16)}<div>La ruta ya fue cerrada. El optimizador solo reordena paradas pendientes de rutas en curso o planificadas.</div></div>`;
  } else if (!canOpt) {
    banners += `<div class="alert-box blue">${I('info', 16)}<div>Esta ruta necesita al menos 2 paradas pendientes para optimizar. Quedan ${pending.length}.</div></div>`;
  }

  let actions = '';
  if (canOpt) {
    if (preview) {
      actions = `<button class="btn green sm" onclick="applyOpt()">${I('check', 15)} Aplicar orden a la ruta</button><button class="btn ghost sm" onclick="discardOpt()">Descartar</button>`;
    } else {
      actions = `<button class="btn primary sm" onclick="previewOpt()">${I('navigation', 15)} ${applied ? 'Volver a optimizar' : 'Optimizar paradas'}</button>`;
      if (applied) actions += `<button class="btn ghost sm" onclick="restoreOpt()">${I('rotate', 14)} Restaurar orden</button>`;
    }
  }

  const rows = fixedStops.concat(displayPending).map(s => {
    const isFixed = s.status !== 'pendiente';
    const num = isFixed ? s.order : fixedStops.length + displayPending.indexOf(s) + 1;
    const isNext = !isFixed && s.id === nextId;
    const numCls = s.status === 'entregada' ? 'done' : s.status === 'no_entregada' ? 'not' : isNext ? 'next' : '';
    const tag = s.status === 'entregada' ? '<span class="pill green sm">Entregada</span>'
      : s.status === 'no_entregada' ? '<span class="pill red sm">No entregada</span>'
      : isNext ? '<span class="pill amber sm">Siguiente</span>' : '';
    return `<a class="opt-stop${isNext ? ' next' : ''}" href="${mapsUrlTo(s.lat, s.lng)}" target="_blank" rel="noopener" title="Abrir ${esc(s.client)} en Google Maps">
      <span class="opt-num ${numCls}">${num}</span>
      <span class="opt-info"><span class="opt-name">${esc(s.client)}</span><span class="opt-meta">${esc(s.address)} · ${esc(s.city)}</span></span>
      ${tag}${I('external', 14)}
    </a>`;
  }).join('') || '<div class="empty">Esta ruta no tiene paradas cargadas.</div>';

  const listPill = preview ? '<span class="pill blue">Propuesta optimizada</span>' : applied ? '<span class="pill green">Orden optimizado</span>' : '<span class="pill gray">Orden actual</span>';

  const mapCard = `<div class="pcard">
    <div class="pcard-h"><div><h3>Mapa de la ruta</h3><div class="sub">${preview ? 'Punteado gris: recorrido actual · Línea azul: propuesta optimizada' : 'Clic en una parada del mapa o de la lista para abrir Google Maps'}</div></div><div class="opt-actions">${actions}</div></div>
    <div class="opt-map-wrap">${renderOptMap(r, preview)}</div>
    <div class="map-legend">
      <span><i style="background:#059669"></i>Entregada</span>
      <span><i style="background:#f59e0b"></i>Siguiente</span>
      <span><i style="background:#1e3a8a"></i>Pendiente</span>
      <span><i style="background:#0b1730;border-radius:3px"></i>Bodega</span>
      ${preview ? '<span><i class="lg-line" style="background:#94a3b8"></i>Recorrido actual</span><span><i class="lg-line" style="background:#2563eb"></i>Propuesta optimizada</span>' : applied ? '<span><i class="lg-line" style="background:#2563eb"></i>Tramo optimizado</span>' : ''}
    </div>
  </div>`;

  const listCard = `<div class="pcard">
    <div class="pcard-h"><div><h3>Paradas en orden</h3><div class="sub">Clic en una tienda → Google Maps</div></div>${listPill}</div>
    <div class="opt-list">${rows}</div>
  </div>`;

  return `${pHead('Optimizar ruta', 'Reordena solo las paradas pendientes · el resto de la ruta no cambia', `${sel}${statusPill(r.status)}<span class="pill gray">${registered} de ${stops.length} registradas</span>`)}
    ${kpis}${banners}
    <div class="opt-grid">${mapCard}${listCard}</div>
    <div class="tiny muted mt12 pad-x">${I('info', 12)} Distancias y tiempos son estimaciones viales (línea recta × ${String(ROAD_FACTOR).replace('.', ',')} y ${AVG_SPEED_KMH} km/h promedio). Cada parada abre Google Maps para la navegación giro a giro. Al aplicar se guarda el orden anterior, el nuevo, quién y cuándo.</div>`;
}
