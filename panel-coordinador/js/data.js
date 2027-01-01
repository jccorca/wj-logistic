/* ================= WJ Logistic · Mockup Panel del coordinador — catálogos y datos base ================= */

const TODAY_ISO = '2026-12-26';
const YDAY_ISO = '2026-12-25';
const NEXT_ISO = '2026-12-28';
const NEXT_LABEL = 'lunes 28 de diciembre';
const BODEGA = { id: 'BASE', client: 'Bodega WJ Logistic', address: 'Carrera 50 # 40-12', city: 'Bello', lat: 6.3176, lng: -75.4980 };
const FUEL_REF_PRICE = 16900;

const ROUTE_STATUS = {
  planificada: { label: 'Planificada', pill: 'gray' },
  en_curso: { label: 'En curso', pill: 'blue' },
  cerrada: { label: 'Cerrada · pendiente de rendición', pill: 'amber' },
  validada: { label: 'Validada', pill: 'green' },
  observada: { label: 'Observada', pill: 'red' }
};
const STOP_STATUS = {
  entregada: { label: 'Entregada', pill: 'green' },
  pendiente: { label: 'Pendiente', pill: 'gray' },
  no_entregada: { label: 'No entregada', pill: 'red' }
};
const FUEL_STATUS = {
  pendiente: { label: 'Pendiente', pill: 'amber' },
  aprobada: { label: 'Aprobada', pill: 'green' },
  observada: { label: 'Observada', pill: 'red' }
};
const RB_STATUS = {
  pendiente: { label: 'Pendiente', pill: 'amber' },
  bloqueado: { label: 'En espera', pill: 'gray' },
  reembolsado: { label: 'Reembolsado', pill: 'green' }
};
const NOV_TYPES = {
  mecanica: { label: 'Mecánica', icon: 'wrench' },
  choque: { label: 'Golpe o choque', icon: 'truck' },
  multa: { label: 'Multa', icon: 'file' },
  llanta: { label: 'Llantas', icon: 'rotate' },
  cristales: { label: 'Cristales', icon: 'image' },
  aseo: { label: 'Aseo', icon: 'check' },
  otro: { label: 'Otro', icon: 'info' }
};
const NOV_STATUS = {
  reportada: { label: 'Reportada', pill: 'amber' },
  en_reparacion: { label: 'En reparación', pill: 'blue' },
  resuelta: { label: 'Resuelta', pill: 'green' }
};
const VAN_STATUS = {
  activa: { label: 'Activa', pill: 'green' },
  en_taller: { label: 'En taller', pill: 'amber' },
  baja: { label: 'Dada de baja', pill: 'gray' }
};
const PAY_METHODS = { efectivo: 'Efectivo', nomina: 'Nómina', transferencia: 'Transferencia' };
const ZONES = ['Norte', 'Occidente', 'Oriente', 'Sur'];

function methodLabel(m) {
  return m === 'efectivo' ? 'Efectivo' : m === 'transferencia' ? 'Transferencia' : m === 'efectivo_caja' ? 'Efectivo de caja'
    : m === 'plata_propia' ? 'Plata propia' : m === 'tarjeta_empresa' ? 'Tarjeta empresa' : m || '—';
}

/* ---------- Conductores ---------- */
const DRIVERS = {
  d1: { id: 'd1', name: 'Andrés Pérez', short: 'Andrés', initials: 'AP', phone: '300 123 4567', license: 'C2 · vence 14 ago 2027' },
  d2: { id: 'd2', name: 'Carlos Restrepo', short: 'Carlos', initials: 'CaR', phone: '310 555 0148', license: 'C2 · vence 03 mar 2027' },
  d3: { id: 'd3', name: 'Marta Ospina', short: 'Marta', initials: 'MO', phone: '320 555 0163', license: 'C2 · vence 22 nov 2027' },
  d4: { id: 'd4', name: 'Luis Herrera', short: 'Luis', initials: 'LH', phone: '311 555 0129', license: 'C2 · vence 09 jun 2027' },
  d5: { id: 'd5', name: 'Jhon Jairo Zapata', short: 'Jhon Jairo', initials: 'JZ', phone: '314 555 0192', license: 'C2 · vence 17 ene 2027' },
  d6: { id: 'd6', name: 'Marcela Giraldo', short: 'Marcela', initials: 'MG', phone: '301 555 0177', license: 'C2 · vence 28 sep 2027' },
  d7: { id: 'd7', name: 'Óscar Bedoya', short: 'Óscar', initials: 'OB', phone: '305 555 0154', license: 'C2 · vence 05 may 2027' }
};
function getDriver(id) { return DRIVERS[id] || { name: 'Sin conductor', short: '—', initials: '—', phone: '—' }; }
function getVan(placa) { return state.vans.find(v => v.placa === placa); }

/* ---------- Clientes (directorio) ---------- */
const CLIENTS_SEED = [
  ['c01', 'Tienda La Esquina', 'Norte', 'Carrera 50 # 38-20, Barrio París', 'Bello', '300 555 0101', 6.3375, -75.5580, 'Cobrar al recibir. Factura física.', 'Marta Gómez'],
  ['c02', 'Supermercado El Trigal', 'Norte', 'Calle 44 # 52-18, Barrio Manchester', 'Bello', '301 555 0134', 6.3298, -75.5522, 'Transferencia antes de descargar. Enviar comprobante.', 'Julián Restrepo'],
  ['c03', 'Tienda Doña Rosa', 'Norte', 'Carrera 46 # 50-12, El Recreo', 'Copacabana', '312 555 0177', 6.3486, -75.5090, 'Atender antes de las 11:00.', 'Rosa Elena Muñoz'],
  ['c04', 'Autoservicio La Estrella', 'Norte', 'Calle 15 # 18-40, Centro', 'Girardota', '310 555 0120', 6.3778, -75.4470, 'Recibe el celular del local.', 'Carlos Mario Vélez'],
  ['c05', 'Minimercado El Roble', 'Norte', 'Carrera 19 # 16-08, El Llano', 'Girardota', '305 555 0166', 6.3806, -75.4436, 'Ya envían comprobante por WhatsApp.', 'Sandra Milena Ruiz'],
  ['c06', 'Tienda La Familia', 'Norte', 'Calle 10 # 14-25, Centro', 'Barbosa', '301 555 0142', 6.4380, -75.3315, 'Preguntar por don Álvaro. Entregar antes de las 12:00.', 'Álvaro Restrepo'],
  ['c07', 'Panadería La Espiga', 'Norte', 'Carrera 12 # 9-30, Centro', 'Barbosa', '314 555 0188', 6.4352, -75.3338, 'Cobrar al recibir.', 'Diana Patiño'],
  ['c08', 'Tienda El Guadual', 'Norte', 'Calle 32 # 28-15, Centro', 'San Pedro de los Milagros', '302 555 0119', 6.4597, -75.3800, '', 'Fabio Henao'],
  ['c09', 'Supermercado La 45', 'Norte', 'Carrera 45 # 12-60, La Ceiba', 'Girardota', '311 555 0153', 6.3760, -75.4485, 'Transferencia antes de descargar. Enviar comprobante por WhatsApp.', 'Natalia Vélez'],
  ['c10', 'Tiendita El Ahorro', 'Norte', 'Calle 49 # 44-10, La Azulita', 'Copacabana', '320 555 0171', 6.3460, -75.5108, '', 'Jorge Iván Mesa'],
  ['c11', 'Distribuidora La Cosecha', 'Norte', 'Carrera 48 # 36-70, Niquía', 'Bello', '304 555 0130', 6.3368, -75.5450, 'Recibe en bodega, entrada por la parte de atrás.', 'Liliana Montoya'],
  ['c12', 'Tienda Los Paisas', 'Norte', 'Calle 37 # 50-22, París', 'Bello', '313 555 0164', 6.3402, -75.5568, '', 'Deivis Quintero'],
  ['c13', 'Minimercado Central', 'Norte', 'Carrera 45 # 48-90, El Recreo', 'Copacabana', '300 555 0185', 6.3478, -75.5082, '', 'Yolanda Castro'],
  ['c14', 'Tienda El Porvenir', 'Norte', 'Calle 13 # 20-18, Centro', 'Girardota', '315 555 0107', 6.3788, -75.4452, '', 'Hernán Jaramillo'],
  ['c15', 'Tienda La 80', 'Occidente', 'Carrera 80 # 34-12, Laureles', 'Medellín', '310 555 0121', 6.2447, -75.5910, 'Cobrar al recibir. Horario de 7 a. m. a 6 p. m.', 'Gloria Arango'],
  ['c16', 'Autoservicio Belén', 'Occidente', 'Carrera 76 # 30-45, Belén', 'Medellín', '311 555 0132', 6.2302, -75.5990, 'Descuento acordado con ventas: máximo 10 % sobre el pedido.', 'Iván Darío López'],
  ['c17', 'Panadería Santa Fe', 'Occidente', 'Calle 48 # 45-20, Santa Fe', 'Medellín', '312 555 0143', 6.2200, -75.5800, '', 'Nury Zapata'],
  ['c18', 'Minimercado Robledo', 'Occidente', 'Carrera 80 # 78-15, Robledo', 'Medellín', '313 555 0154', 6.2780, -75.5900, 'Transferencia antes de descargar.', 'Juan Camilo Ríos'],
  ['c19', 'Tienda Guayabal', 'Occidente', 'Carrera 52 # 20-30, Guayabal', 'Medellín', '314 555 0165', 6.2100, -75.5900, '', 'Mónica Hincapié'],
  ['c20', 'Tienda San Javier', 'Occidente', 'Calle 44 # 96-30, San Javier', 'Medellín', '315 555 0176', 6.2500, -75.6200, 'Entregar antes de las 11:00.', 'Albeiro Cardona'],
  ['c21', 'Tienda Guarne Centro', 'Oriente', 'Calle 50 # 48-20', 'Guarne', '300 555 0187', 6.2790, -75.4420, '', 'Luz Marina Ochoa'],
  ['c22', 'Supermercado Rionegro', 'Oriente', 'Carrera 50 # 42-10', 'Rionegro', '301 555 0198', 6.1530, -75.3740, 'Recibe en bodega.', 'Andrés Felipe Rojas'],
  ['c23', 'Tienda La Marinilla', 'Oriente', 'Calle 30 # 28-15', 'Marinilla', '302 555 0109', 6.1740, -75.3370, 'Transferencia antes de descargar.', 'Claudia Marcela Ruiz'],
  ['c24', 'Autoservicio La Ceja', 'Oriente', 'Carrera 18 # 16-22', 'La Ceja', '303 555 0110', 6.0300, -75.4300, 'Pedido grande: confirmar con bodega antes de salir.', 'Pedro Antonio Gil'],
  ['c25', 'Tienda Itagüí Centro', 'Sur', 'Carrera 49 # 47-30', 'Itagüí', '304 555 0122', 6.1840, -75.5990, '', 'Marleny Restrepo'],
  ['c26', 'Minimercado Envigado', 'Sur', 'Calle 38 Sur # 44-20', 'Envigado', '305 555 0133', 6.1750, -75.5870, 'Cobrar al recibir.', 'Julián Esteban Vélez'],
  ['c27', 'Tienda Sabaneta', 'Sur', 'Carrera 45 # 60 Sur-10', 'Sabaneta', '306 555 0144', 6.1510, -75.6150, '', 'Sandra Patricia Mejía'],
  ['c28', 'Autoservicio La Estrella', 'Sur', 'Carrera 60 # 58-40', 'La Estrella', '307 555 0155', 6.1580, -75.6440, 'Transferencia antes de descargar. Enviar comprobante.', 'Orlando de Jesús Ramírez'],
  ['c29', 'Tienda Caldas', 'Sur', 'Calle 50 # 46-12', 'Caldas', '308 555 0166', 6.0890, -75.6350, 'Entregar antes de las 12:00.', 'Beatriz Elena Henao']
];

/* ---------- Novedades, flota y documentos (semilla) ---------- */
const VANS_SEED = [
  { placa: 'WJK 482', brand: 'Renault Kangoo', year: 2022, color: 'Blanca', driverId: 'd1', status: 'activa', odo: 42912, kmMonth: 2840, kmPerGal: 11.2, maint: { lastKm: 40000, nextKm: 44600 } },
  { placa: 'WKM 317', brand: 'Chevrolet N300', year: 2021, color: 'Blanca', driverId: 'd2', status: 'activa', odo: 52110, kmMonth: 3120, kmPerGal: 9.6, maint: { lastKm: 47500, nextKm: 52750 } },
  { placa: 'WJP 905', brand: 'Renault Kangoo', year: 2023, color: 'Gris plata', driverId: 'd3', status: 'activa', odo: 37204, kmMonth: 2610, kmPerGal: 11.6, maint: { lastKm: 37000, nextKm: 42500 } },
  { placa: 'WKN 640', brand: 'Chevrolet N300', year: 2020, color: 'Blanca', driverId: 'd4', status: 'activa', odo: 64380, kmMonth: 2450, kmPerGal: 9.1, maint: { lastKm: 60000, nextKm: 68000 } },
  { placa: 'WJT 209', brand: 'Chevrolet N300', year: 2019, color: 'Azul oscuro', driverId: 'd7', status: 'activa', odo: 78905, kmMonth: 1980, kmPerGal: 8.8, maint: { lastKm: 74000, nextKm: 83000 } },
  { placa: 'WJR 511', brand: 'Renault Kangoo', year: 2021, color: 'Blanca', driverId: 'd6', status: 'en_taller', odo: 45610, kmMonth: 1320, kmPerGal: 10.9, maint: { lastKm: 42000, nextKm: 47000 } },
  { placa: 'WJG 118', brand: 'Chevrolet N300', year: 2018, color: 'Blanca', driverId: null, status: 'baja', odo: 112480, kmMonth: 0, kmPerGal: 0, maint: null, bajaNote: 'Dada de baja el 15 nov 2026 · venta de chatarra' }
];

const DOC_DEFS = [
  ['SOAT', 'Seguro Obligatorio de Accidentes de Tránsito'],
  ['Tecnomecánica', 'Revisión técnico-mecánica y de emisiones'],
  ['Impuesto vehicular', 'Gobernación de Antioquia'],
  ['Póliza todo riesgo', 'Seguros Sura']
];
const DOCS_SEED = {
  'WJK 482': { SOAT: ['Seguros del Estado', '2027-07-14'], 'Tecnomecánica': ['CDAS Autosur', '2027-09-22'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-01-08'] },
  'WKM 317': { SOAT: ['Seguros Sura', '2027-01-20'], 'Tecnomecánica': ['CDAS La 80', '2027-06-05'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-05-19'] },
  'WJP 905': { SOAT: ['Seguros Bolívar', '2027-11-03'], 'Tecnomecánica': ['CDAS Norte', '2027-01-12'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-10-27'] },
  'WKN 640': { SOAT: ['Seguros del Estado', '2027-02-28'], 'Tecnomecánica': ['CDAS Autosur', '2027-03-16'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-02-11'] },
  'WJT 209': { SOAT: ['Seguros del Estado', '2026-12-25'], 'Tecnomecánica': ['CDAS La 80', '2027-08-19'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-06-30'] },
  'WJR 511': { SOAT: ['Seguros Bolívar', '2027-09-09'], 'Tecnomecánica': ['CDAS Norte', '2027-10-01'], 'Impuesto vehicular': ['Gobernación de Antioquia', '2027-04-30'], 'Póliza todo riesgo': ['Seguros Sura', '2027-07-18'] }
};

const NOVELTIES_SEED = [
  { id: 'n1', vehicle: 'WJT 209', driverId: 'd7', type: 'choque', desc: 'Al parquear en Niquía otro carro me rozó el bomper trasero derecho. No hay heridos.', date: '2026-12-25', time: '17:40', status: 'reportada', cost: 350000, photo: true, synced: true, history: [{ at: '25 dic · 17:42', by: 'Óscar Bedoya', text: 'Reportó la novedad desde la app.' }] },
  { id: 'n2', vehicle: 'WJR 511', driverId: 'd6', type: 'mecanica', desc: 'Frenos delanteros con ruido y vibración al frenar.', date: '2026-12-25', time: '18:15', status: 'en_reparacion', cost: 290000, photo: true, synced: true, repairNote: 'Taller Frenos del Norte', history: [{ at: '25 dic · 18:17', by: 'Marcela Giraldo', text: 'Reportó la novedad desde la app.' }, { at: '26 dic · 07:50', by: 'Catalina Ruiz', text: 'Pasó la van a reparación (Taller Frenos del Norte). WJR 511 queda en taller.' }] },
  { id: 'n3', vehicle: 'WKN 640', driverId: 'd4', type: 'cristales', desc: 'Parabrisas con estrella por una piedra en la vía a Caldas.', date: '2026-12-22', time: '16:30', status: 'resuelta', cost: 420000, photo: true, synced: true, resolution: 'Cambio de parabrisas en Vidrios La 45 · factura #2231.', resolvedAt: '24 dic · 11:20', history: [{ at: '22 dic · 16:32', by: 'Luis Herrera', text: 'Reportó la novedad desde la app.' }, { at: '24 dic · 11:20', by: 'Catalina Ruiz', text: 'Resolvió la novedad: Cambio de parabrisas en Vidrios La 45 · factura #2231.' }] }
];

/* ---------- Usuarios del panel (semilla) ---------- */
const USERS_SEED = [
  { id: 'u1', name: 'Catalina Ruiz', email: 'catalina@wjlogistic.co', role: 'Administrador', status: 'activo' },
  { id: 'u2', name: 'Jorge Vélez', email: 'jorge@wjlogistic.co', role: 'Administrador', status: 'activo' },
  { id: 'u3', name: 'Sofía Montoya', email: 'sofia@wjlogistic.co', role: 'Auxiliar de caja', status: 'activo' }
];
