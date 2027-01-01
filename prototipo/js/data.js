/* ================= WJ Logistic · Prototipo — datos y utilidades ================= */

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h6.5"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M2 21h14"/><path d="M7 8h4v4H7z"/><path d="M14 9h2.5a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
  truck: '<path d="M1 4h14v12H1z"/><path d="M15 8h4l3 3v5h-7V8z"/><circle cx="6" cy="18.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16.2a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7" fill="currentColor"/>',
  wifiOff: '<path d="M1 1l22 22M16.7 12.9a10 10 0 0 0-2.8-1.7M5.5 12.5a10 10 0 0 1 4.2-2.5M8.5 5.5A15 15 0 0 1 22 8.8M9 16.2a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="20" r=".7" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.8 2.2"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  receipt: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.5M12 8h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  dots: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M3 21v-5h5M21 3v5h-5"/>',
  map: '<path d="M1 6v16l7-3 8 3 7-3V3l-7 3-8-3z"/><path d="M8 3v16M16 6v16"/>',
  navigation: '<path d="M3 11l19-9-9 19-2-8-8-2z"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>'
};
function I(name, size = 18, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
}

/* ---------- formatos ---------- */
const nfCOP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const fmt = n => nfCOP.format(Math.round(Number(n) || 0)).replace(/\u00a0/g, ' ');
const fmtNum = (n, d = 0) => new Intl.NumberFormat('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(n) || 0);
const fmtGal = n => fmtNum(n, 2);
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
const parseNum = v => {
  let s = String(v ?? '').trim().replace(/\s/g, '').replace(/[^\d.,-]/g, '');
  if (!s) return 0;
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');       // 1.234,5 → 1234.5
  else if (s.includes(',')) s = s.replace(',', '.');                                         // 12,5 → 12.5
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');                           // 48.356 → 48356
  const n = Number(s);
  return isFinite(n) ? n : 0;
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => (p || 'ID') + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
const $ = id => document.getElementById(id);

/* ---------- fechas (relativas a hoy) ---------- */
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function offsetDate(days) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days); return d; }
function offsetISO(days) { const d = offsetDate(days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function dateLabel(iso) { const d = new Date(iso + 'T12:00:00'); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; }
function daysLeft(iso) { const t = new Date(); t.setHours(0, 0, 0, 0); const d = new Date(iso + 'T00:00:00'); return Math.round((d - t) / 86400000); }
function daysAgoLabel(iso) { const n = -daysLeft(iso); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; }
function todayLong() { const d = new Date(); return `${DIAS[d.getDay()]} ${d.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][d.getMonth()]}`; }
function nowTime() { const d = new Date(); let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const ap = h >= 12 ? 'p. m.' : 'a. m.'; h = h % 12 || 12; return `${h}:${m} ${ap}`; }

/* ---------- catálogos ---------- */
const DRIVER = { name: 'Carlos Restrepo', initials: 'CR' };
const METHOD_LABEL = { efectivo_caja: 'Efectivo de caja', tarjeta_empresa: 'Tarjeta empresa', plata_propia: 'Plata propia' };
const METHOD_SHORT = { efectivo_caja: 'Efectivo caja', tarjeta_empresa: 'Tarjeta empresa', plata_propia: 'Plata propia' };
const PAY_LABEL = { efectivo: 'Efectivo', transferencia: 'Transferencia', cuenta_corriente: 'Cuenta corriente' };
const FUEL_STATUS = { pendiente: { label: 'Pendiente', pill: 'amber' }, aprobada: { label: 'Aprobada', pill: 'green' }, observada: { label: 'Observada', pill: 'red' } };
const ROUTE_STATUS = {
  en_curso: { label: 'En curso', pill: 'blue' },
  cerrada: { label: 'Por validar', pill: 'amber' },
  validada: { label: 'Validada', pill: 'green' },
  observada: { label: 'Observada', pill: 'red' }
};
const STOP_REASONS = ['Cliente ausente', 'Local cerrado', 'Dirección errada', 'Pedido rechazado', 'Reprogramado', 'Otro'];
const DIFF_REASONS = ['Descuento acordado', 'Faltante de producto', 'Acuerdo con el cliente', 'Error de cobro', 'Otro'];
const NOV_TYPES = {
  mecanica: { label: 'Mecánica', icon: 'wrench' },
  choque: { label: 'Choque / golpe', icon: 'alert' },
  multa: { label: 'Multa', icon: 'file' },
  cubierta: { label: 'Cubierta', icon: 'circle' },
  limpieza: { label: 'Limpieza', icon: 'package' },
  otro: { label: 'Otro', icon: 'dots' }
};
const NOV_STATES = {
  reportada: { label: 'Reportada', pill: 'amber' },
  en_reparacion: { label: 'En reparación', pill: 'blue' },
  resuelta: { label: 'Resuelta', pill: 'green' }
};

/* ---------- definiciones base ---------- */
const ROUTE_START_KM = 48210;
const BASE_EXPENSES = [{ label: 'Peaje Autopista Norte', amount: 9800 }];

/* [cliente, dirección, ciudad, monto, medio, lat, lng] — coordenadas aproximadas para el mapa y Google Maps */
const STOPS_DEF = [
  ['Tienda La Esquina', 'Cra 50 # 32-18', 'Bello', 64500, 'efectivo', 6.3325, -75.5002],
  ['Minimercado El Triunfo', 'Cl 38 # 52-40', 'Bello', 128000, 'efectivo', 6.3391, -75.4858],
  ['Panadería La Espiga', 'Cra 48 # 39-12', 'Bello', 86400, 'transferencia', 6.3260, -75.4921],
  ['Supermercado La 45', 'Cl 45 # 55-30', 'Bello', 210000, 'efectivo', 6.3456, -75.5056],
  ['Distribuidora El Sol', 'Cra 54 # 41-05', 'Bello', 235000, 'cuenta_corriente', 6.3335, -75.5146],
  ['Tienda Doña Rosa', 'Cl 50 # 46-22', 'Copacabana', 54800, 'efectivo', 6.3550, -75.4643],
  ['Cafetería Aromas', 'Cra 47 # 48-15', 'Copacabana', 97200, 'efectivo', 6.3634, -75.4508],
  ['Minimercado San Juan', 'Cl 52 # 49-70', 'Copacabana', 145000, 'efectivo', 6.3513, -75.4445],
  ['Tienda El Buen Precio', 'Cra 45 # 51-08', 'Copacabana', 72300, 'efectivo', 6.3466, -75.4562],
  ['Autoservicio La Estación', 'Cl 51 # 47-33', 'Copacabana', 163500, 'transferencia', 6.3438, -75.4661],
  ['Tienda El Porvenir', 'Cl 52 # 45-18', 'Girardota', 68900, 'efectivo', 6.3887, -75.4139],
  ['Minimercado La Cosecha', 'Cra 44 # 50-26', 'Girardota', 132400, 'efectivo', 6.3953, -75.4035],
  ['Panadería Trigo de Oro', 'Cl 49 # 46-02', 'Girardota', 79600, 'efectivo', 6.3794, -75.4229],
  ['Superete La Plaza', 'Cl 48 # 44-55', 'Girardota', 118000, 'efectivo', 6.3831, -75.3968],
  ['Tienda Los Amigos', 'Cra 43 # 51-40', 'Girardota', 58700, 'efectivo', 6.3765, -75.4067],
  ['Minimercado El Edén', 'Cl 51 # 42-12', 'Barbosa', 142000, 'efectivo', 6.4337, -75.3473],
  ['Tienda La Confianza', 'Cra 42 # 50-48', 'Barbosa', 61500, 'efectivo', 6.4402, -75.3338],
  ['Droguería Central', 'Cl 50 # 43-20', 'Barbosa', 118900, 'efectivo', 6.4252, -75.3383],
  ['Autoservicio La Playa', 'Cra 41 # 51-05', 'Barbosa', 96000, 'efectivo', 6.4299, -75.3221],
  ['Tienda Nuevo Horizonte', 'Cl 49 # 44-14', 'Barbosa', 84300, 'transferencia', 6.4440, -75.3536],
  ['Minimercado La Castellana', 'Cl 78 # 92-15, Castilla', 'Medellín', 124500, 'efectivo', 6.2932, -75.5641],
  ['Tienda El Roble', 'Cra 80 # 95-40, Robledo', 'Medellín', 69800, 'efectivo', 6.2941, -75.5902],
  ['Panadería El Trigal', 'Cl 82 # 90-28, Robledo', 'Medellín', 88000, 'efectivo', 6.2801, -75.5956],
  ['Supermercado La 80', 'Cra 80 # 88-60, Robledo', 'Medellín', 176000, 'transferencia', 6.2745, -75.5803],
  ['Tienda La Esperanza', 'Cl 85 # 96-33, Aranjuez', 'Medellín', 74600, 'efectivo', 6.3007, -75.5497],
  ['Minimercado El Manantial', 'Cra 84 # 91-12, Aranjuez', 'Medellín', 129000, 'efectivo', 6.2867, -75.5389],
  ['Tienda La Palma', 'Cl 88 # 98-47, Castilla', 'Medellín', 58900, 'efectivo', 6.2820, -75.5677],
  ['Autoservicio Norte', 'Cra 64 # 78-22, Aranjuez', 'Medellín', 205000, 'cuenta_corriente', 6.2970, -75.5308]
];
const BASE_POINT = { id: 'BASE', client: 'Bodega WJ Logistic', address: 'Cra 50 # 40-12', city: 'Bello', lat: 6.3176, lng: -75.4980 };
const DELIVERED_PRESET = [
  ['8:05 a. m.', 'Marta Pulgarín'], ['8:18 a. m.', 'Jorge Montoya'], ['8:31 a. m.', 'Liliana Pérez'],
  ['8:47 a. m.', 'Carlos Ruiz'], ['9:02 a. m.', 'Néstor Villa'], ['9:21 a. m.', 'Rosa Jiménez'],
  ['9:38 a. m.', 'Fabio Restrepo'], ['9:52 a. m.', 'Sandra Milena'], ['10:07 a. m.', 'Óscar Zapata'], ['10:19 a. m.', 'Claudia Vélez']
];

const VEHICLES_DEF = [
  { placa: 'WJK 482', brand: 'Chevrolet N300', year: 2022, type: 'Van de carga', driver: 'Carlos Restrepo', status: 'activo', odo: 48210, lastOdo: 48210, kmMonth: 1840, kmPerGal: 37.8, maintenance: { nextKm: 50000, intervalKm: 5000, lastKm: 45000 } },
  { placa: 'WKL 318', brand: 'Renault Kangoo', year: 2021, type: 'Van de carga', driver: 'Jhon Jairo', status: 'activo', odo: 61480, lastOdo: 61480, kmMonth: 2130, kmPerGal: 36.4, maintenance: { nextKm: 63000, intervalKm: 5000, lastKm: 58000 } },
  { placa: 'WJR 715', brand: 'Chevrolet N300', year: 2023, type: 'Van de carga', driver: 'Andrés Gómez', status: 'activo', odo: 75890, lastOdo: 75890, kmMonth: 1520, kmPerGal: 35.1, maintenance: { nextKm: 80000, intervalKm: 5000, lastKm: 75000 } },
  { placa: 'WMR 209', brand: 'Renault Kangoo', year: 2020, type: 'Van de carga', driver: 'Marta Ospina', status: 'activo', odo: 53940, lastOdo: 53940, kmMonth: 1980, kmPerGal: 34.2, maintenance: { nextKm: 55000, intervalKm: 5000, lastKm: 50000 } },
  { placa: 'WJK 771', brand: 'Chevrolet N300', year: 2021, type: 'Van de carga', driver: 'Luis Herrera', status: 'activo', odo: 39215, lastOdo: 39215, kmMonth: 1610, kmPerGal: 36.9, maintenance: { nextKm: 40000, intervalKm: 5000, lastKm: 35000 } },
  { placa: 'WJK 630', brand: 'Fiat Fiorino', year: 2019, type: 'Van de carga', driver: 'Sin asignar', status: 'en_taller', odo: 88470, lastOdo: 88470, kmMonth: 0, kmPerGal: 33.5, maintenance: { nextKm: 90000, intervalKm: 5000, lastKm: 85000 } }
];

const DOCS_DEF = [
  ['WJK 482', 'SOAT', 'Seguros del Estado', 90], ['WJK 482', 'Tecnomecánica', 'CDA Norte', 5],
  ['WJK 482', 'Póliza todo riesgo', 'Sura', 180], ['WJK 482', 'Impuesto vehicular', 'Gobernación de Antioquia', 140],
  ['WKL 318', 'SOAT', 'Seguros del Estado', 14], ['WKL 318', 'Tecnomecánica', 'CDA Bello', 95],
  ['WJR 715', 'SOAT', 'Allianz', 40], ['WJR 715', 'Tecnomecánica', 'CDA Itagüí', 120],
  ['WMR 209', 'SOAT', 'Sura', 70], ['WMR 209', 'Tecnomecánica', 'CDA Envigado', 210],
  ['WJK 771', 'SOAT', 'Seguros del Estado', 110], ['WJK 771', 'Tecnomecánica', 'CDA Norte', 60],
  ['WJK 630', 'SOAT', 'Seguros del Estado', -4], ['WJK 630', 'Tecnomecánica', 'CDA Bello', -20]
];

const FUEL_DEF = [
  { date: 'today', time: '08:05', conductor: 'Jhon Jairo', vehicle: 'WKL 318', station: 'Biomax', place: 'Copacabana', gallons: 13.20, price: 11590, odo: 61150, method: 'efectivo_caja', status: 'pendiente', kmPerGal: 21.2, alerts: ['Odómetro menor al último registrado (61.480 km)', 'Rendimiento de 21,2 km/gal, fuera del rango habitual (26–46)'], reembolso: 'no_aplica' },
  { date: 'today', time: '09:20', conductor: 'Andrés Gómez', vehicle: 'WJR 715', station: 'Terpel', place: 'Itagüí', gallons: 9.60, price: 11590, odo: 75890, method: 'tarjeta_empresa', status: 'aprobada', kmPerGal: 34.6, alerts: [], reembolso: 'no_aplica' },
  { date: 'today', time: '10:42', conductor: 'Marta Ospina', vehicle: 'WMR 209', station: 'Primax', place: 'Envigado', gallons: 13.00, price: 11590, odo: 53940, method: 'plata_propia', status: 'pendiente', kmPerGal: 23.8, alerts: ['Rendimiento de 23,8 km/gal, fuera del rango habitual (26–46)'], reembolso: 'pendiente' },
  { date: 'yesterday', time: '16:40', conductor: 'Carlos Restrepo', vehicle: 'WJK 482', station: 'Mobil', place: 'Bello', gallons: 12.40, price: 11590, odo: 47900, method: 'tarjeta_empresa', status: 'aprobada', kmPerGal: 34.7, alerts: [], reembolso: 'no_aplica' },
  { date: 'yesterday', time: '17:05', conductor: 'Jhon Jairo', vehicle: 'WKL 318', station: 'Terpel', place: 'Bello', gallons: 11.50, price: 11590, odo: 60870, method: 'efectivo_caja', status: 'aprobada', kmPerGal: 36.1, alerts: [], reembolso: 'no_aplica' },
  { date: 'yesterday', time: '17:20', conductor: 'Marta Ospina', vehicle: 'WMR 209', station: 'Primax', place: 'Envigado', gallons: 11.20, price: 11590, odo: 53630, method: 'tarjeta_empresa', status: 'aprobada', kmPerGal: 36.9, alerts: [], reembolso: 'no_aplica' },
  { date: 'yesterday', time: '16:15', conductor: 'Andrés Gómez', vehicle: 'WJR 715', station: 'Terpel', place: 'Itagüí', gallons: 9.60, price: 11590, odo: 75558, method: 'tarjeta_empresa', status: 'aprobada', kmPerGal: 35.2, alerts: [], reembolso: 'no_aplica' }
];

const NOVELTIES_DEF = [
  { vehicle: 'WJK 630', driver: 'Diego Muñoz', dateOff: -2, type: 'mecanica', desc: 'Ruido en el embrague y dificultad para entrar los cambios. La van quedó en el taller de la Cra 52 con Bello.', cost: 850000, status: 'en_reparacion', resolution: '' },
  { vehicle: 'WMR 209', driver: 'Marta Ospina', dateOff: -5, type: 'multa', desc: 'Comparendo por cámara de velocidad en la Autopista Sur (límite 60 km/h).', cost: 580000, status: 'reportada', resolution: '' },
  { vehicle: 'WJK 771', driver: 'Luis Herrera', dateOff: -8, type: 'cubierta', desc: 'Llanta trasera derecha con desgaste irregular. Se cambió por la de repuesto.', cost: 320000, status: 'resuelta', resolution: 'Se instaló llanta nueva y se alineó.' },
  { vehicle: 'WJK 482', driver: 'Carlos Restrepo', dateOff: -15, type: 'choque', desc: 'Rayón en el guardabarros trasero derecho en el parqueadero del cliente.', cost: 180000, status: 'resuelta', resolution: 'Se pulió y pintó el guardabarros.' }
];

const OTHER_ROUTES_DEF = [
  { id: 'R1', name: 'Ruta Sur', zone: 'Itagüí · Sabaneta · Envigado', driver: 'Andrés Gómez', vehicle: 'WJR 715', status: 'cerrada', total: 34, delivered: 32, noEnt: 2, evid: 64, km: 142, cash: 2480000, expensesList: [{ label: 'Peaje', amount: 12600 }, { label: 'Combustible (caja)', amount: 148000 }], rendido: 2307400, lastSync: 'hace 12 min', closingAt: '4:48 p. m.', comment: '', closing: { km: 142, counted: 2307400, diff: -12000 } },
  { id: 'R2', name: 'Ruta Occidente', zone: 'Laureles · Belén · Robledo', driver: 'Marta Ospina', vehicle: 'WMR 209', status: 'validada', total: 26, delivered: 25, noEnt: 1, evid: 50, km: 96, cash: 1620500, expensesList: [], rendido: 1620500, lastSync: 'hace 38 min', closingAt: '4:10 p. m.', comment: '', closing: { km: 96, counted: 1620500, diff: 0 } },
  { id: 'R4', name: 'Ruta Suroeste', zone: 'Caldas · La Estrella · Amagá', driver: 'Luis Herrera', vehicle: 'WJK 771', status: 'en_curso', total: 41, delivered: 27, noEnt: 0, evid: 27, km: null, cash: 1180000, expensesList: [], rendido: null, lastSync: 'hace 2 h 10 min', offline: true, closingAt: null, comment: '', closing: null },
  { id: 'R5', name: 'Ruta Bello Centro', zone: 'Bello · Copacabana', driver: 'Jhon Jairo', vehicle: 'WKL 318', status: 'en_curso', total: 22, delivered: 14, noEnt: 0, evid: 18, km: null, cash: 640000, expensesList: [], rendido: null, lastSync: 'hace 4 min', closingAt: null, comment: '', closing: null }
];

/* ---------- estado ---------- */
const state = { online: true, pendingSync: 0, fuelLoads: [], novelties: [], docs: [], vehicles: [], driverRoute: null, otherRoutes: [] };
const ui = { view: 'driver', panel: 'tablero', routeFilter: 'todas', driverScreen: 'route', stopId: null, fuelSavedId: null, modal: null, comment: '', lastDriverKey: '', lastPanel: '' };
let temps = {};

function resetTemps() {
  temps = { stop: {}, fuel: {}, close: {}, nov: {} };
}

function initState() {
  state.online = true;
  state.pendingSync = 0;
  state.vehicles = VEHICLES_DEF.map(v => JSON.parse(JSON.stringify(v)));
  state.docs = DOCS_DEF.map((d, i) => ({ id: 'D' + (i + 1), vehicle: d[0], type: d[1], entity: d[2], expiry: offsetISO(d[3]) }));
  state.fuelLoads = FUEL_DEF.map((f, i) => Object.assign({}, f, { id: 'F' + (i + 1), amount: Math.round((f.gallons || 0) * (f.price || 0)), date: offsetISO(f.date === 'today' ? 0 : -1), synced: true, routeId: f.date === 'today' && f.vehicle === 'WJK 482' ? 'R3' : null }));
  state.novelties = NOVELTIES_DEF.map((n, i) => Object.assign({ id: 'N' + (i + 1), date: offsetISO(n.dateOff), resolution: '', resolvedAt: '' }, n));
  state.otherRoutes = OTHER_ROUTES_DEF.map(r => JSON.parse(JSON.stringify(r)));

  const stops = STOPS_DEF.map((s, i) => ({
    id: 'S' + String(i + 1).padStart(2, '0'), order: i + 1, client: s[0], address: s[1], city: s[2], amount: s[3], method: s[4], lat: s[5], lng: s[6],
    status: 'pendiente', collected: 0, collectMethod: null, receiver: '', note: '', reason: '', diffReason: '', evidence: false, completedAt: ''
  }));
  DELIVERED_PRESET.forEach((p, i) => {
    const s = stops[i];
    s.status = 'entregada';
    s.collectMethod = s.method;
    s.collected = s.method === 'cuenta_corriente' ? 0 : s.amount;
    s.receiver = p[1];
    s.completedAt = p[0];
    s.evidence = true;
  });
  state.driverRoute = { id: 'R3', name: 'Ruta Norte', zone: 'Bello · Copacabana · Girardota · Barbosa · Medellín', status: 'en_curso', startKm: ROUTE_START_KM, startTime: '6:40 a. m.', stops, closing: null, optimized: null };
  resetTemps();
}

/* ---------- consultas ---------- */
function getVehicle(placa) { return state.vehicles.find(v => v.placa === placa); }
function isToday(iso) { return iso === offsetISO(0); }
function lastRegisteredOdo(placa) {
  const v = getVehicle(placa);
  let max = v ? v.lastOdo : 0;
  state.fuelLoads.filter(f => f.vehicle === placa && f.status !== 'observada').forEach(f => { max = Math.max(max, f.odo); });
  return max;
}

function r3ExpenseItems() {
  const items = BASE_EXPENSES.map(e => Object.assign({}, e));
  state.fuelLoads.filter(f => f.routeId === 'R3' && f.method === 'efectivo_caja' && f.status !== 'observada' && isToday(f.date))
    .forEach(f => items.push({ label: `Combustible ${f.station} (${fmtGal(f.gallons)} gal)`, amount: f.amount }));
  return items;
}
function r3Cash() {
  return state.driverRoute.stops.filter(s => s.status === 'entregada' && s.collectMethod === 'efectivo').reduce((a, s) => a + s.collected, 0);
}
function r3Figures() {
  const items = r3ExpenseItems();
  const cash = r3Cash();
  const expenses = items.reduce((a, e) => a + e.amount, 0);
  return { items, cash, expenses, aRendir: cash - expenses };
}
function r3Summary() {
  const r = state.driverRoute;
  const delivered = r.stops.filter(s => s.status === 'entregada').length;
  const noEnt = r.stops.filter(s => s.status === 'no_entregada').length;
  const fig = r3Figures();
  const cl = r.closing;
  const fuelEv = state.fuelLoads.filter(f => f.routeId === 'R3' && f.date === offsetISO(0)).length;
  return {
    id: 'R3', name: r.name, zone: r.zone, driver: DRIVER.name, vehicle: 'WJK 482', status: r.status,
    total: r.stops.length, delivered, noEnt, evid: r.stops.filter(s => s.evidence).length + fuelEv,
    km: cl ? cl.km : null, cash: fig.cash, expenses: fig.expenses, expensesList: fig.items, aRendir: fig.aRendir,
    rendido: cl ? cl.counted : null, diff: cl ? cl.diff : null,
    lastSync: state.online ? 'hace 1 min' : `sin señal · ${state.pendingSync} sin sincronizar`,
    offlinePending: !state.online ? state.pendingSync : 0, closingAt: cl ? cl.at : null, closing: cl, comment: cl ? (cl.comment || '') : ''
  };
}
function normalizeRoute(r) {
  const expenses = r.expensesList.reduce((a, e) => a + e.amount, 0);
  const aRendir = r.cash - expenses;
  const rendido = r.rendido === undefined ? null : r.rendido;
  const diff = rendido === null ? null : (r.closing && typeof r.closing.diff === 'number' ? r.closing.diff : rendido - aRendir);
  return Object.assign({}, r, { expenses, aRendir, rendido, diff, km: r.closing ? r.closing.km : r.km });
}
function allRoutes() { return [r3Summary()].concat(state.otherRoutes.map(normalizeRoute)); }

function docInfo(doc) {
  const d = daysLeft(doc.expiry);
  if (d < 0) return { d, label: d === -1 ? 'Vencido ayer' : `Vencido hace ${-d} días`, pill: 'red', short: 'Vencido' };
  if (d === 0) return { d, label: 'Vence hoy', pill: 'red', short: 'Vence hoy' };
  if (d <= 30) return { d, label: `Vence en ${d} día${d === 1 ? '' : 's'}`, pill: 'amber', short: 'Por vencer' };
  return { d, label: `Vigente · vence en ${d} días`, pill: 'green', short: 'Vigente' };
}
function docsSorted() { return state.docs.slice().sort((a, b) => daysLeft(a.expiry) - daysLeft(b.expiry)); }
function docsForVehicle(placa) { return docsSorted().filter(d => d.vehicle === placa); }
function lastFuelForVehicle(placa, excludeId) {
  return state.fuelLoads.filter(f => f.vehicle === placa && f.id !== excludeId && f.status !== 'observada').sort((a, b) => b.odo - a.odo);
}

/* ---------- navegación y distancias (mapa / Google Maps) ---------- */
function mapsUrlTo(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
}
function stopMapsUrl(st) { return mapsUrlTo(st.lat, st.lng); }
function haversineKm(a, b) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/* ---------- validaciones de combustible ---------- */
const FUEL_REF_PRICE = 11590;
const KM_PER_GAL_MIN = 26, KM_PER_GAL_MAX = 46;
function fuelAlerts(vehicle, odo, gallons, amount) {
  const alerts = [];
  if (!vehicle || !(odo > 0)) return alerts;
  const lastOdo = lastRegisteredOdo(vehicle.placa);
  if (odo <= lastOdo) alerts.push(`Odómetro menor o igual al último registrado (${fmtNum(lastOdo)} km)`);
  if (gallons > 0 && amount > 0) {
    const price = amount / gallons;
    if (Math.abs(price - FUEL_REF_PRICE) / FUEL_REF_PRICE > 0.15) {
      alerts.push(`Precio por galón de ${fmt(price)} fuera del rango de referencia (${fmt(FUEL_REF_PRICE)} ±15 %)`);
    }
  }
  const prev = lastFuelForVehicle(vehicle.placa, null).filter(f => f.odo < odo).sort((a, b) => b.odo - a.odo)[0];
  if (prev && gallons > 0) {
    const km = odo - prev.odo;
    if (km > 0) {
      const kpg = km / gallons;
      if (kpg < KM_PER_GAL_MIN || kpg > KM_PER_GAL_MAX) {
        alerts.push(`Rendimiento de ${fmtNum(kpg, 1)} km/gal, fuera del rango habitual (${KM_PER_GAL_MIN}–${KM_PER_GAL_MAX})`);
      }
    }
  }
  return alerts;
}

initState();
