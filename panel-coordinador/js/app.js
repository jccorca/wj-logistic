/* ================= WJ Logistic · Mockup Panel del coordinador — mapa de pantallas, anotaciones y orquestación ================= */

const VIEWS = [
  { group: 'Operación', items: [
    { id: 'tablero', label: 'Tablero', icon: 'grid' },
    { id: 'rutas', label: 'Rutas del día', icon: 'route' },
    { id: 'nueva-ruta', label: 'Nueva ruta', icon: 'plus' },
    { id: 'ruta-R1', label: 'Ruta en curso · R1', icon: 'truck' },
    { id: 'optimizador', label: 'Optimizar ruta', icon: 'navigation' },
    { id: 'rendiciones', label: 'Rendiciones de ayer', icon: 'clock' },
    { id: 'ruta-Y3', label: 'Rendición por recibir · Y3', icon: 'cash' },
    { id: 'ruta-Y2', label: 'Rendición observada · Y2', icon: 'alert' },
    { id: 'ruta-Y1', label: 'Rendición validada · Y1', icon: 'check' }
  ]},
  { group: 'Combustible y novedades', items: [
    { id: 'combustible', label: 'Combustible · cargas', icon: 'fuel' },
    { id: 'reembolsos', label: 'Reembolsos de plata propia', icon: 'wallet' },
    { id: 'novedades', label: 'Novedades', icon: 'wrench' }
  ]},
  { group: 'Flota', items: [
    { id: 'flota', label: 'Flota', icon: 'truck' },
    { id: 'van-WJK 482', label: 'Ficha de van · WJK 482', icon: 'wrench' },
    { id: 'documentos', label: 'Documentos', icon: 'file' }
  ]},
  { group: 'Administración', items: [
    { id: 'clientes', label: 'Clientes', icon: 'store' },
    { id: 'cliente-c01', label: 'Ficha de cliente', icon: 'pin' },
    { id: 'reportes', label: 'Reportes', icon: 'chart' },
    { id: 'configuracion', label: 'Configuración', icon: 'settings' }
  ]}
];

const CAPTIONS = {
  tablero: '<b>Tablero del día</b> — KPIs de rutas, efectivo a rendir y recibido de ayer, descuadre oficial, combustible y documentos. Las alertas llevan al detalle con un clic.',
  rutas: '<b>Rutas del día</b> — Filtra por fecha y estado. Cambia a «Ayer» para ver las rutas que esperan rendición. «Nueva ruta» respeta una ruta por conductor y fecha.',
  'nueva-ruta': '<b>Nueva ruta</b> — Conductores ocupados y vans en taller o dadas de baja no se pueden elegir. «Agregar paradas» abre el directorio de clientes.',
  ruta: '<b>Detalle de ruta en curso</b> — Avance, caja parcial en vivo, paradas con evidencias y actividad reciente. Botón «Abrir optimizador» para reordenar pendientes. Prueba «Celular con señal» en la barra superior.',
  optimizador: '<b>Optimizar ruta</b> — Mapa esquemático y paradas numeradas. «Optimizar paradas» calcula una propuesta; aún no cambia nada hasta «Aplicar orden a la ruta». Clic en una tienda abre Google Maps.',
  rendiciones: '<b>Rendiciones de ayer</b> — El efectivo se recibe y se valida al día siguiente. Filtra «Por rendir» y abre una ruta para registrar el efectivo recibido.',
  rendicion: '<b>Detalle de rendición</b> — Liquidación de caja al cierre, formulario de efectivo recibido y diferencia oficial (recibido − a rendir). Si hay diferencia, pide comentario y la ruta queda Observada; con ajustes puedes cuadrarla y validarla.',
  combustible: '<b>Combustible</b> — Cargas con ticket y alertas automáticas de precio y rendimiento. Clic en una fila para aprobar u observar. La pestaña «Reembolsos» muestra la plata propia.',
  reembolsos: '<b>Reembolsos de plata propia</b> — Gastos y combustible pagados por el conductor. «En espera» se habilita al aprobar la carga; «Marcar reembolsado» registra medio de pago, autor y hora.',
  flota: '<b>Flota</b> — Tarjetas de las vans con odómetro, rendimiento y próximo service. Clic en una tarjeta abre su ficha.',
  van: '<b>Ficha de la van</b> — Mantenimiento preventivo, documentos y novedades de la van. «Registrar service» reinicia el contador a 5.000 km.',
  documentos: '<b>Documentos</b> — SOAT, tecnomecánica, impuesto y póliza por vehículo. «Renovar» actualiza entidad y vencimiento; los días de aviso se cambian en Configuración.',
  novedades: '<b>Novedades</b> — Reportes de los conductores. «Pasar a reparación» deja la van en taller; «Marcar resuelta» la libera si no hay otras novedades abiertas.',
  clientes: '<b>Clientes</b> — Directorio con búsqueda y filtro por zona. «Nuevo cliente» lo agrega al instante y queda disponible en «Nueva ruta → Agregar paradas».',
  cliente: '<b>Ficha de cliente</b> — Datos, indicaciones para la entrega y paradas de ejemplo del cliente. «Editar cliente» actualiza el directorio.',
  reportes: '<b>Reportes</b> — Caja, rendiciones, combustible y gastos por periodo. Los botones «CSV» descargan el reporte del periodo visible.',
  configuracion: '<b>Configuración</b> — Datos de la empresa, tolerancia de descuadre (afecta la validación de rendiciones), días de aviso de documentos (afectan el semáforo del tablero), precio de referencia del combustible, usuarios e integración del piloto (solo clientes y pedidos).'
};

const NOTES = {
  tablero: {
    sub: 'Vista inicial del coordinador. KPIs de operación, caja del día y rendiciones de ayer, más alertas accionables.',
    sections: [
      { h: 'Por qué así', ul: ['La primera tarjeta que mira el coordinador en la mañana es «Por rendir de ayer»: es la única con borde ámbar.', '«Descuadre de rendiciones» solo suma rutas con efectivo recibido; el aviso de cierre del conductor no cuenta como descuadre.', 'Cada KPI es clicable y lleva a la lista ya filtrada o a la pantalla relacionada.'] },
      { h: 'Conciliación del día siguiente', ul: ['El efectivo se recibe y se valida siempre al día siguiente del cierre.', 'La columna «Recibido» queda vacía (—) hasta que se registra; «Diferencia» es recibido − a rendir.'] }
    ],
    decision: 'Decisión cerrada: la rendición es al día siguiente. Al cerrar la ruta solo hay aviso de diferencia; el descuadre oficial aparece aquí al recibir el efectivo.'
  },
  rutas: {
    sub: 'Lista de rutas por fecha y estado. Es la puerta de entrada al detalle y a la creación de rutas.',
    sections: [
      { h: 'Reglas visibles', ul: ['Una ruta por conductor y fecha: en «Nueva ruta» los conductores ocupados ese día aparecen deshabilitados.', 'Muestra «Ayer · 25 dic» para encontrar las rutas que esperan rendición.', 'Las rutas cerradas muestran la diferencia de rendición, no la de cierre.'] }
    ],
    decision: 'Decisión cerrada: una ruta por conductor y fecha. El sistema bloquea el conductor y lo explica en el selector.'
  },
  'nueva-ruta': {
    sub: 'Formulario de planificación de ruta con cliente, vehículo, paradas y resumen de valores esperados.',
    sections: [
      { h: 'Validaciones', ul: ['Conductor ocupado ese día: aparece deshabilitado con el motivo.', 'Vans en taller o dadas de baja no se listan como asignables.', 'Cada parada exige monto esperado mayor que $ 0 y medio efectivo o transferencia.'] },
      { h: 'Después de guardar', ul: ['La ruta queda «Planificada» y el conductor la recibe al sincronizar su app.', 'Desde el detalle se puede optimizar antes de que salga o cuando pase a «En curso».'] }
    ]
  },
  ruta: {
    sub: 'Detalle de una ruta activa o planificada: avance, caja parcial, paradas, evidencias y actividad.',
    sections: [
      { h: 'Caja en vivo', ul: ['Recaudado en efectivo − combustible de caja − otros gastos de caja = efectivo a rendir.', 'Transferencias y plata propia se muestran aparte: no entran a la caja.', 'El conductor es quien cierra y declara; el panel solo acompaña.'] },
      { h: 'Evidencias y sin señal', ul: ['La columna «Evidencia» marca con cámara las paradas con foto (opcional o comprobante).', 'Con «Celular sin señal», la ruta muestra la última sincronización y avisa que pueden faltar registros recientes.'] }
    ],
    decision: 'Decisión cerrada: foto opcional (obligatoria si el monto difiere del esperado; comprobante obligatorio en transferencia) y sin firma.'
  },
  optimizador: {
    sub: 'Reordenamiento de paradas pendientes con mapa esquemático, ahorro estimado y aplicación explícita.',
    sections: [
      { h: 'Cómo calcula', ul: ['Toma como salida la última parada registrada (o la bodega si no hay ninguna) y vuelve a la bodega.', 'Vecino más cercano + mejora 2-opt; distancia vial ≈ línea recta × 1,32 a 24 km/h promedio.', 'Solo se reordenan paradas pendientes: las ya registradas no se mueven.'] },
      { h: 'Seguridad del cambio', ul: ['«Optimizar paradas» solo muestra la propuesta (punteado gris = actual, azul = propuesta).', '«Aplicar orden a la ruta» guarda orden anterior, nuevo, quién y cuándo.', '«Restaurar orden» devuelve las paradas al orden previo.'] }
    ],
    decision: 'Aplicar el orden envía el cambio a la app del conductor; si está sin señal, se envía cuando recupere la conexión.'
  },
  rendiciones: {
    sub: 'Bandeja del día siguiente: lo que falta por rendir y lo ya procesado hoy.',
    sections: [
      { h: 'Lógica', ul: ['Día D: el conductor cierra y declara. La ruta queda «Cerrada · pendiente de rendición».', 'Día D+1: registras el efectivo recibido. La diferencia oficial es recibido − a rendir.', 'Si cuadra (o queda dentro de la tolerancia), la ruta queda «Validada»; si no, «Observada» con comentario.'] }
    ],
    decision: 'Decisión cerrada: rendición siempre al día siguiente. Sin firma.'
  },
  rendicion: {
    sub: 'Liquidación del cierre y registro del efectivo recibido al día siguiente. Prueba el formulario con montos distintos.',
    sections: [
      { h: 'Formulario', ul: ['Al escribir el efectivo recibido, el resultado se calcula en vivo: cuadre exacto, falta o sobra.', 'Si falta o sobra, el comentario es obligatorio y la ruta pasa a «Observada».', 'Prueba Y3 para recibir y validar, e Y2 para ver una rendición ya observada.'] },
      { h: 'Observar y ajustar', ul: ['«Observar cierre sin recibir» deja constancia sin registrar efectivo.', '«Registrar ajuste» suma o resta al efectivo recibido efectivo; con diferencia $ 0 (o tolerancia) se habilita «Validar cierre».', 'Cada movimiento queda en la trazabilidad con autor y hora.'] }
    ],
    decision: 'El descuadre oficial nace aquí (recibido − a rendir). La diferencia de cierre del conductor es solo un aviso.'
  },
  combustible: {
    sub: 'Cargas de combustible con ticket; las que traen alertas llegan marcadas.',
    sections: [
      { h: 'Alertas automáticas', ul: ['Precio por galón 10 % o más por encima del de referencia.', 'Rendimiento fuera del rango de la van (8–14 km/gal).'] },
      { h: 'Aprobar u observar', ul: ['Al observar se exige comentario para el conductor.', 'Si la carga se pagó con «plata propia», al aprobar se habilita el reembolso correspondiente.'] }
    ],
    decision: 'Medios de pago: efectivo de caja, tarjeta empresa o plata propia (reembolsable). Solo efectivo y transferencia para cobros; sin cuenta corriente.'
  },
  reembolsos: {
    sub: 'Plata propia del conductor pendiente de pago, en espera o ya reembolsada.',
    sections: [
      { h: 'Estados', ul: ['Pendiente: gasto de ruta o combustible ya aprobado. Se puede pagar.', 'En espera: combustible con plata propia cuya carga aún no se aprueba; se habilita al aprobarla.', 'Reembolsado: pagado en efectivo, nómina o transferencia; queda con autor y hora.'] }
    ],
    decision: 'Decisión cerrada: la plata propia se acumula como reembolso pendiente y el administrador lo marca reembolsado.'
  },
  flota: {
    sub: 'Vista de tarjetas de las vans de la flota con estado, rendimiento y mantenimiento.',
    sections: [
      { h: 'Detalles', ul: ['Semáforo de mantenimiento: rojo a 1.000 km o menos, ámbar a 2.000 km o menos.', 'Vans en taller o dadas de baja no son asignables en «Nueva ruta».', 'Cada tarjeta abre la ficha de la van con documentos y novedades.'] }
    ]
  },
  van: {
    sub: 'Ficha de una van: ficha técnica, mantenimiento preventivo, documentos, cargas y novedades.',
    sections: [
      { h: 'Acciones', ul: ['«Registrar service» marca el odómetro actual como último service y programa el próximo a 5.000 km.', 'Los documentos se renuevan desde su propia tabla o desde Documentos.', 'Las novedades abiertas explican por qué una van está en taller.'] }
    ]
  },
  documentos: {
    sub: 'Semáforo de SOAT, tecnomecánica, impuesto vehicular y póliza por vehículo.',
    sections: [
      { h: 'Umbrales configurables', ul: ['Primer aviso, segundo aviso y aviso crítico (por defecto 30 · 15 · 7 días).', 'Vencidos y por vencer aparecen en el tablero y como alerta en la app del conductor.', 'Renovar actualiza entidad y fecha; queda con autor y hora.'] }
    ]
  },
  novedades: {
    sub: 'Reportes de vehículo hechos por los conductores desde la app: golpes, mecánica, llantas, multas.',
    sections: [
      { h: 'Ciclo de vida', ul: ['Reportada: el coordinador decide si pasa a reparación o se resuelve directo.', 'En reparación: la van queda en taller y no se puede asignar.', 'Resuelta: exige nota de cómo se resolvió; libera la van si no hay otras novedades abiertas.'] }
    ],
    decision: 'Las novedades no bloquean el cierre de la ruta ni la caja del conductor; son información para flota.'
  },
  clientes: {
    sub: 'Directorio de clientes del piloto con búsqueda en vivo y filtro por zona.',
    sections: [
      { h: 'Búsqueda y filtro', ul: ['La búsqueda filtra por nombre, dirección, municipio o contacto sin recargar la pantalla.', 'Las indicaciones para la entrega son las notas que ve el conductor en la parada.', 'Los clientes nuevos quedan disponibles al instante en «Nueva ruta → Agregar paradas».'] }
    ],
    decision: 'Decisión cerrada: la integración del piloto solo cubre clientes y pedidos.'
  },
  cliente: {
    sub: 'Ficha del cliente: contacto, indicaciones de entrega y paradas de ejemplo.',
    sections: [
      { h: 'Editar', ul: ['«Editar cliente» cambia los datos del directorio y las indicaciones para futuras paradas.', 'En el piloto, los pedidos del cliente llegarán por la integración de pedidos.'] }
    ]
  },
  reportes: {
    sub: 'Resumen por periodo con exportación CSV: caja, rendiciones, combustible, reembolsos y gastos.',
    sections: [
      { h: 'Lectura', ul: ['El descuadre oficial solo cuenta rutas cerradas con efectivo recibido.', 'El precio por estación se compara contra el precio de referencia configurado.', 'Cambia entre «Ayer», «Hoy» y «Diciembre» para ver el efecto en los totales.'] }
    ]
  },
  configuracion: {
    sub: 'Parámetros del negocio que afectan el resto del panel.',
    sections: [
      { h: 'Qué cambia cada cosa', ul: ['Tolerancia de descuadre: con $ 0 toda diferencia queda observada; con un monto, las diferencias menores se pueden validar.', 'Días de aviso de documentos: cambian los semáforos del tablero y de la lista de documentos.', 'Precio de referencia del combustible: base de las alertas de precio por galón.'] },
      { h: 'Reglas fijas (solo lectura)', ul: ['Rendición al día siguiente.', 'Solo efectivo y transferencia; sin cuenta corriente.', 'Foto opcional, obligatoria si el monto difiere; comprobante obligatorio en transferencias; sin firma.', 'Integración del piloto: solo clientes y pedidos.'] }
    ],
    decision: 'Estas reglas reflejan las 8 decisiones cerradas con el dueño el 26/12/2026.'
  }
};

function notesKey(view) {
  if (view.indexOf('ruta-') === 0) { const r = getRoute(view.slice(5)); return r && isClosed(r) ? 'rendicion' : 'ruta'; }
  if (view.indexOf('van-') === 0) return 'van';
  if (view.indexOf('cliente-') === 0) return 'cliente';
  return view;
}
function viewTitle(view) {
  if (view.indexOf('ruta-') === 0) { const r = getRoute(view.slice(5)); return r ? `${r.name} · ${r.id}` : 'Ruta'; }
  if (view.indexOf('van-') === 0) return 'Van ' + view.slice(4);
  if (view.indexOf('cliente-') === 0) { const c = getClient(view.slice(8)); return c ? c.name : 'Cliente'; }
  const names = { tablero: 'Tablero', rutas: 'Rutas', 'nueva-ruta': 'Nueva ruta', optimizador: 'Optimizar ruta', rendiciones: 'Rendiciones', combustible: 'Combustible', reembolsos: 'Reembolsos', flota: 'Flota', documentos: 'Documentos', novedades: 'Novedades', clientes: 'Clientes', reportes: 'Reportes', configuracion: 'Configuración' };
  return names[view] || 'Panel';
}
function urlFor(view) {
  if (view.indexOf('ruta-') === 0) return 'panel.wjlogistic.co/rutas/' + view.slice(5);
  if (view.indexOf('van-') === 0) return 'panel.wjlogistic.co/flota/' + encodeURIComponent(view.slice(4));
  if (view.indexOf('cliente-') === 0) return 'panel.wjlogistic.co/clientes/' + view.slice(8);
  if (view === 'reembolsos') return 'panel.wjlogistic.co/combustible/reembolsos';
  if (view === 'nueva-ruta') return 'panel.wjlogistic.co/rutas/nueva';
  return 'panel.wjlogistic.co/' + view;
}

function screenHTML() {
  const v = state.view;
  switch (v) {
    case 'tablero': return renderTablero();
    case 'rutas': return renderRutas();
    case 'rendiciones': return renderRendiciones();
    case 'optimizador': return renderOptimizador();
    case 'nueva-ruta': return renderNuevaRuta();
    case 'combustible': case 'reembolsos': return renderCombustible();
    case 'flota': return renderFlota();
    case 'documentos': return renderDocumentos();
    case 'novedades': return renderNovedades();
    case 'clientes': return renderClientes();
    case 'reportes': return renderReportes();
    case 'configuracion': return renderConfiguracion();
    default:
      if (v.indexOf('ruta-') === 0) return renderRoute(v);
      if (v.indexOf('van-') === 0) return renderVan(v);
      if (v.indexOf('cliente-') === 0) return renderCliente(v);
      return renderTablero();
  }
}

function renderApp(keepScroll) {
  const prevMain = document.getElementById('p-main');
  const top = keepScroll && prevMain ? prevMain.scrollTop : 0;
  const app = document.getElementById('p-app'); if (!app) return;
  app.innerHTML = sideNavHTML() + `<main class="p-main" id="p-main">${screenHTML()}</main>`;
  const nextMain = document.getElementById('p-main');
  if (nextMain) nextMain.scrollTop = top;
  renderModal();
  syncChrome();
  renderReview();
  showToast();
  if (state.view === 'clientes') applyClientFilter();
}

/* ---------- Marco de revisión: mapa, notas y chrome ---------- */
function renderReview() {
  const map = document.getElementById('screen-map');
  if (map) {
    map.innerHTML = `<div class="pane-h"><span class="pane-ic">${I('grid', 15)}</span><div class="pane-t"><b>Pantallas del panel</b><span>Clic para navegar</span></div><button type="button" class="pane-close" onclick="closeDrawers()" aria-label="Cerrar pantallas">${I('x', 16)}</button></div>
      <div class="map-list">${VIEWS.map(g => `<div class="map-group">${g.group}</div>${g.items.map(it => `<button type="button" class="sm-item${state.view === it.id ? ' active' : ''}" onclick="go('${it.id}')">${I(it.icon || 'grid', 15)}<span>${it.label}</span></button>`).join('')}`).join('')}</div>
      <div class="pane-foot">${I('info', 13)} <span>Prueba también los modales: aprobar combustible, marcar reembolso, renovar documento, invitar usuario o agregar paradas a una ruta nueva.</span></div>`;
  }
  const notes = document.getElementById('notes');
  const key = notesKey(state.view), n = NOTES[key] || NOTES.tablero;
  if (notes) {
    notes.innerHTML = `<div class="pane-h"><span class="pane-ic">${I('note', 15)}</span><div class="pane-t"><b>Anotaciones de diseño</b><span>${esc(viewTitle(state.view))}</span></div><button type="button" class="pane-close" onclick="closeDrawers()" aria-label="Cerrar anotaciones">${I('x', 16)}</button></div>
      <div class="notes-body">
        <div class="note-title">${esc(viewTitle(state.view))}</div>
        <div class="note-sub">${n.sub}</div>
        ${n.sections.map(s => `<div class="note-block"><h5>${s.h}</h5><ul>${s.ul.map(li => `<li>${li}</li>`).join('')}</ul></div>`).join('')}
        ${n.decision ? `<div class="note-decision">${I('shield', 15)}<div><b>Decisión de negocio</b><span>${n.decision}</span></div></div>` : ''}
        <div class="note-tags"><span class="note-tag amber">Mockup v0.2</span><span class="note-tag">Escritorio</span><span class="note-tag blue">Datos de ejemplo</span></div>
      </div>`;
  }
  const cap = document.getElementById('stage-caption');
  if (cap) cap.innerHTML = CAPTIONS[key] || CAPTIONS.tablero;
}

function syncChrome() {
  const url = document.getElementById('b-url'); if (url) url.textContent = urlFor(state.view);
  document.title = `WJ Logistic · Panel · ${viewTitle(state.view)}`;
  const back = document.getElementById('b-back'), fwd = document.getElementById('b-fwd');
  if (back) { back.classList.toggle('disabled', nav.idx <= 0); back.onclick = goBack; back.title = 'Atrás'; }
  if (fwd) { fwd.classList.toggle('disabled', nav.idx >= nav.stack.length - 1); fwd.onclick = goForward; fwd.title = 'Adelante'; }
  const live = document.getElementById('b-live');
  if (live) {
    live.className = 'b-live' + (state.phoneOnline ? '' : ' off');
    live.innerHTML = state.phoneOnline ? '<span class="live-dot"></span>Datos en vivo' : '<span class="live-dot off"></span>Celular de Andrés sin señal';
  }
  const bo = document.getElementById('btn-online');
  if (bo) {
    bo.innerHTML = `${I(state.phoneOnline ? 'wifi' : 'wifiOff', 14)} ${state.phoneOnline ? 'Celular con señal' : 'Celular sin señal'}`;
    bo.classList.toggle('warn', !state.phoneOnline);
    bo.title = 'Simula que el celular de Andrés (Ruta Norte) se queda sin señal o la recupera';
  }
  const bm = document.getElementById('btn-map'); if (bm) bm.innerHTML = `${I('grid', 14)} Pantallas`;
  const bn = document.getElementById('btn-notes'); if (bn) bn.innerHTML = `${I('note', 14)} Anotaciones`;
  const rb = document.querySelector('.review-actions button:last-child'); if (rb) rb.innerHTML = `${I('refresh', 14)} Reiniciar demo`;
  syncReviewButtons();
}

/* ---------- Arranque ---------- */
let wasNarrow = null;
function applyBreakpointDefaults() {
  const narrow = isNarrow();
  if (narrow) document.body.classList.remove('map-open', 'notes-open');
  else document.body.classList.add('map-open', 'notes-open');
  wasNarrow = narrow;
  syncReviewButtons();
}
function initPanel() {
  applyBreakpointDefaults();
  if (isNarrow()) document.body.classList.remove('map-open', 'notes-open');
  renderApp(false);
  window.addEventListener('resize', () => {
    const narrow = isNarrow();
    if (narrow !== wasNarrow) { wasNarrow = narrow; applyBreakpointDefaults(); }
    else syncReviewButtons();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (state.modal) closeModal();
      else if (isNarrow() && (document.body.classList.contains('map-open') || document.body.classList.contains('notes-open'))) closeDrawers();
    }
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPanel);
else initPanel();
