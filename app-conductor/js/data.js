/* ================= WJ Logistic · Mockup App del conductor — datos de ejemplo, mapa de pantallas y notas ================= */

const VIEWS = [
  { group: 'Acceso', items: [
    { id: 'login', label: 'Ingreso (PIN)' },
    { id: 'route', label: 'Ruta (hoy)' },
    { id: 'route-empty', label: 'Ruta sin asignar' }
  ]},
  { group: 'Paradas', items: [
    { id: 'stop-pending', label: 'Detalle de parada' },
    { id: 'deliver', label: 'Entrega' },
    { id: 'nodrop', label: 'No entrega' },
    { id: 'stop-done', label: 'Parada registrada' }
  ]},
  { group: 'Operación', items: [
    { id: 'fuel', label: 'Cargar combustible' },
    { id: 'expense', label: 'Gastos de ruta' },
    { id: 'novelty', label: 'Novedades del vehículo' },
    { id: 'close', label: 'Cerrar ruta y caja' },
    { id: 'sync', label: 'Sincronización' },
    { id: 'more', label: 'Más' }
  ]}
];

const CAPTIONS = {
  'login': '<b>Ingreso (PIN)</b> — Acceso rápido con celular y PIN de 4 dígitos. Tocá cualquier PIN (menos 0000) para entrar.',
  'route': '<b>Ruta (hoy)</b> — Cabecera, avance y paradas. Tocá una parada para abrir el detalle; probá “Cargar combustible” o “Cerrar ruta”.',
  'route-empty': '<b>Ruta sin asignar</b> — Estado vacío cuando el coordinador todavía no asignó ruta. El botón reintenta la descarga.',
  'stop-pending': '<b>Detalle de parada</b> — Datos para decidir y navegar: cliente, dirección, monto esperado, notas y enlace a Google Maps.',
  'deliver': '<b>Registrar entrega</b> — Foto opcional; obligatoria si el monto cambia. Transferencia sin comprobante no se guarda.',
  'nodrop': '<b>No entrega</b> — Motivo obligatorio y foto opcional. No suma ni resta a la caja.',
  'stop-done': '<b>Parada registrada</b> — Resumen de solo lectura con opción de reabrir (solo si la ruta no está cerrada).',
  'fuel': '<b>Cargar combustible</b> — Ticket obligatorio, placa fija y avisos no bloqueantes. “Plata propia” queda como reembolso pendiente.',
  'expense': '<b>Gastos de ruta</b> — Efectivo de caja descuenta del efectivo a rendir; plata propia suma al reembolso pendiente.',
  'novelty': '<b>Novedad del vehículo</b> — Reporte para el coordinador; no bloquea la ruta.',
  'close': '<b>Cerrar ruta y caja</b> — El efectivo se rinde al día siguiente. Al cerrar solo declarás cuánto llevás; el descuadre oficial se calcula mañana.',
  'sync': '<b>Sincronización</b> — Cola local (outbox), última sincronización y botón Reintentar. Probalo con “Sin señal”.',
  'more': '<b>Más</b> — Gastos, novedades, sincronización, reembolsos de plata propia, ayuda y cerrar sesión.'
};

const NOTES = {
  'login': {
    sub: 'Acceso del conductor a la PWA instalada.',
    sections: [
      { h: 'Qué muestra', ul: ['Logo WJ Logistic, celular precargado y PIN de 4 dígitos.', 'Teclado numérico grande (uso con una mano) y enlace de ayuda para PIN olvidado.'] },
      { h: 'Estados', ul: ['PIN incompleto, PIN incorrecto (0000 en el mockup) y bloqueo tras 5 intentos (no se simula).', 'Sesión persistente: si ya hay sesión y ruta descargada, entra directo a Ruta.'] }
    ],
    decision: 'PWA instalable: el acceso es dentro del navegador; no hay tiendas de apps ni usuario/contraseña adicional.'
  },
  'route': {
    sub: 'Pantalla principal del día.',
    sections: [
      { h: 'Jerarquía', ul: ['Cabecera azul: saludo, ruta, fecha, van y placa.', 'Píldora de sincronización: “Al día”, “Sin señal · N pendientes” o “Sincronizando…”.', 'Tarjeta de avance con efectivo recaudado, transferencias y paradas por entregar.', 'Siguiente parada destacada en ámbar; el resto sigue el orden planificado.', 'Acciones rápidas: Cargar combustible y Cerrar ruta.'] },
      { h: 'Estados', ul: ['Con señal / sin señal (el aviso ámbar aparece sin conexión).', 'Entregadas ocultas por defecto, con enlace para mostrarlas.', 'Cuando no quedan pendientes, invita a cerrar la ruta.', 'Ruta cerrada: solo lectura, con acceso al resumen del cierre.'] }
    ],
    decision: 'Una ruta por conductor y fecha. El conductor no reordena paradas: el orden lo define el coordinador (u optimizador).'
  },
  'route-empty': {
    sub: 'Estado vacío de Ruta cuando no hay ruta asignada.',
    sections: [
      { h: 'Qué muestra', ul: ['Mensaje “Hoy no tenés ruta asignada”, ilustración liviana y botón Reintentar descarga.', 'Sin barra inferior: no hay Combustible ni Caja que usar sin ruta.'] },
      { h: 'Comportamiento', ul: ['Con señal: reintenta la descarga y avisa si sigue sin ruta.', 'Sin señal: explica que la descarga se hace cuando vuelva la conexión.'] }
    ],
    decision: 'Mismo estado de la PWA con datos locales vacíos: no se borra la sesión.'
  },
  'stop-pending': {
    sub: 'Detalle de una parada pendiente.',
    sections: [
      { h: 'Contenido', ul: ['Cliente, dirección, barrio/ciudad, tipo de parada y notas del pedido.', 'Monto esperado y medio esperado (efectivo o transferencia).', 'Llamar al cliente y Abrir en Google Maps (enlace real en el mockup).', 'Acciones principales: Entregado / No entregado.'] },
      { h: 'Reglas', ul: ['Google Maps se abre con lat/lng: https://www.google.com/maps/dir/?api=1&destination=lat,lng.', 'El conductor no edita dirección ni monto esperado.', 'Si la ruta ya está cerrada, no se muestran acciones.'] }
    ],
    decision: 'Navegación con Google Maps (app nativa del celular); sin costo de API.'
  },
  'deliver': {
    sub: 'Formulario de entrega y cobro.',
    sections: [
      { h: 'Campos', ul: ['Monto cobrado (prellenado con el esperado).', 'Medio: efectivo o transferencia.', 'Receptor y cédula (opcionales).', 'Foto opcional; motivo de diferencia y observaciones.'] },
      { h: 'Validaciones', ul: ['Monto mayor a 0.', 'Si el monto difiere del esperado: motivo obligatorio y foto obligatoria.', 'Transferencia: foto del comprobante obligatoria.', 'Sin firma del cliente y sin cuenta corriente en el MVP.'] }
    ],
    decision: 'La transferencia no suma al efectivo a rendir. Foto opcional por defecto; se vuelve obligatoria solo con diferencia de monto o transferencia. Sin conexión se guarda igual y entra a la cola.'
  },
  'nodrop': {
    sub: 'Registro de una parada no entregada.',
    sections: [
      { h: 'Campos', ul: ['Motivo obligatorio (cliente ausente, local cerrado, rechazó el pedido, dirección errada, otro).', 'Foto opcional y observaciones.', 'Si el motivo es “Otro”, las observaciones son obligatorias.'] },
      { h: 'Efecto', ul: ['La parada pasa a No entregada sin afectar la caja.', 'Queda visible en el panel para reprogramar o devolver el pedido.'] }
    ],
    decision: 'Motivo estructurado para que el coordinador pueda decidir sin llamar al conductor.'
  },
  'stop-done': {
    sub: 'Parada ya registrada (solo lectura).',
    sections: [
      { h: 'Contenido', ul: ['Resumen: monto cobrado, medio, receptor, diferencia si existe, foto y hora.', 'Botón Reabrir parada con confirmación en línea y aviso de historial.'] },
      { h: 'Reglas', ul: ['Reabrir solo si la ruta no está cerrada.', 'Si la ruta está cerrada, no hay acciones: solo lectura.', 'Reabrir no borra el registro anterior: queda en historial.'] }
    ],
    decision: 'El cierre validado es inmutable para el conductor; toda corrección queda con historial.'
  },
  'fuel': {
    sub: 'Registro de carga de combustible.',
    sections: [
      { h: 'Campos', ul: ['Vehículo fijo de la ruta (WJK 482), último odómetro conocido.', 'Foto del ticket (obligatoria): placa, galones, total y odómetro.', 'Monto, galones, odómetro, estación (Terpel, Biomax, Mobil, Primax, otra).', 'Medio: efectivo de caja, tarjeta empresa o plata propia.'] },
      { h: 'Avisos no bloqueantes', ul: ['Odómetro menor o igual al último conocido.', 'Valor por galón a más del 15 % del precio de referencia.', 'Consumo fuera del rango de la van (8–14 km/gal).', 'Posible carga duplicada (mismo monto y galones).'] }
    ],
    decision: 'Solo efectivo de caja descuenta del efectivo a rendir. Plata propia se acumula como reembolso pendiente; el coordinador lo marca reembolsado. La carga queda pendiente de validación.'
  },
  'expense': {
    sub: 'Gastos de la ruta distintos al combustible.',
    sections: [
      { h: 'Campos', ul: ['Tipo: peaje, viático, parqueadero u otro.', 'Monto, descripción y comprobante opcional.', 'Medio: efectivo de caja o plata propia.'] },
      { h: 'Efecto en caja', ul: ['Efectivo de caja: descuenta del efectivo a rendir.', 'Plata propia: no toca la caja y suma al reembolso pendiente.'] }
    ],
    decision: 'Mismo tratamiento que el combustible: caja vs. plata propia. El admin marca el reembolso cuando lo paga (efectivo o nómina).'
  },
  'novelty': {
    sub: 'Reporte de daños o novedades de la van.',
    sections: [
      { h: 'Campos', ul: ['Tipo: mecánica, choque, multa, cubierta, limpieza u otro.', 'Descripción obligatoria, foto opcional y costo estimado opcional.'] },
      { h: 'Flujo', ul: ['La novedad llega al panel del coordinador.', 'El coordinador decide si pasa la van a taller; si es así, no se asigna a otra ruta.'] }
    ],
    decision: 'No bloquea el cierre de la ruta ni la caja; es información para flota.'
  },
  'close': {
    sub: 'Cierre de ruta y declaración del efectivo.',
    sections: [
      { h: 'Resumen en vivo', ul: ['Recogido en efectivo − combustible de caja − otros gastos de caja = efectivo a rendir.', 'Transferencias y plata propia se muestran aparte: no entran a la caja.'], formula: true },
      { h: 'Pasos', ul: ['Odómetro de llegada (mayor o igual al de salida y al último registrado).', 'Efectivo declarado: lo que el conductor cuenta y lleva.', 'Aviso inmediato si falta o sobra, sin marcarlo aún como descuadre.', 'Confirmación explícita con resumen antes de cerrar.'] },
      { h: 'Después de cerrar', ul: ['La ruta queda “Cerrada · pendiente de rendición”.', 'Al día siguiente el coordinador registra el efectivo recibido y valida u observa.', 'El conductor ya no edita paradas, gastos ni cierre.'] }
    ],
    decision: 'Decisión cerrada: rendición siempre al día siguiente. Al cerrar se compara efectivo declarado vs. a rendir solo como aviso; el descuadre oficial es efectivo recibido − a rendir.'
  },
  'sync': {
    sub: 'Estado de la cola de sincronización.',
    sections: [
      { h: 'Qué muestra', ul: ['Estado general: al día, sin señal, sincronizando o con pendientes.', 'Contadores de registros y fotos en cola, última sincronización y botón Reintentar.', 'Detalle de cada elemento pendiente.'] },
      { h: 'Cómo funciona', ul: ['Cada cambio se guarda primero en IndexedDB con un UUID generado en el teléfono.', 'Al volver la señal se envía en orden: ruta/paradas, entregas, fotos y cierre.', 'Los reintentos hacen upsert por UUID: nunca duplican.', 'Reintentar siempre está disponible, incluso sin señal (avisa y espera).'] }
    ],
    decision: 'Outbox propio en IndexedDB. Las fotos suben aparte y el registro puede llegar antes que la imagen (queda “evidencia pendiente”).'
  },
  'more': {
    sub: 'Menú secundario del conductor.',
    sections: [
      { h: 'Accesos', ul: ['Gastos de ruta, Novedades del vehículo y Sincronización (con contador de pendientes).', 'Reembolsos de plata propia: combustible y gastos pagados por el conductor.', 'Ayuda y Cerrar sesión.'] },
      { h: 'Estados', ul: ['Gastos y combustible se bloquean si la ruta ya está cerrada.', 'Cerrar sesión pide confirmación y vuelve al ingreso con PIN.'] }
    ],
    decision: 'La barra inferior tiene tres destinos (Ruta, Combustible y Más). Caja y sincronización se alcanzan desde Ruta y Más, no como destinos sueltos.'
  }
};

const REASONS_NO_DELIVERY = [
  'Cliente ausente', 'Local cerrado', 'Rechazó el pedido', 'Dirección errada', 'Sin dinero para pagar', 'Otro'
];
const DIFF_REASONS = [
  'Descuento acordado', 'Producto no disponible', 'Error de carga', 'Cliente ausente', 'Otro'
];
const FUEL_STATIONS = ['Terpel', 'Biomax', 'Mobil', 'Primax', 'Otra estación'];
const FUEL_REF_PRICE = 16900; // $/gal de referencia (gasolina corriente, dic. 2026, aprox.)
const ODO_START = 42810;

function createStops() {
  return [
    { id: 's01', order: 1, client: 'Tienda La Esquina', address: 'Carrera 50 # 38-20, Barrio París', city: 'Bello', phone: '300 555 0101', lat: 6.3375, lng: -75.5580, expected: 185000, method: 'efectivo', type: 'entrega', notes: 'Cobrar al recibir. Factura física.', status: 'entregada', collected: 185000, collectMethod: 'efectivo', receiver: 'Marta Gómez', receiverDoc: '43.512.887', photo: true, diffReason: '', observation: '', completedAt: '08:14', history: [] },
    { id: 's02', order: 2, client: 'Supermercado El Trigal', address: 'Calle 44 # 52-18, Barrio Manchester', city: 'Bello', phone: '301 555 0134', lat: 6.3298, lng: -75.5522, expected: 240000, method: 'transferencia', type: 'entrega', notes: 'Transferencia antes de descargar. Enviar comprobante.', status: 'entregada', collected: 240000, collectMethod: 'transferencia', receiver: 'Julián Restrepo', receiverDoc: '71.984.220', photo: true, diffReason: '', observation: '', completedAt: '08:42', history: [] },
    { id: 's03', order: 3, client: 'Tienda Doña Rosa', address: 'Carrera 46 # 50-12, El Recreo', city: 'Copacabana', phone: '312 555 0177', lat: 6.3486, lng: -75.5090, expected: 96000, method: 'efectivo', type: 'entrega', notes: '', status: 'entregada', collected: 96000, collectMethod: 'efectivo', receiver: 'Rosa Elena Muñoz', receiverDoc: '32.456.789', photo: true, diffReason: '', observation: '', completedAt: '09:12', history: [] },
    { id: 's04', order: 4, client: 'Autoservicio La Estrella', address: 'Calle 15 # 18-40, Centro', city: 'Girardota', phone: '310 555 0120', lat: 6.3778, lng: -75.4470, expected: 150000, method: 'efectivo', type: 'entrega', notes: '', status: 'entregada', collected: 150000, collectMethod: 'efectivo', receiver: 'Carlos Mario Vélez', receiverDoc: '70.123.456', photo: false, diffReason: '', observation: 'Recibió el celular del local.', completedAt: '09:41', history: [] },
    { id: 's05', order: 5, client: 'Minimercado El Roble', address: 'Carrera 19 # 16-08, El Llano', city: 'Girardota', phone: '305 555 0166', lat: 6.3806, lng: -75.4436, expected: 310000, method: 'transferencia', type: 'entrega', notes: 'Ya enviaron comprobante por WhatsApp.', status: 'entregada', collected: 310000, collectMethod: 'transferencia', receiver: 'Sandra Milena Ruiz', receiverDoc: '1.036.654.221', photo: true, diffReason: '', observation: '', completedAt: '09:58', history: [] },
    { id: 's06', order: 6, client: 'Tienda La Familia', address: 'Calle 10 # 14-25, Centro', city: 'Barbosa', phone: '301 555 0142', lat: 6.4380, lng: -75.3315, expected: 125000, method: 'efectivo', type: 'entrega', notes: 'Preguntar por don Álvaro. Entregar antes de las 12:00.', status: 'pendiente' },
    { id: 's07', order: 7, client: 'Panadería La Espiga', address: 'Carrera 12 # 9-30, Centro', city: 'Barbosa', phone: '314 555 0188', lat: 6.4352, lng: -75.3338, expected: 68000, method: 'efectivo', type: 'entrega', notes: 'Cobrar al recibir.', status: 'pendiente' },
    { id: 's08', order: 8, client: 'Tienda El Guadual', address: 'Calle 32 # 28-15, Centro', city: 'San Pedro de los Milagros', phone: '302 555 0119', lat: 6.4597, lng: -75.3800, expected: 54000, method: 'efectivo', type: 'entrega', notes: '', status: 'pendiente' },
    { id: 's09', order: 9, client: 'Supermercado La 45', address: 'Carrera 45 # 12-60, La Ceiba', city: 'Girardota', phone: '311 555 0153', lat: 6.3760, lng: -75.4485, expected: 420000, method: 'transferencia', type: 'entrega', notes: 'Transferencia antes de descargar. Enviar comprobante por WhatsApp.', status: 'pendiente' },
    { id: 's10', order: 10, client: 'Tiendita El Ahorro', address: 'Calle 49 # 44-10, La Azulita', city: 'Copacabana', phone: '320 555 0171', lat: 6.3460, lng: -75.5108, expected: 73000, method: 'efectivo', type: 'entrega', notes: '', status: 'pendiente' },
    { id: 's11', order: 11, client: 'Distribuidora La Cosecha', address: 'Carrera 48 # 36-70, Niquía', city: 'Bello', phone: '304 555 0130', lat: 6.3368, lng: -75.5450, expected: 280000, method: 'transferencia', type: 'entrega', notes: 'Recibe en bodega, entrada por la parte de atrás.', status: 'pendiente' },
    { id: 's12', order: 12, client: 'Tienda Los Paisas', address: 'Calle 37 # 50-22, París', city: 'Bello', phone: '313 555 0164', lat: 6.3402, lng: -75.5568, expected: 112000, method: 'efectivo', type: 'entrega', notes: '', status: 'pendiente' },
    { id: 's13', order: 13, client: 'Minimercado Central', address: 'Carrera 45 # 48-90, El Recreo', city: 'Copacabana', phone: '300 555 0185', lat: 6.3478, lng: -75.5082, expected: 64000, method: 'efectivo', type: 'entrega', notes: '', status: 'pendiente' },
    { id: 's14', order: 14, client: 'Tienda El Porvenir', address: 'Calle 13 # 20-18, Centro', city: 'Girardota', phone: '315 555 0107', lat: 6.3788, lng: -75.4452, expected: 89000, method: 'efectivo', type: 'entrega', notes: '', status: 'pendiente' }
  ];
}

function createInitialState() {
  return {
    online: true,
    annotations: true,
    view: 'route',
    screen: 'route',
    modal: null,
    routeEmptyMessage: '',
    stopId: null,
    reopenConfirm: false,
    showDone: false,
    showFuelHistory: true,
    nowMin: 632, // 10:32
    login: { pin: '', error: '', attempts: 0 },
    sync: { status: 'idle', lastSync: '10:28', retries: 0, log: [] },
    outbox: [],
    syncBack: 'more',
    forms: {},
    closed: null,
    driver: { name: 'Andrés Pérez', short: 'Andrés', initials: 'AP', phone: '300 123 4567', doc: '1.017.884.552' },
    route: {
      code: 'Ruta Norte', date: 'Sábado 26 de diciembre', van: { plate: 'WJK 482', model: 'Renault Kangoo 2022', odometerStart: ODO_START },
      lastFuelOdometer: 42845
    },
    stops: createStops(),
    fuelLogs: [
      { id: 'f0', station: 'Terpel', amount: 142800, gallons: 8.4, odometer: 42845, method: 'efectivo_caja', ticket: true, at: '08:12', status: 'aprobada' }
    ],
    expenses: [
      { id: 'e0', type: 'Peaje', amount: 12400, desc: 'Peaje Autopista Norte · Bello', receipt: false, method: 'plata_propia', at: '08:05' }
    ],
    novelties: []
  };
}

let state = createInitialState();

function getStop(id) { return state.stops.find(s => s.id === id); }
function currentStop() { return getStop(state.stopId); }
function nextPending() { return state.stops.find(s => s.status === 'pendiente'); }
function pendingStops() { return state.stops.filter(s => s.status === 'pendiente'); }
function pendingCount() { return pendingStops().length; }
function deliveredCount() { return state.stops.filter(s => s.status === 'entregada').length; }
function notDeliveredCount() { return state.stops.filter(s => s.status === 'no_entregada').length; }
function lastDone() {
  const done = state.stops.filter(s => s.status === 'entregada' || s.status === 'no_entregada');
  return done.length ? done[done.length - 1] : state.stops[0];
}

/* ---------- Cálculos de caja y reembolsos ---------- */
function cashCollected() {
  return state.stops.filter(s => s.status === 'entregada' && s.collectMethod === 'efectivo').reduce((a, s) => a + s.collected, 0);
}
function transferCollected() {
  return state.stops.filter(s => s.status === 'entregada' && s.collectMethod === 'transferencia').reduce((a, s) => a + s.collected, 0);
}
function cashFuel() { return state.fuelLogs.filter(f => f.method === 'efectivo_caja').reduce((a, f) => a + f.amount, 0); }
function cashExpenses() { return state.expenses.filter(e => e.method === 'efectivo_caja').reduce((a, e) => a + e.amount, 0); }
function cashOut() { return cashFuel() + cashExpenses(); }
function cashToDeliver() { return cashCollected() - cashOut(); }
function ownFuel() { return state.fuelLogs.filter(f => f.method === 'plata_propia'); }
function ownExpenses() { return state.expenses.filter(e => e.method === 'plata_propia'); }
function ownPendingTotal() {
  return ownFuel().reduce((a, f) => a + f.amount, 0) + ownExpenses().reduce((a, e) => a + e.amount, 0);
}
function outboxDataCount() { return state.outbox.filter(o => o.type === 'registro').length; }
function outboxPhotoCount() { return state.outbox.filter(o => o.type === 'foto').length; }

/* ---------- Reloj simulado ---------- */
function timeLabel(addMin = 0) {
  const total = state.nowMin + addMin;
  const h = Math.floor(total / 60) % 24, m = total % 60;
  return `${pad2(h)}:${pad2(m)}`;
}
function advanceClock(mins = 1) {
  state.nowMin += mins;
  return timeLabel();
}
