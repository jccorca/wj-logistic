/* ==========================================================================
   WJ Logistic · UI Kit · v0.2 — lógica de la página de documentación
   Sin dependencias. Los componentes viven en ui-kit.css; aquí solo se
   demuestran, se copian y se navegan.
   ========================================================================== */

/* ---------- 1. Paleta documentada ---------- */
const TOKENS = [
  { group: 'Marca y neutros', items: [
    { t: '--navy',   hex: '#0b1730', use: 'Fondo barra lateral, botón primario, marca' },
    { t: '--navy2',  hex: '#14264d', use: 'Marca secundaria, hover del primario' },
    { t: '--navy3',  hex: '#1e3a8a', use: 'Acento oscuro, iconos y enlaces' },
    { t: '--ink',    hex: '#0f172a', use: 'Texto principal', text: true },
    { t: '--muted',  hex: '#64748b', use: 'Texto secundario', text: true },
    { t: '--muted2', hex: '#94a3b8', use: 'Textos de apoyo y placeholders' },
    { t: '--line',   hex: '#e5e9f0', use: 'Bordes y divisores' },
    { t: '--bg',     hex: '#eef2f7', use: 'Fondo de pantalla' },
    { t: '--card',   hex: '#ffffff', use: 'Superficie de tarjetas' }
  ]},
  { group: 'Acento de marca', items: [
    { t: '--amber',   hex: '#f59e0b', use: 'Acento de marca, pendiente y advertencia' },
    { t: '--amber-d', hex: '#b45309', use: 'Texto sobre ámbar claro', text: true },
    { t: '--amber-l', hex: '#fff7e6', use: 'Fondo de advertencia suave' }
  ]},
  { group: 'Semánticos', items: [
    { t: '--green',   hex: '#059669', use: 'Éxito, entregado, aprobado' },
    { t: '--green-l', hex: '#dcfce7', use: 'Fondo éxito' },
    { t: '--green-d', hex: '#166534', use: 'Texto éxito', text: true },
    { t: '--red',     hex: '#dc2626', use: 'Error, no entregado, descuadre' },
    { t: '--red-l',   hex: '#fee2e2', use: 'Fondo error' },
    { t: '--red-d',   hex: '#991b1b', use: 'Texto error', text: true },
    { t: '--blue',    hex: '#2563eb', use: 'Información, ruta propuesta, foco' },
    { t: '--blue-l',  hex: '#dbeafe', use: 'Fondo información' },
    { t: '--blue-d',  hex: '#1e40af', use: 'Texto información', text: true },
    { t: '--orange',  hex: '#d97706', use: 'Pendiente, observado' },
    { t: '--orange-l', hex: '#fef3c7', use: 'Fondo pendiente' },
    { t: '--orange-d', hex: '#92400e', use: 'Texto pendiente', text: true },
    { t: '--violet',  hex: '#6d28d9', use: 'Plata propia / reembolso' },
    { t: '--violet-l', hex: '#ede9fe', use: 'Fondo plata propia' },
    { t: '--violet-d', hex: '#5b21b6', use: 'Texto plata propia', text: true }
  ]}
];

/* ---------- 2. Tokens en CSS (para copiar) ---------- */
const TOKENS_CSS = `:root{
  /* Marca y neutros */
  --navy:#0b1730; --navy2:#14264d; --navy3:#1e3a8a;
  --ink:#0f172a; --muted:#64748b; --muted2:#94a3b8;
  --line:#e5e9f0; --bg:#eef2f7; --card:#ffffff;
  /* Acento de marca */
  --amber:#f59e0b; --amber-d:#b45309; --amber-l:#fff7e6;
  /* Semánticos */
  --green:#059669; --green-l:#dcfce7; --green-d:#166534;
  --red:#dc2626; --red-l:#fee2e2; --red-d:#991b1b;
  --blue:#2563eb; --blue-l:#dbeafe; --blue-d:#1e40af;
  --orange:#d97706; --orange-l:#fef3c7; --orange-d:#92400e;
  --violet:#6d28d9; --violet-l:#ede9fe; --violet-d:#5b21b6;
  /* Radios */
  --r-ctl:8px; --r-ctl2:10px; --r-inner:12px; --radius:14px; --r-pill:999px;
  /* Espaciado (múltiplos de 4) */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:20px; --s6:24px; --s8:32px;
  /* Sombras y foco */
  --sh-1:0 1px 2px rgba(15,23,42,.04);
  --sh-2:0 6px 16px rgba(15,23,42,.07);
  --sh-3:0 12px 30px rgba(11,23,48,.32);
  --ring:0 0 0 3px rgba(37,99,235,.12);
  --focus:var(--navy3);
  /* Tipografía */
  --font:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;
}`;

/* ---------- 3. Fragmentos de código de cada componente ---------- */
const SNIPPETS = {
  brand: `<!-- Monograma: bloque ámbar con degradado y letras #3b2503 -->
<div class="logo-tile" aria-hidden="true">WJ</div>

<!-- Bloque de marca: monograma + nombre y contexto -->
<div class="side-brand">
  <div class="logo" aria-hidden="true">WJ</div>
  <div class="sb-t">
    <strong>WJ Logistic</strong>
    <span>Panel del coordinador</span>
  </div>
</div>

/* .side-brand .logo: 34x34, radio 10, degradado 145deg #fbbf24 -> #f59e0b,
   texto #3b2503, peso 900. Tamano minimo del bloque: 28 px. */`,

  btnPrimary: `<!-- Primario (acción principal de la pantalla) -->
<button class="btn primary">${'${I(\'check\', 15)}'} Guardar cierre</button>

<!-- Éxito: confirmar una acción que ya está lista -->
<button class="btn green">Registrar entrega</button>

<!-- Secundario (borde) y fantasma (texto) -->
<button class="btn ghost">Cancelar</button>
<button class="btn text">Ver detalle</button>

<!-- Bloque móvil: ancho completo, mínimo 46 px de alto -->
<button class="btn green block">Confirmar entrega</button>`,

  btnStates: `/* Estados: normal, hover, activo, deshabilitado y cargando */
.btn:active{ transform:translateY(1px); }
.btn:disabled{ opacity:.5; cursor:not-allowed; transform:none; }

<button class="btn green">
  <span class="spinner" aria-hidden="true"></span> Guardando…
</button>
<button class="btn primary" disabled>Sin señal</button>

/* El foco visible es global: 2 px azul con offset de 2 px */`,

  pills: `<span class="pill green"><span class="pdot"></span>Entregada</span>
<span class="pill gray"><span class="pdot"></span>Pendiente</span>
<span class="pill red"><span class="pdot"></span>No entregada</span>

<!-- La ruta cerrada usa ámbar: falta la rendición del día siguiente -->
<span class="pill amber">${'${I(\'clock\', 12)}'} Cerrada · pendiente de rendición</span>
<span class="pill green"><span class="pdot"></span>Validada</span>
<span class="pill red"><span class="pdot"></span>Observada</span>

<!-- Placa y medio de cobro -->
<span class="plate">KLX 482</span>
<span class="method-tag m-efectivo">Efectivo</span>
<span class="method-tag m-transferencia">Transferencia</span>`,

  kpi: `<div class="kpis k4">
  <div class="kpi">
    <div class="k-top">
      <div class="k-lab">Paradas entregadas</div>
      <div class="k-ic tint-green">${'${I(\'check\', 15)}'}</div>
    </div>
    <div class="k-val">14<span class="k-of">/ 17</span></div>
    <div class="k-sub">3 pendientes · 1 novedad</div>
  </div>

  <!-- Tarjeta que pide acción: borde ámbar y fondo cálido -->
  <div class="kpi kpi-hl">
    <div class="k-top">
      <div class="k-lab">Pendiente de rendir</div>
      <div class="k-ic tint-amber">${'${I(\'wallet\', 15)}'}</div>
    </div>
    <div class="k-val sm">$ 1.240.000</div>
    <div class="k-sub">1 ruta cerrada ayer</div>
  </div>
</div>`,

  stopCard: `<div class="stop-list">
  <!-- Siguiente parada: borde ámbar, número ámbar y etiqueta "Siguiente" -->
  <button type="button" class="stop-item next" onclick="openStop('p2')">
    <div class="stop-num">2</div>
    <div class="stop-main">
      <div class="stop-name">Tienda La Esquina</div>
      <div class="stop-meta">Cra 43A # 1-50 · El Poblado</div>
    </div>
    <div class="stop-right">
      <div class="stop-amt">$ 185.000</div>
      <div class="stop-tag next-tag">Siguiente</div>
    </div>
  </button>

  <!-- Entregada: el número se reemplaza por el check verde -->
  <button type="button" class="stop-item">
    <div class="stop-ico done">${'${I(\'check\', 15)}'}</div>
    <div class="stop-main">
      <div class="stop-name">Supermercado El Sol</div>
      <div class="stop-meta">Cra 48 # 26-70 · Guayabal</div>
    </div>
    <div class="stop-right">
      <div class="stop-amt">$ 240.000</div>
      <div class="stop-tag">Cobrado</div>
    </div>
  </button>
</div>

/* Toda la tarjeta es un solo botón: mínimo 48 px de alto */`,

  table: `<div class="tbl-responsive" id="tbl-rutas">
  <div class="tbl-wrap">
    <table class="tbl">
      <thead>
        <tr>
          <th>Ruta</th><th>Conductor</th><th>Estado</th>
          <th class="num">Recaudado</th><th class="act">Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr class="clickable">
          <td><div class="t-main">Ruta Norte 1</div><div class="t-sub">RT-2601 · 8 paradas</div></td>
          <td>Andrés Pérez</td>
          <td><span class="pill blue"><span class="pdot"></span>En curso</span></td>
          <td class="num">$ 1.240.000</td>
          <td class="act"><button class="btn ghost sm">Ver</button></td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Misma información en tarjetas: se muestra sola bajo 760 px -->
  <div class="rcards">
    <div class="rcard">
      <div class="rcard-h">
        <div class="rcard-t"><b>Ruta Norte 1</b><span>RT-2601 · 8 paradas</span></div>
        <span class="pill blue"><span class="pdot"></span>En curso</span>
      </div>
      <div class="rcard-kv"><span>Conductor</span><b>Andrés Pérez</b><span>Recaudado</span><b>$ 1.240.000</b></div>
      <div class="rcard-f"><button class="btn ghost sm">Ver</button></div>
    </div>
  </div>
</div>`,

  field: `<div class="field">
  <label class="field-lab" for="f-nombre">Nombre del cliente <span class="req">*</span></label>
  <input class="input" id="f-nombre" type="text" value="Tienda La Esquina"
         aria-describedby="f-ayuda">
  <span class="field-help" id="f-ayuda">Como aparece en la factura.</span>
</div>

<!-- Error: dice qué pasó y qué hacer, nunca "error de validación" -->
<div class="field">
  <label class="field-lab" for="f-tel">Teléfono <span class="req">*</span></label>
  <input class="input has-error" id="f-tel" type="tel" inputmode="tel"
         value="300 12" aria-invalid="true" aria-describedby="f-tel-err">
  <span class="field-err show" id="f-tel-err" role="alert">
    ${'${I(\'alert\', 14)}'} <span>Faltan dígitos: escribe el número completo a 10 dígitos.</span>
  </span>
</div>`,

  money: `<!-- COP: $ a la izquierda, teclado numérico y separador de miles al escribir -->
<div class="money-input">
  <span>$</span>
  <input type="text" inputmode="numeric" autocomplete="off"
         value="185.000" aria-label="Monto cobrado en pesos">
</div>

<!-- Variante compacta para tablas y filas de pedido -->
<div class="money-input sm">
  <span>$</span><input type="text" inputmode="numeric" value="185.000">
</div>

/* JS: formatea mientras se escribe y devuelve entero con parseNum() */
input.addEventListener('input', () => {
  input.value = inputNum(input.value);   // "185000" -> "185.000"
});`,

  modal: `<div class="overlay" role="presentation">
  <div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-titulo">
    <div class="modal-h">
      <div class="modal-h-t">
        <h2 id="m-titulo">Observar cierre</h2>
        <p class="sub">Ruta Norte 1 · Andrés Pérez · cerrada 17:42</p>
      </div>
      <button class="icon-btn" aria-label="Cerrar">${'${I(\'x\', 16)}'}</button>
    </div>

    <div class="modal-b">
      <div class="ln"><span>Efectivo declarado</span><b>$ 1.240.000</b></div>
      <div class="ln"><span>Efectivo recibido</span><b>$ 1.190.000</b></div>
      <div class="ln total"><span>Diferencia</span><b>− $ 50.000</b></div>

      <div class="field">
        <label class="field-lab" for="m-com">Comentario <span class="req">*</span></label>
        <textarea class="input" id="m-com" rows="3"
          placeholder="Explica qué falta para poder revisarlo"></textarea>
        <span class="field-help">Obligatorio para observar. Queda en la trazabilidad.</span>
      </div>
    </div>

    <div class="modal-f">
      <button class="btn ghost">Cancelar</button>
      <button class="btn danger">Observar cierre</button>
    </div>
  </div>
</div>`,

  toast: `<!-- Confirmación breve abajo. Nunca reemplaza el estado de la pantalla. -->
<div class="toast ok show" role="status">
  ${'${I(\'check\', 16)}'} Observación guardada · Andrés verá el comentario al sincronizar
</div>

<!-- Advertencia: mismo componente, fondo cálido oscuro -->
<div class="toast warn show" role="status">
  ${'${I(\'wifiOff\', 16)}'} Sin señal · 3 cambios quedan en el teléfono
</div>

/* En la página real, .show se agrega 2,6 s y se quita; aria-live="polite" */`,

  syncBar: `<!-- Tres estados de la misma barra -->
<div class="sync-bar offline">
  <div class="sync-ic">${'${I(\'wifiOff\', 16)}'}</div>
  <div class="sync-txt">
    <b>Sin señal · 3 pendientes</b>
    <span>Se sube cuando vuelva la señal</span>
  </div>
</div>

<div class="sync-bar syncing">
  <div class="sync-ic">${'${I(\'refresh\', 16)}'}</div>
  <div class="sync-txt"><b>Sincronizando…</b><span>2 de 3 cambios</span></div>
</div>

<div class="sync-bar ok">
  <div class="sync-ic">${'${I(\'check\', 16)}'}</div>
  <div class="sync-txt"><b>Todo sincronizado · 17:42</b><span>Nada pendiente</span></div>
</div>`,

  mapMarker: `<div class="map-wrap">
  <svg class="map-svg" viewBox="0 0 640 360" role="img"
       aria-label="Mapa con 5 paradas: 1 entregada, 2 pendientes, 1 no entregada y bodega">
    <!-- calles y río -->
    <path class="mp-road" d="M-10 90 H650 M-10 210 H650 M120 -10 V370 M330 -10 V370 M520 -10 V370"/>
    <path class="mp-road-2" d="M-10 90 H650 M-10 210 H650 M120 -10 V370 M330 -10 V370 M520 -10 V370"/>
    <path class="mp-water" d="M430 370 C 470 290, 420 240, 470 170 S 520 60, 500 -10"/>
    <!-- ruta actual (línea discontinua azul marino) vs. propuesta (azul continua) -->
    <path class="mp-route-actual" d="M90 300 L210 90 L410 210"/>
    <path class="mp-route-prop"   d="M90 300 L310 210 L410 90 L560 150"/>
    <!-- marcadores numerados por estado -->
    <g class="mp-dot mp-done" data-stop="1"><circle cx="210" cy="90" r="13"/><text class="mp-num" x="210" y="90">1</text></g>
    <g class="mp-dot mp-next" data-stop="2"><circle cx="310" cy="210" r="13"/><text class="mp-num on-amber" x="310" y="210">2</text></g>
    <g class="mp-dot mp-pend" data-stop="3"><circle cx="410" cy="90" r="13"/><text class="mp-num" x="410" y="90">3</text></g>
    <g class="mp-dot mp-not"  data-stop="4"><circle cx="560" cy="150" r="13"/><text class="mp-num" x="560" y="150">4</text></g>
    <g class="mp-dot mp-base"><circle cx="90" cy="300" r="14"/><text class="mp-base-t" x="90" y="300">B</text></g>
  </svg>
  <div class="map-legend">
    <span><i style="background:var(--navy)"></i>Bodega</span>
    <span><i style="background:var(--green)"></i>Entregada</span>
    <span><i style="background:var(--amber)"></i>Siguiente</span>
    <span><i style="background:var(--navy3)"></i>Pendiente</span>
    <span><i style="background:var(--muted2)"></i>No entregada</span>
    <span><i class="lg-line" style="background:var(--blue)"></i>Ruta propuesta</span>
    <span><i class="lg-line dashed"></i>Ruta actual</span>
  </div>
</div>

/* En producción: Leaflet + OpenStreetMap con los mismos colores y números */`,

  icon: `// SVG inline propio, viewBox 24×24, trazo 1,8–2 px, sin librerías
I('truck', 18);          // devuelve <svg class="ic" width="18" ...>

/* Tamaños permitidos: 14 (dentro de pills), 16 (botones), 18 (listas), 20 (encabezados) */
/* El icono hereda el color con currentColor y es aria-hidden="true" */`,

  navSide: `<aside class="side">
  <div class="side-brand">
    <div class="logo">WJ</div>
    <div class="sb-t"><strong>WJ Logistic</strong><span>Panel del coordinador</span></div>
  </div>
  <nav class="side-nav">
    <div class="side-group-title">Operación</div>
    <a class="side-item active" href="#tablero">
      ${'${I(\'grid\', 16)}'} Tablero
    </a>
    <a class="side-item" href="#rutas">
      ${'${I(\'route\', 16)}'} Rutas <span class="nbadge">3</span>
    </a>
  </nav>
</aside>`
};

/* ---------- 4. Utilidades ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function highlight(code) {
  let html = escapeHtml(code);
  // comentarios HTML, CSS y JS
  html = html.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c">$1</span>');
  html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="c">$1</span>');
  html = html.replace(/(^|\n)(\s*\/\/.*)/g, '$1<span class="c">$2</span>');
  return html;
}
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastOnWhite(hex) {
  const l1 = 1, l2 = luminance(hex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/* ---------- 5. Toasts ---------- */
let toastTimer = null;
function showToast(msg, kind = 'ok') {
  const root = $('#toast-root');
  if (!root) return;
  const icon = kind === 'warn' ? 'wifiOff' : (kind === 'info' ? 'info' : 'check');
  root.innerHTML = `<div class="toast ${kind === 'warn' ? 'warn' : ''} ${kind === 'ok' ? 'ok' : ''}" role="status" aria-live="polite">
    ${I(icon, 16)}<span>${escapeHtml(msg)}</span></div>`;
  const el = root.firstElementChild;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { if (el.parentNode) el.remove(); }, 260);
  }, 2800);
}

/* ---------- 6. Copiar ---------- */
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0';
  const active = document.activeElement;
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, ta.value.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  if (active && typeof active.focus === 'function') active.focus();
  return ok;
}
async function copyText(text, okMsg = 'Copiado al portapapeles') {
  let ok = false;
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
  }
  if (!ok) ok = legacyCopy(text);
  if (ok) showToast(okMsg, 'ok');
  else showToast('No se pudo copiar: selecciona el texto y usa Ctrl+C', 'warn');
}

/* ---------- 7. Pintar iconos [data-i] ---------- */
function renderIcons(root = document) {
  $$('[data-i]', root).forEach(el => {
    const name = el.getAttribute('data-i');
    const size = Number(el.getAttribute('data-s')) || 16;
    const stroke = el.getAttribute('data-st') || 1.9;
    el.innerHTML = I(name, size, stroke);
    el.removeAttribute('data-i');
  });
}

/* ---------- 8. Paleta ---------- */
function renderSwatches() {
  const wrap = $('#swatches');
  if (!wrap) return;
  wrap.innerHTML = TOKENS.map(g => `
    <div class="sw-group-title">${escapeHtml(g.group)}</div>
    <div class="swatches">
      ${g.items.map(it => {
        const dark = luminance(it.hex) < 0.42;
        const ratio = contrastOnWhite(it.hex);
        let ratioHtml = '';
        if (it.text) {
          const lvl = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'insuficiente sobre blanco';
          ratioHtml = `<span class="sw-ratio">Contraste con blanco: <span class="tnum">${ratio.toFixed(1)}:1</span> · ${lvl}</span>`;
        }
        return `<button type="button" class="sw" data-copy-hex="${it.hex}" title="Copiar ${it.hex}">
          <span class="sw-c" style="background:${it.hex};color:${dark ? '#e2e8f0' : '#334155'}">${it.hex}</span>
          <span class="sw-t"><code>${it.t}</code><b>${escapeHtml(it.use)}</b>${ratioHtml}</span>
        </button>`;
      }).join('')}
    </div>`).join('');
  wrap.addEventListener('click', e => {
    const btn = e.target.closest('[data-copy-hex]');
    if (btn) copyText(btn.getAttribute('data-copy-hex'), `Color ${btn.getAttribute('data-copy-hex')} copiado`);
  });
}

/* ---------- 9. Galería de iconos ---------- */
function renderIconGrid() {
  const grid = $('#icon-grid');
  if (!grid) return;
  const names = Object.keys(ICONS);
  grid.innerHTML = names.map(n => `<button type="button" class="icon-cell" data-icon-name="${n}" title="Copiar nombre: ${n}">
    ${I(n, 20)}<code>${n}</code></button>`).join('');
  $('#icon-count').textContent = `${names.length} iconos`;
  grid.addEventListener('click', e => {
    const cell = e.target.closest('[data-icon-name]');
    if (cell) copyText(cell.getAttribute('data-icon-name'), `Nombre copiado: ${cell.getAttribute('data-icon-name')}`);
  });
}

/* ---------- 10. Código por demo ---------- */
function renderSnippets() {
  $$('[data-code]').forEach(btn => {
    const key = btn.getAttribute('data-code');
    const demo = btn.closest('.demo');
    const code = SNIPPETS[key];
    if (!demo || !code) return;
    const block = document.createElement('div');
    block.className = 'code-wrap demo-code';
    block.hidden = true;
    block.innerHTML = `<div class="code-bar"><span>${key}.html</span>
      <button type="button" class="btn ghost-dark" data-copy-code>Copiar</button></div>
      <pre class="code"><code>${highlight(code)}</code></pre>`;
    demo.appendChild(block);
    const label = btn.innerHTML;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      block.hidden = !block.hidden;
      btn.setAttribute('aria-expanded', String(!block.hidden));
      btn.innerHTML = block.hidden ? label : `${I('code', 13)} Ocultar código`;
      if (!block.hidden) block.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    block.querySelector('[data-copy-code]').addEventListener('click', () => copyText(code, 'Código copiado'));
  });
}

/* ---------- 11. Modal en vivo (Observar cierre) ---------- */
function buildLiveModal() {
  const root = $('#live-modal-root');
  if (!root) return;
  root.innerHTML = `
  <div class="overlay" role="presentation">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="live-m-title" aria-describedby="live-m-sub">
      <div class="modal-h">
        <div class="modal-h-t">
          <h2 id="live-m-title">Observar cierre</h2>
          <p class="sub" id="live-m-sub">Ruta Norte 1 · Andrés Pérez · cerrada 17:42</p>
        </div>
        <button type="button" class="icon-btn" data-close aria-label="Cerrar">${I('x', 16)}</button>
      </div>
      <div class="modal-b">
        <div class="ln"><span>Efectivo declarado</span><b>$ 1.240.000</b></div>
        <div class="ln"><span>Efectivo recibido</span><b>$ 1.190.000</b></div>
        <div class="ln total"><span>Diferencia</span><b class="text-red">− $ 50.000</b></div>
        <div class="field">
          <label class="field-lab" for="live-m-com">Comentario <span class="req">*</span></label>
          <textarea class="input" id="live-m-com" rows="3" aria-describedby="live-m-help live-m-err"
            placeholder="Explica qué falta para poder revisarlo"></textarea>
          <span class="field-help" id="live-m-help">Obligatorio para observar. Andrés lo verá al sincronizar.</span>
          <span class="field-err" id="live-m-err" role="alert">${I('alert', 14)}<span>Escribe el motivo: sin comentario no se puede observar el cierre.</span></span>
        </div>
      </div>
      <div class="modal-f">
        <button type="button" class="btn ghost" data-close>Cancelar</button>
        <button type="button" class="btn danger" id="live-m-send">Observar cierre</button>
      </div>
    </div>
  </div>`;

  let lastFocus = null;
  const open = (ev) => {
    lastFocus = (ev && ev.currentTarget) || document.activeElement;
    document.body.classList.add('modal-open');
    root.hidden = false;
    const ta = $('#live-m-com');
    ta.value = ''; ta.classList.remove('has-error');
    ta.removeAttribute('aria-invalid');
    $('#live-m-err').classList.remove('show');
    setTimeout(() => ta.focus(), 30);
  };
  const close = () => {
    root.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  $$('[data-open-modal="observe"]').forEach(b => b.addEventListener('click', open));
  root.addEventListener('click', e => {
    if (e.target === root.firstElementChild || e.target.closest('[data-close]')) close();
  });
  const ta = $('#live-m-com');
  ta.addEventListener('input', () => {
    if (ta.value.trim()) {
      ta.classList.remove('has-error');
      ta.removeAttribute('aria-invalid');
      $('#live-m-err').classList.remove('show');
    }
  });
  $('#live-m-send').addEventListener('click', () => {
    if (!ta.value.trim()) {
      ta.classList.add('has-error');
      ta.setAttribute('aria-invalid', 'true');
      $('#live-m-err').classList.add('show');
      ta.focus();
      return;
    }
    const who = ta.value.trim();
    close();
    showToast(`Cierre observado · "${who.slice(0, 48)}${who.length > 48 ? '…' : ''}" queda en la trazabilidad`, 'ok');
  });
  document.addEventListener('keydown', e => {
    if (root.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      const focusables = $$('button, textarea, input, a[href]', root).filter(el => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* ---------- 12. Botones de toast ---------- */
function wireToasts() {
  const msgs = {
    ok: ['Entrega registrada · queda en el teléfono', 'ok'],
    ok2: ['Cierre validado · la ruta queda Validada', 'ok'],
    warn: ['Sin señal · 3 cambios quedan en el teléfono', 'warn'],
    info: ['Reembolso marcado como pagado', 'info']
  };
  $$('[data-toast]').forEach(btn => btn.addEventListener('click', () => {
    const m = msgs[btn.getAttribute('data-toast')] || msgs.ok;
    showToast(m[0], m[1]);
  }));
}

/* ---------- 13. Barra de sincronización en vivo ---------- */
function wireSyncDemo() {
  const demo = $('#sync-demo');
  if (!demo) return;
  const bars = $$('.sync-bar', demo);
  const detail = $('#sync-detail');
  const setState = (state) => {
    bars.forEach(b => { b.hidden = b.getAttribute('data-state') !== state; });
    demo.querySelectorAll('[data-sync]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-sync') === state);
      b.setAttribute('aria-pressed', String(b.getAttribute('data-sync') === state));
    });
    if (detail) {
      const txt = {
        offline: 'Sin señal: el conductor sigue trabajando; los 3 cambios quedan guardados en el teléfono.',
        syncing: 'Sincronizando: los cambios suben en orden (ruta → paradas → evidencias → cierre).',
        ok: 'Todo sincronizado: la barra vuelve a verde con la hora de la última subida.'
      };
      detail.textContent = txt[state] || '';
    }
  };
  demo.querySelectorAll('[data-sync]').forEach(b => b.addEventListener('click', () => setState(b.getAttribute('data-sync'))));
  const sim = $('#sync-sim');
  if (sim) {
    let running = null;
    sim.addEventListener('click', () => {
      if (running) { clearTimeout(running); running = null; }
      setState('offline');
      sim.disabled = true;
      running = setTimeout(() => {
        setState('syncing');
        running = setTimeout(() => {
          setState('ok'); sim.disabled = false; running = null;
          showToast('Todo sincronizado · 17:42', 'ok');
        }, 1400);
      }, 1100);
    });
  }
}

/* ---------- 14. Demos de interacción genéricas ---------- */
function wireTabs() {
  $$('[data-tabgroup]').forEach(group => {
    const btns = $$('[data-tab]', group);
    const panels = $$('[data-panel]', group);
    btns.forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-tab');
      btns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (panels.length) panels.forEach(p => { p.hidden = p.getAttribute('data-panel') !== id; });
    }));
  });
  $$('[data-toggle-group]').forEach(group => {
    $$('button', group).forEach(btn => btn.addEventListener('click', () => {
      $$('button', group).forEach(b => b.classList.toggle('active', b === btn));
    }));
  });
  $$('.choice-grid').forEach(grid => {
    grid.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
      grid.querySelectorAll('button').forEach(b => b.classList.remove('sel-ok', 'sel-no', 'sel-mid'));
      const sel = btn.getAttribute('data-sel');
      if (sel) btn.classList.add('sel-' + sel);
    }));
  });
  $$('.pick-row').forEach(row => row.addEventListener('click', e => {
    if (e.target.matches('input')) return;
    const cb = row.querySelector('input[type="checkbox"]');
    if (cb) { cb.checked = !cb.checked; row.classList.toggle('selected', cb.checked); }
  }));
  $$('.pick-row input[type="checkbox"]').forEach(cb => cb.addEventListener('change', () => {
    cb.closest('.pick-row').classList.toggle('selected', cb.checked);
  }));
  $$('.fchip-row').forEach(row => row.querySelectorAll('.fchip').forEach(chip => chip.addEventListener('click', () => {
    row.querySelectorAll('.fchip').forEach(c => c.classList.toggle('active', c === chip));
  })));
}

/* ---------- 15. Formularios demo ---------- */
function wireMoneyInputs() {
  $$('.money-input input').forEach(inp => {
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart;
      const before = inp.value.length;
      inp.value = inputNum(inp.value);
      const after = inp.value.length;
      if (pos != null) {
        const next = Math.max(0, pos + (after - before));
        try { inp.setSelectionRange(next, next); } catch (e) {}
      }
      if (inp.id === 'amt-demo') checkAmountDemo();
    });
  });
}

function checkAmountDemo() {
  const inp = $('#amt-demo');
  const expected = Number(inp.getAttribute('data-expected'));
  const res = $('#amt-result');
  const cap = $('#amt-capture');
  const wrap = inp.closest('.money-input');
  const v = parseNum(inp.value);
  cap.classList.remove('required');
  wrap.classList.remove('has-error');
  if (!inp.value.trim()) {
    res.className = 'rec-result neutral';
    res.innerHTML = `${I('info', 15)}<div>Escribe cuánto te pagaron. El esperado es <b>${money(expected)}</b>.</div>`;
    return;
  }
  if (v === expected) {
    res.className = 'rec-result ok';
    res.innerHTML = `${I('check', 15)}<div><b>Todo cuadra.</b> Coincide con lo esperado (${money(expected)}). La foto es opcional.</div>`;
  } else {
    res.className = 'rec-result warn';
    res.innerHTML = `${I('alert', 15)}<div><b>El monto no coincide con lo esperado (${money(expected)}).</b> Adjuntá la foto del recibo: es obligatoria cuando el monto cambia.</div>`;
    cap.classList.add('required');
  }
}

function wireFormDemos() {
  const form = $('#demo-field-form');
  if (form) {
    const inp = $('#f-tel-demo');
    const err = $('#f-tel-demo-err');
    const checkTel = () => {
      const digits = inp.value.replace(/\D/g, '');
      const bad = digits.length !== 10;
      let msg = '';
      if (bad) {
        msg = digits.length === 0
          ? 'Falta el teléfono: escribe el número a 10 dígitos para poder llamar al cliente.'
          : `Faltan dígitos: el teléfono debe tener 10 dígitos (van ${digits.length}).`;
      }
      inp.classList.toggle('has-error', bad);
      inp.setAttribute('aria-invalid', String(bad));
      err.classList.toggle('show', bad);
      const txt = err.querySelector('span:last-child');
      if (txt && msg) txt.textContent = msg;
      return !bad;
    };
    inp.addEventListener('input', checkTel);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (checkTel()) showToast(`Teléfono guardado · ${inp.value.trim()}`, 'ok');
      else inp.focus();
    });
    form.addEventListener('reset', () => setTimeout(checkTel, 0));
  }
  const search = $('#search-demo');
  if (search) search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    const rows = $$('#tbl-demo tbody tr');
    const cards = $$('#tbl-demo .rcard');
    let visible = 0;
    rows.forEach(r => {
      const ok = r.textContent.toLowerCase().includes(q);
      r.hidden = !ok; if (ok) visible++;
    });
    cards.forEach((c, i) => { c.hidden = !(rows[i] && !rows[i].hidden); });
    $('#tbl-empty').hidden = visible !== 0 || !q;
  });
}

/* ---------- 16. Tabla: versión tarjetas y filas demo ---------- */
function wireTable() {
  const btn = $('[data-force-cards]');
  if (btn) btn.addEventListener('click', () => {
    const tbl = $(btn.getAttribute('data-force-cards'));
    const on = tbl.classList.toggle('force-cards');
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = on ? `${I('grid', 13)} Volver a tabla` : `${I('layers', 13)} Probar versión tarjetas`;
  });
}

/* ---------- 17. Mapa: detalle de marcador ---------- */
function wireMap() {
  const info = $('#map-info');
  if (!info) return;
  const stops = {
    base: ['Bodega WJ Logistic', 'Carrera 50 # 40-12 · Bello. Sale 07:10, vuelve 16:35.', 'Bodega'],
    '1': ['Supermercado El Sol', 'Cra 48 # 26-70 · Guayabal. Entregada 09:22 · $ 240.000 en efectivo.', 'Entregada'],
    '2': ['Tienda La Esquina', 'Cra 43A # 1-50 · El Poblado. Siguiente parada · esperado $ 185.000.', 'Siguiente'],
    '3': ['Autoservicio La 80', 'Calle 80 # 45-12. Pendiente · esperado $ 210.000 en transferencia.', 'Pendiente'],
    '4': ['Minimercado San Juan', 'Carrera 65 # 78-30. No entregada 11:05: cerrado.', 'No entregada']
  };
  const def = stops['2'];
  $$('#map-demo .mp-dot').forEach(dot => {
    dot.setAttribute('tabindex', '0');
    dot.setAttribute('role', 'button');
    const id = dot.getAttribute('data-stop');
    dot.setAttribute('aria-label', `${stops[id][0]}: ${stops[id][2]}`);
    const show = () => {
      const [name, desc, tag] = stops[id];
      const tone = { 'Entregada': 'green', 'Siguiente': 'amber', 'Pendiente': 'blue', 'No entregada': 'gray', 'Bodega': 'gray' }[tag];
      info.innerHTML = `<span class="pill ${tone} sm"><span class="pdot"></span>${tag}</span>
        <div class="map-info-t"><b>${name}</b><span>${desc}</span></div>`;
      $$('#map-demo .mp-dot').forEach(d => d.classList.toggle('is-sel', d === dot));
    };
    dot.addEventListener('click', show);
    dot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });
  const defDot = $('#map-demo .mp-dot[data-stop="2"]');
  if (defDot) defDot.dispatchEvent(new Event('click'));
}

/* ---------- 18. Copias de tokens ---------- */
function wireCopyButtons() {
  $$('[data-copy-el]').forEach(btn => btn.addEventListener('click', () => {
    const el = $(btn.getAttribute('data-copy-el'));
    if (el) copyText(el.textContent, btn.getAttribute('data-copy-msg') || 'Copiado al portapapeles');
  }));
  $$('[data-copy-text]').forEach(btn => btn.addEventListener('click', () => {
    copyText(btn.getAttribute('data-copy-text'), btn.getAttribute('data-copy-msg') || 'Copiado');
  }));
  $$('[data-copy-block]').forEach(btn => btn.addEventListener('click', () => {
    const el = $(btn.getAttribute('data-copy-block'));
    if (el) copyText(el.textContent, 'Snippet copiado');
  }));
}

/* ---------- 19. Navegación de la página ---------- */
function wireNav() {
  const body = document.body;
  const side = $('#doc-side');
  const scrim = $('#doc-scrim');
  const menu = $('#doc-menu');
  const crumb = $('#doc-crumb');
  const links = $$('.doc-nav .side-item');
  const isOpen = () => body.classList.contains('nav-open');
  const openNav = () => {
    body.classList.add('nav-open');
    if (menu) menu.setAttribute('aria-expanded', 'true');
    const first = links[0];
    if (first) setTimeout(() => first.focus(), 60);
  };
  const closeNav = (returnFocus) => {
    if (!isOpen()) return;
    const fromInside = side && side.contains(document.activeElement);
    body.classList.remove('nav-open');
    if (menu) menu.setAttribute('aria-expanded', 'false');
    if ((returnFocus || fromInside) && menu) menu.focus();
  };
  if (menu) menu.addEventListener('click', () => {
    if (isOpen()) closeNav(true); else openNav();
  });
  if (scrim) scrim.addEventListener('click', () => closeNav(true));
  links.forEach(a => a.addEventListener('click', () => {
    const target = a.getAttribute('href');
    closeNav(false);
    // En pantallas angostas el enlace del drawer lleva el foco a la sección destino
    if (target && target.charAt(0) === '#' && window.innerWidth <= 1020) {
      const sec = document.getElementById(target.slice(1));
      const head = sec && sec.querySelector('h2');
      if (head) {
        if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
        setTimeout(() => head.focus({ preventScroll: true }), 0);
      }
    }
  }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { closeNav(true); return; }
    if (e.key === 'Tab' && isOpen() && side) {
      // Trampa de foco dentro del drawer mientras está abierto
      const focusables = $$('a[href]', side).filter(el => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !side.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !side.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  // Si la ventana crece por encima de 1020 px, el drawer deja de existir
  window.addEventListener('resize', () => { if (window.innerWidth > 1020 && isOpen()) closeNav(false); });

  const sections = $$('section.doc-sec');
  const setActive = (id) => {
    const link = links.find(l => l.getAttribute('href') === '#' + id);
    links.forEach(l => {
      const on = l === link;
      l.classList.toggle('active', on);
      if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    if (link && crumb) {
      const t = link.getAttribute('data-title') || link.textContent.trim();
      crumb.textContent = t;
      document.title = `${t} · UI Kit · WJ Logistic`;
    }
  };
  // Sección activa: la última cuyo encabezado ya pasó la línea de lectura.
  // Funciona igual con scroll suave, saltos por hash y recargas a mitad de página.
  const pickActive = () => {
    if (!sections.length) return;
    const line = window.scrollY + Math.max(120, window.innerHeight * 0.28);
    let current = sections[0];
    for (const s of sections) {
      const top = s.getBoundingClientRect().top + window.scrollY;
      if (top <= line) current = s; else break;
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) current = sections[sections.length - 1];
    setActive(current.id);
  };
  let raf = null;
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = null; pickActive(); });
  }, { passive: true });
  window.addEventListener('resize', pickActive);
  pickActive();
}

/* ---------- 20. Código de tokens (se llena solo) ---------- */
function renderTokensCode() {
  const code = $('#tokens-code code');
  if (code) code.innerHTML = highlight(TOKENS_CSS);
}

/* ---------- Arranque ---------- */
function initKit() {
  renderIcons();
  renderSwatches();
  renderIconGrid();
  renderSnippets();
  renderTokensCode();
  buildLiveModal();
  wireToasts();
  wireSyncDemo();
  wireTabs();
  wireMoneyInputs();
  wireFormDemos();
  wireTable();
  wireMap();
  wireCopyButtons();
  wireNav();
  if ($('#amt-demo')) checkAmountDemo();
  const syncDemo = $('#sync-demo');
  if (syncDemo) {
    $$('.sync-bar', syncDemo).forEach(b => { b.hidden = b.getAttribute('data-state') !== 'offline'; });
  }
}
document.addEventListener('DOMContentLoaded', initKit);
