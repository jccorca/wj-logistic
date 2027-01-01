/* ================= WJ Logistic · Mockup Panel del coordinador — datos de la operación y estado ================= */

function mkR1Stops(clients) {
  const rows = [
    ['c01', 'entregada', 185000, 'efectivo', 185000, '08:14', true, 'Marta Gómez', {}],
    ['c02', 'entregada', 240000, 'transferencia', 240000, '08:42', true, 'Julián Restrepo', {}],
    ['c03', 'entregada', 96000, 'efectivo', 96000, '09:12', true, 'Rosa Elena Muñoz', {}],
    ['c04', 'entregada', 150000, 'efectivo', 150000, '09:41', false, 'Carlos Mario Vélez', { observation: 'Recibió el celular del local.' }],
    ['c05', 'entregada', 310000, 'transferencia', 310000, '09:58', true, 'Sandra Milena Ruiz', {}],
    ['c06', 'pendiente', 125000, 'efectivo', null, '', false, '', {}],
    ['c07', 'pendiente', 68000, 'efectivo', null, '', false, '', {}],
    ['c08', 'pendiente', 54000, 'efectivo', null, '', false, '', {}],
    ['c09', 'pendiente', 420000, 'transferencia', null, '', false, '', {}],
    ['c10', 'pendiente', 73000, 'efectivo', null, '', false, '', {}],
    ['c11', 'pendiente', 280000, 'transferencia', null, '', false, '', {}],
    ['c12', 'pendiente', 112000, 'efectivo', null, '', false, '', {}],
    ['c13', 'pendiente', 64000, 'efectivo', null, '', false, '', {}],
    ['c14', 'pendiente', 89000, 'efectivo', null, '', false, '', {}]
  ];
  return rows.map((r, i) => {
    const c = clients.find(x => x.id === r[0]);
    const ex = r[8];
    return {
      id: 'R1-s' + pad2(i + 1), routeId: 'R1', order: i + 1, origOrder: i + 1,
      clientId: c.id, client: c.name, address: c.address, city: c.city, phone: c.phone, lat: c.lat, lng: c.lng,
      expected: r[2], method: r[3], type: 'entrega', notes: c.notes,
      status: r[1], collected: r[4], collectMethod: r[1] === 'entregada' ? r[3] : null,
      receiver: r[7], receiverDoc: '', photo: r[6], diffReason: ex.diffReason || '', observation: ex.observation || '',
      completedAt: r[5], history: []
    };
  });
}

function mkStops(routeId, rows) {
  return rows.map((r, i) => {
    const ex = r[11] || {};
    return {
      id: routeId + '-s' + pad2(i + 1), routeId, order: i + 1, origOrder: i + 1, clientId: null,
      client: r[0], address: r[1], city: r[2], phone: '', lat: r[3], lng: r[4],
      expected: r[5], method: r[6], type: 'entrega', notes: '',
      status: r[7], collected: r[8], collectMethod: r[7] === 'entregada' ? r[6] : null,
      receiver: r[7] === 'entregada' ? 'Recibió en tienda' : '', receiverDoc: '', photo: r[10],
      diffReason: ex.diffReason || '', observation: ex.observation || '', completedAt: r[9] || '', history: []
    };
  });
}

const R2_ROWS = [
  ['Tienda La 80', 'Carrera 80 # 34-12, Laureles', 'Medellín', 6.2447, -75.5910, 132000, 'efectivo', 'entregada', 132000, '08:22', true],
  ['Autoservicio Belén', 'Carrera 76 # 30-45, Belén', 'Medellín', 6.2302, -75.5990, 120000, 'efectivo', 'entregada', 110000, '08:51', true, { diffReason: 'Descuento acordado', observation: 'Cliente entregó $ 110.000 por un descuento acordado con ventas.' }],
  ['Panadería Santa Fe', 'Calle 48 # 45-20, Santa Fe', 'Medellín', 6.2200, -75.5800, 84000, 'efectivo', 'entregada', 84000, '09:14', false],
  ['Minimercado Robledo', 'Carrera 80 # 78-15, Robledo', 'Medellín', 6.2780, -75.5900, 150000, 'transferencia', 'entregada', 150000, '09:42', true],
  ['Tienda Guayabal', 'Carrera 52 # 20-30, Guayabal', 'Medellín', 6.2100, -75.5900, 96000, 'efectivo', 'entregada', 96000, '10:05', true],
  ['Tienda San Javier', 'Calle 44 # 96-30, San Javier', 'Medellín', 6.2500, -75.6200, 210000, 'transferencia', 'entregada', 210000, '10:21', true],
  ['Tienda Aures', 'Carrera 90 # 65-10, Aures', 'Medellín', 6.2640, -75.6050, 75000, 'efectivo', 'no_entregada', null, '09:30', false, { observation: 'Local cerrado. Volver mañana.' }],
  ['Frutería La Floresta', 'Carrera 78 # 45-22, La Floresta', 'Medellín', 6.2560, -75.6000, 64000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda Los Alcázares', 'Calle 52 # 70-40, Los Alcázares', 'Medellín', 6.2570, -75.5930, 118000, 'efectivo', 'pendiente', null, '', false],
  ['Minimercado Calasanz', 'Carrera 85 # 50-18, Calasanz', 'Medellín', 6.2460, -75.6060, 140000, 'transferencia', 'pendiente', null, '', false]
];

const R3_ROWS = [
  ['Tienda Guarne Centro', 'Calle 50 # 48-20', 'Guarne', 6.2790, -75.4420, 145000, 'efectivo', 'entregada', 145000, '08:10', true],
  ['Autoservicio La Ceja', 'Carrera 18 # 16-22', 'La Ceja', 6.0300, -75.4300, 260000, 'transferencia', 'entregada', 260000, '08:52', true],
  ['Panadería El Carmen', 'Carrera 30 # 28-15', 'El Carmen de Viboral', 6.0829, -75.3353, 72000, 'efectivo', 'entregada', 72000, '09:20', false],
  ['Supermercado Rionegro', 'Carrera 50 # 42-10', 'Rionegro', 6.1530, -75.3740, 188000, 'efectivo', 'entregada', 188000, '09:48', true],
  ['Tienda La Marinilla', 'Calle 30 # 28-15', 'Marinilla', 6.1740, -75.3370, 120000, 'transferencia', 'entregada', 120000, '10:02', true],
  ['Tienda El Santuario', 'Carrera 22 # 20-10', 'El Santuario', 6.1400, -75.2650, 66000, 'efectivo', 'entregada', 66000, '10:15', false],
  ['Tienda La Mosca', 'Vereda La Mosca', 'Guarne', 6.2700, -75.4300, 88000, 'efectivo', 'pendiente', null, '', false],
  ['Minimercado Marinilla Norte', 'Carrera 32 # 34-18', 'Marinilla', 6.1810, -75.3340, 132000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda San Antonio de Pereira', 'Carrera 30 # 31-08', 'Rionegro', 6.1650, -75.3900, 95000, 'efectivo', 'pendiente', null, '', false]
];

const R4_ROWS = [
  ['Tienda Itagüí Centro', 'Carrera 49 # 47-30', 'Itagüí', 6.1840, -75.5990, 124000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda Caldas', 'Calle 50 # 46-12', 'Caldas', 6.0890, -75.6350, 78000, 'efectivo', 'pendiente', null, '', false],
  ['Minimercado Envigado', 'Calle 38 Sur # 44-20', 'Envigado', 6.1750, -75.5870, 156000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda Sabaneta', 'Carrera 45 # 60 Sur-10', 'Sabaneta', 6.1510, -75.6150, 92000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda San Antonio de Prado', 'Carrera 70 # 38-15', 'Medellín', 6.1860, -75.6580, 118000, 'efectivo', 'pendiente', null, '', false],
  ['Autoservicio La Estrella', 'Carrera 60 # 58-40', 'La Estrella', 6.1580, -75.6440, 210000, 'transferencia', 'pendiente', null, '', false],
  ['Minimercado Ancón Sur', 'Calle 60 Sur # 52-18', 'Medellín', 6.1620, -75.6120, 70000, 'efectivo', 'pendiente', null, '', false],
  ['Tienda La Tablaza', 'Calle 40 # 55-20', 'La Estrella', 6.1690, -75.6050, 86000, 'efectivo', 'pendiente', null, '', false]
];

function createInitialState() {
  const clients = CLIENTS_SEED.map(a => ({ id: a[0], name: a[1], zone: a[2], address: a[3], city: a[4], phone: a[5], lat: a[6], lng: a[7], notes: a[8], contact: a[9] }));
  const vans = VANS_SEED.map(v => JSON.parse(JSON.stringify(v)));
  const novelties = JSON.parse(JSON.stringify(NOVELTIES_SEED));
  const docs = [];
  let di = 0;
  vans.forEach(v => {
    const set = DOCS_SEED[v.placa]; if (!set) return;
    DOC_DEFS.forEach(def => {
      const row = set[def[0]]; if (!row) return;
      docs.push({ id: 'doc' + (++di), vehicle: v.placa, type: def[0], desc: def[1], entity: row[0], expiry: row[1] });
    });
  });

  const routes = [
    { id: 'R1', name: 'Ruta Norte', date: TODAY_ISO, zone: 'Norte · Bello a Barbosa', driverId: 'd1', van: 'WJK 482', status: 'en_curso', saleTime: '07:30', odoStart: 42810, lastFuelOdo: 42845, lastSync: '10:28', km: null, stops: mkR1Stops(clients), optimized: null },
    { id: 'R2', name: 'Ruta Occidente', date: TODAY_ISO, zone: 'Occidente · Medellín', driverId: 'd2', van: 'WKM 317', status: 'en_curso', saleTime: '07:20', odoStart: 51790, lastFuelOdo: 52055, lastSync: '10:24', km: null, stops: mkStops('R2', R2_ROWS), optimized: null },
    { id: 'R3', name: 'Ruta Oriente', date: TODAY_ISO, zone: 'Oriente · Guarne a La Ceja', driverId: 'd3', van: 'WJP 905', status: 'en_curso', saleTime: '07:05', odoStart: 36810, lastFuelOdo: 37118, lastSync: '10:18', km: null, stops: mkStops('R3', R3_ROWS), optimized: null },
    { id: 'R4', name: 'Ruta Sur', date: TODAY_ISO, zone: 'Sur · Itagüí a Caldas', driverId: 'd4', van: 'WKN 640', status: 'planificada', saleTime: '14:00', lastSync: null, km: null, stops: mkStops('R4', R4_ROWS), optimized: null },
    {
      id: 'Y1', name: 'Ruta Oriente', date: YDAY_ISO, zone: 'Oriente · Guarne y Rionegro', driverId: 'd6', van: 'WJR 511', status: 'validada', saleTime: '07:10', km: 86.4, closedAt: '18:10',
      stops: [], counts: { total: 12, delivered: 12, noEnt: 0, evid: 9 },
      closing: {
        cash: 430000, cashFuel: 68000, cashOther: 8000, transfers: 150000, aRendir: 354000, declarado: 354000, recibido: 354000,
        observedKind: null, comment: '', commentBy: '', commentAt: '', adjustments: [],
        history: [
          { at: '25 dic · 18:10', by: 'Marcela Giraldo', text: 'Cerró la ruta y declaró $ 354.000 en efectivo (igual a lo esperado).' },
          { at: '26 dic · 08:40', by: 'Catalina Ruiz', text: 'Registró el efectivo recibido: $ 354.000.' },
          { at: '26 dic · 08:40', by: 'Catalina Ruiz', text: 'Validó la rendición. Diferencia $ 0.' }
        ]
      }
    },
    {
      id: 'Y2', name: 'Ruta Occidente', date: YDAY_ISO, zone: 'Occidente · Medellín', driverId: 'd7', van: 'WJT 209', status: 'observada', saleTime: '07:15', km: 79.2, closedAt: '18:35',
      stops: [], counts: { total: 14, delivered: 13, noEnt: 1, evid: 8 },
      closing: {
        cash: 470000, cashFuel: 152100, cashOther: 19600, transfers: 180000, aRendir: 298300, declarado: 298300, recibido: 280000,
        observedKind: 'rendicion', comment: 'Faltan $ 18.300 según el conteo. El conductor dice que entregó mal un vuelto; se revisa con él.', commentBy: 'Catalina Ruiz', commentAt: '26 dic · 08:25', adjustments: [],
        history: [
          { at: '25 dic · 18:35', by: 'Óscar Bedoya', text: 'Cerró la ruta y declaró $ 298.300 en efectivo (igual a lo esperado).' },
          { at: '26 dic · 08:25', by: 'Catalina Ruiz', text: 'Registró el efectivo recibido: $ 280.000. Faltan $ 18.300 frente a lo esperado.' },
          { at: '26 dic · 08:25', by: 'Catalina Ruiz', text: 'Observó la rendición: «Faltan $ 18.300 según el conteo. El conductor dice que entregó mal un vuelto; se revisa con él.»' }
        ]
      }
    },
    {
      id: 'Y3', name: 'Ruta Sur', date: YDAY_ISO, zone: 'Sur · Itagüí y Sabaneta', driverId: 'd4', van: 'WKN 640', status: 'cerrada', saleTime: '07:25', km: 64.8, closedAt: '18:42',
      stops: [], counts: { total: 11, delivered: 10, noEnt: 1, evid: 7 },
      closing: {
        cash: 412000, cashFuel: 0, cashOther: 0, transfers: 120000, aRendir: 412000, declarado: 412000, recibido: null,
        observedKind: null, comment: '', commentBy: '', commentAt: '', adjustments: [],
        history: [{ at: '25 dic · 18:42', by: 'Luis Herrera', text: 'Cerró la ruta y declaró $ 412.000 en efectivo (igual a lo esperado).' }]
      }
    },
    {
      id: 'Y4', name: 'Ruta Centro', date: YDAY_ISO, zone: 'Centro · Medellín', driverId: 'd5', van: 'WKL 228', status: 'cerrada', saleTime: '07:05', km: 52.3, closedAt: '19:05',
      stops: [], counts: { total: 13, delivered: 12, noEnt: 1, evid: 8 },
      closing: {
        cash: 524000, cashFuel: 0, cashOther: 47500, transfers: 95000, aRendir: 476500, declarado: 460000, recibido: null,
        observedKind: null, comment: '', commentBy: '', commentAt: '', adjustments: [],
        history: [{ at: '25 dic · 19:05', by: 'Jhon Jairo Zapata', text: 'Cerró la ruta y declaró $ 460.000 en efectivo. Aviso al cerrar: faltan $ 16.500 frente a lo esperado ($ 476.500).' }]
      }
    }
  ];

  const fuelLoads = [
    { id: 'f1', routeId: 'R1', driverId: 'd1', vehicle: 'WJK 482', station: 'Terpel', place: 'Bello · Autopista Norte', date: TODAY_ISO, time: '08:12', gallons: 8.4, amount: 142800, odo: 42845, kmPerGal: 11.2, method: 'efectivo_caja', status: 'aprobada', alerts: [], ticket: true, reviewedBy: 'Catalina Ruiz', reviewedAt: '26 dic · 08:30' },
    { id: 'f2', routeId: 'R2', driverId: 'd2', vehicle: 'WKM 317', station: 'Biomax', place: 'Laureles · Medellín', date: TODAY_ISO, time: '09:02', gallons: 8.9, amount: 150410, odo: 52055, kmPerGal: 9.8, method: 'efectivo_caja', status: 'aprobada', alerts: [], ticket: true, reviewedBy: 'Catalina Ruiz', reviewedAt: '26 dic · 09:40' },
    { id: 'f3', routeId: 'R3', driverId: 'd3', vehicle: 'WJP 905', station: 'Terpel', place: 'Guarne · Vía Rionegro', date: TODAY_ISO, time: '10:06', gallons: 7.8, amount: 152880, odo: 37118, kmPerGal: 7.8, method: 'tarjeta_empresa', status: 'pendiente', alerts: ['Valor por galón $ 19.600: 16 % por encima del precio de referencia ($ 16.900).', 'Rendimiento de 7,8 km/gal: por debajo del rango de la van (8–14 km/gal).'], ticket: true },
    { id: 'f4', routeId: 'Y4', driverId: 'd5', vehicle: 'WKL 228', station: 'Primax', place: 'Bello · Niquía', date: YDAY_ISO, time: '18:40', gallons: 5.2, amount: 87880, odo: 61230, kmPerGal: 9.2, method: 'plata_propia', status: 'pendiente', alerts: [], ticket: true },
    { id: 'f5', routeId: 'Y2', driverId: 'd7', vehicle: 'WJT 209', station: 'Mobil', place: 'Copacabana', date: YDAY_ISO, time: '07:15', gallons: 9.0, amount: 152100, odo: 78905, kmPerGal: 8.9, method: 'efectivo_caja', status: 'aprobada', alerts: [], ticket: true, reviewedBy: 'Catalina Ruiz', reviewedAt: '25 dic · 07:50' },
    { id: 'f6', routeId: 'Y1', driverId: 'd6', vehicle: 'WJR 511', station: 'Terpel', place: 'Bello · Autopista Norte', date: YDAY_ISO, time: '07:05', gallons: 7.2, amount: 121680, odo: 46120, kmPerGal: 10.9, method: 'tarjeta_empresa', status: 'aprobada', alerts: [], ticket: true, reviewedBy: 'Catalina Ruiz', reviewedAt: '25 dic · 07:40' }
  ];

  const expenses = [
    { id: 'e1', routeId: 'R1', driverId: 'd1', vehicle: 'WJK 482', type: 'Peaje', desc: 'Peaje Autopista Norte · Bello', date: TODAY_ISO, time: '08:05', amount: 12400, method: 'plata_propia', receipt: false },
    { id: 'e2', routeId: 'R2', driverId: 'd2', vehicle: 'WKM 317', type: 'Peaje', desc: 'Peaje Medellín–Bogotá · San Cristóbal', date: TODAY_ISO, time: '08:06', amount: 11800, method: 'efectivo_caja', receipt: true },
    { id: 'e3', routeId: 'R2', driverId: 'd2', vehicle: 'WKM 317', type: 'Parqueadero', desc: 'Parqueadero Laureles', date: TODAY_ISO, time: '08:55', amount: 6000, method: 'plata_propia', receipt: true },
    { id: 'e6', routeId: 'R3', driverId: 'd3', vehicle: 'WJP 905', type: 'Peaje', desc: 'Peaje Guarne · Vía Rionegro', date: TODAY_ISO, time: '08:05', amount: 9600, method: 'efectivo_caja', receipt: true },
    { id: 'e4', routeId: 'Y3', driverId: 'd4', vehicle: 'WKN 640', type: 'Peaje', desc: 'Peaje Túnel de Occidente', date: '2026-12-24', time: '07:50', amount: 18700, method: 'plata_propia', receipt: true },
    { id: 'e5', routeId: 'Y2', driverId: 'd7', vehicle: 'WJT 209', type: 'Parqueadero', desc: 'Parqueadero Terminal del Norte', date: '2026-12-24', time: '08:10', amount: 7500, method: 'plata_propia', receipt: true },
    { id: 'e7', routeId: 'Y2', driverId: 'd7', vehicle: 'WJT 209', type: 'Peaje', desc: 'Peaje San Cristóbal', date: YDAY_ISO, time: '07:05', amount: 19600, method: 'efectivo_caja', receipt: true },
    { id: 'e8', routeId: 'Y4', driverId: 'd5', vehicle: 'WKL 228', type: 'Acarreo', desc: 'Acarreo descargue Centro', date: YDAY_ISO, time: '12:20', amount: 47500, method: 'efectivo_caja', receipt: false }
  ];

  const reimbursements = [
    { id: 'rb1', driverId: 'd1', vehicle: 'WJK 482', routeId: 'R1', concept: 'Peaje Autopista Norte', source: 'Gasto de ruta', date: TODAY_ISO, time: '08:05', amount: 12400, status: 'pendiente' },
    { id: 'rb2', driverId: 'd2', vehicle: 'WKM 317', routeId: 'R2', concept: 'Parqueadero Laureles', source: 'Gasto de ruta', date: TODAY_ISO, time: '08:55', amount: 6000, status: 'pendiente' },
    { id: 'rb3', driverId: 'd5', vehicle: 'WKL 228', routeId: 'Y4', concept: 'Combustible · Primax Niquía (5,2 gal)', source: 'Combustible', date: YDAY_ISO, time: '18:40', amount: 87880, status: 'bloqueado', fuelId: 'f4', note: 'Se habilita al aprobar la carga de combustible.' },
    { id: 'rb5', driverId: 'd4', vehicle: 'WKN 640', routeId: 'Y3', concept: 'Peaje Túnel de Occidente', source: 'Gasto de ruta', date: '2026-12-24', time: '07:50', amount: 18700, status: 'reembolsado', paidAt: '26 dic · 09:10', payMethod: 'efectivo', paidBy: 'Catalina Ruiz' },
    { id: 'rb6', driverId: 'd7', vehicle: 'WJT 209', routeId: 'Y2', concept: 'Parqueadero Terminal del Norte', source: 'Gasto de ruta', date: '2026-12-24', time: '08:10', amount: 7500, status: 'reembolsado', paidAt: '26 dic · 08:50', payMethod: 'nomina', paidBy: 'Catalina Ruiz' }
  ];

  return {
    view: 'tablero', routeId: null, vanPlaca: null, clientId: null,
    notesOpen: false, mapOpen: false,
    phoneOnline: true, offlineQueue: ['s06', 's07'], offlineArmed: false, r1OrderPush: false,
    nowMin: 632,
    modal: null, modalError: '',
    ui: {
      routeFilter: 'todas', rutasDate: TODAY_ISO,
      rendFilter: 'pendiente', fuelFilter: 'pendiente', rbFilter: 'pendiente', novFilter: 'todas', docFilter: 'todos',
      clientQuery: '', clientZone: 'todas', optRouteId: 'R1', reportPeriod: 'mes',
      recForm: {}, fuelForm: {}, rbForm: {}, novForm: {}, adjForm: {}, routeForm: null, cfgDraft: null, vanForm: null
    },
    cfg: { docDays: [30, 15, 7], fuelRef: FUEL_REF_PRICE, tolerance: 0, company: { name: 'WJ Logistic S.A.S.', nit: '901.234.567-8', phone: '604 555 0123', address: 'Carrera 50 # 40-12, Bodega, Bello (Antioquia)' } },
    toast: null,
    routes, fuelLoads, expenses, reimbursements, vans, docs, novelties, clients,
    users: JSON.parse(JSON.stringify(USERS_SEED)),
    counters: { route: 4, fuel: 6, rb: 6, doc: di, user: 3, nov: 3, exp: 8, client: 29 }
  };
}

let state = createInitialState();

/* ---------- Accesos ---------- */
function getRoute(id) { return state.routes.find(r => r.id === id) || null; }
function getClient(id) { return state.clients.find(c => c.id === id) || null; }
function getFuel(id) { return state.fuelLoads.find(f => f.id === id) || null; }
function isClosed(r) { return r.status === 'cerrada' || r.status === 'validada' || r.status === 'observada'; }
function withinTolerance(diff) { return Math.abs(diff) <= Math.abs(Number(state.cfg.tolerance) || 0); }

/* ---------- Cálculos de ruta ---------- */
function liveTotals(r) {
  const stops = r.stops || [];
  const delivered = stops.filter(s => s.status === 'entregada');
  const cash = delivered.filter(s => s.collectMethod === 'efectivo').reduce((a, s) => a + (s.collected || 0), 0);
  const transfers = delivered.filter(s => s.collectMethod === 'transferencia').reduce((a, s) => a + (s.collected || 0), 0);
  const cashFuel = state.fuelLoads.filter(f => f.routeId === r.id && f.method === 'efectivo_caja').reduce((a, f) => a + f.amount, 0);
  const cashOther = state.expenses.filter(e => e.routeId === r.id && e.method === 'efectivo_caja').reduce((a, e) => a + e.amount, 0);
  const ownFuel = state.fuelLoads.filter(f => f.routeId === r.id && f.method === 'plata_propia').reduce((a, f) => a + f.amount, 0);
  const ownExp = state.expenses.filter(e => e.routeId === r.id && e.method === 'plata_propia').reduce((a, e) => a + e.amount, 0);
  return {
    total: stops.length, delivered: delivered.length, noEnt: stops.filter(s => s.status === 'no_entregada').length,
    pending: stops.filter(s => s.status === 'pendiente').length,
    cash, transfers, cashFuel, cashOther, aRendir: cash - cashFuel - cashOther, ownFuel, ownExp, own: ownFuel + ownExp,
    evid: stops.filter(s => s.photo).length,
    expectedTotal: stops.reduce((a, s) => a + s.expected, 0),
    expectedCash: stops.filter(s => s.method === 'efectivo').reduce((a, s) => a + s.expected, 0),
    expectedTransfers: stops.filter(s => s.method === 'transferencia').reduce((a, s) => a + s.expected, 0)
  };
}

function effRecibido(r) {
  const c = r.closing;
  if (!c || c.recibido === null) return null;
  return c.recibido + (c.adjustments || []).reduce((a, x) => a + x.amount, 0);
}

function routeSummary(r) {
  if (isClosed(r) && r.closing) {
    const c = r.closing;
    const recibido = effRecibido(r);
    return {
      closed: true, total: r.counts.total, delivered: r.counts.delivered, noEnt: r.counts.noEnt, pending: 0,
      cash: c.cash, transfers: c.transfers, cashFuel: c.cashFuel, cashOther: c.cashOther, aRendir: c.aRendir,
      declarado: c.declarado, recibidoBase: c.recibido, recibido, adj: recibido === null ? 0 : recibido - c.recibido,
      diffCierre: c.declarado - c.aRendir, diffRend: recibido === null ? null : recibido - c.aRendir,
      km: r.km || 0, evid: r.counts.evid, own: 0, pending: 0
    };
  }
  const t = liveTotals(r);
  return { ...t, closed: false, declarado: null, recibidoBase: null, recibido: null, adj: 0, diffCierre: null, diffRend: null, km: r.km || 0 };
}

function routesForDate(iso) { return state.routes.filter(r => r.date === iso); }

/* ---------- Semáforo de documentos ---------- */
function docState(d) {
  const days = daysLeft(d.expiry);
  const cfg = state.cfg.docDays || [30, 15, 7];
  const d1 = cfg[0], d2 = cfg[1], d3 = cfg[2];
  if (days < 0) return { days, key: 'vencido', label: 'Vencido', pill: 'red', sev: 0 };
  if (days === 0) return { days, key: 'vencido', label: 'Vence hoy', pill: 'red', sev: 1 };
  if (days <= d3) return { days, key: 'por_vencer', label: `Vence en ${days} ${days === 1 ? 'día' : 'días'}`, pill: 'red', sev: 2 };
  if (days <= d2) return { days, key: 'por_vencer', label: `Vence en ${days} días`, pill: 'orange', sev: 3 };
  if (days <= d1) return { days, key: 'por_vencer', label: `Vence en ${days} días`, pill: 'amber', sev: 4 };
  return { days, key: 'vigente', label: 'Vigente', pill: 'green', sev: 5 };
}
function docsSorted() { return state.docs.slice().sort((a, b) => a.expiry.localeCompare(b.expiry) || a.vehicle.localeCompare(b.vehicle)); }
function docsFor(placa) { return docsSorted().filter(d => d.vehicle === placa); }

/* ---------- Reloj simulado (10:32) ---------- */
function timeLabel(add = 0) {
  const t = Math.max(0, state.nowMin + add);
  return `${pad2(Math.floor(t / 60) % 24)}:${pad2(t % 60)}`;
}
function tick(mins = 1) { state.nowMin += mins; return timeLabel(); }
function stampToday() { return `26 dic · ${timeLabel()}`; }

/* ---------- Contadores para la barra lateral ---------- */
function badgeCounts() {
  return {
    rutas: state.routes.filter(r => r.status === 'cerrada').length,
    combustible: state.fuelLoads.filter(f => f.status === 'pendiente').length,
    novedades: state.novelties.filter(n => n.status === 'reportada').length,
    documentos: state.docs.filter(d => docState(d).key !== 'vigente').length
  };
}

/* ---------- Pequeños constructores HTML ---------- */
function pill(text, color, icon) { return `<span class="pill ${color || 'gray'}">${icon ? I(icon, 12) : ''}${text}</span>`; }
function statusPill(status) { const st = ROUTE_STATUS[status] || ROUTE_STATUS.planificada; return `<span class="pill ${st.pill}"><span class="pdot"></span>${st.label}</span>`; }
function avatar(driver, size) {
  const d = typeof driver === 'string' ? getDriver(driver) : driver;
  return `<span class="avatar${size ? ' ' + size : ''}">${esc(d.initials || '—')}</span>`;
}
function kpi(o) {
  return `<div class="kpi${o.cls ? ' ' + o.cls : ''}"${o.click ? ` onclick="${o.click}" role="button" tabindex="0"` : ''}>
    <div class="k-top"><div class="k-lab">${o.lab}</div><div class="k-ic ${o.tint || 'tint-blue'}">${I(o.icon || 'grid', 16)}</div></div>
    <div class="k-val${o.sm ? ' sm' : ''}${o.valCls ? ' ' + o.valCls : ''}">${o.val}</div>
    <div class="k-sub">${o.sub || ''}</div>
  </div>`;
}
function progressBar(pct, cls) {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return `<div class="progress ${cls || ''}"><i style="width:${p}%"></i></div>`;
}
function emptyRow(cols, text) { return `<tr><td colspan="${cols}"><div class="empty">${text}</div></td></tr>`; }
