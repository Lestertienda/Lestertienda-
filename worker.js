// Lester Tienda: API en Cloudflare Workers + D1  (versión 5: montos únicos mínimos + verificación de wallet)
// - /api/state              -> igual que siempre (la tienda guarda y lee todo aquí)
// - /api/usdt/orden         -> crea una orden de depósito con un monto único (ej. 10.0137)
// - /api/usdt/revisar       -> mira la blockchain (BSC) y acredita el saldo si ya llegó el pago
// - /api/usdt/cancelar      -> cancela una orden en espera
// - /api/usdt/txid          -> verifica una transferencia por su TxID (plan B, instantáneo)
// - /api/usdt/verificar     -> reporte manual: comprueba que el TxID llegó A TU wallet antes de aceptarlo
// - cron (cada minuto)      -> revisa los pagos aunque el cliente haya cerrado la tienda
// - /api/sms/entrada      -> recibe los SMS reenviados desde tu teléfono (saldo móvil automático)
// - /api/saldo/*            -> órdenes de saldo móvil: crear, subir captura, estado
// Todo gratis: usa nodos públicos de BSC (sin clave) y la base D1 que ya tienes.

// Páginas que pueden usar este Worker desde un navegador. Cualquier otra página queda bloqueada.
// Si algún día usas un dominio propio, agrégalo aquí (ej. 'https://tutienda.com') y cambia ORIGEN_PRINCIPAL.
const ORIGENES_PERMITIDOS = ['https://lestertienda.github.io'];
const ORIGEN_PRINCIPAL = 'https://lestertienda.github.io';
const CORS = {
  'Access-Control-Allow-Origin': ORIGEN_PRINCIPAL,
  'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Clave, X-Admin',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
};
const CLAVES = ['usuarios', 'solicitudes', 'config'];

// ---- Ajustes de USDT (puedes cambiar la dirección con la variable DIRECCION_USDT del Worker) ----
const DIRECCION_POR_DEFECTO = '0x5E0fb4a5D6403a3161abC02EB3bc2aAf6FfA48A2';
const CONTRATO_USDT = '0x55d398326f99059ff775485246999027b3197955'; // USDT en BSC (BEP20), 18 decimales
const TOPIC_TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const NODOS = [
  'https://bsc-dataseed.binance.org',
  'https://bsc-rpc.publicnode.com',
  'https://bsc-dataseed1.defibit.io',
  'https://1rpc.io/bnb',
  'https://bsc-dataseed2.binance.org',
  'https://bsc-dataseed3.binance.org',
  'https://bsc-dataseed4.binance.org',
  'https://bsc-dataseed2.defibit.io',
  'https://bsc-dataseed1.ninicoin.io',
  'https://bsc.drpc.org',
  'https://bsc.meowrpc.com',
  'https://binance.llamarpc.com',
  'https://bsc-mainnet.public.blastapi.io',
  'https://endpoints.omniatech.io/v1/bsc/mainnet/public',
  'https://bnb.rpc.subquery.network/public',
  'https://public-bsc.nownodes.io',
];
// Opcional: una URL propia (Alchemy/Ankr/etc.) en la variable RPC_BSC se prueba primero
function listaNodos() {
  const extra = String(globalThis.__RPC_BSC || '').trim();
  const mezcla = NODOS.slice().sort(() => Math.random() - 0.5);
  return extra ? [extra, ...mezcla] : mezcla;
}
const CONFIRMACIONES = 3;           // bloques que se esperan antes de acreditar (unos segundos)
const VIGENCIA_MS = 5 * 60 * 1000;   // una orden vale 5 minutos
const TROZO = 1500;                 // bloques por consulta
const MAX_TROZOS = 10;
const MONTO_MIN = 0.5;

function json(objeto, estado = 200) {
  return new Response(JSON.stringify(objeto), {
    status: estado,
    headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

// Cuba usa IP compartidas (muchos clientes salen por la misma IP): nunca se bloquea ni se limita por IP a quien entra desde Cuba.
function esCuba(req) { try { return !!(req.cf && req.cf.country === 'CU'); } catch (e) { return false; } }

function direccionDe(env) { return String(env.DIRECCION_USDT || DIRECCION_POR_DEFECTO).trim(); }
function relleno(dir) { return '0x' + '0'.repeat(24) + dir.toLowerCase().replace(/^0x/, ''); }

// ---------- Nodo BSC ----------
async function rpc(metodo, params) {
  let ultimoError = null;
  const limite = Date.now() + 9000;
  for (const url of listaNodos()) {
    if (Date.now() > limite) break;
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 5000);
      const r = await fetch(url, {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: metodo, params }),
      });
      clearTimeout(t);
      if (!r.ok) { ultimoError = new Error('HTTP ' + r.status); continue; }
      const j = await r.json();
      if (j.error) { ultimoError = new Error(j.error.message || 'error del nodo'); continue; }
      return j.result;
    } catch (e) { ultimoError = e; }
  }
  throw ultimoError || new Error('sin nodo disponible');
}
const aHex = (n) => '0x' + n.toString(16);

// 10.0137 -> unidades de 18 decimales (BigInt). Solo se usan 4 decimales.
function unidades(montoTexto) {
  const [ent, dec = ''] = String(montoTexto).split('.');
  return BigInt(ent + (dec + '0000').slice(0, 4)) * (10n ** 14n);
}

// ---------- D1: edición segura de un valor (reintenta si otro cambio llegó a la vez) ----------
async function editarKv(env, clave, fn) {
  for (let i = 0; i < 8; i++) {
    const fila = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(clave).first();
    const antes = fila ? fila.v : null;
    const nuevo = fn(antes ? JSON.parse(antes) : null);
    if (nuevo === null) return false;
    const txt = JSON.stringify(nuevo);
    const r = antes === null
      ? await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)').bind(clave, txt).run()
      : await env.DB.prepare('UPDATE kv SET v = ? WHERE k = ? AND v = ?').bind(txt, clave, antes).run();
    if (r.meta && r.meta.changes === 1) return true;
  }
  return false;
}

async function marcarCambio(env) {
  await env.DB.prepare("INSERT INTO kv (k, v) VALUES ('ver', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(String(Date.now())).run();
  try { await revProcesar(env); } catch (e) { /* no crítico: se repite en el cron */ }
}

// ---------- Acreditar ----------
async function acreditar(env, orden, txid, recibidoUnidades) {
  // Compuerta: solo una vez por orden y una vez por TxID
  try {
    const g = await env.DB.prepare(
      "UPDATE pagos_usdt SET estado = 'acreditado', txid = ?, recibido = ?, acreditado = ? WHERE id = ? AND estado IN ('pendiente', 'expirada', 'cancelada')"
    ).bind(txid, recibidoUnidades.toString(), Date.now(), orden.id).run();
    if (!g.meta || g.meta.changes !== 1) return false;
  } catch (e) { return false; } // TxID repetido

  const monto = Math.round(Number(recibidoUnidades / (10n ** 12n)) / 10000) / 100; // a 2 decimales
  const correo = orden.correo.toLowerCase().trim();
  const prBase = await preciosLT(env);
  const prLT = await precioParaCorreo(env, correo);

  // Si la orden era "agregar crédito" de un revendedor, el dinero va a su crédito ORO LT (no a su saldo)
  let drev = null;
  try { drev = await leerKv(env, 'rev'); } catch (e) { drev = null; }
  if (drev && drev.ord && drev.ord[orden.id]) {
    let okRev = false;
    try { okRev = await revAcreditarOrden(env, orden, parseFloat((monto / prBase.usdt).toFixed(2)), txid); } catch (e) { okRev = false; }
    if (!okRev) { await env.DB.prepare("UPDATE pagos_usdt SET estado = 'error_credito' WHERE id = ?").bind(orden.id).run(); return false; }
    try { await marcarCambio(env); } catch (e) {}
    return true;
  }

  const okUsuario = await editarKv(env, 'usuarios', (lista) => {
    if (!Array.isArray(lista)) return null;
    const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === correo);
    if (!u) return null;
    if (u.balanceCUP === undefined) u.balanceCUP = 0;
    const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
    u.balanceUSDT = parseFloat((antes + monto / prLT.usdt).toFixed(2)); // ORO LT
    u.balance = u.balanceUSDT;
    if (u.referidoPor) {
      const p = lista.find((x) => String(x.nombre || '').trim().toLowerCase() === String(u.referidoPor).trim().toLowerCase());
      if (p) p.descuentosDisponibles = (p.descuentosDisponibles || 0) + 1;
    }
    return lista;
  });
  if (!okUsuario) {
    await env.DB.prepare("UPDATE pagos_usdt SET estado = 'error_credito' WHERE id = ?").bind(orden.id).run();
    return false;
  }

  await editarKv(env, 'solicitudes', (s) => {
    const sol = s && typeof s === 'object' ? s : { recargas: [], depositos: [] };
    if (!Array.isArray(sol.depositos)) sol.depositos = [];
    if (!Array.isArray(sol.recargas)) sol.recargas = [];
    let id = Date.now();
    while (sol.depositos.some((d) => d.id === id)) id++;
    sol.depositos.push({
      id, correo, usuario: orden.usuario || correo, monto, moneda: 'usdt',
      telefonoTransfirio: 'TxID: ' + txid, estado: 'Aprobado', auto: true,
    });
    return sol;
  });
  await marcarCambio(env);
  return true;
}

// ---------- Buscar pagos en la blockchain ----------
async function escanear(env, persistir) {
  const ahora = Date.now();
  const { results: pend } = await env.DB.prepare(
    "SELECT * FROM pagos_usdt WHERE estado = 'pendiente' AND creado > ?"
  ).bind(ahora - VIGENCIA_MS).all();

  const cursorFila = await env.DB.prepare("SELECT v FROM kv WHERE k = 'usdt_cursor'").first();
  let cursor = cursorFila ? parseInt(cursorFila.v, 10) : 0;

  const cabeza = parseInt(await rpc('eth_blockNumber', []), 16);
  const hasta = cabeza - CONFIRMACIONES;

  // Rescate: pagos que llegaron tarde (orden vencida o reemplazada). Solo cada minuto (cron) y solo si el monto exacto es de UNA sola orden.
  let rescatadas = 0;
  if (persistir) { try { rescatadas = await rescatarTardios(env, hasta, ahora); } catch (e) { /* se reintenta */ } }

  if (!pend.length) {
    if (persistir) await guardarCursor(env, hasta + 1);
    return 0;
  }

  const conocidos = pend.map((o) => o.bloque_ini).filter((b) => b);
  const minIni = conocidos.length ? Math.min(...conocidos) - 1 : hasta - 3000;
  let desde = Math.max(cursor || 0, minIni);
  if (desde < hasta - TROZO * MAX_TROZOS) desde = hasta - TROZO * MAX_TROZOS;

  const porMonto = new Map(pend.map((o) => [unidades(o.monto_unico).toString(), o]));
  let acreditadas = 0;
  let avance = desde;
  const miDireccion = relleno(direccionDe(env));

  for (let i = 0; i < MAX_TROZOS && desde <= hasta; i++) {
    const fin = Math.min(desde + TROZO - 1, hasta);
    let logs;
    try {
      logs = await rpc('eth_getLogs', [{
        address: CONTRATO_USDT, fromBlock: aHex(desde), toBlock: aHex(fin),
        topics: [TOPIC_TRANSFER, null, miDireccion],
      }]);
    } catch (e) { break; }
    for (const lg of logs || []) {
      if (lg.removed) continue;
      let cant;
      try { cant = BigInt(lg.data); } catch (e) { continue; }
      const orden = porMonto.get(cant.toString());
      if (!orden) continue;
      if (await acreditar(env, orden, lg.transactionHash.toLowerCase(), cant)) acreditadas++;
    }
    avance = fin + 1;
    desde = fin + 1;
  }
  if (persistir && avance > (cursor || 0)) await guardarCursor(env, avance);
  return acreditadas;
}

const VENTANA_RESCATE_MS = 3 * 60 * 60 * 1000; // pagos hasta 3 horas tarde se acreditan solos
async function rescatarTardios(env, hasta, ahora) {
  const { results: filas } = await env.DB.prepare(
    "SELECT * FROM pagos_usdt WHERE estado IN ('pendiente', 'expirada', 'cancelada') AND creado > ?"
  ).bind(ahora - VENTANA_RESCATE_MS).all();
  const viejas = (filas || []).filter((o) => !(o.estado === 'pendiente' && o.creado + VIGENCIA_MS > ahora));
  if (!viejas.length) return 0;
  // Un monto solo se acepta si pertenece a una única orden (entre vencidas y vigentes); si dos clientes tuvieron el mismo monto, se deja para revisión manual
  const cuenta = new Map();
  for (const o of filas) { const k = unidades(o.monto_unico).toString(); cuenta.set(k, (cuenta.get(k) || 0) + 1); }
  const porMonto = new Map();
  for (const o of viejas) { const k = unidades(o.monto_unico).toString(); if (cuenta.get(k) === 1) porMonto.set(k, o); }
  if (!porMonto.size) return 0;
  const conocidos = viejas.map((o) => o.bloque_ini).filter((b) => b);
  let desde = conocidos.length ? Math.min(...conocidos) - 1 : hasta - 9000;
  if (desde < hasta - 9000) desde = hasta - 9000; // ~7 h de bloques como máximo
  const miDireccion = relleno(direccionDe(env));
  let n = 0;
  for (let i = 0; i < 6 && desde <= hasta; i++) {
    const fin = Math.min(desde + TROZO - 1, hasta);
    let logs;
    try {
      logs = await rpc('eth_getLogs', [{ address: CONTRATO_USDT, fromBlock: aHex(desde), toBlock: aHex(fin), topics: [TOPIC_TRANSFER, null, miDireccion] }]);
    } catch (e) { break; }
    for (const lg of logs || []) {
      if (lg.removed) continue;
      let cant; try { cant = BigInt(lg.data); } catch (e) { continue; }
      const orden = porMonto.get(cant.toString());
      if (!orden) continue;
      if (await acreditar(env, orden, lg.transactionHash.toLowerCase(), cant)) { n++; porMonto.delete(cant.toString()); }
    }
    desde = fin + 1;
  }
  return n;
}

async function guardarCursor(env, n) {
  await env.DB.prepare("INSERT INTO kv (k, v) VALUES ('usdt_cursor', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(String(n)).run();
}

async function limpiar(env) {
  const ahora = Date.now();
  await env.DB.prepare("UPDATE pagos_usdt SET estado = 'expirada' WHERE estado = 'pendiente' AND creado <= ?")
    .bind(ahora - VIGENCIA_MS).run();
  await env.DB.prepare("DELETE FROM pagos_usdt WHERE estado IN ('expirada', 'cancelada') AND creado <= ?")
    .bind(ahora - 7 * 86400000).run();
}

function vistaOrden(o, env) {
  return {
    id: o.id, estado: o.estado, monto: o.monto_unico, base: o.monto_base,
    direccion: direccionDe(env), red: 'BEP20', expira: o.creado + VIGENCIA_MS, txid: o.txid || null,
  };
}

let ultimoEscaneo = 0; // evita golpear el nodo demasiado seguido (memoria del Worker)

// ---------- Rutas de USDT ----------
async function rutaUsdt(req, env, ruta, url) {
  const correoValido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c || '');

  if (ruta === '/api/usdt/orden' && req.method === 'POST') {
    let cuerpo; try { cuerpo = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
    const correo = String(cuerpo.correo || '').toLowerCase().trim();
    const monto = Math.round(parseFloat(cuerpo.monto) * 100) / 100;
    if (!correoValido(correo)) return json({ mensaje: 'Correo no válido' }, 400);
    if (!(monto >= MONTO_MIN) || monto > 1000000) return json({ mensaje: 'El monto mínimo es ' + MONTO_MIN + ' USDT' }, 400);

    const fu = await env.DB.prepare("SELECT v FROM kv WHERE k = 'usuarios'").first();
    const lista = fu ? JSON.parse(fu.v) : [];
    const usuario = Array.isArray(lista) ? lista.find((x) => String(x.correo || '').toLowerCase().trim() === correo) : null;
    if (!usuario) return json({ mensaje: 'Tu cuenta aún no está sincronizada. Espera unos segundos e inténtalo otra vez.' }, 404);

    // Agregar crédito ORO LT (solo revendedores, mínimo 25 USDT)
    const esCred = cuerpo.tipo === 'credito';
    const dr0 = await revLeer(env);
    if (esCred) {
      const R = dr0.r[correo];
      if (!R || !R.on) return json({ mensaje: 'Tu cuenta no es de revendedor' }, 403);
      if (!(monto >= REV_MIN)) return json({ mensaje: 'El mínimo para agregar crédito es ' + REV_MIN + ' USDT' }, 400);
    }

    const ahora = Date.now();
    const { results: abiertas } = await env.DB.prepare(
      "SELECT * FROM pagos_usdt WHERE estado = 'pendiente' AND creado > ?"
    ).bind(ahora - VIGENCIA_MS).all();

    // Si ya tiene una orden abierta por el mismo monto (y del mismo tipo), se reutiliza
    const igual = abiertas.find((o) => o.correo === correo && Math.abs(o.monto_base - monto) < 0.001 && !!dr0.ord[o.id] === esCred);
    if (igual) return json({ orden: vistaOrden(igual, env) });
    // Las demás órdenes abiertas de este usuario se cancelan: solo puede tener una activa
    const mias = abiertas.filter((o) => o.correo === correo);
    if (mias.length) {
      await env.DB.prepare("UPDATE pagos_usdt SET estado = 'cancelada' WHERE estado = 'pendiente' AND correo = ?").bind(correo).run();
      for (const o of mias) { const i = abiertas.indexOf(o); if (i >= 0) abiertas.splice(i, 1); }
    }

    const usados = new Set(abiertas.map((o) => o.monto_unico));
    // Solo se suma 0.0001 a 0.0004 (ej. 2.4 -> 2.4003). Si esos 4 ya están ocupados, usa 0.0005 a 0.0009. Nunca llega a 0.0010.
    const libre = (k) => !usados.has(((Math.round(monto * 10000) + k) / 10000).toFixed(4));
    let unico = null;
    for (const grupo of [[1, 2, 3, 4], [5, 6, 7, 8, 9]]) {
      const libres = grupo.filter(libre);
      if (libres.length) {
        const k = libres[Math.floor(Math.random() * libres.length)];
        unico = ((Math.round(monto * 10000) + k) / 10000).toFixed(4);
        break;
      }
    }
    if (!unico) return json({ mensaje: 'Hay muchos pagos de ese monto ahora mismo. Prueba con otro monto o espera un minuto.' }, 503);

    let bloque = null;
    try { bloque = parseInt(await rpc('eth_blockNumber', []), 16); } catch (e) { /* se calcula luego */ }

    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    await env.DB.prepare(
      "INSERT INTO pagos_usdt (id, correo, usuario, monto_base, monto_unico, estado, creado, bloque_ini) VALUES (?, ?, ?, ?, ?, 'pendiente', ?, ?)"
    ).bind(id, correo, usuario.nombre || correo, monto, unico, ahora, bloque).run();
    const fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(id).first();
    if (esCred) {
      await editarKv(env, 'rev', (doc) => {
        if (!doc || !doc.r) return null;
        doc.ord = doc.ord || {};
        doc.ord[id] = ahora;
        const ids = Object.keys(doc.ord).sort((a, b) => doc.ord[a] - doc.ord[b]);
        while (ids.length > 60) delete doc.ord[ids.shift()];
        return doc;
      });
    }
    return json({ orden: vistaOrden(fila, env) });
  }

  // Reporte manual: confirma en la blockchain que el TxID llegó a TU wallet, en USDT BEP20, y lo reserva (1 sola vez)
  if (ruta === '/api/usdt/verificar' && req.method === 'POST') {
    let cuerpo; try { cuerpo = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
    const txid = String(cuerpo.txid || '').trim().toLowerCase();
    const correo = String(cuerpo.correo || '').toLowerCase().trim();
    if (!/^0x[0-9a-f]{64}$/.test(txid)) return json({ resultado: 'invalido', mensaje: 'Ese ID no es válido (debe empezar con 0x y tener 66 caracteres).' }, 400);
    if (!correoValido(correo)) return json({ resultado: 'invalido', mensaje: 'Correo no válido' }, 400);

    const usada = await env.DB.prepare('SELECT id FROM pagos_usdt WHERE txid = ?').bind(txid).first();
    if (usada) return json({ resultado: 'repetido', mensaje: 'Ese ID de transferencia ya fue usado.' });
    const fs = await env.DB.prepare("SELECT v FROM kv WHERE k = 'solicitudes'").first();
    if (fs && String(fs.v).toLowerCase().includes(txid)) return json({ resultado: 'repetido', mensaje: 'Ese ID de transferencia ya fue reportado.' });

    let recibo;
    try { recibo = await rpc('eth_getTransactionReceipt', [txid]); }
    catch (e) { return json({ resultado: 'error_red', mensaje: 'No pude consultar la red ahora. Intenta de nuevo.' }, 503); }
    if (!recibo) return json({ resultado: 'pendiente', mensaje: 'La transferencia aún no aparece en la red. Espera un momento.' });
    if (recibo.status !== '0x1') return json({ resultado: 'fallida', mensaje: 'Esa transferencia falló en la red.' });

    const mia = relleno(direccionDe(env));
    let cant = null;
    for (const lg of recibo.logs || []) {
      if (String(lg.address).toLowerCase() !== CONTRATO_USDT) continue;                 // solo USDT BEP20
      if (!lg.topics || lg.topics[0] !== TOPIC_TRANSFER) continue;
      if (String(lg.topics[2]).toLowerCase() !== mia) continue;                          // solo si el destino es TU wallet
      cant = (cant || 0n) + BigInt(lg.data);
    }
    if (cant === null) return json({ resultado: 'otra_wallet', mensaje: 'Esa transferencia NO llegó a la wallet de Lester Tienda (o no es USDT BEP20).' });

    const monto = Math.floor(Number(cant / (10n ** 14n)) / 100) / 100; // a 2 decimales hacia abajo
    if (monto < MONTO_MIN) return json({ resultado: 'monto_bajo', mensaje: 'El monto recibido es menor al mínimo (' + MONTO_MIN + ' USDT).' });
    const cabeza = parseInt(await rpc('eth_blockNumber', []), 16);
    if (cabeza - parseInt(recibo.blockNumber, 16) < CONFIRMACIONES) return json({ resultado: 'pendiente', mensaje: 'Casi listo: esperando confirmaciones de la red.' });

    try {
      await env.DB.prepare("INSERT INTO pagos_usdt (id, correo, usuario, monto_base, monto_unico, estado, creado, txid, recibido) VALUES (?, ?, ?, ?, ?, 'reportado', ?, ?, ?)")
        .bind(crypto.randomUUID().replace(/-/g, '').slice(0, 16), correo, correo, monto, monto.toFixed(4), Date.now(), txid, cant.toString()).run();
    } catch (e) { return json({ resultado: 'repetido', mensaje: 'Ese ID de transferencia ya fue usado.' }); }
    return json({ resultado: 'valido', monto, txid });
  }

  if (ruta === '/api/usdt/cancelar' && req.method === 'POST') {
    let cuerpo; try { cuerpo = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
    const id = String(cuerpo.id || '');
    const fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(id).first();
    if (!fila) return json({ mensaje: 'Orden no encontrada' }, 404);
    if (fila.estado === 'acreditado') return json({ resultado: 'acreditado', mensaje: 'Ese pago ya fue acreditado.' });
    if (fila.estado !== 'pendiente' || fila.creado + VIGENCIA_MS < Date.now()) return json({ resultado: 'expirada', mensaje: 'La orden ya venció.' });
    await env.DB.prepare("UPDATE pagos_usdt SET estado = 'cancelada' WHERE id = ? AND estado = 'pendiente'").bind(id).run();
    return json({ resultado: 'cancelada' });
  }

  // Diagnóstico de solo lectura: muestra qué ve cada nodo BSC (no cambia nada)
  if (ruta === '/api/usdt/diag' && req.method === 'GET') {
    const sal = { direccion: direccionDe(env), nodos: [] };
    for (const nodo of listaNodos()) {
      const it = { nodo: nodo.replace(/(https:\/\/[^/]+).*/, '$1') };
      try {
        const post = async (metodo, params) => {
          const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000);
          const r = await fetch(nodo, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: metodo, params }) });
          clearTimeout(t); return await r.json();
        };
        const h = await post('eth_blockNumber', []);
        const cab = parseInt(h.result, 16); it.bloque = cab;
        const l = await post('eth_getLogs', [{ address: CONTRATO_USDT, fromBlock: aHex(cab - 1200), toBlock: aHex(cab), topics: [TOPIC_TRANSFER, null, relleno(direccionDe(env))] }]);
        if (l.error) it.error = l.error.message || 'error';
        else it.recibidos = (l.result || []).map((g) => ({ bloque: parseInt(g.blockNumber, 16), monto: (Number(BigInt(g.data) / (10n ** 12n)) / 1e6), tx: g.transactionHash }));
      } catch (e) { it.error = String(e && e.message || e); }
      sal.nodos.push(it);
    }
    try { const c = await env.DB.prepare("SELECT v FROM kv WHERE k = 'usdt_cursor'").first(); sal.cursor = c ? c.v : null; } catch (e) {}
    return json(sal);
  }

  if (ruta === '/api/usdt/revisar' && req.method === 'GET') {
    const id = url.searchParams.get('id') || '';
    let fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(id).first();
    if (!fila) return json({ mensaje: 'Orden no encontrada' }, 404);
    if (fila.estado === 'pendiente' && fila.creado + VIGENCIA_MS < Date.now()) {
      await limpiar(env);
      fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(id).first();
    }
    if (fila.estado === 'pendiente' && Date.now() - ultimoEscaneo > 3000) {
      ultimoEscaneo = Date.now();
      try { await escanear(env, false); } catch (e) { /* el nodo falló: se reintenta en la próxima */ }
      fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(id).first();
    }
    return json({ orden: vistaOrden(fila, env) });
  }

  if (ruta === '/api/usdt/txid' && req.method === 'POST') {
    let cuerpo; try { cuerpo = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
    const txid = String(cuerpo.txid || '').trim().toLowerCase();
    if (!/^0x[0-9a-f]{64}$/.test(txid)) return json({ mensaje: 'Ese TxID no es válido (debe empezar con 0x y tener 66 caracteres).' }, 400);
    const orden = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(String(cuerpo.id || '')).first();
    if (!orden) return json({ mensaje: 'Orden no encontrada' }, 404);
    if (orden.estado === 'acreditado') return json({ resultado: 'acreditado', orden: vistaOrden(orden, env) });
    if (orden.estado !== 'pendiente' || orden.creado + VIGENCIA_MS < Date.now()) return json({ resultado: 'expirada', mensaje: 'Esa orden ya venció (5 minutos).' });

    const usada = await env.DB.prepare('SELECT id FROM pagos_usdt WHERE txid = ?').bind(txid).first();
    if (usada) return json({ resultado: 'repetido', mensaje: 'Ese TxID ya fue usado.' });

    let recibo;
    try { recibo = await rpc('eth_getTransactionReceipt', [txid]); }
    catch (e) { return json({ resultado: 'error_red', mensaje: 'No pude consultar la red ahora. Intenta de nuevo.' }, 503); }
    if (!recibo) return json({ resultado: 'pendiente', mensaje: 'La transferencia aún no aparece en la red. Espera un momento.' });
    if (recibo.status !== '0x1') return json({ resultado: 'fallida', mensaje: 'Esa transferencia falló en la red.' });

    const miDireccion = relleno(direccionDe(env));
    const esperado = unidades(orden.monto_unico);
    let encontrado = null;
    for (const lg of recibo.logs || []) {
      if (String(lg.address).toLowerCase() !== CONTRATO_USDT) continue;
      if (!lg.topics || lg.topics[0] !== TOPIC_TRANSFER || String(lg.topics[2]).toLowerCase() !== miDireccion) continue;
      const cant = BigInt(lg.data);
      if (cant === esperado) { encontrado = cant; break; }
    }
    if (encontrado === null) {
      return json({ resultado: 'no_coincide', mensaje: 'La transferencia no coincide con el monto exacto de esta orden.' });
    }
    const cabeza = parseInt(await rpc('eth_blockNumber', []), 16);
    if (cabeza - parseInt(recibo.blockNumber, 16) < CONFIRMACIONES) {
      return json({ resultado: 'pendiente', mensaje: 'Casi listo: esperando confirmaciones.' });
    }
    const ok = await acreditar(env, orden, txid, encontrado);
    const fila = await env.DB.prepare('SELECT * FROM pagos_usdt WHERE id = ?').bind(orden.id).first();
    return json({ resultado: ok ? 'acreditado' : 'pendiente', orden: vistaOrden(fila, env) });
  }

  return json({ mensaje: 'Ruta no encontrada' }, 404);
}


// =====================================================================
//  CENTRAL ONE  (proveedor de recargas)  -  Free Fire, Blood Strike, Roblox, Call of Duty Mobile, Arena Breakout, Mobile Legends
//  La clave NO va en el código. Se guarda como Secret del Worker:
//     CENTRALONE_API_KEY      (tu clave co_live_...)
//     CLAVE_ESCRITURA         (ya la usas; también protege las rutas de admin)
//  Opcionales: CENTRALONE_BASE (si la dirección base cambia), CO_MAPA (JSON para forzar qué producto corresponde a cada paquete),
//              CO_FAMILIA_FREEFIRE, CO_FAMILIA_BLOOD, ... (forzar la familia/juego), CO_MARGEN → CO_MARGEN (ej. 0.15)
//  La web nunca llama a Central One (no tiene CORS): todo pasa por este Worker.
// =====================================================================
const CO_BASE = 'https://portal.centraloneglobal.com/api/v1';
const CO_UA = 'LesterTienda/1.0'; // se mantiene fijo: Central One retiene la primera compra si cambia el User-Agent
const CO_MARGEN = 0.15; // si el proveedor sube $1, la web sube $1.15 (se puede cambiar con la variable CO_MARGEN)
const CAMPO_JUEGO = { freefire: 'paquetesDiamantes', blood: 'paquetesBlood', roblox: 'paquetesRoblox', codm: 'paquetesCodm', arenabreakout: 'paquetesArena', mobilelegends: 'paquetesMobile' };
const NOMBRE_A_CLAVE = { 'Free Fire': 'freefire', 'Blood Strike': 'blood', 'Roblox': 'roblox', 'Call of Duty Mobile': 'codm', 'Arena Breakout': 'arenabreakout', 'Mobile Legends': 'mobilelegends' };
const COZ_MALA = /\b(br|brasil|brazil|id|indonesia|eu|europe|europa|india|sea|sg|th|vn|tw|mena|tr|ru|pk|bd)\b/i; // regiones que NUNCA se usan para pedidos LATAM / globales
const PATRON_JUEGO = { freefire: /free\s*fire/i, blood: /blood\s*strike/i, roblox: /roblox/i, codm: /call\s*of\s*duty|\bcodm\b/i, arenabreakout: /arena\s*breakout/i, mobilelegends: /mobile\s*legends|\bmlbb\b/i };

const PAQ_DEFECTO = {
  paquetesMobile: [
    { id: 1, nombre: '59 Diamantes', diamantesNum: 59, precioUsdt: 1.2, precioSaldo: 390, textoDetalle: '59', imagen: '', ik: 0 },
    { id: 2, nombre: '240 Diamantes', diamantesNum: 240, precioUsdt: 4.2, precioSaldo: 1365, textoDetalle: '240', imagen: '', ik: 1 },
    { id: 3, nombre: '568 Diamantes', diamantesNum: 568, precioUsdt: 10.21, precioSaldo: 3320, textoDetalle: '568', imagen: '', ik: 2 },
    { id: 4, nombre: '875 Diamantes', diamantesNum: 875, precioUsdt: 14.55, precioSaldo: 4730, textoDetalle: '875', imagen: '', ik: 3 },
    { id: 5, nombre: '2010 Diamantes', diamantesNum: 2010, precioUsdt: 32, precioSaldo: 10400, textoDetalle: '2010', imagen: '', ik: 4 },
    { id: 6, nombre: '4830 Diamantes', diamantesNum: 4830, precioUsdt: 74, precioSaldo: 24050, textoDetalle: '4830', imagen: '', ik: 5 },
    { id: 7, nombre: 'Elite semanal', diamantesNum: 0, precioUsdt: 1.22, precioSaldo: 397, textoDetalle: 'Elite semanal', unidad: 'Paquete', imagen: '', ik: 6, extra: true, patron: 'elite.*(week|semanal)|(week|semanal).*elite' },
    { id: 8, nombre: 'Semanal', diamantesNum: 0, precioUsdt: 2.1, precioSaldo: 683, textoDetalle: 'Semanal', unidad: 'Paquete', imagen: '', ik: 7, extra: true, patron: '^(?!.*elite).*(week|semanal)' },
    { id: 9, nombre: 'Elite mensual', diamantesNum: 0, precioUsdt: 5.2, precioSaldo: 1690, textoDetalle: 'Elite mensual', unidad: 'Paquete', imagen: '', ik: 8, extra: true, patron: 'elite.*(month|mensual)|(month|mensual).*elite' }
  ],
  paquetesBlood: [
                      { id: 1, nombre: '51 BC', diamantesNum: 51, precioUsdt: 0.78, precioSaldo: 200, textoDetalle: '51', imagen: '', ik: 0 },
                      { id: 2, nombre: '105 BC', diamantesNum: 105, precioUsdt: 1.2, precioSaldo: 320, textoDetalle: '105', imagen: '', ik: 1 },
                      { id: 3, nombre: '320 BC', diamantesNum: 320, precioUsdt: 2.8, precioSaldo: 950, textoDetalle: '320', imagen: '', ik: 2 },
                      { id: 4, nombre: '540 BC', diamantesNum: 540, precioUsdt: 4.7, precioSaldo: 1800, textoDetalle: '540', imagen: '', ik: 3 },
                      { id: 5, nombre: '1100 BC', diamantesNum: 1100, precioUsdt: 9.0, precioSaldo: 3200, textoDetalle: '1100', imagen: '', ik: 4 },
                      { id: 6, nombre: '2260 BC', diamantesNum: 2260, precioUsdt: 18, precioSaldo: 6000, textoDetalle: '2260', imagen: '', ik: 5 },
                      { id: 7, nombre: '5800 BC', diamantesNum: 5800, precioUsdt: 45, precioSaldo: 15000, textoDetalle: '5800', imagen: '', ik: 6 }
                  ],
                  paquetesArena: [
                      { id: 1, nombre: '66 Bonds', diamantesNum: 66, precioUsdt: 0.91, precioSaldo: 350, textoDetalle: '66', imagen: '', ik: 0 },
                      { id: 2, nombre: '335 Bonds', diamantesNum: 335, precioUsdt: 4.52, precioSaldo: 1750, textoDetalle: '335', imagen: '', ik: 1 },
                      { id: 3, nombre: '675 Bonds', diamantesNum: 675, precioUsdt: 8.7, precioSaldo: 3350, textoDetalle: '675', imagen: '', ik: 2 },
                      { id: 4, nombre: '1690 Bonds', diamantesNum: 1690, precioUsdt: 21.7, precioSaldo: 8350, textoDetalle: '1690', imagen: '', ik: 3 },
                      { id: 5, nombre: '3400 Bonds', diamantesNum: 3400, precioUsdt: 44, precioSaldo: 16950, textoDetalle: '3400', imagen: '', ik: 4 },
                      { id: 6, nombre: '6820 Bonds', diamantesNum: 6820, precioUsdt: 87, precioSaldo: 33500, textoDetalle: '6820', imagen: '', ik: 5 }
                  ],
                  paquetesCodm: [
                      { id: 1, nombre: '115 CP', diamantesNum: 115, precioUsdt: 2, precioSaldo: 750, textoDetalle: '115', imagen: '', ik: 0 },
                      { id: 2, nombre: '253 CP', diamantesNum: 253, precioUsdt: 3, precioSaldo: 1150, textoDetalle: '253', imagen: '', ik: 1 },
                      { id: 3, nombre: '529 CP', diamantesNum: 529, precioUsdt: 5.1, precioSaldo: 1950, textoDetalle: '529', imagen: '', ik: 2 },
                      { id: 4, nombre: '794 CP', diamantesNum: 794, precioUsdt: 8.2, precioSaldo: 3150, textoDetalle: '794', imagen: '', ik: 3 },
                      { id: 5, nombre: '1053 CP', diamantesNum: 1053, precioUsdt: 10.3, precioSaldo: 3900, textoDetalle: '1053', imagen: '', ik: 4 },
                      { id: 6, nombre: '1323 CP', diamantesNum: 1323, precioUsdt: 13.3, precioSaldo: 5150, textoDetalle: '1323', imagen: '', ik: 5 }
                  ],
                  paquetesRoblox: [
                      { id: 1, nombre: '800 Robux', diamantesNum: 800, precioUsdt: 11.3, precioSaldo: 4000, textoDetalle: '800', imagen: '', ik: 0 },
                      { id: 2, nombre: '1000 Robux', diamantesNum: 1000, precioUsdt: 13.3, precioSaldo: 4800, textoDetalle: '1000', imagen: '', ik: 1 },
                      { id: 3, nombre: '1500 Robux', diamantesNum: 1500, precioUsdt: 22.1, precioSaldo: 7700, textoDetalle: '1500', imagen: '', ik: 2 },
                      { id: 4, nombre: '2000 Robux', diamantesNum: 2000, precioUsdt: 27.8, precioSaldo: 9300, textoDetalle: '2000', imagen: '', ik: 3 },
                      { id: 5, nombre: '2500 Robux', diamantesNum: 2500, precioUsdt: 33.6, precioSaldo: 11000, textoDetalle: '2500', imagen: '', ik: 4 },
                      { id: 6, nombre: '3000 Robux', diamantesNum: 3000, precioUsdt: 38.91, precioSaldo: 13300, textoDetalle: '3000', imagen: '', ik: 5 }
                  ],
                  paquetesDiamantes: [
                      { id: 1, nombre: '100+10 Diamantes', diamantesNum: 110, precioUsdt: 1.1, precioSaldo: 300, textoDetalle: '100+10', imagen: '' },
                      { id: 2, nombre: '310+51 Diamantes', diamantesNum: 361, precioUsdt: 3.5, precioSaldo: 850, textoDetalle: '310+51', imagen: '' },
                      { id: 3, nombre: '520+52 Diamantes', diamantesNum: 572, precioUsdt: 5.0, precioSaldo: 2100, textoDetalle: '520+52', imagen: '' },
                      { id: 4, nombre: '1050+105 Diamantes', diamantesNum: 1166, precioUsdt: 8.5, precioSaldo: 3300, textoDetalle: '1050+105', imagen: '' },
                      { id: 5, nombre: '2160+216 Diamantes', diamantesNum: 2398, precioUsdt: 17.4, precioSaldo: 5300, textoDetalle: '2160+216', imagen: '' },
                      { id: 6, nombre: '5580+558 Diamantes', diamantesNum: 6160, precioUsdt: 40.0, precioSaldo: 12300, textoDetalle: '5580+558', imagen: '' }
                  ]
};

// Ofertas extra de Free Fire (membresías y pase). Se emparejan con Central One por el nombre (patron).
const PAQ_EXTRAS = [
  { id: 101, nombre: 'Membresía semanal', diamantesNum: 0, precioUsdt: 2.7, precioSaldo: 880, textoDetalle: 'Semanal', unidad: 'Membresía', imagen: '', extra: true, patron: 'weekly(?!.*lite)' },
  { id: 102, nombre: 'Membresía mensual', diamantesNum: 0, precioUsdt: 10, precioSaldo: 3250, textoDetalle: 'Mensual', unidad: 'Membresía', imagen: '', extra: true, patron: 'monthly(?!.*lite)' },
  { id: 103, nombre: 'Pase Booyah Premium', diamantesNum: 0, precioUsdt: 3.8, precioSaldo: 1240, textoDetalle: 'Pase Booyah Premium', unidad: 'Booyah Pass', imagen: '', extra: true, bpass: true, patron: 'booyah.*premium|premium.*booyah' },
  { id: 104, nombre: 'Pase Booyah Región Sur', diamantesNum: 0, precioUsdt: 0.95, precioSaldo: 310, textoDetalle: 'Pase Booyah Sur', unidad: 'Booyah Pass · Sur', imagen: 'x/booyah-sur.webp', extra: true, bpass: true, patron: '^(?=.*booyah)(?!.*premium)(?=.*\\b(sur|south)\\b)' },
  { id: 105, nombre: 'Pase Booyah Región Norte', diamantesNum: 0, precioUsdt: 0.95, precioSaldo: 310, textoDetalle: 'Pase Booyah Norte', unidad: 'Booyah Pass · Norte', imagen: 'x/booyah-norte.webp', extra: true, bpass: true, patron: '^(?=.*booyah)(?!.*premium)(?=.*\\b(norte|north)\\b)' },
  { id: 111, nombre: 'Pase de nivel 6', diamantesNum: 0, precioUsdt: 0.3, precioSaldo: 98, textoDetalle: 'Nivel 6', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b6\\b' },
  { id: 112, nombre: 'Pase de nivel 10', diamantesNum: 0, precioUsdt: 0.47, precioSaldo: 153, textoDetalle: 'Nivel 10', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b10\\b' },
  { id: 113, nombre: 'Pase de nivel 15', diamantesNum: 0, precioUsdt: 0.47, precioSaldo: 153, textoDetalle: 'Nivel 15', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b15\\b' },
  { id: 114, nombre: 'Pase de nivel 20', diamantesNum: 0, precioUsdt: 0.47, precioSaldo: 153, textoDetalle: 'Nivel 20', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b20\\b' },
  { id: 115, nombre: 'Pase de nivel 25', diamantesNum: 0, precioUsdt: 0.47, precioSaldo: 153, textoDetalle: 'Nivel 25', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b25\\b' },
  { id: 116, nombre: 'Pase de nivel 30', diamantesNum: 0, precioUsdt: 0.79, precioSaldo: 257, textoDetalle: 'Nivel 30', unidad: 'Pase de nivel', imagen: '', extra: true, pase: true, patron: '(nivel|level)\\D{0,15}\\b30\\b' },
  { id: 121, nombre: '10 Fragmentos Evo Norte', diamantesNum: 0, precioUsdt: 0.5, precioSaldo: 162, textoDetalle: '10', unidad: 'Fragmentos Evo · Norte', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b10\\b)(?=.*norte)' },
  { id: 122, nombre: '10 Fragmentos Evo Sur', diamantesNum: 0, precioUsdt: 0.5, precioSaldo: 162, textoDetalle: '10', unidad: 'Fragmentos Evo · Sur', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b10\\b)(?=.*sur)' },
  { id: 123, nombre: '50 Fragmentos Evo Norte', diamantesNum: 0, precioUsdt: 2.2, precioSaldo: 715, textoDetalle: '50', unidad: 'Fragmentos Evo · Norte', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b50\\b)(?=.*norte)' },
  { id: 124, nombre: '50 Fragmentos Evo Sur', diamantesNum: 0, precioUsdt: 2.2, precioSaldo: 715, textoDetalle: '50', unidad: 'Fragmentos Evo · Sur', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b50\\b)(?=.*sur)' },
  { id: 125, nombre: '100 Fragmentos Evo Norte', diamantesNum: 0, precioUsdt: 4, precioSaldo: 1300, textoDetalle: '100', unidad: 'Fragmentos Evo · Norte', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b100\\b)(?=.*norte)' },
  { id: 126, nombre: '100 Fragmentos Evo Sur', diamantesNum: 0, precioUsdt: 4, precioSaldo: 1300, textoDetalle: '100', unidad: 'Fragmentos Evo · Sur', imagen: '', extra: true, frag: true, patron: '^(?=.*(fragment|shard))(?=.*\\b100\\b)(?=.*sur)' }
];
// Los pases de nivel siempre existen aunque el CEO ya tenga guardada su lista de extras (si ya están, se respeta su precio/estado)
function conPases(lista) {
  const l = Array.isArray(lista) ? lista.slice() : [];
  for (const p of PAQ_EXTRAS) if ((p.pase || p.frag || p.bpass) && !l.some((x) => Number(x.id) === Number(p.id))) l.push(JSON.parse(JSON.stringify(p)));
  for (const x of l) if (Number(x.id) === 103) { x.bpass = true; if (x.nombre === 'Pase Booyah') { x.nombre = 'Pase Booyah Premium'; x.textoDetalle = 'Pase Booyah Premium'; } const b = PAQ_EXTRAS.find((q) => q.id === 103); if (b) x.patron = b.patron; }
  return l;
}
function paquetesPedido(cfg, clave, ffid) {
  const extras = clave === 'freefire' ? conPases((cfg && Array.isArray(cfg.paquetesExtras) && cfg.paquetesExtras.length) ? cfg.paquetesExtras : PAQ_EXTRAS) : [];
  const lista = paquetesDe(cfg, clave).concat(extras).concat(clave === 'freefire' ? ffidPkgs(ffid, null) : []);
  // Pases y fragmentos guardados desde el panel (sin patrón) recuperan su patrón de búsqueda en el proveedor
  for (const p of lista) if ((p.pase || p.frag || p.bpass) && !p.patron) { const b = PAQ_EXTRAS.find((x) => Number(x.id) === Number(p.id)); if (b) p.patron = b.patron; }
  return lista;
}

let coTablasListas = false;
const coCacheId = new Map();

async function coTablas(env) {
  if (coTablasListas) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS co_ordenes (recarga_id TEXT PRIMARY KEY, co_order_id TEXT, juego TEXT, estado TEXT, creado INTEGER)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS co_cola (recarga_id TEXT PRIMARY KEY, intentos INTEGER, proximo INTEGER, estado TEXT, motivo TEXT, actualizado INTEGER)').run();
  coTablasListas = true;
}

// Cliente de Central One. Solo desde el servidor (la API no tiene CORS). Autenticación: Authorization: Bearer <llave>
async function co(env, ruta, opciones = {}) {
  if (!env.CENTRALONE_API_KEY) throw new Error('Falta el secret CENTRALONE_API_KEY');
  const base = String(env.CENTRALONE_BASE || CO_BASE).replace(/\/+$/, '');
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), opciones.timeout || 9000);
  try {
    const r = await fetch(base + ruta, {
      method: opciones.method || 'GET', signal: ctl.signal,
      headers: { 'Authorization': 'Bearer ' + env.CENTRALONE_API_KEY, 'Accept': 'application/json', 'Content-Type': 'application/json', 'User-Agent': CO_UA, ...(env.CENTRALONE_RELAY_SECRET ? { 'X-Relay-Secret': env.CENTRALONE_RELAY_SECRET } : {}), ...(opciones.headers || {}) },
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
    });
    let texto = '', data = null;
    try { texto = await r.text(); data = JSON.parse(texto); } catch (e) { /* sin cuerpo o no es JSON */ }
    if (r.status >= 400 && !opciones.silencio) { const ee = (data && data.error) || {}; await logErr(env, 'central-one-' + r.status, (opciones.method || 'GET') + ' ' + ruta + ' → ' + (ee.code || '') + ' ' + (ee.message || '').slice(0, 80) + ' | respuesta: ' + String(texto || '').slice(0, 220), opciones.body ? 'enviado: ' + JSON.stringify(opciones.body).slice(0, 280) : ''); }
    return { status: r.status, data: (data && typeof data === 'object') ? data : {}, texto: String(texto || '').replace(/\s+/g, ' ').slice(0, 300), aviso: r.headers.get('X-CentralOne-IP-Notice') || '' };
  } finally { clearTimeout(t); }
}
// Error de Central One: { error: { code, message, request_id } }
function coError(r) {
  const e = r && r.data && r.data.error;
  if (e && typeof e === 'object') return { code: String(e.code || ''), msg: String(e.message || '').slice(0, 200), rid: String(e.request_id || '') };
  return { code: '', msg: String((r && r.data && (r.data.message || (typeof r.data.error === 'string' ? r.data.error : ''))) || (r && r.texto) || '').slice(0, 200), rid: '' };
}

// ---------- Catálogo (se guarda ~10 min, en memoria y en la base: Central One pide no consultarlo en cada visita) ----------
const CO_CAT_TTL = 10 * 60 * 1000;
let coCache = { t: 0, items: null };
function coCompactar(p) {
  return { id: String(p.product_id || ''), sku: String(p.sku || ''), n: String(p.name || ''), dn: String(p.display_name || p.name || ''), cat: String(p.category || ''), pt: String(p.product_type || ''),
    mk: String(p.market || ''), rg: String(p.region || ''), pr: String(p.reseller_price == null ? '' : p.reseller_price), fid: String(p.product_family_id || ''), fn: String(p.product_family_name || ''),
    rt: !!p.requires_target, tf: Array.isArray(p.target_fields) ? p.target_fields : [], ts: Array.isArray(p.target_schema) ? p.target_schema : [],
    st: String(p.status || 'active'), is: p.in_stock !== false, as: p.available_stock == null ? null : Number(p.available_stock) };
}
async function coItems(env, fresco) {
  if (!fresco && coCache.items && Date.now() - coCache.t < CO_CAT_TTL) return coCache.items;
  if (!fresco) {
    try { const k = await leerKv(env, 'co_catalogo'); if (k && Array.isArray(k.items) && k.items.length && Date.now() - k.t < CO_CAT_TTL) { coCache = { t: k.t, items: k.items }; return k.items; } } catch (e) { /* se pide de nuevo */ }
  }
  try {
    const todos = []; let cursor = null;
    for (let i = 0; i < 40; i++) {
      let r = await co(env, '/catalog?lang=es' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''), { timeout: 15000 });
      if (r.status !== 200 || !Array.isArray(r.data.items)) r = await co(env, '/catalog?lang=es' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''), { timeout: 15000 }); // un reintento
      if (r.status !== 200 || !Array.isArray(r.data.items)) { const e = coError(r); throw new Error('catálogo Central One no disponible (' + r.status + (e.code ? ' ' + e.code : '') + ')'); }
      for (const p of r.data.items) todos.push(coCompactar(p));
      cursor = typeof r.data.next_cursor === 'string' && r.data.next_cursor ? r.data.next_cursor : null;
      if (!cursor) break;
    }
    if (!todos.length) throw new Error('catálogo Central One vacío');
    coCache = { t: Date.now(), items: todos };
    try { await guardarKv(env, 'co_catalogo', { t: coCache.t, items: todos }); } catch (e) { /* demasiado grande: solo memoria */ }
    return todos;
  } catch (e) { if (coCache.items) return coCache.items; throw e; }
}
const coActivo = (p) => !p.st || p.st === 'active';
const coEsID = (p) => p.rg === 'ID' || p.mk === 'ID' || /indonesia/i.test(p.mk + ' ' + p.rg + ' ' + p.dn);

// Juego = "familia" de productos de Central One (product_family_id). El código interno es ese id.
async function coCandidatos(env, clave) {
  const forzado = env['CO_FAMILIA_' + clave.toUpperCase()];
  if (forzado) return String(forzado).split(',').map((s) => s.trim()).filter(Boolean);
  const items = await coItems(env, false);
  const fams = new Map();
  for (const p of items) {
    if (!coActivo(p) || !p.fid) continue;
    if (!(PATRON_JUEGO[clave].test(p.fn) || PATRON_JUEGO[clave].test(p.dn))) continue;
    const f = fams.get(p.fid) || { fid: p.fid, fn: p.fn, n: 0, latam: false, glob: false };
    if (!coEsID(p)) f.n++;
    if (/latam|latin/i.test(p.fn + ' ' + p.rg + ' ' + p.mk + ' ' + p.dn)) f.latam = true;
    if (/global/i.test(p.fn + ' ' + p.rg + ' ' + p.mk)) f.glob = true;
    fams.set(p.fid, f);
  }
  let cand = Array.from(fams.values()).filter((f) => f.n > 0);
  if (clave === 'mobilelegends') { const g = cand.filter((f) => f.glob); if (g.length) cand = g; }
  cand.sort((x, y) => (y.latam ? 1 : 0) - (x.latam ? 1 : 0) || y.n - x.n);
  return cand.slice(0, 4).map((f) => f.fid);
}
async function coCodigo(env, clave) { return (await coCandidatos(env, clave))[0] || null; }

// Productos de un juego con la forma que usa el resto del Worker: { name, amount, ... }. "fid#ID" = solo los de Indonesia.
async function coCatalogo(env, code, fresco) {
  const partes = String(code).split('#'); const fid = partes[0], soloID = partes[1] === 'ID';
  const todos = await coItems(env, fresco);
  const lista = todos.filter((p) => p.fid === fid && coActivo(p) && (soloID ? coEsID(p) : !coEsID(p)) && Number(p.pr) > 0);
  if (!lista.length) throw new Error('Central One no tiene productos para ese juego');
  return lista.map((p) => {
    let num = p.dn; if (p.fn) { try { num = p.dn.replace(new RegExp(p.fn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' '); } catch (e) { num = p.dn; } }
    return { name: p.dn, num, amount: Number(p.pr), id: p.id, is: p.is, as: p.as, rg: p.rg, mk: p.mk, p };
  });
}

// "100+10 Diamantes" -> 110 ; "800 Robux" -> 800
function claveNum(nombre) {
  const txt = String(nombre || '').replace(/\([^)]*\)/g, ' ').replace(/(\d)[.,](\d{3})/g, '$1$2'); // "110 Diamantes (100 + 10% de bono)" -> 110
  const n = txt.match(/\d+/g);
  if (!n) return null;
  return txt.includes('+') ? n.reduce((a, b) => a + Number(b), 0) : Number(n[0]);
}
const coElegir = (l) => l.slice().sort((a, b) => (b.is ? 1 : 0) - (a.is ? 1 : 0) || a.amount - b.amount)[0];
function emparejar(env, clave, pkg, catalogo) {
  try {
    const mapa = env.CO_MAPA ? JSON.parse(env.CO_MAPA) : null;
    const forzado = mapa && mapa[clave] && mapa[clave][pkg.id];
    if (forzado) return catalogo.find((c) => c.name === forzado || c.id === forzado) || null;
  } catch (e) { /* CO_MAPA mal escrito: se ignora */ }
  if (pkg.patron) { // membresías / pase: se buscan por nombre
    let re; try { re = new RegExp(pkg.patron, 'i'); } catch (e) { return null; }
    let l = catalogo.filter((c) => re.test(c.name + ' ' + (c.rg || '') + ' ' + (c.mk || '') + ' ' + ((c.p && c.p.fn) || '')));
    if (!/lite/i.test(String(pkg.patron))) l = l.filter((c) => !/lite/i.test(c.name)); // nunca entregar la versión Lite por la completa
    return l.length ? coElegir(l) : null;
  }
  const txt = (c) => c.num || c.name;
  let iguales = catalogo.filter((c) => claveNum(txt(c)) === Number(pkg.diamantesNum));
  if (!iguales.length && pkg.textoDetalle && /\d/.test(String(pkg.textoDetalle))) { // el catálogo usa la forma "310+31"
    const forma = (t) => (String(t || '').replace(/(\d)[.,](\d{3})/g, '$1$2').match(/\d+/g) || []).join('+');
    const f = forma(pkg.textoDetalle);
    iguales = catalogo.filter((c) => forma(txt(c)) === f);
  }
  if (!iguales.length) return null;
  return coElegir(iguales);
}

// Datos que pide cada producto (target_schema): se arman desde el propio catálogo, nunca fijos.
function coPayload(p, jugador, servidor) {
  const norm = (t) => String(t == null ? '' : t).trim().toLowerCase();
  const esquema = Array.isArray(p.ts) && p.ts.length ? p.ts : (Array.isArray(p.tf) ? p.tf.map((k) => ({ key: k, type: 'text' })) : []);
  const out = {};
  for (const f of esquema) {
    const k = String(f && f.key !== undefined ? f.key : f);
    const esServ = /serv|zone|zona|region/i.test(k);
    let v = esServ ? servidor : jugador;
    if (f && f.type === 'select') {
      const ops = Array.isArray(f.options) ? f.options : [];
      if (esServ && servidor) {
        const o = ops.find((x) => norm(x.value) === norm(servidor)) || ops.find((x) => norm(x.label) === norm(servidor));
        if (!o) return { error: 'el servidor "' + servidor + '" no es una opción de ' + k };
        v = o.value;
      } else if (ops.length === 1) v = ops[0].value;
      else return { error: 'falta elegir ' + k };
    }
    if (v === undefined || v === null || String(v) === '') return { error: 'falta ' + k };
    out[k] = String(v);
  }
  return { payload: out };
}

// Precios de ORO LT (1 ORO LT = X). Se cambian desde el panel CEO.
async function preciosLT(env) {
  const p = (await leerKv(env, 'precios_lt')) || {};
  const n = (v, d) => (Number(v) > 0 ? Number(v) : d);
  const base = { usdt: n(p.usdt, 1), saldo: n(p.saldo, 325), cup: n(p.cup, 0) };
  // Precio aparte solo para los Revendedores Pro (si el CEO lo puso)
  const q = p.pro && typeof p.pro === 'object' ? p.pro : null;
  base.pro = q && (Number(q.usdt) > 0 || Number(q.saldo) > 0) ? { usdt: n(q.usdt, base.usdt), saldo: n(q.saldo, base.saldo) } : null;
  return base;
}
// Precio del ORO LT para un usuario: si es Revendedor Pro y hay precio Pro, usa ese; si no, el normal
async function precioParaCorreo(env, correo) {
  const pr = await preciosLT(env);
  if (!pr.pro) return pr;
  try {
    const lista = await leerKv(env, 'usuarios');
    const k = String(correo || '').toLowerCase().trim();
    const u = Array.isArray(lista) ? lista.find((x) => String(x.correo || '').toLowerCase().trim() === k) : null;
    if (u && u.proPrecios && u.proPrecios.on) return Object.assign({}, pr, { usdt: pr.pro.usdt, saldo: pr.pro.saldo });
  } catch (e) {}
  return pr;
}

async function leerKv(env, k) {
  const f = await env.DB.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first();
  return f ? JSON.parse(f.v) : null;
}
async function guardarKv(env, k, valor) {
  await env.DB.prepare('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(valor)).run();
}
function paquetesDe(cfg, clave) {
  const campo = CAMPO_JUEGO[clave];
  return (cfg && Array.isArray(cfg[campo]) && cfg[campo].length) ? cfg[campo] : JSON.parse(JSON.stringify(PAQ_DEFECTO[campo]));
}

// ---------- Validar ID de jugador (devuelve el nombre real de la cuenta) ----------
let coUltimaValidacion = [];
async function coBuscarJugador(env, clave, id, server) {
  const ck = clave + ':' + id + ':' + server;
  const previo = coCacheId.get(ck);
  if (previo && Date.now() - previo.t < 5 * 60 * 1000) return previo.r;
  const codes = await coCandidatos(env, clave);
  if (!codes.length) return { estado: 'sin_proveedor' };
  let hayError = false, invalido = false;
  const rastro = [];
  for (const code of codes) {
    let cat; try { cat = await coCatalogo(env, code, false); } catch (e) { hayError = true; continue; }
    // Un producto por región/mercado (el más barato con stock): una cuenta es válida si CUALQUIERA de esas regiones la reconoce
    const grupos = new Map();
    for (const c of cat.filter((x) => x.p.rt)) {
      const g = (c.rg || '') + '|' + (c.mk || '');
      const prev = grupos.get(g);
      if (!prev || (c.is && !prev.is) || (c.is === prev.is && c.amount < prev.amount)) grupos.set(g, c);
    }
    const lista = Array.from(grupos.values()).sort((x, y) => (/latam|global|south|america/i.test(y.rg + y.mk) ? 1 : 0) - (/latam|global|south|america/i.test(x.rg + x.mk) ? 1 : 0)).slice(0, 8);
    if (!lista.length) { hayError = true; continue; }
    for (const it of lista) {
      const pl = coPayload(it.p, id, server);
      if (pl.error) { hayError = true; continue; }
      let r;
      try { r = await co(env, '/player/validate', { method: 'POST', body: { product_id: it.id, target_payload: pl.payload }, timeout: 12000 }); } catch (e) { hayError = true; continue; }
      if (r.status >= 500) { try { r = await co(env, '/player/validate', { method: 'POST', body: { product_id: it.id, target_payload: pl.payload }, timeout: 6000 }); } catch (e) { /* se queda el primer error */ } }
      const d = r.data || {};
      const st = String(d.status || (d.result && d.result.status) || (d.validation && d.validation.status) || '').toLowerCase();
      const jug = d.player || (d.result && d.result.player) || (d.validation && d.validation.player) || {};
      rastro.push({ producto: it.name, region: it.rg + '/' + it.mk, http: r.status, status: st, motivo: String(d.reason || ''), campos_jugador: Object.keys(jug).slice(0, 20), campos_resp: Object.keys(d).slice(0, 20) });
      if (r.status === 200 && st === 'valid') {
        const pick = (...ks) => { for (const k of ks) { const v = jug[k]; if (v !== undefined && v !== null && v !== '' && typeof v !== 'object') return String(v).slice(0, 300); } return ''; };
        const res = { estado: 'valido', nombre: String(jug.name || jug.nickname || ''), avatar: pick('avatar', 'avatar_url', 'avatarUrl', 'picture', 'image', 'image_url', 'icon', 'icon_url', 'profile_picture'), nivel: pick('level', 'lvl', 'nivel'), region: pick('region', 'country', 'server') || String(it.rg || ''), code, grupo: (it.rg || '') + '|' + (it.mk || '') };
        coCacheId.set(ck, { t: Date.now(), r: res });
        return res;
      }
      if (r.status === 200 && st === 'invalid') { invalido = true; continue; }
      hayError = true; // unverified, 429, 5xx, llave...: no se bloquea al cliente
    }
  }
  coUltimaValidacion = rastro;
  if (hayError || !invalido) return { estado: 'error' };
  const res = { estado: 'invalido' };
  coCacheId.set(ck, { t: Date.now(), r: res });
  return res;
}
async function coValidar(env, cuerpo) {
  const clave = String(cuerpo.juego || '');
  const id = String(cuerpo.id || '').trim();
  if (!CAMPO_JUEGO[clave] || clave === 'roblox') return { estado: 'omitido' };
  if (!/^[0-9]{1,25}$/.test(id)) return { estado: 'invalido' };
  if (clave === 'mobilelegends' && !/^[0-9]{1,12}$/.test(String(cuerpo.server || '').trim())) return { estado: 'invalido' };
  const r = await coBuscarJugador(env, clave, id, String(cuerpo.server || ''));
  // Solo se muestra el nombre si Central One reconoce la cuenta. Si no la reconoce NO se bloquea al cliente: el pedido se vuelve a validar al comprarse y, si falla, se devuelve el saldo.
  return r.estado === 'valido' ? { estado: 'valido', nombre: r.nombre, avatar: r.avatar || '', nivel: r.nivel || '', region: r.region || '' } : { estado: 'omitido' };
}

// ---------- Cerrar una recarga de la tienda (completada o fallida con reembolso) ----------
async function coFinalizar(env, recargaId, ok) {
  let reembolso = null;
  await editarKv(env, 'solicitudes', (s) => {
    reembolso = null;
    if (!s || !Array.isArray(s.recargas)) return null;
    const rec = s.recargas.find((r) => String(r.id) === String(recargaId));
    if (!rec || rec.estado === 'Cancelado') return null;
    if (rec.estado === 'Completado') {
      if (!rec.g2Provisional) return null;
      if (ok) { delete rec.g2Provisional; return s; } // el proveedor confirmó la entrega: queda definitiva
      // si falló después de marcarse completada, sigue el camino normal: Cancelado + reembolso
    }
    delete rec.g2Provisional;
    rec.estado = ok ? 'Completado' : 'Cancelado';
    rec.actualizado = Date.now();
    rec.auto = true;
    if (!ok && !rec.reembolsado) {
      rec.reembolsado = true;
      reembolso = { correo: String(rec.correo || '').toLowerCase().trim(), precio: parseFloat(rec.precio) || 0, moneda: rec.moneda };
    }
    return s;
  });
  if (reembolso && reembolso.precio > 0) {
    await editarKv(env, 'usuarios', (lista) => {
      if (!Array.isArray(lista)) return null;
      const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === reembolso.correo);
      if (!u) return null;
      if (reembolso.moneda === 'usdt') {
        const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
        u.balanceUSDT = parseFloat((antes + reembolso.precio).toFixed(2));
        u.balance = u.balanceUSDT;
      } else {
        u.balanceCUP = Math.round((u.balanceCUP || 0) + reembolso.precio);
      }
      u.recargasCount = Math.max(0, (u.recargasCount || 0) - 1);
      return lista;
    });
  }
  await marcarCambio(env);
}

// Estados de un pedido de Central One: pending, reserved, processing, completed, failed, refunded, cancelled (solo estos tres cierran en fallo)
const CO_OK = /^(COMPLETED|DELIVERED)$/i;
const CO_MAL = /^(FAILED|REFUNDED|CANCELLED|CANCELED)$/i;
function coLeerOrden(d) {
  const o = d && d.order && typeof d.order === 'object' ? d.order : (d || {});
  const id = o.id !== undefined && o.id !== null && o.id !== '' ? String(o.id) : null;
  const status = String(o.status || 'PENDING').toUpperCase();
  const f = o.failure && typeof o.failure === 'object' ? o.failure : null;
  return { id, status, ref: String(o.reference_code || ''), falla: f ? (String(f.code || '') + (f.action ? ' / ' + f.action : '')) : '' };
}
function coMensaje(r) { const e = coError(r); return (e.code ? e.code + ': ' : '') + e.msg; }

// ---------- Enviar la recarga al proveedor ----------
async function coPedirUnico(env, origen, cuerpo, forzar) {
  await coTablas(env);
  const recargaId = String(cuerpo.id || '');
  const correo = String(cuerpo.correo || '').toLowerCase().trim();
  const [sol, cfg] = await Promise.all([leerKv(env, 'solicitudes'), leerKv(env, 'config')]);
  const ffidDoc = await leerKv(env, 'ffid').catch(() => null);
  const rec = sol && Array.isArray(sol.recargas) ? sol.recargas.find((r) => String(r.id) === recargaId) : null;
  if (!rec || String(rec.correo || '').toLowerCase().trim() !== correo) return { resultado: 'no_encontrada' };
  if (rec.estado !== 'Pendiente') return { resultado: 'no_pendiente' };
  const clave = NOMBRE_A_CLAVE[rec.juego];
  if (!clave) return { resultado: 'manual', mensaje: 'Juego sin proveedor', def: true };

  // Si el juego tiene una sola familia no hace falta validar antes (Central One valida el jugador al crear el pedido)
  let code;
  const candidatos = await coCandidatos(env, clave);
  let grupoJugador = '';
  if (clave === 'roblox') code = candidatos[0];
  else {
    // Siempre se valida (queda en caché 5 min): así se sabe en qué región está la cuenta y se compra el producto de ESA región
    const b = await coBuscarJugador(env, clave, String(rec.idJugador), String(rec.server || ''));
    // Aunque la validación diga inválido NO se cancela: Central One valida de nuevo al crear el pedido y, si falla, devuelve el saldo solo
    code = b.code || candidatos[0];
    grupoJugador = b.grupo || '';
  }
  if (!code) return { resultado: 'manual', mensaje: 'No se encontró el juego en Central One (se reintenta)' };
  const pkg = paquetesPedido(cfg, clave, ffidDoc).find((p) => String(p.id) === String(rec.paqueteId));
  if (!pkg) return { resultado: 'manual', mensaje: 'Paquete no encontrado en el catálogo', def: true };
  if (pkg.region === 'ID') { // Free Fire Indonesia: siempre se pide en los productos de Indonesia
    const ic = await ffidCodigo(env);
    if (!ic) return { resultado: 'manual', mensaje: 'Free Fire Indonesia no se encontró en Central One (se reintenta)' };
    code = ic;
  }
  // REGIÓN: manda lo que eligió el cliente en la web (LATAM / Indonesia), NUNCA el precio ni la validación.
  // Indonesia -> solo productos de Indonesia. LATAM y demás -> jamás Brasil, Indonesia, Europa, Asia, etc.
  const zonaID = pkg.region === 'ID';
  const filtroZona = (l) => {
    if (zonaID) return l;
    let r = l.filter((c) => !COZ_MALA.test([c.rg, c.mk, c.p && c.p.fn, c.name].join(' ')));
    const lat = r.filter((c) => /latam|latin/i.test([c.rg, c.mk, c.p && c.p.fn, c.name].join(' ')));
    if (lat.length) r = lat; // si hay productos marcados LATAM se usan solo esos
    return r;
  };
  const catZona = async (fresco) => {
    if (zonaID || clave !== 'freefire') return filtroZona(await coCatalogo(env, code, fresco));
    const out = [];
    for (const cd of candidatos) { if (String(cd).includes('#')) continue; try { out.push(...(await coCatalogo(env, cd, fresco))); } catch (e) { /* esa familia no sirve */ } }
    return filtroZona(out);
  };
  const soloID_ = (l) => (clave === 'roblox' ? l : l.filter((c) => c.p && c.p.rt)); // recarga directa por ID: nunca los PIN/códigos
  let entrada = emparejar(env, clave, pkg, soloID_(await catZona(false)));
  if (!entrada) entrada = emparejar(env, clave, pkg, soloID_(await catZona(true)));
  if (entrada && !zonaID && entrada.p && entrada.p.fid) code = entrada.p.fid;
  if (!entrada) {
    try {
      const cat = await coCatalogo(env, code, false);
      await logErr(env, 'catalogo-sin-match', 'Paquete "' + pkg.nombre + '" (' + (pkg.diamantesNum || '?') + ') no está en el juego ' + code + ' (grupo jugador: ' + (grupoJugador || 'ninguno') + '). Catálogo (' + cat.length + '): ' + cat.slice(0, 40).map((c) => (c.num || c.name).trim() + '=' + c.amount).join(' | ').slice(0, 330));
    } catch (e) { await logErr(env, 'catalogo-sin-match', 'Paquete "' + pkg.nombre + '": no se pudo leer el catálogo (' + String(e && e.message || e).slice(0, 120) + ')'); }
  }
  if (!entrada) return { resultado: 'manual', mensaje: 'Sin equivalente en el catálogo de Central One' + (zonaID ? ' (Indonesia)' : ' (región LATAM/global)') + ' para "' + pkg.nombre + '"', def: true };
  // Registro: qué opciones había para este paquete y cuál se eligió (la más barata con stock)
  try {
    const cat0 = soloID_(await catZona(false));
    const opc = cat0.filter((c) => claveNum(c.num || c.name) === Number(pkg.diamantesNum)).sort((a, b) => a.amount - b.amount);
    await logErr(env, 'opciones-paquete', pkg.nombre + ' | elegido ' + entrada.amount + ' (' + (entrada.rg || '-') + '/' + (entrada.mk || '-') + (entrada.is ? '' : ' SIN STOCK') + ') | opciones: ' + opc.map((c) => c.amount + (c.is ? '' : '(sin stock)') + '[' + (c.rg || '-') + '/' + (c.mk || '-') + ']').join(', ').slice(0, 220));
  } catch (e) { /* solo informativo */ }

  // Protección: nunca se compra si el costo supera lo que pagó el cliente
  const venta = rec.moneda === 'usdt' ? Number(rec.precio) : Number(pkg.precioUsdt);
  if (!(venta >= entrada.amount)) return { resultado: 'manual', mensaje: 'Costo Central One (' + entrada.amount + ') mayor al precio pagado (' + venta + ') por "' + pkg.nombre + '"', def: true };

  // Datos del jugador según lo que pide ESE producto
  const jug = String(rec.idJugador);
  const srv = String(rec.server || '').trim();
  const pl = entrada.p.rt ? coPayload(entrada.p, jug, srv) : { payload: {} };
  if (pl.error) return { resultado: 'manual', mensaje: 'Datos del jugador: ' + pl.error + ' (se reintenta)' };

  if (forzar) await env.DB.prepare('DELETE FROM co_ordenes WHERE recarga_id = ? AND co_order_id IS NULL').bind(recargaId).run();
  const reclamo = await env.DB.prepare("INSERT OR IGNORE INTO co_ordenes (recarga_id, juego, estado, creado) VALUES (?, ?, 'creando', ?)")
    .bind(recargaId, clave + '|' + code, Date.now()).run();
  if (!reclamo.meta || reclamo.meta.changes !== 1) return { resultado: 'ya_enviada' };
  const liberar = () => env.DB.prepare('DELETE FROM co_ordenes WHERE recarga_id = ? AND co_order_id IS NULL').bind(recargaId).run();

  // Una sola petición. La Idempotency-Key es fija por recarga: si se repite, Central One devuelve el MISMO pedido (nunca cobra dos veces).
  // expected_unit_price = lo máximo que pagó el cliente: si el precio sube por encima, Central One responde 409 price_changed y no cobra nada.
  const llave = 'lt-' + recargaId.replace(/[^A-Za-z0-9_.-]/g, '');
  const linea = { catalog_item_id: entrada.id, quantity: 1, expected_unit_price: Number(venta.toFixed(4)) };
  if (entrada.p.rt) linea.target_payload = pl.payload;
  let r;
  try { r = await co(env, '/orders', { method: 'POST', headers: { 'Idempotency-Key': llave }, body: { items: [linea], note: 'lt-' + recargaId }, timeout: 20000 }); }
  catch (e) { r = { status: 0, data: {}, texto: '' }; }
  // Si Central One rechaza justo el campo del techo de precio, se reenvía sin él (el costo ya se comprobó arriba contra lo pagado)
  if (r.status === 400 && /expected_unit_price/.test(String(r.texto || '') + JSON.stringify(r.data || {}))) {
    delete linea.expected_unit_price;
    try { r = await co(env, '/orders', { method: 'POST', headers: { 'Idempotency-Key': llave }, body: { items: [linea], note: 'lt-' + recargaId }, timeout: 20000 }); }
    catch (e) { r = { status: 0, data: {}, texto: '' }; }
  }

  // 2xx = pedido aceptado: NUNCA se vuelve a enviar
  if (r.status >= 200 && r.status < 300) {
    const o = coLeerOrden(r.data);
    await env.DB.prepare('UPDATE co_ordenes SET co_order_id = ?, estado = ? WHERE recarga_id = ?').bind(o.id || 'sin-id', o.status, recargaId).run();
    await editarKv(env, 'solicitudes', (s) => {
      const x = s && Array.isArray(s.recargas) ? s.recargas.find((q) => String(q.id) === recargaId) : null;
      if (!x) return null; x.g2Id = o.ref || o.id; return s;
    });
    if (CO_OK.test(o.status)) await coFinalizar(env, recargaId, true);
    else if (CO_MAL.test(o.status)) await coFinalizar(env, recargaId, false);
    else await coMarcarProvisional(env, recargaId); // el proveedor la aceptó: sigue Pendiente hasta que él la complete o falle
    await marcarCambio(env);
    return { resultado: 'enviada', estado: o.status };
  }
  // Sin respuesta o error del servidor: la llave de idempotencia hace seguro reintentar, se libera y vuelve a la cola
  await liberar();
  const e = coError(r);
  const detalle = 'Central One (' + (r.status || 'sin respuesta') + (e.code ? ' ' + e.code : '') + '): ' + (e.msg || r.texto || 'rechazada') + (r.aviso ? ' [' + r.aviso.slice(0, 80) + ']' : '');
  if (e.code === 'idempotency_key_reused') return { resultado: 'manual', mensaje: detalle + ' — revisa en Central One si ya existe el pedido lt-' + recargaId, def: true, revisar: true };
  return { resultado: 'manual', mensaje: detalle + ' (se reintenta)', saldo: e.code === 'insufficient_balance' };
}

// ---------- Envío garantizado: reintentos desde el servidor (no depende del teléfono) ----------
const CO_ORIGEN_DEFECTO = 'https://tienda.lester-tiendadiamantes.workers.dev';
const CO_MAX_INTENTOS = 20; // 1 intento por minuto; si el proveedor no tiene saldo se espera más
const CO_MAX_INTENTOS_SALDO = 45;
async function coOrigen(env) { return (await leerKv(env, 'g2_origen')) || env.CO_ORIGEN || CO_ORIGEN_DEFECTO; }

// ---------- Registro de errores para el CEO (últimos 150) ----------
async function logErr(env, tipo, detalle, extra) {
  try {
    const l = (await leerKv(env, 'lt_errores')) || [];
    const arr = Array.isArray(l) ? l : [];
    const d = String(detalle || '').slice(0, 400);
    const ult = arr[0];
    if (ult && ult.tipo === tipo && ult.detalle === d && Date.now() - ult.t < 60000) { ult.n = (ult.n || 1) + 1; ult.t = Date.now(); }
    else arr.unshift({ t: Date.now(), tipo: String(tipo).slice(0, 30), detalle: d, extra: extra ? String(extra).slice(0, 300) : '', n: 1 });
    await guardarKv(env, 'lt_errores', arr.slice(0, 150));
  } catch (e) { /* el registro nunca debe romper nada */ }
}
async function coAnotar(env, recargaId, estado, motivo, intentos) {
  await editarKv(env, 'solicitudes', (s) => {
    const x = s && Array.isArray(s.recargas) ? s.recargas.find((q) => String(q.id) === String(recargaId)) : null;
    if (!x) return null;
    x.g2Estado = estado; x.g2Motivo = String(motivo || '').slice(0, 420); x.g2Intentos = intentos || 0; x.g2T = Date.now();
    return s;
  });
  if (/cancel|error|fall|manual|rechaz/i.test(String(estado))) await logErr(env, 'pedido-' + String(estado), 'Recarga ' + recargaId + ': ' + String(motivo || '').slice(0, 300), 'intentos ' + (intentos || 0));
  await marcarCambio(env);
}

async function coPedirConReintento(env, origen, cuerpo, forzar) {
  await coTablas(env);
  const id = String(cuerpo.id || '');
  const fila = await env.DB.prepare('SELECT * FROM co_cola WHERE recarga_id = ?').bind(id).first();
  let intentos = (fila ? fila.intentos : 0) + 1;
  let r;
  try { r = await coPedirUnico(env, origen, cuerpo, forzar); }
  catch (e) { r = { resultado: 'manual', mensaje: 'Error al contactar Central One: ' + (e && e.message ? e.message : e) }; }
  const ahora = Date.now();
  let estado, motivo = r.mensaje || '', proximo = 0, sinSaldo = false;
  if (r.resultado === 'enviada') { estado = 'enviada'; motivo = 'Enviada a Central One (' + (r.estado || '') + ')'; }
  else if (r.resultado === 'ya_enviada' || r.resultado === 'no_pendiente') { estado = 'enviada'; }
  else if (r.resultado === 'no_encontrada') { estado = 'reintentar'; proximo = ahora + 30000; motivo = 'Aún no está guardada la orden'; }
  else if (r.def && r.revisar) { estado = 'revisar'; }
  else if (r.saldo) { estado = 'cancelada'; sinSaldo = true; motivo = 'Cancelada y reembolsada: oferta agotada por falta de saldo del proveedor (' + motivo + ')'; }
  else if (r.def) { estado = 'cancelada'; motivo = 'Cancelada y reembolsada: ' + motivo; }
  else if (intentos >= (r.saldo ? CO_MAX_INTENTOS_SALDO : CO_MAX_INTENTOS)) { estado = 'cancelada'; motivo = 'Cancelada y reembolsada (no se pudo entregar): ' + motivo; }
  else { estado = 'reintentar'; proximo = ahora + 60000; }
  await env.DB.prepare('INSERT INTO co_cola (recarga_id, intentos, proximo, estado, motivo, actualizado) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(recarga_id) DO UPDATE SET intentos = excluded.intentos, proximo = excluded.proximo, estado = excluded.estado, motivo = excluded.motivo, actualizado = excluded.actualizado')
    .bind(id, intentos, proximo, estado, motivo, ahora).run();
  if (estado === 'cancelada') { try { await coFinalizar(env, id, false); } catch (e) { /* se reintenta en la cola */ } }
  if (sinSaldo) { try { await coMarcarSinSaldo(env, id, motivo); } catch (e) { /* no crítico */ } }
  if (r.resultado !== 'no_pendiente' && r.resultado !== 'no_encontrada') { try { await coAnotar(env, id, estado, motivo, intentos); } catch (e) { /* no crítico */ } }
  return { resultado: r.resultado, estado, mensaje: motivo };
}

// El proveedor aceptó la orden: sigue Pendiente hasta que coFinalizar la complete (COMPLETED) o la cancele y reembolse (FAILED).
async function coMarcarProvisional(env, recargaId) {
  await editarKv(env, 'solicitudes', (s) => {
    const x = s && Array.isArray(s.recargas) ? s.recargas.find((q) => String(q.id) === String(recargaId)) : null;
    if (!x || x.estado !== 'Pendiente') return null;
    // Ya NO se marca Completado por adelantado: queda Pendiente hasta que el proveedor confirme (COMPLETED) o falle (se reembolsa)
    x.g2Procesando = true; x.actualizado = Date.now();
    return s;
  });
}

// Seguimiento rápido (solo LEE el estado): tras enviar a Central One se consulta cada ~4 s hasta ~30 s; después sigue el cron (30 s los primeros 5 min, luego cada 5 min)
async function coSeguir(env, recargaId) {
  const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 7; i++) {
    await dormir(i === 0 ? 2000 : 4000);
    try {
      const f = await env.DB.prepare('SELECT * FROM co_ordenes WHERE recarga_id = ?').bind(String(recargaId)).first();
      if (!f || !f.co_order_id || f.co_order_id === 'sin-id' || CO_OK.test(f.estado) || CO_MAL.test(f.estado)) return;
      const sol = await leerKv(env, 'solicitudes');
      const rec = sol && Array.isArray(sol.recargas) ? sol.recargas.find((q) => String(q.id) === String(recargaId)) : null;
      if (!rec || rec.estado === 'Cancelado' || (rec.estado === 'Completado' && !rec.g2Provisional)) return;
      if (await coConsultar(env, f)) return;
    } catch (e) { /* el cron lo respalda */ }
  }
}
// Consulta un pedido; si ya cerró (completado o fallido) lo cierra en la tienda. Devuelve true si cerró.
async function coConsultar(env, f) {
  const r = await co(env, '/orders/' + encodeURIComponent(f.co_order_id), { timeout: 7000 });
  if (r.status !== 200) return false;
  const o = coLeerOrden(r.data);
  if (CO_OK.test(o.status) || CO_MAL.test(o.status)) {
    await env.DB.prepare('UPDATE co_ordenes SET estado = ? WHERE recarga_id = ?').bind(o.status, f.recarga_id).run();
    if (CO_MAL.test(o.status) && o.falla) { try { await coAnotar(env, f.recarga_id, 'cancelada', 'Central One: ' + o.status.toLowerCase() + ' (' + o.falla + ')', 1); } catch (e) {} }
    await coFinalizar(env, f.recarga_id, CO_OK.test(o.status));
    return true;
  }
  return false;
}

// Cada minuto: toda recarga Pendiente de un juego con proveedor que aún no salió a Central One se envía (o se reintenta)
async function coCola(env) {
  await coTablas(env);
  const sol = await leerKv(env, 'solicitudes');
  if (!sol || !Array.isArray(sol.recargas)) return;
  const ahora = Date.now(), origen = await coOrigen(env);
  let hechos = 0;
  for (const rec of sol.recargas) {
    if (hechos >= 5) break;
    if (rec.estado !== 'Pendiente' || !NOMBRE_A_CLAVE[rec.juego]) continue;
    const id = String(rec.id), edad = ahora - Number(rec.id);
    if (!(edad > 25 * 1000) || edad > 3 * 24 * 3600 * 1000) continue;
    let viejo = null; try { viejo = await env.DB.prepare('SELECT 1 AS x FROM g2_ordenes WHERE recarga_id = ?').bind(id).first(); } catch (e) { viejo = null; }
    if (viejo) continue; // orden creada antes del cambio de proveedor: no se reenvía (se revisa a mano)
    const claim = await env.DB.prepare('SELECT co_order_id, creado FROM co_ordenes WHERE recarga_id = ?').bind(id).first();
    if (claim) {
      if (!claim.co_order_id && ahora - claim.creado > 3 * 60 * 1000 && rec.g2Estado !== 'revisar') await coAnotar(env, id, 'revisar', 'Envío interrumpido: revisa en Central One si se creó antes de reenviar', rec.g2Intentos || 1);
      continue;
    }
    const f = await env.DB.prepare('SELECT estado, proximo FROM co_cola WHERE recarga_id = ?').bind(id).first();
    if (f && !(f.estado === 'reintentar' && f.proximo <= ahora)) continue;
    hechos++;
    try { await coPedirConReintento(env, origen, { id, correo: rec.correo }, false); } catch (e) { /* se reintenta al minuto */ }
  }
}


// ---------- Sin saldo en el proveedor: ofertas AGOTADAS + aviso a Lester; se reactivan solas al reponer saldo ----------
const CO_SALDO_MIN = 1; // saldo mínimo (USD) en Central One para reactivar las ofertas (variable CO_SALDO_MIN para cambiarlo)
async function coCambiarAgotado(env, agotar) {
  const ok = await editarKv(env, 'config', (cfg) => {
    cfg = cfg && typeof cfg === 'object' ? cfg : {};
    let cambio = false;
    const toca = (p) => {
      if (agotar) { if (!p.agotado) { p.agotado = true; p.agotadoAuto = true; cambio = true; } }
      else if (p.agotadoAuto) { p.agotado = false; delete p.agotadoAuto; cambio = true; }
    };
    for (const clave of Object.keys(CAMPO_JUEGO)) {
      const campo = CAMPO_JUEGO[clave];
      const arr = paquetesDe(cfg, clave);
      arr.forEach(toca);
      cfg[campo] = arr;
    }
    if (agotar && !(Array.isArray(cfg.paquetesExtras) && cfg.paquetesExtras.length)) cfg.paquetesExtras = JSON.parse(JSON.stringify(PAQ_EXTRAS)); // membresías y pase
    if (Array.isArray(cfg.paquetesExtras)) cfg.paquetesExtras.forEach(toca);
    // Aviso para Lester dentro de la tienda (la app lo muestra con sonido y un cartel rojo mientras dure)
    if (agotar) { cfg.g2Alerta = { t: Date.now(), activa: true, texto: 'Sin saldo en Central One: ofertas agotadas. Repón saldo.' }; cambio = true; }
    else if (cfg.g2Alerta && cfg.g2Alerta.activa) { cfg.g2Alerta = { t: Date.now(), activa: false, texto: 'Saldo repuesto: ofertas disponibles otra vez.' }; cambio = true; }
    return cambio ? cfg : null;
  });
  if (ok) await marcarCambio(env);
  return ok;
}
async function coMarcarSinSaldo(env, recargaId, motivo) {
  const ya = await leerKv(env, 'g2_sin_saldo');
  if (ya) return; // ya se avisó y ya están agotadas
  await guardarKv(env, 'g2_sin_saldo', { t: Date.now(), recarga: String(recargaId) });
  await coCambiarAgotado(env, true);
  await tgTexto(env, '🚨 SIN SALDO EN CENTRAL ONE\nSe canceló y reembolsó la recarga ' + recargaId + ' (el cliente recibió su dinero de vuelta).\nTodas las ofertas de juegos quedaron como AGOTADO: "Lester se conecta pronto".\nRepón saldo en Central One: se reactivan solas en cuanto haya saldo.');
}
async function coRevisarSaldo(env) {
  const flag = await leerKv(env, 'g2_sin_saldo');
  if (!flag) return;
  const me = await co(env, '/balance');
  const bd = me.data && me.data.balance && typeof me.data.balance === 'object' ? me.data.balance : (me.data || {});
  const saldo = Number(bd.available_balance);
  const minimo = env.CO_SALDO_MIN !== undefined && env.CO_SALDO_MIN !== '' ? Number(env.CO_SALDO_MIN) : CO_SALDO_MIN;
  if (me.status !== 200 || !(saldo >= minimo)) return;
  await coCambiarAgotado(env, false);
  await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind('g2_sin_saldo').run();
  await tgTexto(env, '✅ Saldo de Central One repuesto (' + saldo + '). Las ofertas de los juegos volvieron a estar disponibles.');
}


// Pases de nivel y fragmentos: se dan de alta en la config y se AGOTAN/REACTIVAN solos según el stock del proveedor
async function coSyncOfertas(env) {
  const cand = (await coCandidatos(env, 'freefire')).filter((c) => !String(c).includes('#'));
  let cat = [];
  for (const cd of cand) { try { cat.push(...(await coCatalogo(env, cd, false))); } catch (e) { /* esa familia no responde */ } }
  if (!cat.length) return; // sin datos del proveedor: no se toca nada
  cat = cat.filter((c) => c.p && c.p.rt && !COZ_MALA.test([c.rg, c.mk, c.p && c.p.fn, c.name].join(' ')));
  const catTodo = cat;
  const lat = cat.filter((c) => /latam|latin/i.test([c.rg, c.mk, c.p && c.p.fn, c.name].join(' ')));
  if (lat.length) cat = lat;
  const ok = await editarKv(env, 'config', (cfg) => {
    cfg = cfg && typeof cfg === 'object' ? cfg : {};
    const arr = paquetesDe(cfg, 'freefire');
    let cambio = false;
    for (const p of PAQ_EXTRAS) if ((p.pase || p.frag || p.bpass) && !arr.some((x) => Number(x.id) === Number(p.id))) { const n = JSON.parse(JSON.stringify(p)); if (!n.bpass) n.imagen = n.frag ? 'x/frag-' + n.textoDetalle + '.webp' : 'x/pase-n' + String(n.nombre).replace(/\D+/g, '') + '.webp'; delete n.patron; n.patron = p.patron; arr.push(n); cambio = true; }
    for (const p of arr) {
      if (Number(p.id) === 103 && p.nombre === 'Pase Booyah') { p.nombre = 'Pase Booyah Premium'; p.textoDetalle = 'Pase Booyah Premium'; p.bpass = true; cambio = true; }
      if (!(p.pase || p.frag || p.bpass) || !p.patron) continue;
      if (p.bpass) { const b0 = PAQ_EXTRAS.find((q) => Number(q.id) === Number(p.id)); if (b0 && p.patron !== b0.patron) { p.patron = b0.patron; cambio = true; } }
      const e = emparejar(env, 'freefire', p, p.bpass ? catTodo : cat);
      const sin = !e || !e.is;
      if (sin) { if (!p.agotado) { p.agotado = true; p.agotadoAuto = true; cambio = true; } }
      else if (p.agotadoAuto) { p.agotado = false; delete p.agotadoAuto; cambio = true; }
    }
    cfg.paquetesDiamantes = arr;
    return cambio ? cfg : null;
  });
  if (ok) await marcarCambio(env);
}

// ---------- Firma del webhook ----------
function igualesSeguro(a, b) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---------- Precios: si el proveedor sube, la web sube un poco más ----------
async function coSincronizarPrecios(env) {
  const margen = env.CO_MARGEN !== undefined && env.CO_MARGEN !== '' ? Number(env.CO_MARGEN) : CO_MARGEN;
  const costos = (await leerKv(env, 'g2_costos')) || {};
  const informe = [];
  for (const clave of Object.keys(CAMPO_JUEGO)) {
    let code, cat;
    try { code = await coCodigo(env, clave); if (!code) { informe.push({ juego: clave, nota: 'no está en Central One' }); continue; } cat = await coCatalogo(env, code, true); }
    catch (e) { informe.push({ juego: clave, nota: 'error: ' + e.message }); continue; }
    const campo = CAMPO_JUEGO[clave];
    const nuevosCostos = {}; let cambios = [];
    const aplicar = (cfg) => {
      cambios = [];
      cfg = cfg && typeof cfg === 'object' ? cfg : {};
      const arr = paquetesDe(cfg, clave);
      for (const p of arr) {
        const e = emparejar(env, clave, p, cat);
        if (!e) continue;
        const costo = Number(e.amount), previo = (costos[clave] || {})[p.id];
        nuevosCostos[p.id] = costo;
        let nuevo = Number(p.precioUsdt);
        if (previo !== undefined && costo > previo + 0.0001) nuevo = Math.ceil((nuevo + (costo - previo) * (1 + margen)) * 100) / 100;
        if (nuevo < costo * 1.05) nuevo = Math.ceil(costo * 1.1 * 100) / 100; // nunca vender por debajo del costo
        if (nuevo > Number(p.precioUsdt) + 0.0001) {
          const ratio = nuevo / Number(p.precioUsdt);
          cambios.push({ paquete: p.nombre, antes: p.precioUsdt, despues: nuevo, costo });
          p.precioSaldo = Math.round((Number(p.precioSaldo) * ratio) / 10) * 10;
          p.precioUsdt = nuevo;
        }
      }
      cfg[campo] = arr;
      return cambios.length ? cfg : null;
    };
    const cfgActual = await leerKv(env, 'config');
    aplicar(cfgActual); // para calcular cambios y costos
    if (cambios.length) {
      const ok = await editarKv(env, 'config', (cfg) => aplicar(cfg));
      if (!ok) { informe.push({ juego: clave, nota: 'no se pudo guardar, se reintenta' }); continue; }
      await marcarCambio(env);
    }
    costos[clave] = { ...(costos[clave] || {}), ...nuevosCostos };
    informe.push({ juego: clave, code, cambios });
  }
  await guardarKv(env, 'g2_costos', costos);
  await guardarKv(env, 'g2_ultimo', { t: Date.now(), informe });
  return informe;
}

// ---------- Respaldo: se consulta el estado de los pedidos abiertos (30 s al inicio, cada 5 min después de los primeros 5 min) ----------
async function coRespaldo(env) {
  await coTablas(env);
  const ahora = Date.now(), minuto5 = new Date(ahora).getUTCMinutes() % 5 === 0;
  const { results } = await env.DB.prepare("SELECT * FROM co_ordenes WHERE co_order_id IS NOT NULL AND co_order_id != 'sin-id' AND estado NOT IN ('COMPLETED','DELIVERED','FAILED','REFUNDED','CANCELLED','CANCELED','creando') AND creado < ? ORDER BY creado DESC LIMIT 8")
    .bind(ahora - 20 * 1000).all();
  for (const f of results || []) {
    if (ahora - f.creado > 5 * 60 * 1000 && !minuto5) continue;
    try { await coConsultar(env, f); } catch (e) { /* se reintenta */ }
  }
}

// ---------- Diagnóstico: qué pasaría con cada paquete y qué pasó con las órdenes ----------
async function coDiagnostico(env) {
  const salida = { fecha: new Date().toISOString(), secrets: { CENTRALONE_API_KEY: !!env.CENTRALONE_API_KEY }, base: String(env.CENTRALONE_BASE || CO_BASE) };
  try { const p = await co(env, '/ping'); salida.ping = { http: p.status }; } catch (e) { salida.ping = { error: String(e && e.message ? e.message : e) }; }
  try { const b = await co(env, '/balance'); const d = b.data.balance && typeof b.data.balance === 'object' ? b.data.balance : b.data; salida.cuenta = { http: b.status, disponible: d.available_balance, retenido: d.held_balance, total: d.total_balance, error: b.status === 200 ? undefined : coError(b), aviso_ip: b.aviso || undefined }; }
  catch (e) { salida.cuenta = { error: String(e && e.message ? e.message : e) }; }
  try { const ip = await fetch('https://api.ipify.org?format=json'); salida.ip_de_salida_del_worker = (await ip.json()).ip; } catch (e) { salida.ip_de_salida_del_worker = 'no disponible'; }
  const cfg = await leerKv(env, 'config');
  salida.juegos = {};
  for (const k of Object.keys(CAMPO_JUEGO)) {
    try {
      const code = await coCodigo(env, k);
      if (!code) { salida.juegos[k] = 'NO está en Central One'; continue; }
      const cat = await coCatalogo(env, code, true);
      const lista = paquetesPedido(cfg, k).map((p) => {
        const e = emparejar(env, k, p, cat);
        const venta = Number(p.precioUsdt);
        let veredicto = 'OK se envía solo';
        if (!e) veredicto = 'SIN equivalente en Central One (se queda manual)';
        else if (!(venta >= e.amount)) veredicto = 'COSTO MAYOR que tu precio (se queda manual)';
        else if (!e.is) veredicto = 'Sin stock ahora en Central One';
        return { paquete: p.nombre, tu_precio: venta, central_one: e ? e.name : null, costo: e ? e.amount : null, region: e ? (e.rg + '/' + e.mk) : null, pide: e ? (e.p.ts || []).map((t) => t.key + (t.type === 'select' ? ' (elegir)' : '')) : null, veredicto };
      });
      salida.juegos[k] = { familia: code, paquetes: lista, catalogo_central_one: cat.map((c) => c.name + ' = ' + c.amount + (c.is ? '' : ' (sin stock)')) };
    } catch (e) { salida.juegos[k] = 'error: ' + (e && e.message ? e.message : e); }
  }
  await coTablas(env);
  const sol = await leerKv(env, 'solicitudes');
  const pend = (sol && Array.isArray(sol.recargas) ? sol.recargas : []).filter((r) => r.estado === 'Pendiente' && NOMBRE_A_CLAVE[r.juego]).slice(-15);
  salida.pendientes = [];
  for (const r of pend) {
    const c = await env.DB.prepare('SELECT estado, intentos, motivo FROM co_cola WHERE recarga_id = ?').bind(String(r.id)).first();
    const o = await env.DB.prepare('SELECT co_order_id, estado FROM co_ordenes WHERE recarga_id = ?').bind(String(r.id)).first();
    salida.pendientes.push({ id: r.id, juego: r.juego, paquete: r.detalle, jugador: r.idJugador, precio: r.precio, cola: c || null, central_one: o || null });
  }
  salida.ultimas_recargas = (sol && Array.isArray(sol.recargas) ? sol.recargas : []).filter((r) => NOMBRE_A_CLAVE[r.juego]).slice(-12).map((r) => ({ id: r.id, juego: r.juego, paquete: r.detalle, estado: r.estado, g2Estado: r.g2Estado || null, motivo: r.g2Motivo || null, intentos: r.g2Intentos || null }));
  return salida;
}

function esAdmin(req, env) { return !!env.CLAVE_ESCRITURA && req.headers.get('X-Clave') === env.CLAVE_ESCRITURA; }
// Admin de proveedor: clave de escritura, o el pase del CEO (X-Admin), o ?k= con la clave de escritura / la contraseña de admin
async function esAdminG2(req, env, url) {
  if (esAdmin(req, env)) return true;
  try { if (await tokenAdminValido(req, env)) return true; } catch (e) {}
  const k = url ? url.searchParams.get('k') : null;
  if (k) {
    if (env.CLAVE_ESCRITURA && igualesSeguro(k, String(env.CLAVE_ESCRITURA))) return true;
    if (env.ADMIN_PASSWORD && igualesSeguro(k, String(env.ADMIN_PASSWORD))) return true;
  }
  return false;
}


// =====================================================================
//  PASE ÉLITE  (recompensas por recargas de Free Fire LATAM/USA)
//  Todo se decide AQUÍ: umbrales, premios y conteo. El teléfono solo pide.
// =====================================================================
const PASE_PASOS = [
  { k: 'p01', req: 20, lt: 0.02 },
  { k: 'p02', req: 10, lt: 0.1, nv: 1 },
  { k: 'p03', req: 30, lt: 0.01 },
  { k: 'p04', req: 35, pk: [110], nv: 2 },
  { k: 'p05', req: 45, lt: 0.02 },
  { k: 'p06', req: 50, lt: 0.02 },
  { k: 'p07', req: 55, lt: 0.025 },
  { k: 'p08', req: 65, pk: [110, 110], nv: 3 },
  { k: 'p09', req: 75, lt: 0.03 },
  { k: 'p10', req: 85, lt: 0.03 },
  { k: 'p11', req: 125, lt: 0.04 },
  { k: 'p12', req: 165, lt: 0.03 },
  { k: 'p13', req: 215, lt: 0.1 },
  { k: 'p14', req: 265, lt: 0.1 },
  { k: 'p15', req: 365, lt: 0.1 },
  { k: 'p16', req: 465, lt: 0.2 },
  { k: 'p17', req: 525, lt: 0.2 },
  { k: 'p18', req: 665, pk: [341], nv: 4 },
  { k: 'p19', req: 715, lt: 0.4 },
  { k: 'p20', req: 815, lt: 0.4 },
  { k: 'p21', req: 1015, lt: 0.4 },
  { k: 'p22', req: 3515, lt: 0.2 },
  { k: 'p23', req: 4515, pk: [572], nv: 5 },
  { k: 'p24', req: 5015, lt: 0.35 },
  { k: 'p25', req: 6015, lt: 0.4 },
  { k: 'p26', req: 6515, lt: 0.5 },
  { k: 'p27', req: 7515, pk: [1166], nv: 6 },
  { k: 'p28', req: 8015, lt: 0.55 },
  { k: 'p29', req: 8515, lt: 0.6 },
  { k: 'p30', req: 10015, pk: [2398], nv: 7 },
  { k: 'p31', req: 15015, lt: 0.65 },
  { k: 'p32', req: 30015, pk: [2398, 2398], nv: 8 },
  { k: 'p33', req: 33015, lt: 0.7 },
  { k: 'p34', req: 40015, lt: 0.75 },
  { k: 'p35', req: 55015, pk: [6160], nv: 9 },
];
async function paseTabla(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS pase_claims (correo TEXT, paso TEXT, estado TEXT, ts INTEGER, rec TEXT, PRIMARY KEY (correo, paso))').run();
}
// Todas las recargas completadas del usuario (cualquier juego), sin contar los premios del pase
async function paseConteo(env, correo) {
  const sol = await leerKv(env, 'solicitudes');
  if (!sol || !Array.isArray(sol.recargas)) return 0;
  // nombre del usuario (por si alguna recarga vieja solo guardó el nombre)
  let nombre = '';
  try {
    const lista = await leerKv(env, 'usuarios');
    const u = Array.isArray(lista) ? lista.find((x) => rl(x.correo) === correo) : null;
    nombre = u ? String(u.nombre || '').toLowerCase().trim() : '';
  } catch (e) {}
  const OK = /^(completad[oa]|entregad[oa]|aprobad[oa])$/i;
  let n = 0;
  for (const r of sol.recargas) {
    const rc = String(r.correo || '').toLowerCase().trim();
    const mio = rc ? rc === correo : (nombre && String(r.usuario || '').toLowerCase().trim() === nombre);
    if (!mio) continue;
    if (r.moneda === 'pase' || r.recompensa) continue; // los premios del pase no cuentan
    if (!OK.test(String(r.estado || '').trim())) continue;
    // "provisional" = esperando confirmación del proveedor; si lleva más de 6 h ya cuenta
    if (r.g2Provisional) { const t = Date.parse(r.fecha || ''); if (!(t && Date.now() - t > 6 * 3600 * 1000)) continue; }
    n++;
  }
  return n;
}
async function authUsr(req, env, c) {
  const cl = await chatAuth(env, c, false); if (cl) return cl;
  try {
    if (String(c.correo || '').toLowerCase().trim() === adminCorreo(env) && await tokenAdminValido(req, env)) {
      const lista = await leerKv(env, 'usuarios');
      const u = Array.isArray(lista) ? lista.find(x => rl(x.correo) === adminCorreo(env)) : null;
      if (u) return { correo: adminCorreo(env), nombre: String(u.nombre || 'Admin').slice(0, 40) };
    }
  } catch (e) {}
  return null;
}
// ===== Códigos de canje (ORO LT) =====
async function canjeTabla(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS canje_codigos (codigo TEXT PRIMARY KEY, lt REAL, estado TEXT, creado INTEGER, usado_por TEXT, usado_ts INTEGER)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS canje_fallos (correo TEXT, ts INTEGER)').run();
}
function canjeNormal(t) { return String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40); }
function canjeNuevo() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789';
  const b = new Uint8Array(13); crypto.getRandomValues(b);
  let r = 'LT'; for (let i = 0; i < 13; i++) r += A[b[i] % A.length];
  return r;
}
async function rutaCanje(req, env, ruta) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  await canjeTabla(env);
  const ahora = Date.now();

  // ---------- CEO ----------
  if (ruta === '/api/canje/admin') {
    if (!(await tokenAdminValido(req, env)) && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
    const accion = String(c.accion || '');
    if (accion === 'generar') {
      const lt = Math.round(Number(c.lt) * 100) / 100;
      const n = Math.floor(Number(c.cantidad) || 1);
      if (!(lt >= 0.01) || !isFinite(lt) || lt > 1e9) return json({ mensaje: 'La cantidad mínima es 0.01 ORO LT' }, 400);
      if (n < 1 || n > 100) return json({ mensaje: 'Puedes crear de 1 a 100 códigos a la vez' }, 400);
      const creados = [];
      for (let i = 0; i < n; i++) {
        for (let t = 0; t < 6; t++) {
          const cod = canjeNuevo();
          const r = await env.DB.prepare("INSERT OR IGNORE INTO canje_codigos (codigo, lt, estado, creado) VALUES (?, ?, 'activo', ?)").bind(cod, lt, ahora).run();
          if (r.meta && r.meta.changes === 1) { creados.push(cod); break; }
        }
      }
      return json({ ok: true, lt, codigos: creados });
    }
    if (accion === 'listar') {
      const f = (await env.DB.prepare('SELECT * FROM canje_codigos ORDER BY creado DESC LIMIT 200').all()).results || [];
      const act = await env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(lt),0) AS s FROM canje_codigos WHERE estado = 'activo'").first();
      const uso = await env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(lt),0) AS s FROM canje_codigos WHERE estado = 'usado'").first();
      return json({ lista: f.map((x) => ({ codigo: x.codigo, lt: x.lt, estado: x.estado, creado: x.creado, usadoPor: x.usado_por || '', usadoTs: x.usado_ts || 0 })), activos: act ? act.n : 0, ltActivos: act ? act.s : 0, usados: uso ? uso.n : 0, ltUsados: uso ? uso.s : 0 });
    }
    if (accion === 'anular') {
      const cod = canjeNormal(c.codigo);
      const r = await env.DB.prepare("UPDATE canje_codigos SET estado = 'anulado' WHERE codigo = ? AND estado = 'activo'").bind(cod).run();
      return json({ ok: !!(r.meta && r.meta.changes === 1), mensaje: r.meta && r.meta.changes === 1 ? 'Código anulado' : 'Ese código ya no está activo' });
    }
    return json({ mensaje: 'Acción no válida' }, 400);
  }

  // ---------- Usuario ----------
  if (ruta === '/api/canje/canjear') {
    const cl = await authUsr(req, env, c);
    if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
    const g = await gateDatos(env);
    if (g.mant && g.mant.on && cl.correo !== adminCorreo(env)) return json({ mensaje: 'La tienda está en mantenimiento' }, 503);
    if (g.c.includes(cl.correo) || g.u.includes(rl(cl.nombre))) return json({ mensaje: 'Cuenta bloqueada' }, 403);
    const cod = canjeNormal(c.codigo);
    if (cod.length < 8 || cod.slice(0, 2) !== 'LT') return json({ mensaje: 'Escribe un código válido. Empieza con LT.' }, 400);
    const fallos = await env.DB.prepare('SELECT COUNT(*) AS n FROM canje_fallos WHERE correo = ? AND ts > ?').bind(cl.correo, ahora - 600000).first();
    if (fallos && fallos.n >= 8) return json({ mensaje: 'Demasiados intentos. Espera unos minutos e inténtalo otra vez.' }, 429);
    // Se reserva el código: solo el primero que lo canjee se lo lleva
    const r = await env.DB.prepare("UPDATE canje_codigos SET estado = 'usado', usado_por = ?, usado_ts = ? WHERE codigo = ? AND estado = 'activo'").bind(cl.correo, ahora, cod).run();
    if (!r.meta || r.meta.changes !== 1) {
      await env.DB.prepare('INSERT INTO canje_fallos (correo, ts) VALUES (?, ?)').bind(cl.correo, ahora).run();
      const f = await env.DB.prepare('SELECT estado FROM canje_codigos WHERE codigo = ?').bind(cod).first();
      if (f && f.estado === 'usado') return json({ mensaje: 'Este código ya fue canjeado.' }, 409);
      if (f && f.estado === 'anulado') return json({ mensaje: 'Este código fue anulado.' }, 409);
      return json({ mensaje: 'Código no válido. Revísalo e inténtalo otra vez.' }, 404);
    }
    const fila = await env.DB.prepare('SELECT lt FROM canje_codigos WHERE codigo = ?').bind(cod).first();
    const lt = Number(fila && fila.lt) || 0;
    let saldo = null;
    const ok = await editarKv(env, 'usuarios', (lista) => {
      if (!Array.isArray(lista)) return null;
      const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === cl.correo);
      if (!u) return null;
      const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
      u.balanceUSDT = parseFloat((antes + lt).toFixed(2)); u.balance = u.balanceUSDT;
      saldo = u.balanceUSDT;
      return lista;
    });
    if (!ok) {
      // no se pudo acreditar: el código vuelve a quedar activo
      await env.DB.prepare("UPDATE canje_codigos SET estado = 'activo', usado_por = NULL, usado_ts = NULL WHERE codigo = ?").bind(cod).run();
      return json({ mensaje: 'No se pudo acreditar. Intenta de nuevo.' }, 503);
    }
    await marcarCambio(env);
    return json({ ok: true, lt, saldo });
  }
  return json({ mensaje: 'Ruta no válida' }, 404);
}


// ===== Ruleta de giros =====
const RUL_JUEGOS = { freefire: 'Free Fire', blood: 'Blood Strike', arenabreakout: 'Arena Breakout', mobilelegends: 'Mobile Legends' };
const RUL_PRECIOS = { 1: 0.8, 2: 1.9, 3: 2.5, 10: 9.6 };
// w = peso (suma 100). Los paquetes (p1..p4) son los 4 primeros del juego elegido.
const RUL_PREMIOS = [
  { k: 'lt001', t: 'oro', v: 0.01, w: 40.2 }, { k: 'lt005', t: 'oro', v: 0.05, w: 24 }, { k: 'lt010', t: 'oro', v: 0.10, w: 13 }, { k: 'lt015', t: 'oro', v: 0.15, w: 7.5 },
  { k: 'lt020', t: 'oro', v: 0.20, w: 3.5 }, { k: 'lt050', t: 'oro', v: 0.50, w: 1.5 },
  { k: 'g1', t: 'giro', v: 1, w: 7 }, { k: 'g2', t: 'giro', v: 2, w: 1.5 },
  { k: 'p1', t: 'pkg', i: 0, w: 1.2 }, { k: 'p2', t: 'pkg', i: 1, w: 0.4 }, { k: 'p3', t: 'pkg', i: 2, w: 0.15 }, { k: 'p4', t: 'pkg', i: 3, w: 0.05 }
];
function rulAzar() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
function rulElegir(lista) {
  const tot = lista.reduce((s, p) => s + p.w, 0);
  let x = rulAzar() * tot;
  for (const p of lista) { x -= p.w; if (x < 0) return p; }
  return lista[0];
}
function rulDia(t) { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Havana' }); } catch (e) { return new Date(t - 5 * 3600000).toISOString().slice(0, 10); } }
async function rulTabla(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS ruleta_u (correo TEXT PRIMARY KEY, giros INTEGER DEFAULT 0, dia TEXT)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS ruleta_giros (id TEXT PRIMARY KEY, correo TEXT, juego TEXT, premio TEXT, valor REAL, nombre TEXT, estado TEXT, ts INTEGER, rec TEXT)').run();
}
async function rulSaldo(env, correo) {
  const l = await leerKv(env, 'usuarios');
  const u = Array.isArray(l) ? l.find((x) => rl(x.correo) === correo) : null;
  return u ? (u.balanceUSDT === undefined ? Number(u.balance || 0) : Number(u.balanceUSDT || 0)) : 0;
}
async function rulActiva(env) { const c = await leerKv(env, 'ruleta_cfg'); return !!(c && c.activa === true); }
async function rulPaquetes(env, clave) {
  const cfg = await leerKv(env, 'config');
  return paquetesDe(cfg, clave).filter((p) => !p.pase && !p.frag && !p.bpass && !p.agotado && Number(p.diamantesNum) > 0).slice(0, 4);
}
// recargas de juegos completadas hoy (hora de Cuba), sin contar premios
async function rulRecargasHoy(env, correo) {
  const sol = await leerKv(env, 'solicitudes');
  if (!sol || !Array.isArray(sol.recargas)) return 0;
  const hoy = rulDia(Date.now());
  const OK = /^(completad[oa]|entregad[oa]|aprobad[oa])$/i;
  let n = 0;
  for (const r of sol.recargas) {
    if (String(r.correo || '').toLowerCase().trim() !== correo) continue;
    if (r.moneda === 'pase' || r.recompensa) continue;
    if (!OK.test(String(r.estado || '').trim())) continue;
    if (r.g2Provisional) { const t = Date.parse(r.fecha || ''); if (!(t && Date.now() - t > 6 * 3600 * 1000)) continue; }
    const t = Date.parse(r.fecha || ''); if (!t || rulDia(t) !== hoy) continue;
    n++;
  }
  return n;
}
async function rulSumarOro(env, correo, monto) {
  return editarKv(env, 'usuarios', (lista) => {
    if (!Array.isArray(lista)) return null;
    const u = lista.find((x) => rl(x.correo) === correo);
    if (!u) return null;
    const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
    const nuevo = parseFloat((antes + monto).toFixed(3));
    if (nuevo < -1e-9) return null;
    u.balanceUSDT = nuevo; u.balance = nuevo;
    return lista;
  });
}
async function rutaRuleta(req, env, ruta, url, ctx) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  const cl = await authUsr(req, env, c);
  if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
  await rulTabla(env);
  await env.DB.prepare('INSERT OR IGNORE INTO ruleta_u (correo, giros, dia) VALUES (?, 0, NULL)').bind(cl.correo).run();
  const g = await gateDatos(env);
  const esAdm = cl.correo === adminCorreo(env);
  const activa = await rulActiva(env);
  const bloqueado = (g.mant && g.mant.on && !esAdm) ? 'La tienda está en mantenimiento' : ((g.c.includes(cl.correo) || g.u.includes(rl(cl.nombre))) ? 'Cuenta bloqueada' : ((!activa && !esAdm && ruta !== '/api/ruleta/estado') ? 'La ruleta llega pronto' : ''));

  if (ruta === '/api/ruleta/admin') {
    if (!esAdm) return json({ mensaje: 'Solo el CEO' }, 403);
    if (typeof c.activa === 'boolean') await guardarKv(env, 'ruleta_cfg', { activa: c.activa });
    return json({ ok: true, activa: await rulActiva(env) });
  }

  if (ruta === '/api/ruleta/estado') {
    // 1 giro gratis por día si hizo 2 recargas de juegos completadas ese día
    let regalo = false;
    try {
      if ((await rulRecargasHoy(env, cl.correo)) >= 2) {
        const hoy = rulDia(Date.now());
        const r = await env.DB.prepare('UPDATE ruleta_u SET giros = giros + 1, dia = ? WHERE correo = ? AND (dia IS NULL OR dia != ?)').bind(hoy, cl.correo, hoy).run();
        regalo = !!(r.meta && r.meta.changes === 1);
      }
    } catch (e) {}
    // premios en proceso: si el pedido se canceló, vuelve a quedar por reclamar
    const filas = (await env.DB.prepare("SELECT id, juego, premio, valor, nombre, estado, ts, rec FROM ruleta_giros WHERE correo = ? ORDER BY ts DESC LIMIT 40").bind(cl.correo).all()).results || [];
    const sol = await leerKv(env, 'solicitudes');
    for (const f of filas) {
      if (f.estado !== 'proceso' || !f.rec) continue;
      let ids = []; try { ids = JSON.parse(f.rec); } catch (e) {}
      const rs = (sol && Array.isArray(sol.recargas)) ? sol.recargas.filter((r) => ids.includes(String(r.id))) : [];
      if (rs.length && rs.every((r) => r.estado === 'Completado')) { f.estado = 'entregado'; await env.DB.prepare("UPDATE ruleta_giros SET estado = 'entregado' WHERE id = ?").bind(f.id).run(); }
      else if (rs.some((r) => r.estado === 'Cancelado')) { f.estado = 'reclamar'; await env.DB.prepare("UPDATE ruleta_giros SET estado = 'reclamar', rec = NULL WHERE id = ? AND estado = 'proceso'").bind(f.id).run(); }
    }
    const u = await env.DB.prepare('SELECT giros FROM ruleta_u WHERE correo = ?').bind(cl.correo).first();
    const hoyN = await rulRecargasHoy(env, cl.correo);
    const juegos = {};
    for (const k of Object.keys(RUL_JUEGOS)) {
      const ps = await rulPaquetes(env, k);
      juegos[k] = { nombre: RUL_JUEGOS[k], paquetes: ps.map((p) => ({ id: p.id, nombre: p.nombre, cantidad: p.diamantesNum, imagen: p.imagen || '', ik: p.ik === undefined ? null : p.ik })) };
    }
    return json({ ok: true, activa, prueba: esAdm && !activa, saldo: await rulSaldo(env, cl.correo), giros: u ? u.giros : 0, regalo, recargasHoy: hoyN, precios: RUL_PRECIOS, juegos,
      pendientes: filas.filter((f) => f.estado === 'reclamar').map((f) => ({ id: f.id, juego: f.juego, nombre: f.nombre, ts: f.ts })),
      historial: filas.slice(0, 10).map((f) => ({ nombre: f.nombre, estado: f.estado, ts: f.ts })) });
  }

  if (ruta === '/api/ruleta/comprar') {
    if (bloqueado) return json({ mensaje: bloqueado }, 403);
    const n = Number(c.n), precio = RUL_PRECIOS[n];
    if (!precio) return json({ mensaje: 'Paquete de giros no válido' }, 400);
    let sinSaldo = false;
    const ok = await editarKv(env, 'usuarios', (lista) => {
      sinSaldo = false;
      if (!Array.isArray(lista)) return null;
      const u = lista.find((x) => rl(x.correo) === cl.correo);
      if (!u) return null;
      const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
      if (antes + 1e-9 < precio) { sinSaldo = true; return null; }
      u.balanceUSDT = parseFloat((antes - precio).toFixed(3)); u.balance = u.balanceUSDT;
      return lista;
    });
    if (!ok) return json({ mensaje: sinSaldo ? 'No tienes suficiente ORO LT' : 'No se pudo procesar. Intenta de nuevo.' }, sinSaldo ? 402 : 500);
    const r = await env.DB.prepare('UPDATE ruleta_u SET giros = giros + ? WHERE correo = ?').bind(n, cl.correo).run();
    if (!r.meta || r.meta.changes !== 1) { await rulSumarOro(env, cl.correo, precio); return json({ mensaje: 'No se pudo agregar los giros. Se devolvió tu ORO LT.' }, 503); }
    try { await marcarCambio(env); } catch (e) {}
    const u = await env.DB.prepare('SELECT giros FROM ruleta_u WHERE correo = ?').bind(cl.correo).first();
    return json({ ok: true, giros: u.giros, pagado: precio, saldo: await rulSaldo(env, cl.correo) });
  }

  if (ruta === '/api/ruleta/girar') {
    if (bloqueado) return json({ mensaje: bloqueado }, 403);
    const clave = String(c.juego || '');
    if (!RUL_JUEGOS[clave]) return json({ mensaje: 'Elige un juego' }, 400);
    const pk = await rulPaquetes(env, clave);
    let ganoPkg = 0;
    try { const q = await env.DB.prepare("SELECT COUNT(*) AS n FROM ruleta_giros WHERE correo = ? AND premio LIKE 'p%' AND ts > ?").bind(cl.correo, Date.now() - 24 * 3600 * 1000).first(); ganoPkg = q ? q.n : 0; } catch (e) {}
    const disp = RUL_PREMIOS.filter((p) => p.t !== 'pkg' || (pk[p.i] && ganoPkg < 1));
    const gasto = await env.DB.prepare('UPDATE ruleta_u SET giros = giros - 1 WHERE correo = ? AND giros > 0').bind(cl.correo).run();
    if (!gasto.meta || gasto.meta.changes !== 1) return json({ mensaje: 'No tienes giros' }, 409);
    const dev = () => env.DB.prepare('UPDATE ruleta_u SET giros = giros + 1 WHERE correo = ?').bind(cl.correo).run();
    const p = rulElegir(disp);
    const id = 'RL-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    let nombre = '';
    if (p.t === 'oro') nombre = p.v.toFixed(2) + ' ORO LT';
    else if (p.t === 'giro') nombre = '+' + p.v + (p.v === 1 ? ' giro' : ' giros');
    else nombre = pk[p.i].nombre;
    try {
      await env.DB.prepare('INSERT INTO ruleta_giros (id, correo, juego, premio, valor, nombre, estado, ts, rec) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)')
        .bind(id, cl.correo, clave, p.k, p.t === 'pkg' ? Number(pk[p.i].diamantesNum) : (p.v || 0), nombre, p.t === 'pkg' ? 'reclamar' : 'listo', Date.now()).run();
    } catch (e) { await dev(); return json({ mensaje: 'No se pudo girar. Intenta de nuevo.' }, 503); }
    if (p.t === 'oro') {
      const ok = await rulSumarOro(env, cl.correo, p.v);
      if (!ok) { await env.DB.prepare('DELETE FROM ruleta_giros WHERE id = ?').bind(id).run(); await dev(); return json({ mensaje: 'No se pudo acreditar. Intenta de nuevo.' }, 503); }
      try { await marcarCambio(env); } catch (e) {}
    } else if (p.t === 'giro') {
      await env.DB.prepare('UPDATE ruleta_u SET giros = giros + ? WHERE correo = ?').bind(p.v, cl.correo).run();
    }
    const u = await env.DB.prepare('SELECT giros FROM ruleta_u WHERE correo = ?').bind(cl.correo).first();
    return json({ ok: true, id, premio: { k: p.k, tipo: p.t, valor: p.v || null, nombre, juego: clave, paquete: p.t === 'pkg' ? { id: pk[p.i].id, nombre: pk[p.i].nombre, cantidad: pk[p.i].diamantesNum, ik: pk[p.i].ik === undefined ? null : pk[p.i].ik, imagen: pk[p.i].imagen || '' } : null }, giros: u ? u.giros : 0, saldo: await rulSaldo(env, cl.correo) });
  }

  if (ruta === '/api/ruleta/reclamar') {
    if (bloqueado) return json({ mensaje: bloqueado }, 403);
    const f = await env.DB.prepare('SELECT * FROM ruleta_giros WHERE id = ? AND correo = ?').bind(String(c.id || ''), cl.correo).first();
    if (!f || f.estado !== 'reclamar') return json({ mensaje: 'Este premio ya fue reclamado o no existe' }, 409);
    const clave = f.juego;
    if (!RUL_JUEGOS[clave]) return json({ mensaje: 'Premio no válido' }, 400);
    const jugador = String(c.idJugador || '').trim();
    const server = String(c.server || '').trim();
    if (!/^[0-9]{1,25}$/.test(jugador)) return json({ mensaje: 'ID de jugador no válido' }, 400);
    if (clave === 'mobilelegends' && !/^[0-9]{1,12}$/.test(server)) return json({ mensaje: 'Escribe el servidor (Zone ID)' }, 400);
    const cfg = await leerKv(env, 'config');
    const lista = paquetesDe(cfg, clave);
    const pkg = lista.find((x) => Number(x.diamantesNum) === Number(f.valor) && !x.pase && !x.frag && !x.bpass);
    if (!pkg) return json({ mensaje: 'Ese paquete no está disponible ahora. Intenta más tarde.' }, 409);
    let v; try { v = await coValidar(env, { juego: clave, id: jugador, server }); } catch (e) { v = { estado: 'error' }; }
    if (!v || v.estado === 'invalido') return json({ mensaje: 'No encontramos esa cuenta de ' + RUL_JUEGOS[clave] }, 400);
    if (v.estado !== 'valido') return json({ mensaje: 'No se pudo verificar la cuenta. Intenta otra vez.' }, 503);
    const marca = await env.DB.prepare("UPDATE ruleta_giros SET estado = 'proceso' WHERE id = ? AND correo = ? AND estado = 'reclamar'").bind(f.id, cl.correo).run();
    if (!marca.meta || marca.meta.changes !== 1) return json({ mensaje: 'Este premio ya fue reclamado' }, 409);
    const deshacer = () => env.DB.prepare("UPDATE ruleta_giros SET estado = 'reclamar', rec = NULL WHERE id = ?").bind(f.id).run();
    const rid = String(Date.now());
    const okr = await editarKv(env, 'solicitudes', (s) => {
      if (!s || !Array.isArray(s.recargas)) return null;
      const rec = { id: Number(rid), fecha: new Date().toISOString(), usuario: cl.nombre, correo: cl.correo, idJugador: jugador, detalle: String(pkg.diamantesNum), unidad: pkg.unidad || 'Diamantes', diamantesNum: pkg.diamantesNum, paqueteId: pkg.id, precio: 0, moneda: 'pase', juego: RUL_JUEGOS[clave], estado: 'Pendiente', recompensa: 'ruleta:' + f.id };
      if (clave === 'mobilelegends') rec.server = server;
      s.recargas.push(rec);
      return s;
    });
    if (!okr) { await deshacer(); return json({ mensaje: 'No se pudo crear el pedido. Intenta de nuevo.' }, 503); }
    await env.DB.prepare("UPDATE ruleta_giros SET rec = ? WHERE id = ?").bind(JSON.stringify([rid]), f.id).run();
    try { await marcarCambio(env); } catch (e) {}
    const trabajo = (async () => {
      try { if ((await leerKv(env, 'g2_origen')) !== url.origin) await guardarKv(env, 'g2_origen', url.origin); } catch (e) {}
      try { await coPedirConReintento(env, url.origin, { id: rid, correo: cl.correo }, false); } catch (e) {}
    })();
    if (ctx && ctx.waitUntil) ctx.waitUntil(trabajo.catch(() => {})); else await trabajo;
    return json({ ok: true, pedido: rid });
  }
  return json({ mensaje: 'No encontrado' }, 404);
}

async function rutaPase(req, env, ruta, url, ctx) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  const cl = await authUsr(req, env, c);
  if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
  await paseTabla(env);
  const filas = (await env.DB.prepare('SELECT paso, estado, ts, rec FROM pase_claims WHERE correo = ?').bind(cl.correo).all()).results || [];

  if (ruta === '/api/pase/estado') {
    const n = await paseConteo(env, cl.correo);
    const sol = await leerKv(env, 'solicitudes');
    const mapa = {};
    for (const f of filas) {
      let est = f.estado;
      if (est === 'diamantes' && f.rec) {
        let ids = []; try { ids = JSON.parse(f.rec); } catch (e) {}
        const rs = (sol && Array.isArray(sol.recargas)) ? sol.recargas.filter((r) => ids.includes(String(r.id))) : [];
        if (rs.length && rs.every((r) => r.estado === 'Completado')) est = 'entregado';
        else if (rs.some((r) => r.estado === 'Cancelado')) est = 'revision';
        else est = 'proceso';
      } else if (est === 'proceso' && Date.now() - f.ts > 180000) est = 'revision';
      else if (est === 'listo') est = 'listo';
      mapa[f.paso] = est;
    }
    return json({ n, claims: mapa });
  }

  if (ruta === '/api/pase/reclamar') {
    const paso = PASE_PASOS.find((x) => x.k === String(c.paso || ''));
    if (!paso) return json({ mensaje: 'Premio no válido' }, 400);
    const g = await gateDatos(env);
    if (g.mant && g.mant.on && cl.correo !== adminCorreo(env)) return json({ mensaje: 'La tienda está en mantenimiento' }, 503);
    if (g.c.includes(cl.correo) || g.u.includes(rl(cl.nombre))) return json({ mensaje: 'Cuenta bloqueada' }, 403);
    const n = await paseConteo(env, cl.correo);
    if (n < paso.req) return json({ mensaje: 'Aún no llegas a ' + paso.req + ' recargas' }, 409);

    // Premios de diamantes: se valida la cuenta y se arma todo ANTES de marcar el reclamo
    let jugador = '', pkgs = [];
    if (paso.pk) {
      jugador = String(c.idJugador || '').trim();
      if (!/^[0-9]{1,25}$/.test(jugador)) return json({ mensaje: 'ID de jugador no válido' }, 400);
      const cfg = await leerKv(env, 'config');
      const lista = paquetesDe(cfg, 'freefire');
      for (const d of paso.pk) {
        const p = lista.find((x) => Number(x.diamantesNum) === d);
        if (!p) return json({ mensaje: 'El paquete de ' + d + ' diamantes no está disponible ahora. Intenta más tarde.' }, 409);
        pkgs.push(p);
      }
      let v; try { v = await coValidar(env, { juego: 'freefire', id: jugador }); } catch (e) { v = { estado: 'error' }; }
      if (!v || v.estado !== 'valido') return json({ mensaje: v && v.estado === 'invalido' ? 'No encontramos esa cuenta de Free Fire' : 'No se pudo verificar la cuenta. Intenta otra vez.' }, 422);
    }

    // Compuerta: una sola vez por premio y por usuario
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO pase_claims (correo, paso, estado, ts, rec) VALUES (?, ?, 'proceso', ?, NULL)").bind(cl.correo, paso.k, Date.now()).run();
    if (!ins.meta || ins.meta.changes !== 1) return json({ mensaje: 'Este premio ya fue reclamado' }, 409);
    const deshacer = () => env.DB.prepare('DELETE FROM pase_claims WHERE correo = ? AND paso = ?').bind(cl.correo, paso.k).run();

    if (paso.lt) {
      let saldo = null;
      const okc = await editarKv(env, 'usuarios', (lista) => {
        if (!Array.isArray(lista)) return null;
        const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === cl.correo);
        if (!u) return null;
        const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
        u.balanceUSDT = parseFloat((antes + paso.lt).toFixed(3)); u.balance = u.balanceUSDT;
        saldo = u.balanceUSDT;
        return lista;
      });
      if (!okc) { await deshacer(); return json({ mensaje: 'No se pudo acreditar. Intenta de nuevo.' }, 503); }
      await env.DB.prepare("UPDATE pase_claims SET estado = 'listo' WHERE correo = ? AND paso = ?").bind(cl.correo, paso.k).run();
      await marcarCambio(env);
      return json({ ok: true, tipo: 'oro', lt: paso.lt, saldo });
    }

    // Diamantes: se crean las recargas (precio 0, moneda 'pase') y el servidor las envía al proveedor
    const base = Date.now();
    const ids = pkgs.map((p, i) => String(base + i));
    const okr = await editarKv(env, 'solicitudes', (s) => {
      if (!s || !Array.isArray(s.recargas)) return null;
      pkgs.forEach((p, i) => {
        s.recargas.push({ id: Number(ids[i]), fecha: new Date().toISOString(), usuario: cl.nombre, correo: cl.correo, idJugador: jugador, detalle: String(p.diamantesNum), unidad: 'Diamantes', diamantesNum: p.diamantesNum, paqueteId: p.id, precio: 0, moneda: 'pase', juego: 'Free Fire', estado: 'Pendiente', recompensa: 'pase:' + paso.k });
      });
      return s;
    });
    if (!okr) { await deshacer(); return json({ mensaje: 'No se pudo crear el pedido. Intenta de nuevo.' }, 503); }
    await env.DB.prepare("UPDATE pase_claims SET estado = 'diamantes', rec = ? WHERE correo = ? AND paso = ?").bind(JSON.stringify(ids), cl.correo, paso.k).run();
    await marcarCambio(env);
    const trabajo = (async () => {
      try { if ((await leerKv(env, 'g2_origen')) !== url.origin) await guardarKv(env, 'g2_origen', url.origin); } catch (e) {}
      for (const id of ids) { try { await coPedirConReintento(env, url.origin, { id, correo: cl.correo }, false); } catch (e) {} }
    })();
    if (ctx && ctx.waitUntil) ctx.waitUntil(trabajo.catch(() => {})); else await trabajo;
    return json({ ok: true, tipo: 'diamantes', pedidos: ids.length });
  }
  return json({ mensaje: 'No encontrado' }, 404);
}

async function rutaG2(req, env, ruta, url, ctx) {
  const leer = async () => { try { return await req.json(); } catch (e) { return null; } };
  // Solo lectura (admin): lista los productos de Roblox del proveedor con su número, para armar el catálogo de tarjetas
  if (ruta === '/api/g2/roblox-productos' && req.method === 'GET') {
    if (!(await esAdminG2(req, env, url))) return json({ mensaje: 'No autorizado' }, 401);
    try {
      const todos = await coItems(env, true);
      const out = todos.filter((p) => /roblox/i.test(p.dn + ' ' + p.fn)).map((p) => ({ id: p.id, nombre: p.dn, region: p.rg, mercado: p.mk, precio: p.pr, stock: p.is }));
      return json({ total: out.length, productos: out });
    } catch (e) { return json({ mensaje: 'Error: ' + String((e && e.message) || e) }); }
  }
  if (ruta === '/api/g2/err' && req.method === 'POST') {
    let b = {}; try { b = await req.json(); } catch (e) {}
    const msg = String(b.m || '').slice(0, 300);
    if (msg) await logErr(env, 'web-' + String(b.t || 'js').slice(0, 12), msg, String(b.w || '').slice(0, 200));
    return json({ ok: true });
  }
  if (ruta === '/api/g2/errores' && (req.method === 'GET' || req.method === 'DELETE')) {
    if (!(await esAdminG2(req, env, url))) return json({ mensaje: 'No autorizado' }, 401);
    if (req.method === 'DELETE') { await guardarKv(env, 'lt_errores', []); return json({ ok: true }); }
    return json({ errores: (await leerKv(env, 'lt_errores')) || [] });
  }
  if (ruta === '/api/g2/alertas-saldo' && req.method === 'GET') { // CEO: subidas de saldo hechas desde la web (no desde el servidor)
    if (!(await esAdminG2(req, env, url))) return json({ mensaje: 'No autorizado' }, 401);
    try { await env.DB.prepare('CREATE TABLE IF NOT EXISTS saldo_alertas (ts INTEGER, correo TEXT, antes REAL, despues REAL)').run(); } catch (e) {}
    const f = (await env.DB.prepare('SELECT ts, correo, antes, despues FROM saldo_alertas ORDER BY ts DESC LIMIT 100').all()).results || [];
    return json({ total: f.length, alertas: f.map((x) => ({ fecha: new Date(x.ts).toISOString(), correo: x.correo, antes: x.antes, despues: x.despues, subio: Math.round((x.despues - x.antes) * 1000) / 1000 })) });
  }
  if (ruta === '/api/g2/catalogo-ff' && req.method === 'GET') { // diagnóstico CEO: productos de Free Fire en Central One (sin claves)
    if (!(await esAdminG2(req, env, url))) return json({ mensaje: 'No autorizado' }, 401);
    try {
      const q = String(url.searchParams.get('q') || 'free\\s*fire');
      let re; try { re = new RegExp(q, 'i'); } catch (e) { re = /free\s*fire/i; }
      const todos = await coItems(env, true);
      const l = todos.filter((p) => re.test(p.fn + ' ' + p.dn + ' ' + p.n)).map((p) => [p.dn, p.fn, p.rg, p.mk, p.pr, p.is ? 'stock' : 'SIN STOCK', p.st].join(' | '));
      return json({ total: todos.length, coincidencias: l.length, productos: l.slice(0, 400) });
    } catch (e) { return json({ error: String(e && e.message || e).slice(0, 300) }); }
  }
  if (ruta === '/api/g2/validar' && req.method === 'POST') {
    const c = await leer(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    try {
      // Máximo 12 s: si Central One no responde o no puede verificar, el cliente NO se queda bloqueado (Central One vuelve a validar al crear el pedido y devuelve el saldo si el ID no existe)
      const rv = await Promise.race([coValidar(env, c), new Promise((res) => setTimeout(() => res({ estado: 'timeout' }), 12000))]);
      if (rv && rv.estado === 'valido') return json(rv);
      if (rv && rv.estado === 'invalido') return json(rv);
      await logErr(env, 'validar-id-' + (rv && rv.estado), String(c.juego || '') + ' ID ' + String(c.id || '').slice(0, 20));
      return json({ estado: 'valido', nombre: '', sin_verificar: true });
    } catch (e) { await logErr(env, 'validar-id-excepcion', String(e && e.message || e).slice(0, 200)); return json({ estado: 'valido', nombre: '', sin_verificar: true }); }
  }
  if (ruta === '/api/g2/pedir' && req.method === 'POST') {
    const c = await leer(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    // Se responde enseguida y el envío sigue en el servidor aunque el cliente cierre la app
    const trabajo = (async () => { try { if ((await leerKv(env, 'g2_origen')) !== url.origin) await guardarKv(env, 'g2_origen', url.origin); } catch (e) {} const rr = await coPedirConReintento(env, url.origin, c, false); if (rr && rr.resultado === 'enviada') { try { await coSeguir(env, c.id); } catch (e) {} } return rr; })();
    if (ctx && ctx.waitUntil) { ctx.waitUntil(trabajo.catch(() => {})); return json({ resultado: 'recibida' }); }
    return json(await trabajo);
  }
  // ---- Admin (header X-Clave = CLAVE_ESCRITURA; el diagnóstico también acepta ?k=CLAVE para abrirlo en el navegador) ----
  if (ruta === '/api/g2/diagnostico' && req.method === 'GET') {
    if (!(await esAdminG2(req, env, url))) return json({ mensaje: 'No autorizado' }, 401);
    return json(await coDiagnostico(env));
  }
  if (!(await esAdminG2(req, env, null))) return json({ mensaje: 'No autorizado' }, 401);
  if (ruta === '/api/g2/reintentar' && req.method === 'POST') {
    const c = await leer(); if (!c || !c.id) return json({ mensaje: 'Falta id' }, 400);
    await coTablas(env);
    if (c.forzar) await env.DB.prepare('DELETE FROM co_ordenes WHERE recarga_id = ? AND co_order_id IS NULL').bind(String(c.id)).run();
    await env.DB.prepare('DELETE FROM co_cola WHERE recarga_id = ?').bind(String(c.id)).run();
    const sol = await leerKv(env, 'solicitudes');
    const rec = sol && Array.isArray(sol.recargas) ? sol.recargas.find((r) => String(r.id) === String(c.id)) : null;
    if (!rec) return json({ mensaje: 'Orden no encontrada' }, 404);
    return json(await coPedirConReintento(env, await coOrigen(env), { id: String(c.id), correo: rec.correo }, !!c.forzar));
  }
  if (ruta === '/api/g2/estado' && req.method === 'GET') {
    const me = await co(env, '/balance');
    const bd = me.data && me.data.balance && typeof me.data.balance === 'object' ? me.data.balance : (me.data || {});
    const juegos = {};
    for (const k of Object.keys(CAMPO_JUEGO)) { try { juegos[k] = await coCodigo(env, k); } catch (e) { juegos[k] = 'error'; } }
    return json({ saldo_disponible: bd.available_balance, saldo_retenido: bd.held_balance, http: me.status, juegos, ultimo_sync: await leerKv(env, 'g2_ultimo') });
  }
  if (ruta === '/api/g2/mapa' && req.method === 'GET') {
    const cfg = await leerKv(env, 'config'); const salida = {};
    for (const k of Object.keys(CAMPO_JUEGO)) {
      const code = await coCodigo(env, k);
      if (!code) { salida[k] = 'no está en Central One'; continue; }
      const cat = await coCatalogo(env, code, true);
      salida[k] = { code, paquetes: paquetesDe(cfg, k).map((p) => { const e = emparejar(env, k, p, cat); return { paquete: p.nombre, venta: p.precioUsdt, g2: e ? e.name : null, costo: e ? e.amount : null }; }), catalogo_g2: cat.map((c) => c.name + ' = ' + c.amount) };
    }
    return json(salida);
  }
  if (ruta === '/api/g2/probar' && req.method === 'GET') {
    const clave = url.searchParams.get('juego') || 'freefire';
    const id = url.searchParams.get('id') || '';
    if (!CAMPO_JUEGO[clave]) return json({ mensaje: 'juego: freefire, blood, roblox, codm, arenabreakout o mobilelegends' }, 400);
    const codes = await coCandidatos(env, clave);
    const srv = url.searchParams.get('server') || '';
    const r = await coBuscarJugador(env, clave, id, srv);
    return json({ juego: clave, familias: codes, resultado: r, rastro: coUltimaValidacion });
  }
  if (ruta === '/api/g2/sincronizar' && req.method === 'POST') return json({ informe: await coSincronizarPrecios(env) });
  return json({ mensaje: 'Ruta no encontrada' }, 404);
}


// =====================================================================
//  ADMIN SEGURO
//  El correo y la contraseña del admin NO están en el código ni en la base de datos.
//  Se guardan como Secrets del Worker (Cloudflare los cifra y nadie puede verlos):
//     ADMIN_EMAIL      (correo del admin)
//     ADMIN_PASSWORD   (contraseña del admin)
//  La página solo recibe un "pase" firmado cuando el login es correcto.
// =====================================================================
const ADMIN_TTL_MS = 30 * 24 * 3600 * 1000; // el pase dura 30 días
const ADMIN_MAX_FALLOS = 5;                 // intentos fallidos por IP
const ADMIN_BLOQUEO_MS = 10 * 60 * 1000;    // bloqueo de 10 minutos

function adminCorreo(env) { return String(env.ADMIN_EMAIL || '').toLowerCase().trim(); }

// Saca del JSON las imágenes data:image (base64) y las guarda en la tabla av_img; devuelve cuántas movió
async function offloadImgs(env, raiz, origen) {
  const hallados = [];
  const rec = (o, d) => {
    if (d > 12 || !o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string') { if (v.length > 1500 && v.charCodeAt(0) === 100 && v.startsWith('data:image/')) hallados.push([o, k, v]); }
      else rec(v, d + 1);
    }
  };
  rec(raiz, 0);
  if (!hallados.length) return 0;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS av_img (id TEXT PRIMARY KEY, tipo TEXT, data TEXT, ts INTEGER)').run();
  let n = 0;
  for (const [o, k, v] of hallados) {
    const m = /^data:(image\/(?:png|jpe?g|webp|gif));base64,([A-Za-z0-9+\/=]+)$/.exec(v);
    if (!m) continue;
    const id = (await sha256Hex('av|' + v)).slice(0, 32);
    await env.DB.prepare('INSERT OR IGNORE INTO av_img (id, tipo, data, ts) VALUES (?, ?, ?, ?)').bind(id, m[1], m[2], Date.now()).run();
    o[k] = origen + '/api/av/' + id; n++;
  }
  return n;
}
async function sha256Hex(texto) {
  const buf = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(texto))));
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function claveIgual(a, b) { return igualesSeguro(await sha256Hex(a), await sha256Hex(b)); }

async function firmarAdmin(env, texto) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(String(env.ADMIN_PASSWORD) + '|' + adminCorreo(env)),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const buf = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(texto)));
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function crearTokenAdmin(env) {
  const exp = Date.now() + ADMIN_TTL_MS;
  return exp + '.' + (await firmarAdmin(env, 'admin.' + exp));
}
async function tokenAdminValido(req, env) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return false;
  const [exp, fir] = String(req.headers.get('X-Admin') || '').split('.');
  if (!exp || !fir || !(Number(exp) > Date.now())) return false;
  return igualesSeguro(fir, await firmarAdmin(env, 'admin.' + exp));
}

// El admin nunca sale con contraseña en la lista pública y siempre es rango 2
function limpiarAdmin(lista, env) {
  const c = adminCorreo(env);
  if (!c || !Array.isArray(lista)) return lista;
  for (const u of lista) {
    if (u && String(u.correo || '').toLowerCase().trim() === c) { u.pass = ''; u.rango = 2; }
  }
  return lista;
}

async function rutaAdminLogin(req, env) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return json({ ok: false, motivo: 'sin_config' }, 401);
  let c; try { c = await req.json(); } catch (e) { return json({ ok: false }, 400); }
  const correo = String(c.correo || '').toLowerCase().trim();
  const pass = String(c.pass || '').trim();

  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const kFallo = 'adm_fail:' + ip;
  const fallo = await leerKv(env, kFallo);
  if (fallo && fallo.n >= ADMIN_MAX_FALLOS && Date.now() - fallo.t < ADMIN_BLOQUEO_MS) return json({ ok: false, bloqueado: true }, 429);

  // El aviso "Acceso CEO" de la tienda solo pide la contraseña (soloPass); el inicio de sesión normal sí exige el correo.
  const okCorreo = c.soloPass === true ? true : await claveIgual(correo, adminCorreo(env));
  const okPass = await claveIgual(pass, String(env.ADMIN_PASSWORD).trim());
  if (!(okCorreo && okPass)) {
    const n = fallo && Date.now() - fallo.t < ADMIN_BLOQUEO_MS ? fallo.n + 1 : 1;
    await guardarKv(env, kFallo, { n, t: Date.now() });
    return json({ ok: false, motivo: 'datos' }, 401);
  }
  await env.DB.prepare('DELETE FROM kv WHERE k = ?').bind(kFallo).run();

  const lista = (await leerKv(env, 'usuarios')) || [];
  const hallado = Array.isArray(lista) ? lista.find((u) => String(u.correo || '').toLowerCase().trim() === adminCorreo(env)) : null;
  const usuario = hallado ? { ...hallado, pass: '', rango: 2 } : {
    nombre: 'Admin', correo: adminCorreo(env), pass: '', balanceUSDT: 0, balanceCUP: 0, balance: 0,
    recargasCount: 0, avatar: '', descuentosDisponibles: 0, rango: 2, nombreCompleto: '', telefono: '',
  };
  return json({ ok: true, token: await crearTokenAdmin(env), usuario });
}


// =====================================================================
//  CHAT DE SOPORTE  (usuario <-> CEO, dentro del chat de IA LT)
//  El usuario se identifica con su correo y contraseña (como en el login de la web).
//  Las rutas de administración funcionan con el pase del admin (X-Admin) o con un usuario de rango 2.
// =====================================================================
let chatTablaLista = false;
async function chatTabla(env) {
  if (chatTablaLista) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS chat_soporte (correo TEXT PRIMARY KEY, nombre TEXT, estado TEXT, msgs TEXT, upd INTEGER, na INTEGER DEFAULT 0, nu INTEGER DEFAULT 0)').run();
  chatTablaLista = true;
}
async function chatAuth(env, c, ceo) {
  const correo = String(c.correo || '').toLowerCase().trim();
  const pass = String(c.pass || '');
  if (!correo || !pass) return null;
  const lista = await leerKv(env, 'usuarios');
  if (!Array.isArray(lista)) return null;
  const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === correo && x.pass && x.pass === pass);
  if (!u) return null;
  if (ceo && u.rango !== 2) return null;
  return { correo, nombre: String(u.nombre || correo.split('@')[0]).slice(0, 40) };
}
function chatMsgs(f) { try { return JSON.parse((f && f.msgs) || '[]'); } catch (e) { return []; } }
function chatTexto(t) { return String(t || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, 600); }
async function chatGuardar(env, f) {
  await env.DB.prepare('INSERT OR REPLACE INTO chat_soporte (correo, nombre, estado, msgs, upd, na, nu) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(f.correo, f.nombre, f.estado, JSON.stringify(f.msgs.slice(-200)), f.upd, f.na, f.nu).run();
}
async function chatFila(env, correo) {
  const f = await env.DB.prepare('SELECT * FROM chat_soporte WHERE correo = ?').bind(correo).first();
  return f ? { correo: f.correo, nombre: f.nombre, estado: f.estado, msgs: chatMsgs(f), upd: f.upd || 0, na: f.na || 0, nu: f.nu || 0 } : null;
}
function chatPagina(f, n) {
  n = Number(n) || 0;
  const reset = n > f.msgs.length;
  if (reset) n = 0;
  return { n: f.msgs.length, msgs: f.msgs.slice(n), estado: f.estado, reset };
}

async function rutaChat(req, env, ruta) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  await chatTabla(env);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  const ahora = Date.now();

  // ---------- Usuario ----------
  if (ruta === '/api/chat/enviar' || ruta === '/api/chat/ver' || ruta === '/api/chat/cerrar') {
    let u = await chatAuth(env, c, false);
    // La cuenta del admin no guarda contraseña (por seguridad): se acepta con su pase de admin para que pueda probar el chat como usuario
    if (!u && (await tokenAdminValido(req, env))) { const cm = String(c.correo || '').toLowerCase().trim(); if (cm && cm === adminCorreo(env)) u = { correo: cm, nombre: 'Admin' }; }
    if (!u) return json({ mensaje: 'No autorizado' }, 401);
    let f = await chatFila(env, u.correo);
    if (ruta === '/api/chat/enviar') {
      const texto = chatTexto(c.texto);
      if (!texto) return json({ mensaje: 'Mensaje vacío' }, 400);
      if (f && f.upd && ahora - f.upd < 600 && f.msgs.length && f.msgs[f.msgs.length - 1].de === 'u') return json({ mensaje: 'Espera un momento' }, 429);
      const avisarCeo = !f || f.estado === 'cerrado' || !f.msgs.length || f.msgs[f.msgs.length - 1].de !== 'u';
      if (!f || f.estado === 'cerrado') f = { correo: u.correo, nombre: u.nombre, estado: 'abierto', msgs: [], upd: ahora, na: 0, nu: 0 };
      f.nombre = u.nombre; f.estado = 'abierto'; f.upd = ahora; f.na += 1;
      f.msgs.push({ de: 'u', t: texto, ts: ahora });
      await chatGuardar(env, f);
      // Aviso al CEO en Telegram (si TG_TOKEN y TG_CHAT están puestos): solo al primer mensaje de cada tanda
      if (avisarCeo) { try { await tgTexto(env, '💬 Soporte Lester Tienda\n' + u.nombre + ' (' + u.correo + ') quiere hablar contigo:\n' + texto.slice(0, 200)); } catch (e) {} }
      return json({ ok: true });
    }
    if (!f) return json({ n: 0, msgs: [], estado: 'ninguno', reset: false });
    if (ruta === '/api/chat/cerrar') {
      if (f.estado === 'abierto') { f.estado = 'cerrado'; f.msgs.push({ de: 's', t: 'El usuario terminó el chat.', ts: ahora }); f.na = 0; f.upd = ahora; await chatGuardar(env, f); }
      return json({ ok: true });
    }
    const pag = chatPagina(f, c.n);
    if (f.nu > 0) { f.nu = 0; await env.DB.prepare('UPDATE chat_soporte SET nu = 0 WHERE correo = ?').bind(f.correo).run(); }
    return json(pag);
  }

  // ---------- CEO ----------
  const a = (await tokenAdminValido(req, env)) ? { correo: adminCorreo(env), nombre: 'Soporte' } : await chatAuth(env, c, true);
  if (!a) return json({ mensaje: 'No autorizado' }, 401);
  if (ruta === '/api/chat/lista') {
    const { results } = await env.DB.prepare("SELECT * FROM chat_soporte ORDER BY (estado = 'abierto') DESC, upd DESC LIMIT 60").all();
    const chats = (results || []).map((f) => {
      const m = chatMsgs(f), ult = m.length ? m[m.length - 1] : null;
      return { correo: f.correo, nombre: f.nombre, estado: f.estado, upd: f.upd, na: f.na || 0, ultimo: ult ? String(ult.t).slice(0, 80) : '' };
    });
    return json({ chats, total_na: chats.reduce((s, x) => s + (x.estado === 'abierto' ? x.na : 0), 0) });
  }
  const dest = String(c.usuario || '').toLowerCase().trim();
  const f = dest ? await chatFila(env, dest) : null;
  if (!f) return json({ mensaje: 'Chat no encontrado' }, 404);
  if (ruta === '/api/chat/admin-ver') {
    const pag = chatPagina(f, c.n);
    if (f.na > 0) await env.DB.prepare('UPDATE chat_soporte SET na = 0 WHERE correo = ?').bind(f.correo).run();
    return json({ ...pag, nombre: f.nombre });
  }
  if (ruta === '/api/chat/admin-enviar') {
    const texto = chatTexto(c.texto);
    if (!texto) return json({ mensaje: 'Mensaje vacío' }, 400);
    f.estado = 'abierto'; f.upd = ahora; f.na = 0; f.nu += 1;
    f.msgs.push({ de: 'a', t: texto, ts: ahora });
    await chatGuardar(env, f);
    return json({ ok: true });
  }
  if (ruta === '/api/chat/admin-cerrar') {
    if (f.estado === 'abierto') { f.estado = 'cerrado'; f.msgs.push({ de: 's', t: 'Soporte cerró este chat. Si necesitas más ayuda, puedes abrir uno nuevo.', ts: ahora }); f.na = 0; f.nu += 1; f.upd = ahora; await chatGuardar(env, f); }
    return json({ ok: true });
  }
  return json({ mensaje: 'Ruta no encontrada' }, 404);
}

// =====================================================================
//  SALDO MÓVIL AUTOMÁTICO  (SMS Forwarder + captura de la transferencia)
//
//  Flujo:
//   1) La web crea una orden (/api/saldo/orden): número del cliente + monto. Vale 1 hora.
//   2) El cliente transfiere y sube la captura (/api/saldo/comprobante). La orden queda "esperando".
//   3) Tu teléfono reenvía cada SMS de ETECSA a /api/sms/entrada (app "Incoming SMS to URL forwarder").
//   4) Si hay un SMS de entrada con el MISMO monto y el MISMO número del cliente, recibido dentro de la
//      ventana de 1 hora de esa orden, el Worker acredita el saldo solo. Cada SMS sirve UNA sola vez.
//   5) Si el teléfono estuvo sin internet, la app reenvía los SMS al conectarse; se usa la hora original
//      del SMS (no la de llegada), así que igual se acreditan.
//
//  Secrets del Worker:
//    SMS_KEY         (obligatorio)  clave larga que va en la URL del reenviador:  ...?k=TU_CLAVE
//    SMS_REMITENTE   (opcional)     regex del remitente; por defecto solo acepta el nombre ETECSA
//    TG_TOKEN, TG_CHAT (opcionales) Telegram: te llega cada captura y el resultado
// =====================================================================
const SALDO_VENTANA_MS = 60 * 60 * 1000;          // el SMS debe ser de la hora siguiente a crear la orden
const SALDO_TOLERANCIA_MS = 5 * 60 * 1000;        // diferencia de reloj teléfono / servidor
const SALDO_GRACIA_MS = 12 * 3600 * 1000;         // la orden sigue abierta por si un SMS se reenvía tarde
const SALDO_MIN = 1;
const SALDO_MAX = 100000;
const SALDO_IMG_MAX = 1300000;                    // caracteres base64 máx. (~950 KB)
const SALDO_RATIO_MIN = 1.7;                      // captura de pantalla completa: alto/ancho >= 1.7
const SALDO_RATIO_MAX = 3.4;

let saldoTablasListas = false;
async function saldoTablas(env) {
  if (saldoTablasListas) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sms_entrada (id TEXT PRIMARY KEY, de TEXT, texto TEXT, monto REAL, saldo REAL, tels TEXT, ts INTEGER, recibido INTEGER, estado TEXT, orden_id TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS saldo_ordenes (id TEXT PRIMARY KEY, correo TEXT, usuario TEXT, tel TEXT, monto REAL, estado TEXT, creado INTEGER, enviado INTEGER, img_hash TEXT, orig_hash TEXT, img_token TEXT, imagen TEXT, chequeo TEXT, manual INTEGER DEFAULT 0, aviso INTEGER DEFAULT 0, dep_id INTEGER, sms_id TEXT, aprobado INTEGER)'),
    env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS ux_saldo_img_hash ON saldo_ordenes(img_hash)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_saldo_estado ON saldo_ordenes(estado)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_sms_estado ON sms_entrada(estado)'),
  ]);
  saldoTablasListas = true;
}

// ---------- Utilidades ----------
function telNormal(t) {            // "+53 5555 5555" -> "55555555" (8 dígitos que empiezan con 5)
  let d = String(t || '').replace(/\D/g, '');
  if (d.length === 10 && d.startsWith('53')) d = d.slice(2);
  return /^5\d{7}$/.test(d) ? d : null;
}
function aMonto(n) { return Math.round(Number(n) * 100) / 100; }
async function sha256Hex2(bytesOTexto) {
  const data = typeof bytesOTexto === 'string' ? new TextEncoder().encode(bytesOTexto) : bytesOTexto;
  const buf = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function tokenAleatorio(n = 24) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return Array.from(a).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, n);
}
function fmtHavana(ms) {
  try { return new Date(ms).toLocaleString('es-CU', { timeZone: 'America/Havana', hour12: false }); } catch (e) { return new Date(ms).toISOString(); }
}

// ---------- Leer el SMS ----------
// Formato real de ETECSA:
//  "Usted ha recibido 100.0 CUP del numero 55551234.Saldo principal 100.00 CUP, linea activa hasta 2027-09-02, vence 2028-02-29"
// Si el texto no tiene EXACTAMENTE esta forma, no se usa para acreditar.
const SMS_FORMATO = /^Usted ha recibido\s+(\d{1,6}(?:\.\d{1,2})?)\s*CUP del numero\s+(?:\+?53)?(5\d{7})\s*\.?\s*Saldo principal\s+(\d{1,9}(?:\.\d{1,2})?)\s*CUP\b.*$/i;
function smsParsear(texto) {
  const t = String(texto || '').replace(/\s+/g, ' ').trim();
  const m = SMS_FORMATO.exec(t);
  if (!m) return { monto: null, tels: [], saldo: null, entrada: false };
  return { monto: aMonto(m[1]), tels: [m[2]], saldo: aMonto(m[3]), entrada: true };
}

const SMS_SALIDA = /^Usted ha transferido\s+(\d{1,6}(?:\.\d{1,2})?)\s*CUP al numero\s+(?:\+?53)?(5\d{7})\s*\.?\s*Saldo principal\s+(\d{1,9}(?:\.\d{1,2})?)\s*CUP\b.*$/i;
function smsSalida(texto) {
  const m = SMS_SALIDA.exec(String(texto || '').replace(/\s+/g, ' ').trim());
  return m ? { monto: aMonto(m[1]), saldo: aMonto(m[3]) } : null;
}

// Cadena de saldo: cada SMS trae "Saldo principal". Debe ser = saldo del SMS anterior + monto recibido.
// Un SMS falsificado no sabe cuál es el saldo real, así que no encaja.
async function saldoCadenaOk(env, id, ts, monto, saldo) {
  const prev = await env.DB.prepare(
    "SELECT saldo FROM sms_entrada WHERE saldo IS NOT NULL AND estado IN ('nuevo','usado','saldo_info') AND id != ? AND ts <= ? ORDER BY ts DESC, recibido DESC LIMIT 1"
  ).bind(id, ts).first();
  let base;
  if (prev) base = prev.saldo;
  else { const b = await leerKv(env, 'sms_saldo_base'); if (!(b && typeof b.valor === 'number')) return { ok: true, esperado: aMonto(saldo), base: null }; base = b.valor; }
  return { ok: Math.abs(saldo - (base + monto)) < 0.02, esperado: aMonto(base + monto), base };
}

function remitenteValido(de, env) {
  const d = String(de || '').trim();
  let re = /etecsa/i;
  if (env.SMS_REMITENTE) { try { re = new RegExp(env.SMS_REMITENTE, 'i'); } catch (e) { return false; } }
  return re.test(d);
}

// Si un SMS llegó antes que el anterior (teléfono sin internet, reenvíos fuera de orden), se vuelve a comprobar
async function saldoRevisarPendientes(env) {
  const { results } = await env.DB.prepare("SELECT * FROM sms_entrada WHERE estado = 'saldo_no_coincide' ORDER BY ts ASC LIMIT 20").all();
  for (const s of results || []) {
    const c = await saldoCadenaOk(env, s.id, s.ts, s.monto, s.saldo);
    if (c.ok) await env.DB.prepare("UPDATE sms_entrada SET estado = 'nuevo' WHERE id = ? AND estado = 'saldo_no_coincide'").bind(s.id).run();
  }
}


// =====================================================================
//  IA LT (chat): responde cualquier pregunta con Workers AI (gratis dentro del plan de Cloudflare)
//  Necesita el "binding" de Workers AI con el nombre AI (Worker -> Settings -> Bindings -> Add -> Workers AI).
//  Opcionales: IA_MODEL (por defecto llama 3.1 8B), IA_MAX_HORA (preguntas por IP y hora, por defecto 40)
// =====================================================================
const IA_SISTEMA = `Eres IA LT, la asistente virtual de Lester Tienda, una tienda de recargas de videojuegos. Hablas en español, con un tono cercano, amable y natural, como una persona; usas algún emoji de vez en cuando y respuestas claras y no demasiado largas.
Puedes conversar y responder cualquier pregunta general (cultura, tecnología, juegos, consejos, matemáticas, redacción, etc.) con la mejor ayuda posible. Si no sabes algo, lo dices con honestidad y no inventas datos.
Datos reales de la tienda (úsalos solo cuando pregunten por ella, nunca inventes otros precios, plazos ni funciones):
- Juegos: Free Fire (diamantes, por ID), Blood Strike (BC, por ID), Call of Duty Mobile (CP, por ID), Roblox (Robux, por correo) y Arena Breakout (Bonds, por ID). Mobile Legends (diamantes y paquetes extra semanales/mensuales, por ID y Server ID, región Global). Gift Cards de Roblox en Inicio. IMPORTANTE: las Gift Cards se entregan dentro de la misma web (el código aparece en el pedido, en Pedidos); nunca se envían por correo y no se pide correo para ellas. El correo solo se usa para recargar Robux de Roblox (identifica la cuenta) y para verificar la cuenta del usuario.
- Todas las recargas se pagan con ORO LT, la moneda de la tienda. Se compra en la sección Wallet con USDT (red BEP 20) o con Saldo Móvil, desde 1 ORO LT en números enteros; el precio de cada opción se ve en Wallet.
- Depósito USDT: mínimo 0.5, el pago dura 5 minutos y se acredita solo.
- Referidos: con 5 referidos válidos (amigos que se registran con tu enlace y hacen su primera recarga o depósito aprobado) eliges un juego y recibes su primera oferta gratis, una sola vez por cuenta.
- Pedidos: estados Pendiente, Completado y Cancelado (si se cancela, el dinero vuelve al saldo).
- Misiones (en Inicio, debajo de Invita y Gana): retos que regalan ORO LT. Cambian solas cada 2 días y cada premio se cobra una vez por ciclo; solo cuenta lo que se haga dentro del ciclo. Ciclo A: invitar 1 referido (+0.10), hacer 5 recargas (+0.11), buscar 2 revendedores para la web (+0.20). Ciclo B: invitar 10 socios (+0.40), hacer 10 recargas (+0.30), buscar 1 revendedor (+0.01). En la misión de revendedores se toca el botón para escribirle a Lester por chat; cuando Lester aprueba a los invitados como revendedores, el premio se acredita solo. En las demás se toca Reclamar al completarlas.
- Pase Élite (en Perfil, botón Pase Élite): cuenta todas las recargas completadas de cualquier juego y da premios por metas: pequeños premios en ORO LT y paquetes de diamantes de Free Fire LATAM en las metas grandes (se escribe el ID y se verifica). Tiene 9 niveles: Exclusivo, Épico, Élite, Maestro, Diamante, Platino, Legendario, Mítico y Supremo. Los premios del pase no cuentan como recargas.
- Wallet (barra de abajo): muestra el saldo en ORO LT y su precio actual (1 ORO LT = 1 USDT, y su equivalente en saldo móvil, que cambia cuando Lester lo actualiza). Botones: Comprar ORO LT, Enviar, Canjear (escribes un código y recibes su ORO LT al instante) y Depósitos (lleva a Pedidos → Depósito). Debajo salen el resumen del mes y los últimos movimientos; al tocar uno se abre su comprobante.
- Enviar ORO LT a otro usuario (Wallet → Enviar): se escribe el nombre de usuario, el monto (1, 2, 5, 10 u otro), un mensaje opcional y la contraseña. Tiene una comisión de envío del 10%: si envías 5, tu contacto recibe 4.50. Es inmediato y no se puede deshacer.
- Comprobantes: cada recarga tiene un número de orden que empieza con LT-. En este chat el usuario puede escribir ese número y la asistente le muestra el estado y el comprobante en la misma conversación. Se puede guardar como imagen o compartir.
- En este chat también se puede recargar sin salir: al pedir recargar un juego sale un formulario para escribir el ID, elegir el paquete y pagar con ORO LT.
- Al entrar a la pantalla de un juego por primera vez sale una guía que señala dónde poner el ID, el método de pago, el paquete y el botón Completar recarga; también está el botón ¿Cómo recargo?.
- Modo claro y oscuro con el botón de la paleta de arriba.
- Si algo falla o necesitan una persona, pueden pedir hablar con soporte en este mismo chat y Lester responde en vivo.
Reglas: nunca pidas ni aceptes contraseñas, claves ni datos de pago; no prometas acciones que no puedes hacer (tú no ejecutas recargas ni reembolsos); rechaza con amabilidad contenido ilegal, peligroso o sexual; no des diagnósticos médicos ni asesoría legal o financiera definitiva. Responde en texto sencillo, sin tablas ni encabezados.`;
async function rutaIaChat(req, env, ctx) {
  if (!env.AI) return json({ ok: false, motivo: 'sin_ia' }, 200);
  let c; try { c = await req.json(); } catch (e) { return json({ ok: false }, 400); }
  const msg = String((c && c.mensaje) || '').trim().slice(0, 600);
  if (!msg) return json({ ok: false }, 400);
  // límite por IP y hora (evita abusos y gasto)
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const maxH = Number(env.IA_MAX_HORA) > 0 ? Number(env.IA_MAX_HORA) : 40;
  const k = 'ia_rl:' + ip, ahora = Date.now();
  const rl = (await leerKv(env, k)) || { n: 0, t: ahora };
  const nuevo = ahora - rl.t > 3600000 ? { n: 1, t: ahora } : { n: rl.n + 1, t: rl.t };
  if (nuevo.n > maxH) return json({ ok: false, motivo: 'limite' }, 200);
  { const pr = guardarKv(env, k, nuevo); if (ctx && ctx.waitUntil) ctx.waitUntil(pr); else await pr; } // sin esperar: la respuesta sale antes
  const nombre = String((c && c.nombre) || '').replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 30);
  const hist = (Array.isArray(c.historial) ? c.historial : []).slice(-8).map((h) => ({
    role: h && h.r === 'assistant' ? 'assistant' : 'user', content: String((h && h.t) || '').slice(0, 500),
  })).filter((h) => h.content);
  const mensajes = [{ role: 'system', content: IA_SISTEMA + (nombre ? '\nEl usuario se llama ' + nombre + '.' : '') }, ...hist, { role: 'user', content: msg }];
  // Primero el modelo rápido; si no está disponible en tu cuenta, se usa el normal
  const modelos = env.IA_MODEL ? [env.IA_MODEL] : ['@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.1-8b-instruct'];
  for (const modelo of modelos) {
    try {
      const r = await env.AI.run(modelo, { messages: mensajes, max_tokens: 320, temperature: 0.5 });
      const texto = String((r && (r.response || r.result || '')) || '').trim().slice(0, 1800);
      if (texto) return json({ ok: true, texto });
    } catch (e) { /* prueba el siguiente modelo */ }
  }
  return json({ ok: false, motivo: 'error' }, 200);
}

// ---------- Telegram (opcional) ----------
// WhatsApp (opcional, gratis con CallMeBot). Secrets: WA_PHONE (tu número con código de país, sin +) y WA_APIKEY
async function waTexto(env, texto) {
  if (!env.WA_PHONE || !env.WA_APIKEY) return;
  try {
    await fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(String(env.WA_PHONE).replace(/[^0-9]/g, '')) + '&text=' + encodeURIComponent(String(texto).slice(0, 900)) + '&apikey=' + encodeURIComponent(env.WA_APIKEY));
  } catch (e) { /* no es crítico */ }
}
async function tgTexto(env, texto) {
  await waTexto(env, texto); // todos los avisos al teléfono también llegan por WhatsApp si está configurado
  if (!env.TG_TOKEN || !env.TG_CHAT) return;
  try {
    await fetch('https://api.telegram.org/bot' + env.TG_TOKEN + '/sendMessage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TG_CHAT, text: texto }),
    });
  } catch (e) { /* no es crítico */ }
}
async function tgFoto(env, dataUrl, caption) {
  if (!env.TG_TOKEN || !env.TG_CHAT) return;
  try {
    const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(dataUrl || '');
    if (!m) return tgTexto(env, caption);
    const bin = atob(m[2]); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const fd = new FormData();
    fd.append('chat_id', env.TG_CHAT);
    fd.append('caption', caption.slice(0, 1000));
    fd.append('photo', new Blob([bytes], { type: m[1] }), 'captura.jpg');
    await fetch('https://api.telegram.org/bot' + env.TG_TOKEN + '/sendPhoto', { method: 'POST', body: fd });
  } catch (e) { /* no es crítico */ }
}

// ---------- Tamaño real de la imagen (para saber si está recortada, sin confiar en el navegador) ----------
function dimsImagen(b) {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) { // PNG
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { w: dv.getUint32(16), h: dv.getUint32(20) };
  }
  if (b[0] === 0xff && b[1] === 0xd8) { // JPEG
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1];
      if (mk === 0xff) { i++; continue; }
      if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) {
        return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
      }
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
  }
  return null; // WebP u otro: no se verifica aquí (la web siempre envía JPEG)
}
function decodificarDataUrl(dataUrl) {
  const m = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!m) return null;
  let bin; try { bin = atob(m[2]); } catch (e) { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { tipo: m[1], bytes };
}

// ---------- Acreditar ----------
async function saldoAprobar(env, orden, sms) {
  // 1) El SMS se reserva (solo sirve una vez)
  const r1 = await env.DB.prepare("UPDATE sms_entrada SET estado = 'usado', orden_id = ? WHERE id = ? AND estado = 'nuevo'").bind(orden.id, sms.id).run();
  if (!r1.meta || r1.meta.changes !== 1) return false;
  // 2) La orden se reserva (solo se acredita una vez)
  const r2 = await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'aprobada', sms_id = ?, aprobado = ? WHERE id = ? AND estado = 'esperando'").bind(sms.id, Date.now(), orden.id).run();
  if (!r2.meta || r2.meta.changes !== 1) {
    await env.DB.prepare("UPDATE sms_entrada SET estado = 'nuevo', orden_id = NULL WHERE id = ?").bind(sms.id).run();
    return false;
  }
  const correo = String(orden.correo).toLowerCase().trim();
  const monto = aMonto(orden.monto);
  const prLT = await precioParaCorreo(env, correo);
  const lt = Math.round((monto / prLT.saldo) * 100) / 100; // 250 de saldo = 0.77 ORO LT
  const ok = await editarKv(env, 'usuarios', (lista) => {
    if (!Array.isArray(lista)) return null;
    const u = lista.find((x) => String(x.correo || '').toLowerCase().trim() === correo);
    if (!u) return null;
    const antesLT = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
    u.balanceUSDT = parseFloat((antesLT + lt).toFixed(2)); // el saldo móvil ahora acredita ORO LT
    u.balance = u.balanceUSDT;
    if (u.referidoPor) {
      const p = lista.find((x) => String(x.nombre || '').trim().toLowerCase() === String(u.referidoPor).trim().toLowerCase());
      if (p) p.descuentosDisponibles = (p.descuentosDisponibles || 0) + 1;
    }
    return lista;
  });
  if (!ok) {
    await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'error_credito' WHERE id = ?").bind(orden.id).run();
    await tgTexto(env, '⚠️ No pude acreditar ' + monto + ' CUP a ' + correo + ' (usuario no encontrado). Revisa a mano. Orden ' + orden.id);
    return false;
  }
  await editarKv(env, 'solicitudes', (s) => {
    const sol = s && typeof s === 'object' ? s : { recargas: [], depositos: [] };
    if (!Array.isArray(sol.depositos)) sol.depositos = [];
    if (!Array.isArray(sol.recargas)) sol.recargas = [];
    const d = sol.depositos.find((x) => x.saldoOrden === orden.id);
    if (d) { d.estado = 'Aprobado'; d.auto = true; delete d.comprobante; }
    else {
      let id = Date.now(); while (sol.depositos.some((x) => x.id === id)) id++;
      sol.depositos.push({ id, correo, usuario: orden.usuario || correo, monto, moneda: 'saldo', telefonoTransfirio: orden.tel, estado: 'Aprobado', auto: true, saldoOrden: orden.id });
    }
    return sol;
  });
  await marcarCambio(env);
  await tgTexto(env, '✅ Saldo acreditado automático\n' + (orden.usuario || correo) + '\n' + monto + ' CUP · desde ' + orden.tel + '\nSMS: ' + fmtHavana(sms.ts));
  return true;
}

// ---------- Buscar coincidencias (SMS <-> órdenes que esperan) ----------
async function saldoSyncPanel(env, o) {
  if (!o || o.estado !== 'esperando') return o;
  const sol = await leerKv(env, 'solicitudes');
  const d = sol && Array.isArray(sol.depositos) ? sol.depositos.find((x) => x.saldoOrden === o.id) : null;
  if (!d) return o;
  const e = String(d.estado || '');
  const nuevo = /^aprobad/i.test(e) ? 'aprobada' : (/^(rechaz|cancel)/i.test(e) ? 'rechazada' : null);
  if (!nuevo) return o;
  await env.DB.prepare("UPDATE saldo_ordenes SET estado = ?, aprobado = ? WHERE id = ? AND estado = 'esperando'").bind(nuevo, Date.now(), o.id).run();
  return (await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(o.id).first()) || o;
}

async function saldoConciliar(env) {
  await saldoTablas(env);
  const ahora = Date.now();
  const { results: ords } = await env.DB.prepare("SELECT * FROM saldo_ordenes WHERE estado = 'esperando' ORDER BY enviado ASC LIMIT 60").all();
  let aprobadas = 0;
  for (const o of ords || []) {
    const fresco = await saldoSyncPanel(env, o);
    if (fresco.estado !== 'esperando') continue; // ya lo decidió el panel: no se acredita dos veces
    if (ahora - o.creado > SALDO_GRACIA_MS) {
      await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'sin_sms' WHERE id = ? AND estado = 'esperando'").bind(o.id).run();
      continue;
    }
    if (ahora - o.creado > SALDO_VENTANA_MS + SALDO_TOLERANCIA_MS && !o.aviso) {
      await env.DB.prepare('UPDATE saldo_ordenes SET aviso = 1 WHERE id = ?').bind(o.id).run();
      await tgTexto(env, '⏳ Pasó 1 hora y no llegó el SMS de ' + (o.usuario || o.correo) + ' (' + o.monto + ' CUP desde ' + o.tel + '). Mira la captura y decide a mano en el panel.');
    }
    if (o.manual) continue; // captura que no pasó la revisión automática: solo la aprueba una persona
    const desde = o.creado - SALDO_TOLERANCIA_MS, hasta = o.creado + SALDO_VENTANA_MS + SALDO_TOLERANCIA_MS;
    const sms = await env.DB.prepare(
      "SELECT * FROM sms_entrada WHERE estado = 'nuevo' AND tels LIKE ? AND ABS(monto - ?) < 0.005 AND ts >= ? AND ts <= ? ORDER BY ts ASC LIMIT 1"
    ).bind('%,' + o.tel + ',%', o.monto, desde, hasta).first();
    if (sms && (await saldoAprobar(env, o, sms))) aprobadas++;
  }
  return aprobadas;
}

async function saldoLimpiar(env) {
  const ahora = Date.now();
  await env.DB.prepare('DELETE FROM sms_entrada WHERE recibido < ?').bind(ahora - 14 * 86400000).run();
  await env.DB.prepare("UPDATE saldo_ordenes SET imagen = NULL WHERE imagen IS NOT NULL AND estado IN ('aprobada','cancelada','vencida') AND creado < ?").bind(ahora - 2 * 86400000).run();
  await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'vencida', img_hash = NULL, orig_hash = NULL WHERE estado = 'creada' AND creado < ?").bind(ahora - SALDO_VENTANA_MS).run();
  await env.DB.prepare("DELETE FROM saldo_ordenes WHERE estado IN ('vencida','cancelada') AND creado < ?").bind(ahora - 7 * 86400000).run();
}

function vistaOrdenSaldo(o) {
  return { id: o.id, estado: o.estado, monto: o.monto, tel: o.tel, creado: o.creado, expira: o.creado + SALDO_VENTANA_MS, enviado: o.enviado || null, aprobado: o.aprobado || null, manual: !!o.manual, ahora: Date.now() };
}

function claveSmsValida(req, url, env) {
  if (!env.SMS_KEY) return false;
  const k = url.searchParams.get('k') || req.headers.get('X-Sms-Key') || '';
  return igualesSeguro(String(k), String(env.SMS_KEY));
}
async function firmaSmsValida(env, cuerpoTexto, cabecera) {
  if (!env.SMS_KEY || !cabecera) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SMS_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const buf = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(cuerpoTexto)));
  const hex = Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
  return igualesSeguro(hex, String(cabecera).trim().toLowerCase());
}

// ---------- Rutas ----------
async function rutaSaldo(req, env, ruta, url) {
  await saldoTablas(env);
  const ahora = Date.now();
  const leerJson = async () => { try { return await req.json(); } catch (e) { return null; } };

  // ===== Recepción de SMS (la app del teléfono llama aquí) =====
  if (ruta === '/api/sms/entrada' && req.method === 'POST') {
    const crudo = await req.text();
    const autorizado = claveSmsValida(req, url, env) || (await firmaSmsValida(env, crudo, req.headers.get('X-Signature')));
    if (!autorizado) return json({ ok: false, mensaje: 'No autorizado' }, 401);
    let c = null;
    try { c = JSON.parse(crudo); } catch (e) {
      try { c = Object.fromEntries(new URLSearchParams(crudo)); } catch (e2) { c = null; }
    }
    if (!c || typeof c !== 'object') return json({ ok: true, ignorado: 'cuerpo no válido' }); // 200: que la app no reintente algo que nunca servirá
    const de = String(c.from ?? c.sender ?? c.de ?? '').slice(0, 60);
    const texto = String(c.text ?? c.content ?? c.message ?? c.body ?? c.texto ?? '').slice(0, 1000);
    if (!texto) return json({ ok: true, ignorado: 'sin texto' });
    let ts = Number(c.sentStamp ?? c.receivedStamp ?? c.timestamp ?? c.ts ?? 0);
    if (ts > 0 && ts < 1e11) ts *= 1000;                          // si vino en segundos
    if (!(ts > 1.5e12) || ts > ahora + 10 * 60 * 1000) ts = 0;    // hora imposible: se ignora
    const sinHora = ts === 0;
    if (sinHora) ts = ahora;
    // Mismo SMS reenviado (reintentos de la app) = mismo id; así no se duplica
    const id = (await sha256Hex2(de + '|' + (sinHora ? Math.floor(ahora / 120000) : ts) + '|' + texto)).slice(0, 32);

    const p = smsParsear(texto);
    const s = p.entrada ? null : smsSalida(texto);
    const q = p.entrada ? p : (s || p);
    const remOk = remitenteValido(de, env);
    let estado = !remOk ? 'remitente_no_valido' : (p.entrada ? 'nuevo' : (s ? 'saldo_info' : 'ignorado'));
    if (estado === 'saldo_info') { // una salida solo puede BAJAR el saldo; si lo sube, no es válida
      const ult = await env.DB.prepare("SELECT saldo FROM sms_entrada WHERE saldo IS NOT NULL AND estado IN ('nuevo','usado','saldo_info') AND ts <= ? ORDER BY ts DESC, recibido DESC LIMIT 1").bind(ts).first();
      if (ult && s.saldo > ult.saldo + 0.02) estado = 'ignorado';
    }
    let cadena = null;
    if (estado === 'nuevo') {
      cadena = await saldoCadenaOk(env, id, ts, p.monto, p.saldo);
      if (!cadena.ok) estado = 'saldo_no_coincide';
    }
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO sms_entrada (id, de, texto, monto, saldo, tels, ts, recibido, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, de, texto, q.monto, q.saldo, p.tels.length ? ',' + p.tels.join(',') + ',' : '', ts, ahora, estado).run();
    const nuevoReg = ins.meta && ins.meta.changes === 1;
    if (nuevoReg && estado === 'saldo_no_coincide') {
      await tgTexto(env, '🚨 SMS con saldo que NO cuadra (posible falsificación o saldo gastado).\nRecibido: ' + p.monto + ' CUP del ' + p.tels[0] + '\nSaldo que dice: ' + p.saldo + ' · esperado: ' + cadena.esperado + '\nNo se acredita. Si es real, acéptalo: /api/sms/aceptar?k=TU_CLAVE&id=' + id);
    }
    if (nuevoReg && (p.entrada || s)) await saldoRevisarPendientes(env);
    const util = estado === 'nuevo';
    const aprobadas = nuevoReg ? await saldoConciliar(env) : 0;
    return json({ ok: true, guardado: true, util, aprobadas });
  }

  // ===== Diagnóstico: explica por qué un pago no se acredita. Abre /api/saldo/diagnostico?k=TU_CLAVE =====
  if (ruta === '/api/saldo/diagnostico' && req.method === 'GET') {
    if (!claveSmsValida(req, url, env)) return json({ mensaje: 'No autorizado' }, 401);
    const k = url.searchParams.get('k') || '';
    let aprobadasAhora = 0; try { aprobadasAhora = await saldoConciliar(env); } catch (e) {}
    const { results: sms } = await env.DB.prepare('SELECT id, de, texto, monto, saldo, tels, ts, recibido, estado, orden_id FROM sms_entrada ORDER BY recibido DESC LIMIT 8').all();
    const { results: ords } = await env.DB.prepare("SELECT id, usuario, tel, monto, estado, creado, manual FROM saldo_ordenes WHERE estado IN ('creada','esperando','sin_sms') ORDER BY creado DESC LIMIT 5").all();
    const que = { nuevo: 'Correcto. Está esperando una orden con ese monto y número.', usado: 'Ya se usó para acreditar una orden.', saldo_info: 'Transferencia saliente de tu línea: solo actualiza el saldo para verificar los siguientes SMS.',
      remitente_no_valido: 'El remitente no contiene "ETECSA". Cambia SMS_REMITENTE o revisa la app reenviadora.',
      ignorado: 'El texto no tiene el formato de ETECSA de saldo recibido, no se usa.',
      saldo_no_coincide: 'El saldo que dice no cuadra con el SMS anterior. Si es real, toca el enlace "aceptar".' };
    const smsOut = (sms || []).map((s) => ({ llego: fmtHavana(s.recibido), hora_sms: fmtHavana(s.ts), de: s.de, texto: s.texto, estado: s.estado, que_pasa: que[s.estado] || s.estado,
      ...(s.estado === 'saldo_no_coincide' ? { aceptar: url.origin + '/api/sms/aceptar?k=' + encodeURIComponent(k) + '&id=' + s.id } : {}) }));
    const ordOut = (ords || []).map((o) => {
      const par = (sms || []).filter((s) => s.tels && s.tels.indexOf(',' + o.tel + ',') >= 0 && Math.abs((s.monto || 0) - o.monto) < 0.005);
      let porque;
      if (o.estado === 'creada') porque = 'El cliente aún no pulsó "Ya realicé el pago".';
      else if (!par.length) porque = 'No hay ningún SMS de ' + o.monto + ' CUP del número ' + o.tel + '. El número o el monto del SMS no coinciden con los de la orden, o el reenviador no mandó el SMS.';
      else if (par[0].estado !== 'nuevo') porque = 'Hay un SMS que coincide pero su estado es "' + par[0].estado + '": ' + (que[par[0].estado] || '');
      else { const dif = Math.round((par[0].ts - o.creado) / 60000); porque = (dif < -5 || dif > 65) ? 'El SMS tiene una hora fuera de la ventana (' + dif + ' min respecto a la orden).' : 'Debería acreditarse en el próximo minuto.'; }
      return { id: o.id, usuario: o.usuario, tel: o.tel, monto: o.monto, estado: o.estado, creada: fmtHavana(o.creado), por_que_no: porque };
    });
    return json({ acreditadas_ahora: aprobadasAhora, ordenes_en_espera: ordOut, ultimos_sms: smsOut });
  }

  // ===== Ver los últimos SMS (para probar que todo se lee bien). Requiere la clave: /api/sms/ultimos?k=TU_CLAVE =====
  if (ruta === '/api/sms/ultimos' && req.method === 'GET') {
    if (!claveSmsValida(req, url, env)) return json({ mensaje: 'No autorizado' }, 401);
    const { results } = await env.DB.prepare('SELECT id, de, texto, monto, saldo, tels, ts, recibido, estado, orden_id FROM sms_entrada ORDER BY recibido DESC LIMIT 30').all();
    return json({ sms: (results || []).map((s) => ({ ...s, hora_sms: fmtHavana(s.ts), llego: fmtHavana(s.recibido) })) });
  }

  // ===== El dueño confirma un SMS real que no cuadró (ej. gastaste saldo). Reanuda la cadena de saldo. =====
  if (ruta === '/api/sms/aceptar') {
    if (!claveSmsValida(req, url, env)) return json({ mensaje: 'No autorizado' }, 401);
    const r = await env.DB.prepare("UPDATE sms_entrada SET estado = 'nuevo' WHERE id = ? AND estado = 'saldo_no_coincide'").bind(url.searchParams.get('id') || '').run();
    if (!r.meta || r.meta.changes !== 1) return json({ ok: false, mensaje: 'No hay un SMS pendiente con ese id' }, 404);
    const aprobadas = await saldoConciliar(env);
    return json({ ok: true, aprobadas });
  }
  // ===== Saldo principal inicial (solo se usa si todavía no hay ningún SMS guardado). Ej: /api/sms/base?k=...&valor=0 =====
  if (ruta === '/api/sms/base') {
    if (!claveSmsValida(req, url, env)) return json({ mensaje: 'No autorizado' }, 401);
    const v = Number(url.searchParams.get('valor'));
    if (!(v >= 0)) return json({ mensaje: 'valor inválido' }, 400);
    await guardarKv(env, 'sms_saldo_base', { valor: aMonto(v) });
    return json({ ok: true, base: aMonto(v) });
  }

  // ===== Crear orden =====
  if (ruta === '/api/saldo/orden' && req.method === 'POST') {
    const c = await leerJson(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    const correo = String(c.correo || '').toLowerCase().trim();
    const tel = telNormal(c.tel);
    const monto = aMonto(c.monto);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return json({ mensaje: 'Correo no válido' }, 400);
    if (!tel) return json({ mensaje: 'Escribe tu número de celular (8 dígitos, empieza con 5).' }, 400);
    if (!(monto >= SALDO_MIN) || monto > SALDO_MAX) return json({ mensaje: 'Escribe un monto válido.' }, 400);
    // El saldo se usa para comprar ORO LT: el monto debe dar al menos 0.01 ORO LT (si no, se aprobaría sin acreditar nada)
    const prMin = await precioParaCorreo(env, correo);
    if (Math.round((monto / prMin.saldo) * 100) / 100 < 0.01) return json({ mensaje: 'Ese monto es muy pequeño para comprar ORO LT. Escribe un monto mayor.' }, 400);
    const fu = await env.DB.prepare("SELECT v FROM kv WHERE k = 'usuarios'").first();
    const lista = fu ? JSON.parse(fu.v) : [];
    const usuario = Array.isArray(lista) ? lista.find((x) => String(x.correo || '').toLowerCase().trim() === correo) : null;
    if (!usuario) return json({ mensaje: 'Tu cuenta aún no está sincronizada. Espera unos segundos e inténtalo otra vez.' }, 404);
    const reciente = await env.DB.prepare("SELECT COUNT(*) AS n FROM saldo_ordenes WHERE correo = ? AND creado > ?").bind(correo, ahora - 3600000).first();
    if (reciente && reciente.n >= 12) return json({ mensaje: 'Demasiados intentos seguidos. Espera un rato e inténtalo otra vez.' }, 429);
    const espera = await env.DB.prepare("SELECT COUNT(*) AS n FROM saldo_ordenes WHERE correo = ? AND estado = 'esperando'").bind(correo).first();
    if (espera && espera.n >= 5) return json({ mensaje: 'Tienes varios pagos en verificación. Espera a que se acrediten.' }, 429);
    // Solo una orden "sin captura" a la vez: la anterior se descarta
    await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'cancelada', img_hash = NULL, orig_hash = NULL WHERE correo = ? AND estado = 'creada'").bind(correo).run();
    const id = tokenAleatorio(16);
    await env.DB.prepare("INSERT INTO saldo_ordenes (id, correo, usuario, tel, monto, estado, creado) VALUES (?, ?, ?, ?, ?, 'creada', ?)")
      .bind(id, correo, usuario.nombre || correo, tel, monto, ahora).run();
    const fila = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(id).first();
    return json({ orden: vistaOrdenSaldo(fila) });
  }

  // ===== El cliente confirma que ya pagó (sin captura): el SMS de ETECSA lo verifica solo =====
  if (ruta === '/api/saldo/confirmar' && req.method === 'POST') {
    const c = await leerJson(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    const o = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(String(c.id || '')).first();
    if (!o) return json({ resultado: 'no_existe', mensaje: 'No encontramos esa operación. Empieza de nuevo.' }, 404);
    if (o.estado !== 'creada') return json({ resultado: o.estado, orden: vistaOrdenSaldo(o) });
    if (ahora - o.creado > SALDO_VENTANA_MS) {
      await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'vencida' WHERE id = ?").bind(o.id).run();
      return json({ resultado: 'vencida', mensaje: 'Esta operación venció (1 hora). Crea una nueva.' }, 410);
    }
    const g = await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'esperando', enviado = ?, manual = 0 WHERE id = ? AND estado = 'creada'").bind(ahora, o.id).run();
    if (!g.meta || g.meta.changes !== 1) return json({ resultado: 'repetida', mensaje: 'Esta operación ya fue enviada.' }, 409);
    await editarKv(env, 'solicitudes', (s) => {
      const sol = s && typeof s === 'object' ? s : { recargas: [], depositos: [] };
      if (!Array.isArray(sol.depositos)) sol.depositos = [];
      if (!Array.isArray(sol.recargas)) sol.recargas = [];
      let id = Date.now(); while (sol.depositos.some((x) => x.id === id)) id++;
      sol.depositos.push({ id, correo: o.correo, usuario: o.usuario || o.correo, monto: o.monto, moneda: 'saldo', telefonoTransfirio: o.tel, estado: 'Pendiente', saldoOrden: o.id });
      return sol;
    });
    await marcarCambio(env);
    await tgTexto(env, '📥 Nuevo pago de saldo\n' + (o.usuario || o.correo) + '\n' + o.monto + ' CUP · desde ' + o.tel + '\nEsperando el SMS (hasta 1 h)…');
    await saldoConciliar(env);
    const fin = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(o.id).first();
    return json({ resultado: fin.estado, orden: vistaOrdenSaldo(fin) });
  }

  // ===== Enviar la captura =====
  if (ruta === '/api/saldo/comprobante' && req.method === 'POST') {
    const c = await leerJson(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    const o = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(String(c.id || '')).first();
    if (!o) return json({ resultado: 'no_existe', mensaje: 'No encontramos esa operación. Empieza de nuevo.' }, 404);
    if (o.estado !== 'creada' && o.estado !== 'esperando') return json({ resultado: o.estado, orden: vistaOrdenSaldo(o) });
    const reporte = o.estado === 'esperando';
    if (!reporte && ahora - o.creado > SALDO_VENTANA_MS) {
      await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'vencida' WHERE id = ?").bind(o.id).run();
      return json({ resultado: 'vencida', mensaje: 'Esta operación venció (1 hora). Crea una nueva.' }, 410);
    }
    const img = String(c.imagen || '');
    if (img.length > SALDO_IMG_MAX) return json({ resultado: 'imagen', mensaje: 'La imagen es demasiado pesada.' }, 413);
    const dec = decodificarDataUrl(img);
    if (!dec) return json({ resultado: 'imagen', mensaje: 'Sube la captura como imagen JPG o PNG.' }, 400);
    // Recorte: se mide la imagen que realmente llegó, no lo que dice el navegador
    const d = dimsImagen(dec.bytes);
    if (d) {
      const ratio = d.h / d.w;
      if (d.w < 400 || ratio < SALDO_RATIO_MIN || ratio > SALDO_RATIO_MAX) {
        return json({ resultado: 'recortada', mensaje: 'La captura parece recortada. Sube la captura de pantalla completa, sin recortar.' }, 422);
      }
    }
    const hash = await sha256Hex2(dec.bytes);
    const hashOrig = /^[0-9a-f]{64}$/.test(String(c.hashOrig || '')) ? String(c.hashOrig) : null;
    const dup = await env.DB.prepare("SELECT id FROM saldo_ordenes WHERE (img_hash = ? OR (? IS NOT NULL AND orig_hash = ?)) AND id != ?").bind(hash, hashOrig, hashOrig, o.id).first();
    if (dup) return json({ resultado: 'repetida', mensaje: 'Esa captura ya fue usada en otra operación. Sube la captura de este pago.' }, 409);

    let chequeo = {};
    try { chequeo = c.chequeo && typeof c.chequeo === 'object' ? c.chequeo : {}; } catch (e) { chequeo = {}; }
    const chequeoTxt = JSON.stringify(chequeo).slice(0, 2500);
    const manual = chequeo.forzado ? 1 : 0;
    const token = tokenAleatorio(24);
    try {
      const g = await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'esperando', enviado = COALESCE(enviado, ?), img_hash = ?, orig_hash = ?, img_token = ?, imagen = ?, chequeo = ?, manual = ? WHERE id = ? AND estado IN ('creada','esperando')")
        .bind(ahora, hash, hashOrig, token, img, chequeoTxt, manual, o.id).run();
      if (!g.meta || g.meta.changes !== 1) return json({ resultado: 'repetida', mensaje: 'Esta operación ya fue enviada.' }, 409);
    } catch (e) { return json({ resultado: 'repetida', mensaje: 'Esa captura ya fue usada en otra operación.' }, 409); }

    // Aparece en el panel como depósito Pendiente, con la captura para que la veas
    const urlImg = url.origin + '/api/saldo/imagen?t=' + token;
    await editarKv(env, 'solicitudes', (s) => {
      const sol = s && typeof s === 'object' ? s : { recargas: [], depositos: [] };
      if (!Array.isArray(sol.depositos)) sol.depositos = [];
      if (!Array.isArray(sol.recargas)) sol.recargas = [];
      let id = Date.now(); while (sol.depositos.some((x) => x.id === id)) id++;
      const ex = sol.depositos.find((x) => x.saldoOrden === o.id);
      if (ex) { ex.comprobante = urlImg; ex.revisionManual = true; return sol; }
      sol.depositos.push({ id, correo: o.correo, usuario: o.usuario || o.correo, monto: o.monto, moneda: 'saldo', telefonoTransfirio: o.tel, estado: 'Pendiente', comprobante: urlImg, saldoOrden: o.id, ...(manual ? { revisionManual: true } : {}) });
      return sol;
    });
    await marcarCambio(env);
    const banderas = [];
    if (chequeo.ocr === 'ok') banderas.push('lectura OK'); else if (chequeo.ocr) banderas.push('lectura: ' + chequeo.ocr);
    if (chequeo.horaBarra) banderas.push('hora en la captura ' + chequeo.horaBarra);
    if (manual) banderas.push('REVISIÓN MANUAL (no pasó la lectura automática)');
    await tgFoto(env, img, (reporte ? '🆘 Problema con un pago de saldo: el usuario envía su captura\n' : '📥 Nuevo pago de saldo\n') + (o.usuario || o.correo) + '\n' + o.monto + ' CUP · desde ' + o.tel + '\n' + banderas.join(' · ') + '\nEsperando el SMS (hasta 1 h)…');
    await saldoConciliar(env);
    const fin = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(o.id).first();
    return json({ resultado: fin.estado, orden: vistaOrdenSaldo(fin) });
  }

  // ===== Estado de una orden =====
  if (ruta === '/api/saldo/estado' && req.method === 'GET') {
    const o = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(url.searchParams.get('id') || '').first();
    if (!o) return json({ mensaje: 'No encontrada' }, 404);
    try { await saldoSyncPanel(env, o); } catch (e) {}
    if (o.estado === 'esperando' && Date.now() - (o.enviado || 0) > 20000) { try { await saldoConciliar(env); } catch (e) {} }
    const f = await env.DB.prepare('SELECT * FROM saldo_ordenes WHERE id = ?').bind(o.id).first();
    return json({ orden: vistaOrdenSaldo(f) });
  }

  // ===== Cancelar (solo antes de enviar la captura) =====
  if (ruta === '/api/saldo/cancelar' && req.method === 'POST') {
    const c = await leerJson(); if (!c) return json({ mensaje: 'JSON no válido' }, 400);
    await env.DB.prepare("UPDATE saldo_ordenes SET estado = 'cancelada', img_hash = NULL, orig_hash = NULL WHERE id = ? AND estado = 'creada'").bind(String(c.id || '')).run();
    return json({ resultado: 'cancelada' });
  }

  // ===== La captura (la usa el panel del CEO como <img>; el token no se puede adivinar) =====
  if (ruta === '/api/saldo/imagen' && req.method === 'GET') {
    const o = await env.DB.prepare('SELECT imagen FROM saldo_ordenes WHERE img_token = ?').bind(url.searchParams.get('t') || '').first();
    const dec = o && decodificarDataUrl(o.imagen);
    if (!dec) return new Response('No disponible', { status: 404, headers: CORS });
    return new Response(dec.bytes, { headers: { ...CORS, 'Content-Type': dec.tipo, 'Cache-Control': 'private, max-age=3600' } });
  }

  return json({ mensaje: 'Ruta no encontrada' }, 404);
}



// =====================================================================
//  VERIFICACIÓN DE CORREO  (código de 6 dígitos enviado por Gmail con Google Apps Script)
//   1) /api/email/codigo   -> genera el código, lo guarda (solo su huella) y lo manda por correo
//   2) /api/email/verificar -> comprueba el código; si es bueno, el correo queda "verificado" 60 min
//   3) PUT /api/state       -> solo acepta usuarios NUEVOS si su correo está verificado (se usa una sola vez)
//  Variables del Worker necesarias: APPS_SCRIPT_URL y APPS_SCRIPT_CLAVE
// =====================================================================
const EMAIL_VIGENCIA_MS = 10 * 60 * 1000;      // el código vale 10 minutos
const EMAIL_ESPERA_MS = 60 * 1000;             // mínimo 60 s entre envíos al mismo correo
const EMAIL_MAX_ENVIOS_HORA = 5;               // por correo
const EMAIL_MAX_IP_HORA = 15;                  // por IP
const EMAIL_MAX_INTENTOS = 5;                  // intentos de escribir el código
const EMAIL_VERIFICADO_MS = 60 * 60 * 1000;    // después de verificar, hay 60 min para terminar el registro

let emailTablaLista = false;
async function emailTabla(env) {
  if (emailTablaLista) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS email_codigos (correo TEXT PRIMARY KEY, hash TEXT, exp INTEGER, intentos INTEGER DEFAULT 0, enviado INTEGER, envios INTEGER DEFAULT 0, ventana INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS email_verificados (correo TEXT PRIMARY KEY, ts INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS email_ip (ip TEXT, ts INTEGER)'),
  ]);
  emailTablaLista = true;
}
async function emailLimpiar(env) {
  await emailTabla(env);
  const ahora = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM email_codigos WHERE exp < ?').bind(ahora - 3600000),
    env.DB.prepare('DELETE FROM email_verificados WHERE ts < ?').bind(ahora - 2 * 3600000),
    env.DB.prepare('DELETE FROM email_ip WHERE ts < ?').bind(ahora - 2 * 3600000),
  ]);
}
const emailNorm = (c) => String(c || '').toLowerCase().trim();
const emailValido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) && c.length <= 120;
async function emailHuella(env, correo, codigo) {
  return await sha256Hex(correo + '|' + codigo + '|' + String(env.ADMIN_PASSWORD || env.APPS_SCRIPT_CLAVE || 'lt'));
}
async function emailEnviar(env, correo, codigo) {
  if (!env.APPS_SCRIPT_URL || !env.APPS_SCRIPT_CLAVE) return { ok: false, motivo: 'no_configurado' };
  try {
    const r = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ clave: env.APPS_SCRIPT_CLAVE, to: correo, codigo }),
    });
    const t = await r.text();
    let j; try { j = JSON.parse(t); } catch (e) { return { ok: false, motivo: 'respuesta_no_valida: ' + r.status + ' ' + t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70) }; }
    return { ok: !!j.ok, motivo: j.error || '' };
  } catch (e) { return { ok: false, motivo: 'sin_conexion' }; }
}

async function rutaEmail(req, env, ruta) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  await emailTabla(env);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  const correo = emailNorm(c.correo);
  if (!emailValido(correo)) return json({ mensaje: 'Escribe un correo válido.' }, 400);
  const ahora = Date.now();

  if (ruta === '/api/email/codigo') {
    const usuarios = await leerKv(env, 'usuarios');
    if (Array.isArray(usuarios) && usuarios.some((u) => emailNorm(u && u.correo) === correo)) return json({ mensaje: 'Ya existe una cuenta con ese correo.' }, 409);

    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    const nIp = await env.DB.prepare('SELECT COUNT(*) AS n FROM email_ip WHERE ip = ? AND ts > ?').bind(ip, ahora - 3600000).first();
    if (nIp && nIp.n >= (esCuba(req) ? 300 : EMAIL_MAX_IP_HORA)) return json({ mensaje: 'Demasiados intentos desde tu conexión. Espera un rato.' }, 429);

    const fila = await env.DB.prepare('SELECT * FROM email_codigos WHERE correo = ?').bind(correo).first();
    let envios = 0, ventana = ahora;
    if (fila) {
      if (ahora - fila.enviado < EMAIL_ESPERA_MS) {
        const falta = Math.ceil((EMAIL_ESPERA_MS - (ahora - fila.enviado)) / 1000);
        return json({ mensaje: 'Espera ' + falta + ' s para pedir otro código.', espera: falta }, 429);
      }
      if (ahora - fila.ventana < 3600000) { envios = fila.envios; ventana = fila.ventana; }
      if (envios >= EMAIL_MAX_ENVIOS_HORA) return json({ mensaje: 'Ya pediste muchos códigos. Intenta de nuevo en una hora.' }, 429);
    }

    const codigo = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    const huella = await emailHuella(env, correo, codigo);
    await env.DB.prepare('INSERT OR REPLACE INTO email_codigos (correo, hash, exp, intentos, enviado, envios, ventana) VALUES (?, ?, ?, 0, ?, ?, ?)')
      .bind(correo, huella, ahora + EMAIL_VIGENCIA_MS, ahora, envios + 1, ventana).run();
    await env.DB.prepare('INSERT INTO email_ip (ip, ts) VALUES (?, ?)').bind(ip, ahora).run();

    const r = await emailEnviar(env, correo, codigo);
    if (!r.ok) {
      await env.DB.prepare('DELETE FROM email_codigos WHERE correo = ?').bind(correo).run();
      await env.DB.prepare('DELETE FROM email_ip WHERE ip = ? AND ts = ?').bind(ip, ahora).run(); // un envío fallido no cuenta para el límite
      if (r.motivo === 'no_configurado') return json({ mensaje: 'El envío de códigos aún no está configurado. Avisa a soporte.' }, 503);
      return json({ mensaje: 'No pudimos enviar el código ahora. Intenta en unos minutos.' + (r.motivo ? ' (' + String(r.motivo).slice(0, 80) + ')' : '') }, 502);
    }
    return json({ ok: true, espera: EMAIL_ESPERA_MS / 1000 });
  }

  if (ruta === '/api/email/verificar') {
    const codigo = String(c.codigo || '').replace(/\D/g, '');
    const fila = await env.DB.prepare('SELECT * FROM email_codigos WHERE correo = ?').bind(correo).first();
    if (!fila || fila.exp < ahora) return json({ mensaje: 'El código venció. Pide uno nuevo.' }, 410);
    if (fila.intentos >= EMAIL_MAX_INTENTOS) return json({ mensaje: 'Demasiados intentos. Pide un código nuevo.' }, 429);
    if (codigo.length !== 6 || (await emailHuella(env, correo, codigo)) !== fila.hash) {
      await env.DB.prepare('UPDATE email_codigos SET intentos = intentos + 1 WHERE correo = ?').bind(correo).run();
      const quedan = Math.max(0, EMAIL_MAX_INTENTOS - fila.intentos - 1);
      return json({ mensaje: quedan ? 'Código incorrecto. Te quedan ' + quedan + ' intentos.' : 'Código incorrecto. Pide un código nuevo.' }, 400);
    }
    await env.DB.batch([
      env.DB.prepare('DELETE FROM email_codigos WHERE correo = ?').bind(correo),
      env.DB.prepare('INSERT OR REPLACE INTO email_verificados (correo, ts) VALUES (?, ?)').bind(correo, ahora),
    ]);
    return json({ ok: true });
  }
  return json({ mensaje: 'Ruta no encontrada' }, 404);
}

// Deja pasar solo a los usuarios nuevos con correo verificado (cada verificación se gasta una vez)
async function emailFiltrarNuevos(env, usuariosNuevos, previo) {
  return usuariosNuevos; // registro SIN código de correo: se aceptan los usuarios nuevos directamente
  if (!Array.isArray(previo) || previo.length === 0) return usuariosNuevos; // base vacía: no se bloquea nada
  await emailTabla(env);
  const existentes = new Set(previo.map((u) => emailNorm(u && u.correo)));
  const vistos = new Set();
  const salida = [];
  for (const u of usuariosNuevos) {
    const k = emailNorm(u && u.correo);
    if (!k || vistos.has(k)) continue;
    vistos.add(k);
    if (existentes.has(k)) { salida.push(u); continue; }
    const r = await env.DB.prepare('DELETE FROM email_verificados WHERE correo = ? AND ts > ?').bind(k, Date.now() - EMAIL_VERIFICADO_MS).run();
    if (r.meta && r.meta.changes === 1) salida.push(u);   // correo verificado: entra
    // si no: se descarta (cuenta sin verificar)
  }
  return salida;
}

// =====================================================================
//  GATE: bloqueo de cuentas, bloqueo masivo por IP y modo mantenimiento
//  (se guarda aparte en la clave 'gate' y 'ips', así ninguna edición de la app los pisa)
// =====================================================================
let gateCache = { t: 0, v: null };
async function gateDatos(env) {
  if (gateCache.v && Date.now() - gateCache.t < 4000) return gateCache.v;
  const g = (await leerKv(env, 'gate')) || {};
  let mant = { on: false };
  try {
    const f = await env.DB.prepare("SELECT json_extract(v, '$.mantenimiento') AS m FROM kv WHERE k = 'config'").first();
    const m = f && f.m ? JSON.parse(f.m) : null;
    if (m && m.on) mant = { on: true, msg: String(m.msg || '').slice(0, 300) };
  } catch (e) { /* sin mantenimiento */ }
  const v = { u: Array.isArray(g.u) ? g.u : [], c: Array.isArray(g.c) ? g.c : [], ip: Array.isArray(g.ip) ? g.ip : [], mant };
  gateCache = { t: Date.now(), v };
  return v;
}
async function registrarIp(env, correo, ip) {
  const m = (await leerKv(env, 'ips')) || {};
  const lista = Array.isArray(m[correo]) ? m[correo] : [];
  if (lista[0] && lista[0].ip === ip) return;
  m[correo] = [{ ip, t: Date.now() }, ...lista.filter((x) => x.ip !== ip)].slice(0, 6);
  const claves = Object.keys(m);
  if (claves.length > 3000) delete m[claves[0]];
  await guardarKv(env, 'ips', m);
}
async function rutaGate(req, env, url) {
  const ip = req.headers.get('CF-Connecting-IP') || '';
  const esStaff = await tokenAdminValido(req, env).catch(() => false);
  if (url.pathname === '/api/gate' && req.method === 'GET') {
    const g = await gateDatos(env);
    const c = String(url.searchParams.get('c') || '').toLowerCase().trim().slice(0, 120);
    const n = String(url.searchParams.get('n') || '').toLowerCase().trim().slice(0, 60);
    const ipBloqueada = !esStaff && !esCuba(req) && !!ip && g.ip.some((x) => x.ip === ip);
    const bloqueado = !esStaff && c !== adminCorreo(env) && (c || n) ? (g.c.includes(c) || (!!n && g.u.includes(n))) : false;
    if (c && ip && !ipBloqueada) { try { await registrarIp(env, c, ip); } catch (e) {} }
    return json({ ipBloqueada, bloqueado, mant: g.mant });
  }
  if (url.pathname === '/api/gate/admin' && req.method === 'POST') {
    if (!esStaff && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
    let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
    const accion = String(c.accion || '');
    const valor = String(c.valor || '').toLowerCase().trim();
    const g = (await leerKv(env, 'gate')) || {};
    g.u = Array.isArray(g.u) ? g.u : []; g.c = Array.isArray(g.c) ? g.c : []; g.ip = Array.isArray(g.ip) ? g.ip : [];
    const guardar = async () => { await guardarKv(env, 'gate', g); gateCache = { t: 0, v: null }; };
    if (accion === 'listar') return json({ u: g.u, c: g.c, ip: g.ip });
    if (!valor) return json({ mensaje: 'Escribe un usuario o correo' }, 400);
    // Resuelve nombre y correo de la persona
    const lista = (await leerKv(env, 'usuarios')) || [];
    const us = Array.isArray(lista) ? lista.find((x) => valor.includes('@') ? String(x.correo || '').toLowerCase().trim() === valor : String(x.nombre || '').toLowerCase().trim() === valor) : null;
    const correo = us ? String(us.correo || '').toLowerCase().trim() : (valor.includes('@') ? valor : '');
    const nombre = us ? String(us.nombre || '').toLowerCase().trim() : (valor.includes('@') ? '' : valor);
    if (accion === 'desbloquear') {
      if (!valor.includes('@') && /^[0-9a-f.:]+$/.test(valor) && /[.:]/.test(valor) && !us) { g.ip = g.ip.filter((x) => x.ip !== valor); await guardar(); return json({ ok: true, mensaje: 'IP desbloqueada' }); }
      g.u = g.u.filter((x) => x !== nombre && x !== valor); g.c = g.c.filter((x) => x !== correo && x !== valor);
      g.ip = g.ip.filter((x) => x.de !== correo && x.de !== nombre && x.de !== valor);
      await guardar();
      return json({ ok: true, mensaje: 'Desbloqueado (cuenta e IPs)' });
    }
    if (accion === 'bloquear' || accion === 'masivo') {
      if (correo && correo === adminCorreo(env)) return json({ mensaje: 'No puedes bloquear la cuenta del administrador' }, 400);
      if (!correo && !nombre) return json({ mensaje: 'No encontré a ese usuario' }, 404);
      if (correo && !g.c.includes(correo)) g.c.push(correo);
      if (nombre && !g.u.includes(nombre)) g.u.push(nombre);
      let ips = 0, omitidas = 0;
      if (accion === 'masivo') {
        const m = (await leerKv(env, 'ips')) || {};
        const mias = ip;
        for (const r of (correo && Array.isArray(m[correo]) ? m[correo] : [])) {
          if (r.ip === mias) { omitidas++; continue; } // nunca te bloqueas a ti mismo
          if (!g.ip.some((x) => x.ip === r.ip)) { g.ip.push({ ip: r.ip, de: correo || nombre, t: Date.now() }); ips++; }
        }
      }
      await guardar();
      return json({ ok: true, ips, omitidas, mensaje: accion === 'masivo' ? (ips ? 'Cuenta bloqueada y ' + ips + ' IP bloqueada(s)' : 'Cuenta bloqueada. Aún no tiene IP registrada (se registra cuando abre la app)') : 'Cuenta bloqueada para siempre' });
    }
    return json({ mensaje: 'Acción no válida' }, 400);
  }
  return json({ mensaje: 'Ruta no encontrada' }, 404);
}

// =====================================================================
//  REVENDEDORES
//  Todo vive aparte, en la clave 'rev' (solo el Worker la edita, de forma atómica):
//   r[correo] = { on, n (nombre), desde, credito (ORO LT), recargado, extra{juego:id -> +precio}, tel, wu, ltu, lts, mov[] }
//   led[idRecarga] = { r, m, e:'c'|'d' }   (crédito cobrado / devuelto: nunca se cobra dos veces)
//   ord[idOrdenUSDT] = ts                  (órdenes de "agregar crédito")
// =====================================================================
const REV_MIN = 25;        // depósito mínimo de crédito (USDT)
const REV_POCO = 10;       // aviso de crédito bajo (ORO LT)
const REV_EXTRA_DEF = 0.2; // subida automática sobre tu precio
const rl = (x) => String(x || '').toLowerCase().trim();
const r2 = (n) => Math.round(Number(n) * 100) / 100;
async function revLeer(env) {
  const d = await leerKv(env, 'rev');
  return d && d.r ? { r: d.r, led: d.led || {}, ord: d.ord || {} } : { r: {}, led: {}, ord: {} };
}
function revBase(cfg, rec, ffid) {
  const clave = NOMBRE_A_CLAVE[rec.juego];
  if (!clave) return null;
  const pk = paquetesPedido(cfg, clave, ffid).find((p) => String(p.id) === String(rec.paqueteId));
  const v = pk ? Number(pk.precioUsdt) : NaN;
  return v > 0 ? v : null;
}
async function revAcreditarOrden(env, orden, lt, txid) {
  return await editarKv(env, 'rev', (doc) => {
    if (!doc || !doc.r || !doc.ord || !doc.ord[orden.id]) return null;
    const R = doc.r[rl(orden.correo)];
    if (!R || !R.on) return null;
    R.credito = r2((R.credito || 0) + lt);
    R.recargado = r2((R.recargado || 0) + lt);
    R.mov = [{ t: Date.now(), lt, txid: String(txid || '').slice(0, 70) }].concat(R.mov || []).slice(0, 30);
    delete doc.ord[orden.id];
    return doc;
  });
}
// Cobra el crédito de cada recarga nueva de los clientes de un revendedor y lo devuelve si la recarga se cancela
async function revProcesar(env) {
  const d0 = await leerKv(env, 'rev');
  if (!d0 || !d0.r || !Object.values(d0.r).some((x) => x && x.on)) return;
  const [sol, usuarios, cfg] = await Promise.all([leerKv(env, 'solicitudes'), leerKv(env, 'usuarios'), leerKv(env, 'config')]);
  const ffidDocR = await leerKv(env, 'ffid').catch(() => null);
  if (!sol || !Array.isArray(sol.recargas) || !Array.isArray(usuarios)) return;
  const porNombre = new Map(), nombres = {};
  for (const [correo, R] of Object.entries(d0.r)) {
    const u = usuarios.find((x) => rl(x.correo) === correo);
    if (u) { nombres[correo] = rl(u.nombre); if (R.on) porNombre.set(rl(u.nombre), correo); }
  }
  const cliente = new Map();
  for (const u of usuarios) { const p = rl(u.referidoPor); if (p && porNombre.has(p)) cliente.set(rl(u.correo), porNombre.get(p)); }
  const tareas = [];
  for (const rec of sol.recargas) { const rv = cliente.get(rl(rec.correo)); if (rv) tareas.push({ rec, rv }); }
  await editarKv(env, 'rev', (doc) => {
    if (!doc || !doc.r) return null;
    doc.led = doc.led || {};
    let cambio = false;
    for (const [c, n] of Object.entries(nombres)) if (doc.r[c] && doc.r[c].n !== n) { doc.r[c].n = n; cambio = true; }
    for (const { rec, rv } of tareas) {
      const R = doc.r[rv];
      if (!R || !R.on) continue;
      const id = String(rec.id), L = doc.led[id];
      if (!L) {
        if (rec.estado === 'Cancelado' || Number(rec.id) < (R.desde || 0)) continue;
        const m = revBase(cfg, rec, ffidDocR);
        if (!(m > 0)) continue;
        R.credito = r2((R.credito || 0) - m);
        doc.led[id] = { r: rv, m, e: 'c' };
        cambio = true;
      } else if (L.e === 'c' && rec.estado === 'Cancelado') {
        const R2 = doc.r[L.r];
        if (R2) R2.credito = r2((R2.credito || 0) + L.m);
        L.e = 'd'; cambio = true;
      }
    }
    const ids = Object.keys(doc.led);
    if (ids.length > 4000) { ids.sort((a, b) => Number(a) - Number(b)); for (const k of ids.slice(0, ids.length - 3000)) delete doc.led[k]; cambio = true; }
    return cambio ? doc : null;
  });
}
function revVistaPublica(R, pr) {
  const hace = Date.now() - 24 * 3600 * 1000;
  // el precio del ORO LT del revendedor nunca queda por debajo del tuyo, aunque tú lo subas después
  const ltuEf = pr ? Math.max(Number(R.ltu) || 0, pr.usdt) : (R.ltu || 0), ltsEf = pr ? Math.max(Number(R.lts) || 0, pr.saldo) : (R.lts || 0);
  return { activo: true, credito: R.credito || 0, extra: R.extra || {}, tel: R.tel || '', wu: R.wu || '', ltu: ltuEf, lts: ltsEf, avisos: (R.avisos || []).filter((a) => a.id > hace).slice(0, 5) };
}
const revAviso = (R, m) => { R.avisos = [{ id: Date.now(), m: String(m).slice(0, 220) }].concat(R.avisos || []).slice(0, 20); };
// =====================================================================
//  ROBLOX: TARJETAS DE REGALO (Central One /v1/products). El código se entrega en la web.
//  Catálogo propio (regiones y precios en ORO LT); el CEO puede cambiar precio, agotar u ocultar.
// =====================================================================
const RBX_REGIONES = [
  { id: 'GLOBAL', nombre: 'Global', bandera: '🌍', estado: 'activo' },
  { id: 'US', nombre: 'Estados Unidos', bandera: '🇺🇸', estado: 'activo' },
  { id: 'SA', nombre: 'Arabia Saudita', bandera: '🇸🇦', estado: 'activo' },
  { id: 'AE', nombre: 'Emiratos Árabes Unidos', bandera: '🇦🇪', estado: 'activo' },
  { id: 'EU', nombre: 'Europa', bandera: '🇪🇺', estado: 'proximamente' },
  { id: 'MY', nombre: 'Malasia', bandera: '🇲🇾', estado: 'proximamente' },
  { id: 'ID', nombre: 'Indonesia', bandera: '🇮🇩', estado: 'proximamente' },
  // Google Play (se muestran solo en su propia pantalla: /api/rbx/catalogo?m=google)
  { id: 'GP_US', nombre: 'Estados Unidos', bandera: '🇺🇸', estado: 'activo', m: 'google' },
  { id: 'GP_EU', nombre: 'Europa', bandera: '🇪🇺', estado: 'proximamente', m: 'google' },
  { id: 'GP_UK', nombre: 'Reino Unido', bandera: '🇬🇧', estado: 'proximamente', m: 'google' },
  { id: 'GP_MX', nombre: 'México', bandera: '🇲🇽', estado: 'proximamente', m: 'google' },
  { id: 'GP_BR', nombre: 'Brasil', bandera: '🇧🇷', estado: 'proximamente', m: 'google' },
  { id: 'GP_CA', nombre: 'Canadá', bandera: '🇨🇦', estado: 'proximamente', m: 'google' },
];
// r = región, n = nombre visible, pid = número de producto en Central One, tit = título exacto en Central One (se comprueba antes de comprar), lt = precio en ORO LT
const RBX_ITEMS = [
  { r: 'GLOBAL', n: '50 Robux', lt: 1.44 },
  { r: 'GLOBAL', n: '100 Robux', lt: 2.11 },
  { r: 'GLOBAL', n: '200 Robux', lt: 3.12 },
  { r: 'GLOBAL', n: '500 Robux', lt: 5.85 },
  { r: 'GLOBAL', n: '1000 Robux', lt: 10.85 },
  { r: 'GLOBAL', n: '4500 Robux', lt: 50.5 },
  { r: 'US', n: '10 USD', lt: 10.67 },
  { r: 'US', n: '15 USD', lt: 16.66 },
  { r: 'US', n: '20 USD', lt: 19.91 },
  { r: 'US', n: '25 USD', lt: 25.6 },
  { r: 'US', n: '30 USD', lt: 30 },
  { r: 'US', n: '40 USD', lt: 40 },
  { r: 'SA', n: '20 SAR', lt: 5.1 },
  { r: 'SA', n: '50 SAR', lt: 13.55 },
  { r: 'SA', n: '100 SAR', lt: 26.55 },
  { r: 'SA', n: '200 SAR', lt: 53.55 },
  { r: 'SA', n: '500 SAR', lt: 134.88 },
  { r: 'AE', n: '30 USD', lt: 10 },
  { r: 'AE', n: '40 USD', lt: 15 },
  { r: 'AE', n: '50 USD', lt: 20 },
  { r: 'AE', n: '150 AED', lt: 45 },
  { r: 'AE', n: '200 AED', lt: 55.55 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$5', lt: 3.72 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$10', lt: 8 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$15', lt: 12 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$25', lt: 19 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$50', lt: 53 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$75', lt: 76 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$100', lt: 101 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$150', lt: 160 },
  { r: 'GP_US', rr: 'US', m: 'google', n: '$200', lt: 220 },
].map((i) => ({ ...i, k: i.r + ':' + i.n }));
const rbxNorm = (t) => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();

let rbxTablaLista = false;
async function rbxTabla(env) {
  if (rbxTablaLista) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS rbx_ordenes (id TEXT PRIMARY KEY, correo TEXT, k TEXT, region TEXT, nombre TEXT, pid INTEGER, precio REAL, costo REAL, estado TEXT, g2_order_id INTEGER, poll_url TEXT, codigos TEXT, mensaje TEXT, idem TEXT, reemb INTEGER DEFAULT 0, creado INTEGER, actualizado INTEGER)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS rbx_correo ON rbx_ordenes (correo)').run();
  rbxTablaLista = true;
}

// Productos del proveedor por paquete (k -> id, título, costo, stock). stock 0 = agotado; -1 = hay.
// Se emparejan con el catálogo de Central One por región y valor (puedes forzar uno con el documento 'rbx_mapa' { "GLOBAL:50 Robux": "<product_id>" }).
const RBX_REG_RE = { GLOBAL: /global/i, US: /\bUS\b|USA|united\s*states|estados\s*unidos/, SA: /\bSA\b|KSA|saudi|arabia/i, AE: /\bAE\b|UAE|emirat/i, EU: /\bEU\b|europe/i, MY: /\bMY\b|malay/i, ID: /indonesia/i };
function rbxEmparejar(item, todos, mapa) {
  const forzado = mapa && mapa[item.k];
  if (forzado) { const f = todos.find((p) => p.id === forzado && coActivo(p)); return f || null; }
  const num = String(item.n).replace(/(\d)[.,](\d{3})/g, '$1$2').match(/\d+/);
  if (!num) return null;
  const re = new RegExp('(^|[^0-9.,])' + num[0] + '([^0-9]|$)');
  const unidad = (String(item.n).match(/[A-Za-z]+/) || [''])[0];
  const cand = todos.filter((p) => {
    if (!coActivo(p) || !(Number(p.pr) > 0)) return false;
    const txt = (p.dn + ' ' + p.fn).replace(/(\d)[.,](\d{3})/g, '$1$2');
    if (!(item.m === 'google' ? /google\s*play/i : /roblox/i).test(txt)) return false;
    if (!re.test(p.dn.replace(/(\d)[.,](\d{3})/g, '$1$2'))) return false;
    if (!new RegExp(unidad, 'i').test(txt)) return false;
    const reg = p.rg + ' ' + p.mk + ' ' + p.dn;
    const rk = item.rr || item.r;
    if (rk === 'GLOBAL') return /global/i.test(reg) || !Object.keys(RBX_REG_RE).filter((x) => x !== 'GLOBAL').some((x) => RBX_REG_RE[x].test(reg));
    return RBX_REG_RE[rk] ? RBX_REG_RE[rk].test(reg) : false;
  });
  return cand.length ? cand.slice().sort((a, b) => (b.is ? 1 : 0) - (a.is ? 1 : 0) || Number(a.pr) - Number(b.pr))[0] : null;
}
let rbxCache = { t: 0, m: null };
async function rbxProductos(env, fresco) {
  if (!fresco && rbxCache.m && Date.now() - rbxCache.t < 60000) return rbxCache.m;
  try {
    const todos = await coItems(env, !!fresco);
    const mapa = (await leerKv(env, 'rbx_mapa').catch(() => null)) || {};
    const m = new Map();
    for (const it of RBX_ITEMS) {
      const p = rbxEmparejar(it, todos, mapa);
      if (p) m.set(it.k, { id: p.id, title: p.dn, precio: Number(p.pr), stock: p.is ? -1 : 0, region: p.rg + '/' + p.mk });
    }
    rbxCache = { t: Date.now(), m };
    return m;
  } catch (e) { /* se usa el último conocido */ }
  return rbxCache.m;
}
function rbxItemInfo(item, prod) {
  const pr = prod ? prod.get(item.k) : null;
  const tituloOk = !!pr;
  const sinStock = !!prod && (!pr || pr.stock === 0);
  return { pr, tituloOk, sinStock };
}
async function rbxVista(env, prod, marca) {
  const cfg = (await leerKv(env, 'rbx')) || {};
  const ESTADOS = ['activo', 'agotado', 'proximamente'];
  return RBX_REGIONES.filter((R) => marca === 'todas' || (R.m || 'roblox') === (marca || 'roblox')).map((R) => {
    const rv = cfg.reg && cfg.reg[R.id] && ESTADOS.includes(cfg.reg[R.id].estado) ? cfg.reg[R.id].estado : R.estado;
    const items = [];
    for (const i of RBX_ITEMS.filter((x) => x.r === R.id)) {
      const o = (cfg.pk && cfg.pk[i.k]) || {};
      if (o.estado === 'oculto') continue;
      const precio = Number(o.precio) > 0 ? Math.round(Number(o.precio) * 100) / 100 : i.lt;
      const info = rbxItemInfo(i, prod);
      items.push({ k: i.k, nombre: o.nombre ? String(o.nombre).slice(0, 40) : i.n, precio, estado: (o.estado === 'agotado' || info.sinStock) ? 'agotado' : 'activo', imagen: o.imagen ? String(o.imagen) : '' });
    }
    return { id: R.id, nombre: R.nombre, bandera: R.bandera, estado: rv, items };
  });
}
function rbxPublica(o) {
  let cod = []; try { cod = JSON.parse(o.codigos || '[]'); } catch (e) { cod = []; }
  return { id: o.id, nombre: o.nombre, region: o.region, precio: o.precio, estado: o.estado, codigos: cod, mensaje: o.mensaje || '', creado: o.creado };
}

async function rbxDevolver(env, o) {
  // una sola vez por orden; si falla la devolución se reintenta en el cron
  const g = await env.DB.prepare("UPDATE rbx_ordenes SET reemb = 1, actualizado = ? WHERE id = ? AND reemb = 0").bind(Date.now(), o.id).run();
  if (!g.meta || g.meta.changes !== 1) return false;
  const correo = rl(o.correo), monto = Number(o.precio) || 0;
  const ok = await editarKv(env, 'usuarios', (lista) => {
    if (!Array.isArray(lista)) return null;
    const u = lista.find((x) => rl(x.correo) === correo);
    if (!u) return null;
    const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
    u.balanceUSDT = parseFloat((antes + monto).toFixed(2)); u.balance = u.balanceUSDT;
    return lista;
  });
  if (!ok) { await env.DB.prepare('UPDATE rbx_ordenes SET reemb = 0 WHERE id = ?').bind(o.id).run(); return false; }
  try { await marcarCambio(env); } catch (e) {}
  return true;
}
async function rbxFallar(env, o, mensaje) {
  await env.DB.prepare("UPDATE rbx_ordenes SET estado = 'fallida', mensaje = ?, actualizado = ? WHERE id = ? AND estado IN ('creando','enviada')").bind(String(mensaje || '').slice(0, 200), Date.now(), o.id).run();
  await rbxDevolver(env, o);
}
function rbxCodigos(d) {
  const out = [];
  const rec = (x, dentro) => {
    if (x == null || out.length >= 20) return;
    if (Array.isArray(x)) { for (const y of x) { if (typeof y === 'string' || typeof y === 'number') { if (dentro) { const t = String(y).trim(); if (t) out.push(t); } } else rec(y, dentro); } return; }
    if (typeof x === 'object') { for (const k of Object.keys(x)) rec(x[k], dentro || k === 'codes'); }
  };
  rec(d, false);
  return out.slice(0, 20);
}
// Envía la compra al proveedor (con la misma llave de idempotencia, nunca cobra dos veces)
async function rbxEnviar(env, o) {
  let r;
  try {
    r = await co(env, '/orders', { method: 'POST', headers: { 'Idempotency-Key': 'lt-' + String(o.idem).replace(/[^A-Za-z0-9_.-]/g, '') }, body: { items: [{ catalog_item_id: o.pid, quantity: 1, expected_unit_price: Number(Number(o.precio).toFixed(4)) }], note: 'lt-' + o.id }, timeout: 25000 });
  } catch (e) { return 'incierta'; }
  if (r.status >= 200 && r.status < 300) {
    const x = coLeerOrden(r.data);
    if (CO_MAL.test(x.status)) { await rbxFallar(env, o, 'No se pudo completar la compra. Se te devolvió el ORO LT.'); return 'fallida'; }
    await env.DB.prepare("UPDATE rbx_ordenes SET estado = 'enviada', g2_order_id = ?, actualizado = ? WHERE id = ? AND estado = 'creando'").bind(x.id, Date.now(), o.id).run();
    if (CO_OK.test(x.status)) { const o2 = await env.DB.prepare('SELECT * FROM rbx_ordenes WHERE id = ?').bind(o.id).first(); await rbxSeguir(env, o2); const o3 = await env.DB.prepare('SELECT estado FROM rbx_ordenes WHERE id = ?').bind(o.id).first(); return o3 && o3.estado === 'completada' ? 'completada' : 'enviada'; }
    return 'enviada';
  }
  if (r.status === 0 || r.status === 429 || r.status >= 500) return 'incierta';
  const e = coError(r);
  if (e.code === 'insufficient_stock' || e.code === 'price_changed') { try { rbxCache = { t: 0, m: null }; } catch (x) {} }
  await rbxFallar(env, o, e.code === 'insufficient_balance' ? 'Agotado por ahora. Se te devolvió el ORO LT.' : 'No se pudo completar la compra. Se te devolvió el ORO LT.');
  try { console.log('rbx fallo', o.id, r.status, r.texto); } catch (x) {}
  return 'fallida';
}
async function rbxSeguir(env, o) {
  if (!o.g2_order_id) return;
  let r;
  try { r = await co(env, '/orders/' + encodeURIComponent(o.g2_order_id), { timeout: 7000 }); } catch (e) { return; }
  if (r.status !== 200) return;
  const x = coLeerOrden(r.data);
  if (CO_MAL.test(x.status)) { await rbxFallar(env, o, 'El proveedor no pudo entregar el código. Se te devolvió el ORO LT.'); return; }
  if (CO_OK.test(x.status)) {
    let c;
    try { c = await co(env, '/orders/' + encodeURIComponent(o.g2_order_id) + '/codes', { timeout: 7000 }); } catch (e) { return; }
    const cods = c.status === 200 ? rbxCodigos(c.data) : [];
    if (cods.length) await env.DB.prepare("UPDATE rbx_ordenes SET estado = 'completada', codigos = ?, actualizado = ? WHERE id = ? AND estado = 'enviada'").bind(JSON.stringify(cods), Date.now(), o.id).run();
  }
}
async function rbxCron(env) {
  await rbxTabla(env);
  const ahora = Date.now();
  const creando = await env.DB.prepare("SELECT * FROM rbx_ordenes WHERE estado = 'creando' AND creado < ? LIMIT 10").bind(ahora - 45000).all();
  for (const o of (creando.results || [])) {
    if (ahora - o.creado > 25 * 60 * 1000) await rbxFallar(env, o, 'No se pudo completar la compra. Se te devolvió el ORO LT.');
    else await rbxEnviar(env, o);
  }
  const env_ = await env.DB.prepare("SELECT * FROM rbx_ordenes WHERE estado = 'enviada' LIMIT 15").all();
  for (const o of (env_.results || [])) await rbxSeguir(env, o);
  const sinDev = await env.DB.prepare("SELECT * FROM rbx_ordenes WHERE estado = 'fallida' AND reemb = 0 LIMIT 10").all();
  for (const o of (sinDev.results || [])) await rbxDevolver(env, o);
}

// ---------- Free Fire INDONESIA (catálogo propio; precios en ORO LT editables desde el panel CEO) ----------
const FFID_ITEMS = [
  { id: 201, n: 140, p: 1.52 }, { id: 202, n: 355, p: 3.1 }, { id: 203, n: 720, p: 6.5 }, { id: 204, n: 1450, p: 11.5 },
  { id: 205, n: 2180, p: 16.7 }, { id: 206, n: 7290, p: 55.2 }, { id: 207, n: 36500, p: 270 },
];
function ffidPkgs(doc, saldoRate) {
  const P = (doc && doc.p) || {}, E = (doc && doc.e) || {}, IM = (doc && doc.i) || {};
  return FFID_ITEMS.map((it) => {
    const precio = Number(P[it.id]) > 0 ? Number(P[it.id]) : it.p;
    const est = E[it.id] === 'oculto' ? 'oculto' : E[it.id] === 'agotado' ? 'agotado' : 'activo';
    return { id: it.id, nombre: it.n + ' Diamantes', diamantesNum: it.n, precioUsdt: r2(precio), precioSaldo: saldoRate ? Math.round(precio * saldoRate) : Math.round(precio * 325), textoDetalle: String(it.n), unidad: 'Diamantes', imagen: IM[it.id] ? String(IM[it.id]) : '', region: 'ID', extra: false, agotado: est === 'agotado', estado: est };
  });
}
async function ffidCodigo(env) {
  const forzado = env.CO_FAMILIA_FFID;
  if (forzado) return String(forzado).split(',')[0].trim() + '#ID';
  const fam = await coCodigo(env, 'freefire');
  if (!fam) return null;
  const items = await coItems(env, false);
  return items.some((p) => p.fid === fam.split('#')[0] && coActivo(p) && coEsID(p)) ? fam.split('#')[0] + '#ID' : null;
}
async function rutaFfid(req, env, url) {
  const ruta = url.pathname;
  const doc = (await leerKv(env, 'ffid')) || {};
  const lt = await preciosLT(env);
  if (ruta === '/api/ffid/catalogo' && req.method === 'GET') {
    return json({ items: ffidPkgs(doc, lt.saldo).filter((x) => x.estado !== 'oculto') });
  }
  if (ruta === '/api/ffid/diag' && req.method === 'GET') {
    const juegos = (await coItems(env, false)).filter((x) => PATRON_JUEGO.freefire.test(x.fn + ' ' + x.dn)).map((x) => ({ familia: x.fid, nombre: x.dn, region: x.rg, mercado: x.mk }));
    const code = await ffidCodigo(env);
    let cat = null; if (code) { try { cat = (await coCatalogo(env, code, true)).map((c) => ({ name: c.name, costo: c.amount })); } catch (e) { cat = 'error'; } }
    return json({ productos_free_fire: juegos, codigo_indonesia: code, catalogo: cat });
  }
  if (ruta !== '/api/ffid/admin' || req.method !== 'POST') return json({ mensaje: 'No encontrado' }, 404);
  if (!(await tokenAdminValido(req, env)) && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  const accion = String(c.accion || '');
  let cat = null, code = null;
  try { code = await ffidCodigo(env); if (code) cat = await coCatalogo(env, code, false); } catch (e) { cat = null; }
  const costoDe = (pk) => { const e = cat ? emparejar(env, 'freefire', pk, cat) : null; return e ? e.amount : null; };
  if (accion === 'ver') {
    return json({ codigo: code, sinProveedor: !cat, items: ffidPkgs(doc, lt.saldo).map((x) => Object.assign({}, x, { costo: costoDe(x) })) });
  }
  if (accion === 'item') {
    const it = FFID_ITEMS.find((x) => String(x.id) === String(c.id));
    if (!it) return json({ mensaje: 'Paquete no existe' }, 400);
    const pk = ffidPkgs(doc, lt.saldo).find((x) => x.id === it.id);
    if (c.precio !== undefined && c.precio !== null && c.precio !== '') {
      const v = Number(c.precio);
      if (!(v > 0) || v > 100000) return json({ mensaje: 'Precio no válido' }, 400);
      const costo = costoDe(pk);
      if (costo != null && v < costo) return json({ mensaje: 'Ese precio (' + v + ') es menor al costo del proveedor (' + costo + ')' }, 400);
    }
    if (c.estado !== undefined && !['activo', 'agotado', 'oculto'].includes(String(c.estado))) return json({ mensaje: 'Estado no válido' }, 400);
    const img = c.imagen === undefined ? null : String(c.imagen || '');
    if (img !== null && img !== '' && (!/^(https?:\/\/|data:image\/)/i.test(img) || img.length > 400000)) return json({ mensaje: 'Imagen no válida' }, 400);
    await editarKv(env, 'ffid', (d) => {
      d = d && typeof d === 'object' ? d : {}; d.p = d.p || {}; d.e = d.e || {}; d.i = d.i || {};
      if (img !== null) { if (img) d.i[it.id] = img; else delete d.i[it.id]; }
      if (c.precio !== undefined && c.precio !== null && c.precio !== '') d.p[it.id] = r2(Number(c.precio));
      if (c.estado !== undefined) { if (c.estado === 'activo') delete d.e[it.id]; else d.e[it.id] = c.estado; }
      return d;
    });
    try { await marcarCambio(env); } catch (e) { /* sin sync */ }
    return json({ ok: true, mensaje: 'Guardado' });
  }
  return json({ mensaje: 'Acción no válida' }, 400);
}

async function rutaRbx(req, env, url) {
  const ruta = url.pathname;
  await rbxTabla(env);
  if (ruta === '/api/rbx/catalogo' && req.method === 'GET') {
    const prod = await rbxProductos(env, false);
    return json({ regiones: await rbxVista(env, prod, url.searchParams.get('m') === 'google' ? 'google' : 'roblox') });
  }
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }

  if (ruta === '/api/rbx/comprar') {
    const cl = await chatAuth(env, c, false);
    if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
    const g = await gateDatos(env);
    if (g.mant && g.mant.on && cl.correo !== adminCorreo(env)) return json({ mensaje: 'La tienda está en mantenimiento' }, 503);
    if (g.c.includes(cl.correo) || g.u.includes(rl(cl.nombre))) return json({ mensaje: 'Cuenta bloqueada' }, 403);
    const item = RBX_ITEMS.find((i) => i.k === String(c.k || ''));
    if (!item) return json({ mensaje: 'Paquete no válido' }, 400);

    // doble toque: si ya hay una compra igual de este usuario en los últimos 10 s, se devuelve esa
    const dup = await env.DB.prepare("SELECT * FROM rbx_ordenes WHERE correo = ? AND k = ? AND creado > ? AND estado != 'fallida' ORDER BY creado DESC LIMIT 1").bind(cl.correo, item.k, Date.now() - 10000).first();
    if (dup) return json({ ok: true, orden: rbxPublica(dup) });

    const prod = await rbxProductos(env, true);
    if (!prod) return json({ mensaje: 'No se pudo consultar el stock. Intenta de nuevo en unos segundos.' }, 503);
    const regs = await rbxVista(env, prod, 'todas');
    const R = regs.find((x) => x.id === item.r), it = R && R.items.find((x) => x.k === item.k);
    if (!R || R.estado === 'proximamente') return json({ mensaje: 'Esta región llega pronto' }, 409);
    if (R.estado === 'agotado' || !it || it.estado === 'agotado') return json({ mensaje: 'Agotado por ahora' }, 409);
    const info = rbxItemInfo(item, prod);
    const precio = it.precio, costo = info.pr ? info.pr.precio : NaN;
    if (!(costo > 0) || !(precio >= costo)) return json({ mensaje: 'No disponible por ahora' }, 409);

    const id = 'RB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    const idem = crypto.randomUUID();
    let sinSaldo = false;
    const ok = await editarKv(env, 'usuarios', (lista) => {
      sinSaldo = false;
      if (!Array.isArray(lista)) return null;
      const u = lista.find((x) => rl(x.correo) === cl.correo);
      if (!u) return null;
      const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
      if (antes + 1e-9 < precio) { sinSaldo = true; return null; }
      u.balanceUSDT = parseFloat((antes - precio).toFixed(2)); u.balance = u.balanceUSDT;
      return lista;
    });
    if (!ok) return json({ mensaje: sinSaldo ? 'No tienes suficiente ORO LT' : 'No se pudo procesar. Intenta de nuevo.' }, sinSaldo ? 402 : 500);
    const ahora = Date.now();
    await env.DB.prepare("INSERT INTO rbx_ordenes (id, correo, k, region, nombre, pid, precio, costo, estado, idem, reemb, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'creando', ?, 0, ?, ?)")
      .bind(id, cl.correo, item.k, item.r, R.nombre + ' · ' + it.nombre, info.pr.id, precio, costo, idem, ahora, ahora).run();
    try { await marcarCambio(env); } catch (e) {}
    let o = await env.DB.prepare('SELECT * FROM rbx_ordenes WHERE id = ?').bind(id).first();
    let res = await rbxEnviar(env, o);
    if (res === 'incierta') res = await rbxEnviar(env, o); // un reintento inmediato con la misma llave
    o = await env.DB.prepare('SELECT * FROM rbx_ordenes WHERE id = ?').bind(id).first();
    if (o.estado === 'fallida') return json({ ok: false, mensaje: o.mensaje || 'No se pudo completar la compra. Se te devolvió el ORO LT.', orden: rbxPublica(o) });
    return json({ ok: true, orden: rbxPublica(o) });
  }

  if (ruta === '/api/rbx/mis') {
    const cl = await chatAuth(env, c, false);
    if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
    const pend = await env.DB.prepare("SELECT * FROM rbx_ordenes WHERE correo = ? AND estado = 'enviada' LIMIT 3").bind(cl.correo).all();
    for (const o of (pend.results || [])) await rbxSeguir(env, o);
    const f = await env.DB.prepare('SELECT * FROM rbx_ordenes WHERE correo = ? ORDER BY creado DESC LIMIT 30').bind(cl.correo).all();
    return json({ ordenes: (f.results || []).map(rbxPublica) });
  }

  if (ruta === '/api/rbx/admin') {
    if (!(await tokenAdminValido(req, env)) && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
    const accion = String(c.accion || '');
    if (accion === 'ver') {
      const prod = await rbxProductos(env, true);
      const cfg = (await leerKv(env, 'rbx')) || {};
      return json({
        sinProveedor: !prod,
        regiones: RBX_REGIONES.map((R) => ({
          id: R.id, nombre: R.nombre, bandera: R.bandera,
          estado: cfg.reg && cfg.reg[R.id] && cfg.reg[R.id].estado ? cfg.reg[R.id].estado : R.estado,
          items: RBX_ITEMS.filter((x) => x.r === R.id).map((i) => {
            const o = (cfg.pk && cfg.pk[i.k]) || {}, info = rbxItemInfo(i, prod);
            return { k: i.k, nombre: o.nombre || i.n, precio: Number(o.precio) > 0 ? Number(o.precio) : i.lt, estado: o.estado || 'activo', imagen: o.imagen || '', costo: info.pr ? info.pr.precio : null, stock: info.pr ? info.pr.stock : null, tituloOk: info.tituloOk };
          }),
        })),
      });
    }
    if (accion === 'region') {
      const id = String(c.id || ''), est = String(c.estado || '');
      if (!RBX_REGIONES.some((x) => x.id === id) || !['activo', 'agotado', 'proximamente'].includes(est)) return json({ mensaje: 'Datos no válidos' }, 400);
      const ok = await editarKv(env, 'rbx', (d) => { const dd = d && typeof d === 'object' ? d : {}; dd.reg = dd.reg || {}; dd.reg[id] = { estado: est }; return dd; });
      return json({ ok, mensaje: ok ? 'Guardado' : 'No se pudo guardar' });
    }
    if (accion === 'item') {
      const k = String(c.k || '');
      if (!RBX_ITEMS.some((x) => x.k === k)) return json({ mensaje: 'Paquete no válido' }, 400);
      const precio = c.precio === undefined || c.precio === null || c.precio === '' ? null : r2(c.precio);
      if (precio !== null && (!(precio > 0) || precio > 100000)) return json({ mensaje: 'Precio no válido' }, 400);
      const est = c.estado === undefined ? null : String(c.estado);
      if (est !== null && !['activo', 'agotado', 'oculto'].includes(est)) return json({ mensaje: 'Estado no válido' }, 400);
      const nombre = c.nombre === undefined ? null : String(c.nombre).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
      const img = c.imagen === undefined ? null : String(c.imagen || '');
      if (img !== null && img !== '' && (!/^(https?:\/\/|data:image\/)/i.test(img) || img.length > 400000)) return json({ mensaje: 'Imagen no válida' }, 400);
      const ok = await editarKv(env, 'rbx', (d) => {
        const dd = d && typeof d === 'object' ? d : {}; dd.pk = dd.pk || {}; const o = dd.pk[k] || {};
        if (precio !== null) o.precio = precio;
        if (est !== null) o.estado = est;
        if (nombre !== null) { if (nombre) o.nombre = nombre; else delete o.nombre; }
        if (img !== null) { if (img) o.imagen = img; else delete o.imagen; }
        dd.pk[k] = o; return dd;
      });
      return json({ ok, mensaje: ok ? 'Guardado' : 'No se pudo guardar' });
    }
    if (accion === 'ordenes') {
      const f = await env.DB.prepare('SELECT id, correo, nombre, precio, costo, estado, mensaje, creado FROM rbx_ordenes ORDER BY creado DESC LIMIT 60').all();
      return json({ ordenes: f.results || [] });
    }
    return json({ mensaje: 'Acción no válida' }, 400);
  }
  return json({ mensaje: 'No encontrado' }, 404);
}

async function rutaRev(req, env, url) {
  const ruta = url.pathname;
  if (ruta === '/api/rev/info' && req.method === 'GET') {
    const n = rl(url.searchParams.get('r'));
    const d = await leerKv(env, 'rev');
    const R = n && d && d.r ? Object.values(d.r).find((x) => x && x.on && x.n === n) : null;
    return json(R ? revVistaPublica(R, await preciosLT(env)) : { activo: false });
  }
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  if (ruta === '/api/rev/admin') {
    if (!(await tokenAdminValido(req, env)) && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
    const accion = String(c.accion || '');
    const d = await revLeer(env);
    if (accion === 'listar') return json({ lista: Object.entries(d.r).map(([correo, R]) => ({ correo, nombre: R.n || '', on: !!R.on, credito: R.credito || 0, recargado: R.recargado || 0 })) });
    const correo = rl(c.correo);
    const usuarios = (await leerKv(env, 'usuarios')) || [];
    const u = Array.isArray(usuarios) ? usuarios.find((x) => rl(x.correo) === correo) : null;
    if (!u) return json({ mensaje: 'No encontré a ese usuario por correo' }, 404);
    if (accion === 'agregar') {
      const guardado = await editarKv(env, 'rev', (doc) => {
        const dd = doc && doc.r ? doc : { r: {}, led: {}, ord: {} };
        const R = dd.r[correo] || { credito: 0, recargado: 0, extra: {}, mov: [] };
        R.on = true; R.n = rl(u.nombre); R.desde = Date.now();
        dd.r[correo] = R;
        return dd;
      });
      if (guardado) {
        try {
          const refN = rl(u.referidoPor);
          const X = refN ? usuarios.find((x) => rl(x.nombre) === refN) : null;
          const cfgM = await misCfg(env);
          if (X && cfgM.on && cfgM.m.rev !== false && !cfgM.pend.some((p) => p.r === correo) && !cfgM.ap.some((p) => p.r === correo)) {
            await editarKv(env, 'mis', (d) => { const dd = d && typeof d === 'object' ? d : {}; dd.pend = Array.isArray(dd.pend) ? dd.pend : []; dd.pend.push({ u: rl(X.correo), un: X.nombre, r: correo, rn: u.nombre, ts: Date.now() }); return dd; });
            try { await tgTexto(env, '🎯 Misión revendedores: ' + u.nombre + ' (invitado de ' + X.nombre + ') quedó como revendedor. Apruébalo en Panel CEO → Misiones.'); } catch (e) {}
          }
        } catch (e) { /* la misión nunca debe romper la acción de revendedor */ }
      }
      return json(guardado ? { ok: true, mensaje: 'Ahora es revendedor' } : { mensaje: 'No se pudo guardar, intenta otra vez' }, guardado ? 200 : 500);
    }
    if (accion === 'quitar') {
      const ok = await editarKv(env, 'rev', (doc) => { if (!doc || !doc.r || !doc.r[correo]) return null; doc.r[correo].on = false; return doc; });
      return json({ ok: true, mensaje: ok ? 'Revendedor quitado' : 'No era revendedor' });
    }
    if (accion === 'credito') {
      const m = r2(c.monto);
      if (!(Math.abs(m) > 0) || Math.abs(m) > 100000) return json({ mensaje: 'Monto no válido' }, 400);
      const ok = await editarKv(env, 'rev', (doc) => { if (!doc || !doc.r || !doc.r[correo]) return null; doc.r[correo].credito = r2((doc.r[correo].credito || 0) + m); return doc; });
      return json({ ok, mensaje: ok ? 'Crédito ajustado' : 'No es revendedor' });
    }
    return json({ mensaje: 'Acción no válida' }, 400);
  }
  // Rutas de un CLIENTE de revendedor: pedir un depósito (llega al revendedor, no a ti)
  if (ruta === '/api/rev/deposito') {
    const cl = await chatAuth(env, c, false);
    if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
    const usuarios = (await leerKv(env, 'usuarios')) || [];
    const yo = Array.isArray(usuarios) ? usuarios.find((x) => rl(x.correo) === cl.correo) : null;
    const dd = await revLeer(env);
    const par = yo && yo.referidoPor ? Object.entries(dd.r).find(([k, x]) => x.on && x.n === rl(yo.referidoPor)) : null;
    if (!par) return json({ mensaje: 'Tu cuenta no pertenece a un revendedor' }, 403);
    const moneda = c.moneda === 'saldo' ? 'saldo' : 'usdt';
    const monto = r2(c.monto);
    if (!(monto > 0) || monto > 1000000) return json({ mensaje: 'Monto no válido' }, 400);
    if (moneda === 'usdt' && monto < 0.5) return json({ mensaje: 'El mínimo es 0.5 USDT' }, 400);
    const ref = String(c.ref || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
    if (ref.length < 4) return json({ mensaje: 'Escribe el ID de la transferencia o los últimos dígitos' }, 400);
    const comp = typeof c.comprobante === 'string' && c.comprobante.startsWith(url.origin + '/') ? c.comprobante.slice(0, 300) : '';
    let id = 0;
    const ok = await editarKv(env, 'solicitudes', (sol) => {
      const x = sol && typeof sol === 'object' ? sol : { recargas: [], depositos: [] };
      if (!Array.isArray(x.depositos)) x.depositos = []; if (!Array.isArray(x.recargas)) x.recargas = [];
      if (x.depositos.filter((q) => q.rev === par[0] && rl(q.correo) === cl.correo && q.estado === 'Pendiente').length >= 5) return null;
      id = Date.now(); while (x.depositos.some((q) => q.id === id)) id++;
      x.depositos.push({ id, correo: cl.correo, usuario: yo.nombre || cl.correo, monto, moneda, telefonoTransfirio: ref, comprobante: comp, estado: 'Pendiente', rev: par[0], fecha: new Date().toISOString() });
      return x;
    });
    if (!ok) return json({ mensaje: 'Tienes demasiados depósitos pendientes o hubo un error. Intenta de nuevo.' }, 429);
    await marcarCambio(env);
    return json({ ok: true, id });
  }
  // Rutas del propio revendedor (correo + contraseña, igual que el chat)
  const a = await chatAuth(env, c, false);
  if (!a) return json({ mensaje: 'Sesión no válida' }, 401);
  const d = await revLeer(env);
  const R = d.r[a.correo];
  if (!R || !R.on) return json({ on: false });
  if (ruta === '/api/rev/yo') {
    const usuarios = (await leerKv(env, 'usuarios')) || [];
    const n = rl(R.n);
    const clientes = Array.isArray(usuarios) ? usuarios.filter((x) => rl(x.referidoPor) === n && n).length : 0;
    return json(Object.assign({ on: true, nombre: R.n || '', clientes, recargado: R.recargado || 0, mov: R.mov || [], min: REV_MIN, poco: REV_POCO, extraDef: REV_EXTRA_DEF }, revVistaPublica(R, await preciosLT(env))));
  }
  if (ruta === '/api/rev/ajustes') {
    const pr = await preciosLT(env);
    const dir = String(c.direccion || '').trim().slice(0, 120), tel = String(c.tel || '').replace(/[^\d+ ]/g, '').trim().slice(0, 25);
    let ltu = r2(c.ltu), lts = r2(c.lts);
    if (!(ltu > 0)) ltu = 0; if (!(lts > 0)) lts = 0;
    if (ltu && ltu < pr.usdt) return json({ mensaje: 'El precio del ORO LT en USDT no puede ser menor a ' + pr.usdt }, 400);
    if (lts && lts < pr.saldo) return json({ mensaje: 'El precio del ORO LT en saldo no puede ser menor a ' + pr.saldo }, 400);
    if (dir && !/^0x[0-9a-fA-F]{40}$/.test(dir)) return json({ mensaje: 'La dirección USDT BEP20 debe empezar con 0x y tener 42 caracteres' }, 400);
    const ok = await editarKv(env, 'rev', (doc) => {
      if (!doc || !doc.r || !doc.r[a.correo]) return null;
      const X = doc.r[a.correo], cambio = (X.ltu || 0) !== ltu || (X.lts || 0) !== lts;
      X.wu = dir; X.tel = tel; X.ltu = ltu; X.lts = lts;
      if (cambio) revAviso(X, 'Cambió el precio del ORO LT: 1 ORO LT = ' + (ltu || pr.usdt) + ' USDT / ' + (lts || pr.saldo) + ' de saldo.');
      return doc;
    });
    return json({ ok, mensaje: ok ? 'Ajustes guardados' : 'No se pudo guardar' }, ok ? 200 : 500);
  }
  if (ruta === '/api/rev/aviso') {
    const m = String(c.msg || '').replace(/[\u0000-\u001f]/g, ' ').trim();
    if (m.length < 3) return json({ mensaje: 'Escribe el mensaje' }, 400);
    const ok = await editarKv(env, 'rev', (doc) => { if (!doc || !doc.r || !doc.r[a.correo]) return null; revAviso(doc.r[a.correo], m); return doc; });
    return json({ ok, mensaje: ok ? 'Aviso enviado a tus clientes' : 'No se pudo enviar' });
  }
  if (ruta === '/api/rev/depositos') {
    const sol = (await leerKv(env, 'solicitudes')) || {};
    const lista = (Array.isArray(sol.depositos) ? sol.depositos : []).filter((q) => q.rev === a.correo).slice(-100).reverse()
      .map((q) => ({ id: q.id, usuario: q.usuario, correo: q.correo, monto: q.monto, moneda: q.moneda, ref: q.telefonoTransfirio, comprobante: q.comprobante || '', estado: q.estado, fecha: q.fecha || '' }));
    return json({ lista });
  }
  if (ruta === '/api/rev/resolver') {
    const id = Number(c.id), aprobar = c.accion === 'aprobar';
    if (!id) return json({ mensaje: 'Falta el depósito' }, 400);
    const pr = await preciosLT(env);
    const ltu = Math.max(Number(R.ltu) || 0, pr.usdt), lts = Math.max(Number(R.lts) || 0, pr.saldo);
    const usuarios = (await leerKv(env, 'usuarios')) || [];
    let dep = null, lt = 0, motivo = '';
    const marcado = await editarKv(env, 'solicitudes', (sol) => {
      dep = null; motivo = '';
      if (!sol || !Array.isArray(sol.depositos)) return null;
      const q = sol.depositos.find((x) => x.id === id && x.rev === a.correo);
      if (!q) { motivo = 'No encontré ese depósito'; return null; }
      if (q.estado !== 'Pendiente') { motivo = 'Ese depósito ya fue ' + q.estado.toLowerCase(); return null; }
      const cli = Array.isArray(usuarios) ? usuarios.find((x) => rl(x.correo) === rl(q.correo)) : null;
      if (!cli || rl(cli.referidoPor) !== rl(R.n)) { motivo = 'Ese usuario ya no es tu cliente'; return null; }
      q.estado = aprobar ? 'Aprobado' : 'Cancelado'; q.por = 'revendedor';
      if (aprobar) { lt = r2((q.moneda === 'usdt' ? Number(q.monto) / ltu : Number(q.monto) / lts)); delete q.comprobante; }
      dep = q;
      return sol;
    });
    if (!marcado || !dep) return json({ mensaje: motivo || 'No se pudo procesar, intenta de nuevo' }, 400);
    if (aprobar) {
      const okU = lt > 0 && await editarKv(env, 'usuarios', (lista) => {
        if (!Array.isArray(lista)) return null;
        const u = lista.find((x) => rl(x.correo) === rl(dep.correo));
        if (!u) return null;
        const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
        u.balanceUSDT = parseFloat((antes + lt).toFixed(2)); u.balance = u.balanceUSDT;
        if (u.balanceCUP === undefined) u.balanceCUP = 0;
        return lista;
      });
      if (!okU) {
        await editarKv(env, 'solicitudes', (sol) => { const q = sol && sol.depositos && sol.depositos.find((x) => x.id === id); if (!q) return null; q.estado = 'Pendiente'; return sol; });
        return json({ mensaje: 'No se pudo acreditar el saldo al cliente. Intenta de nuevo.' }, 500);
      }
    }
    await marcarCambio(env);
    return json({ ok: true, lt, mensaje: aprobar ? 'Aprobado: se acreditaron ' + lt + ' ORO LT al cliente' : 'Depósito rechazado' });
  }
  if (ruta === '/api/rev/precios') {
    const nuevo = {};
    const ent = c.extra && typeof c.extra === 'object' ? Object.entries(c.extra) : [];
    if (ent.length > 400) return json({ mensaje: 'Demasiados cambios' }, 400);
    for (const [k, v] of ent) {
      const x = r2(v);
      if (!/^[a-z]+:[\w-]{1,40}$/i.test(k) || !(x >= 0) || x > 1000) continue; // nunca por debajo de tu precio (extra >= 0)
      nuevo[k] = x;
    }
    const ok = await editarKv(env, 'rev', (doc) => { if (!doc || !doc.r || !doc.r[a.correo]) return null; doc.r[a.correo].extra = Object.assign({}, doc.r[a.correo].extra || {}, nuevo); return doc; });
    return json({ ok, mensaje: ok ? 'Precios guardados' : 'No se pudo guardar' }, ok ? 200 : 500);
  }
  return json({ mensaje: 'Ruta no encontrada' }, 404);
}


// =====================================================================
//  MISIONES  (rotan solas cada 2 días; premios en ORO LT; el CEO las activa/quita)
//  Progreso = solo lo hecho DENTRO del ciclo actual. Cada premio se cobra una vez por ciclo.
// =====================================================================
const MIS_BASE = Date.UTC(2026, 11, 10, 5, 0, 0); // 10-dic-2026 00:00 hora de Cuba
const MIS_CICLO = 2 * 86400000;
const MIS_SETS = [
  [{ k: 'inv', t: 'ref', n: 1, lt: 0.1 }, { k: 'rec', t: 'rec', n: 5, lt: 0.11 }, { k: 'rev', t: 'rev', n: 2, lt: 0.2 }],
  [{ k: 'inv', t: 'ref', n: 10, lt: 0.4 }, { k: 'rec', t: 'rec', n: 10, lt: 0.3 }, { k: 'rev', t: 'rev', n: 1, lt: 0.01 }],
];
function misCiclo(ahora) {
  const i = Math.max(0, Math.floor((ahora - MIS_BASE) / MIS_CICLO));
  return { i, ini: MIS_BASE + i * MIS_CICLO, fin: MIS_BASE + (i + 1) * MIS_CICLO, set: MIS_SETS[i % MIS_SETS.length] };
}
async function misTabla(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS mis_claims (correo TEXT, clave TEXT, ts INTEGER, PRIMARY KEY (correo, clave))').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS mis_ronda (correo TEXT PRIMARY KEY, n INTEGER, ini INTEGER)').run();
}
// Misiones de recargas: [recargas necesarias, ORO LT de premio]. Cambia esta lista para ajustar los retos.
const MIS_TIERS = [[5, 0.1], [10, 0.15], [20, 0.2], [25, 0.25], [30, 0.3]];
// Ronda personal de cada usuario: empieza al ver las misiones; se reinicia al cobrarlas todas o a los 2 días.
async function misRonda(env, correo, ahora) {
  let f = await env.DB.prepare('SELECT n, ini FROM mis_ronda WHERE correo = ?').bind(correo).first();
  if (!f) await env.DB.prepare('INSERT OR IGNORE INTO mis_ronda (correo, n, ini) VALUES (?, ?, ?)').bind(correo, ahora, ahora).run();
  else if (ahora - Number(f.ini) >= MIS_CICLO) await env.DB.prepare('UPDATE mis_ronda SET n = ?, ini = ? WHERE correo = ? AND n = ?').bind(ahora, ahora, correo, f.n).run();
  else return { n: Number(f.n), ini: Number(f.ini) };
  f = await env.DB.prepare('SELECT n, ini FROM mis_ronda WHERE correo = ?').bind(correo).first();
  return { n: Number(f.n), ini: Number(f.ini) };
}
async function misRecs(env, cl, ini) {
  const sol = await leerKv(env, 'solicitudes');
  if (!sol || !Array.isArray(sol.recargas)) return 0;
  return sol.recargas.filter((r) => rl(r.correo) === cl.correo && (r.estado === 'Completado' || r.estado === 'Aprobada') && !r.g2Provisional && r.moneda !== 'pase' && !r.recompensa && (Date.parse(r.fecha) || Number(r.id) || 0) >= ini).length;
}
async function misCfg(env) {
  const d = (await leerKv(env, 'mis')) || {};
  const m = Object.assign({ inv: true, rec: true, rev: true }, d.m || {});
  return { on: d.on !== false, m, pend: Array.isArray(d.pend) ? d.pend : [], ap: Array.isArray(d.ap) ? d.ap : [] };
}
async function misProgreso(env, cl, cic, cfg) {
  const out = { ref: 0, rec: 0, rev: 0 };
  const nom = rl(cl.nombre);
  const us = (await leerKv(env, 'usuarios')) || [];
  if (Array.isArray(us) && nom) out.ref = us.filter((u) => rl(u.referidoPor) === nom && Number(u.fechaRegistro) >= cic.ini).length;
  const sol = await leerKv(env, 'solicitudes');
  if (sol && Array.isArray(sol.recargas)) {
    out.rec = sol.recargas.filter((r) => rl(r.correo) === cl.correo && (r.estado === 'Completado' || r.estado === 'Aprobada') && !r.g2Provisional && r.moneda !== 'pase' && !r.recompensa && (Date.parse(r.fecha) || Number(r.id) || 0) >= cic.ini).length;
  }
  out.rev = cfg.ap.filter((a) => a.u === cl.correo && a.ts >= cic.ini).length;
  return out;
}
async function misAcreditar(env, correo, lt) {
  let saldo = null;
  const ok = await editarKv(env, 'usuarios', (lista) => {
    if (!Array.isArray(lista)) return null;
    const u = lista.find((x) => rl(x.correo) === correo);
    if (!u) return null;
    const antes = u.balanceUSDT === undefined ? (u.balance || 0) : u.balanceUSDT;
    u.balanceUSDT = parseFloat((antes + lt).toFixed(3)); u.balance = u.balanceUSDT;
    saldo = u.balanceUSDT;
    return lista;
  });
  return ok ? saldo : null;
}
// Cobra una misión de la ronda actual del usuario. Devuelve {ok, lt, saldo, nueva} o {mensaje, st}
async function misCobrar(env, cl, k) {
  await misTabla(env);
  const ahora = Date.now(), cfg = await misCfg(env);
  const t = MIS_TIERS.find((x) => 'r' + x[0] === k);
  if (!cfg.on || !t || cfg.m.rec === false) return { mensaje: 'Esta misión no está disponible', st: 409 };
  const ro = await misRonda(env, cl.correo, ahora);
  const prog = await misRecs(env, cl, ro.ini);
  if (prog < t[0]) return { mensaje: 'Aún no completas esta misión', st: 409 };
  const clave = ro.n + ':' + k;
  const ins = await env.DB.prepare('INSERT OR IGNORE INTO mis_claims (correo, clave, ts) VALUES (?, ?, ?)').bind(cl.correo, clave, ahora).run();
  if (!ins.meta || ins.meta.changes !== 1) return { mensaje: 'Ya cobraste esta misión', st: 409 };
  const saldo = await misAcreditar(env, cl.correo, t[1]);
  if (saldo === null) { await env.DB.prepare('DELETE FROM mis_claims WHERE correo = ? AND clave = ?').bind(cl.correo, clave).run(); return { mensaje: 'No se pudo acreditar. Intenta de nuevo.', st: 503 }; }
  await marcarCambio(env);
  // Si ya cobró todas, empieza una ronda nueva desde cero
  let nueva = false;
  try {
    const q = await env.DB.prepare('SELECT COUNT(*) AS c FROM mis_claims WHERE correo = ? AND clave LIKE ?').bind(cl.correo, ro.n + ':%').first();
    if (q && Number(q.c) >= MIS_TIERS.length) {
      const r2 = await env.DB.prepare('UPDATE mis_ronda SET n = ?, ini = ? WHERE correo = ? AND n = ?').bind(ahora, ahora, cl.correo, ro.n).run();
      nueva = !!(r2.meta && r2.meta.changes === 1);
    }
  } catch (e) {}
  return { ok: true, lt: t[1], saldo, nueva };
}
async function rutaMis(req, env, ruta) {
  if (req.method !== 'POST') return json({ mensaje: 'Método no permitido' }, 405);
  let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
  if (ruta === '/api/mis/admin') {
    if (!(await tokenAdminValido(req, env)) && !esAdmin(req, env)) return json({ mensaje: 'No autorizado' }, 401);
    const accion = String(c.accion || '');
    if (accion === 'cfg') { const d = await misCfg(env); return json({ on: d.on, m: d.m, pend: d.pend, ap: d.ap.slice(-20).reverse(), ciclo: misCiclo(Date.now()) }); }
    if (accion === 'set') {
      const ok = await editarKv(env, 'mis', (d) => {
        const dd = d && typeof d === 'object' ? d : {};
        if (typeof c.on === 'boolean') dd.on = c.on;
        if (c.m && typeof c.m === 'object') { dd.m = Object.assign({ inv: true, rec: true, rev: true }, dd.m || {}); for (const k of ['inv', 'rec', 'rev']) if (typeof c.m[k] === 'boolean') dd.m[k] = c.m[k]; }
        return dd;
      });
      return json({ ok, mensaje: ok ? 'Guardado' : 'No se pudo guardar' }, ok ? 200 : 500);
    }
    if (accion === 'aprobar' || accion === 'rechazar') {
      const r = rl(c.r); let fila = null;
      const ok = await editarKv(env, 'mis', (d) => {
        const dd = d && typeof d === 'object' ? d : {};
        dd.pend = Array.isArray(dd.pend) ? dd.pend : []; dd.ap = Array.isArray(dd.ap) ? dd.ap : [];
        const i = dd.pend.findIndex((x) => x.r === r);
        if (i < 0) return null;
        fila = dd.pend.splice(i, 1)[0];
        if (accion === 'aprobar') dd.ap.push({ u: fila.u, un: fila.un, r: fila.r, rn: fila.rn, ts: Date.now() });
        dd.ap = dd.ap.slice(-300);
        return dd;
      });
      if (!ok || !fila) return json({ mensaje: 'No encontré esa solicitud' }, 404);
      if (accion === 'rechazar') return json({ ok: true, mensaje: 'Rechazado' });
      const extra = '';
      return json({ ok: true, mensaje: 'Aprobado' + extra });
    }
    return json({ mensaje: 'Acción no válida' }, 400);
  }
  const cl = await authUsr(req, env, c);
  if (!cl) return json({ mensaje: 'Sesión no válida' }, 401);
  await misTabla(env);
  if (ruta === '/api/mis/estado') {
    const ahora = Date.now(), cfg = await misCfg(env);
    if (!cfg.on || cfg.m.rec === false) return json({ on: false });
    const ro = await misRonda(env, cl.correo, ahora);
    const prog = await misRecs(env, cl, ro.ini);
    const f = (await env.DB.prepare('SELECT clave FROM mis_claims WHERE correo = ? AND clave LIKE ?').bind(cl.correo, ro.n + ':%').all()).results || [];
    const hechas = f.map((x) => String(x.clave).split(':')[1]);
    return json({
      on: true, ahora, fin: ro.ini + MIS_CICLO, ciclo: ro.n,
      misiones: MIS_TIERS.map(([n, lt]) => ({ k: 'r' + n, t: 'rec', n, lt, prog: Math.min(prog, n), cobrada: hechas.includes('r' + n), espera: 0 })),
    });
  }
  if (ruta === '/api/mis/reclamar') {
    const g = await gateDatos(env);
    if (g.mant && g.mant.on && cl.correo !== adminCorreo(env)) return json({ mensaje: 'La tienda está en mantenimiento' }, 503);
    if (g.c.includes(cl.correo) || g.u.includes(rl(cl.nombre))) return json({ mensaje: 'Cuenta bloqueada' }, 403);
    const r = await misCobrar(env, cl, String(c.k || ''));
    return r.ok ? json(r) : json({ mensaje: r.mensaje }, r.st || 400);
  }
  return json({ mensaje: 'No encontrado' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    globalThis.__RPC_BSC = env.RPC_BSC || '';
    // Si la petición viene de una página web (trae Origin) que NO es tu tienda, se corta aquí.
    // Las llamadas de servidor (webhook de Central One, reenviador de SMS, Telegram) no traen Origin y siguen funcionando.
    const origenPeticion = req.headers.get('Origin');
    if (origenPeticion && !ORIGENES_PERMITIDOS.includes(origenPeticion)) {
      return new Response(JSON.stringify({ mensaje: 'Origen no permitido' }), { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const ruta = url.pathname;

    // IP bloqueada (bloqueo masivo): desde un navegador no entra a nada, salvo el pase del admin
    if (origenPeticion && ruta !== '/api/gate' && ruta !== '/api/gate/admin' && !esCuba(req)) {
      try {
        const ipq = req.headers.get('CF-Connecting-IP') || '';
        if (ipq) {
          const gq = await gateDatos(env);
          if (gq.ip.some((x) => x.ip === ipq) && !(await tokenAdminValido(req, env))) return json({ ipBloqueada: true, mensaje: 'IP bloqueada' }, 403);
        }
      } catch (e) { /* si falla la comprobación, no se corta a nadie */ }
    }
    if (ruta.startsWith('/api/ffid/')) {
      try { return await rutaFfid(req, env, url); } catch (e) { return json({ mensaje: 'Error del servidor' }, 500); }
    }
    if (ruta.startsWith('/api/rbx/')) {
      try { return await rutaRbx(req, env, url); } catch (e) { return json({ mensaje: 'Error del servidor' }, 500); }
    }
    if (ruta.startsWith('/api/rev/')) {
      try { return await rutaRev(req, env, url); } catch (e) { return json({ mensaje: 'Error del servidor' }, 500); }
    }
    if (ruta === '/api/gate' || ruta === '/api/gate/admin') {
      try { return await rutaGate(req, env, url); } catch (e) { return json({ ipBloqueada: false, bloqueado: false, mant: { on: false } }); }
    }

    if (ruta === '/api/precios') {
      if (req.method === 'GET') return json({ precios: await preciosLT(env) });
      if (req.method === 'PUT') {
        if (!(await tokenAdminValido(req, env))) return json({ mensaje: 'No autorizado' }, 401);
        let c; try { c = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
        const act = await preciosLT(env); const n = (v, d) => (Number(v) > 0 ? Number(v) : d);
        let pro = act.pro;
        if (c.pro === null) pro = null;
        else if (c.pro && typeof c.pro === 'object') pro = { usdt: n(c.pro.usdt, (act.pro || act).usdt), saldo: n(c.pro.saldo, (act.pro || act).saldo) };
        await guardarKv(env, 'precios_lt', { usdt: n(c.usdt, act.usdt), saldo: n(c.saldo, act.saldo), cup: n(c.cup, act.cup), pro });
        return json({ ok: true, precios: await preciosLT(env) });
      }
    }

    if (ruta === '/api/admin/login' && req.method === 'POST') {
      try { return await rutaAdminLogin(req, env); }
      catch (e) { return json({ ok: false }, 500); }
    }

    if (ruta === '/api/ia/chat' && req.method === 'POST') {
      try { return await rutaIaChat(req, env, ctx); } catch (e) { return json({ ok: false }, 200); }
    }

    if (ruta.startsWith('/api/chat/')) {
      try { return await rutaChat(req, env, ruta); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/mis/')) {
      try { return await rutaMis(req, env, ruta); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/canje/')) {
      try { return await rutaCanje(req, env, ruta); } catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/ruleta/')) {
      try { return await rutaRuleta(req, env, ruta, url, ctx); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/pase/')) {
      try { return await rutaPase(req, env, ruta, url, ctx); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/g2/')) {
      try { return await rutaG2(req, env, ruta, url, ctx); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/saldo/') || ruta.startsWith('/api/sms/')) {
      try { return await rutaSaldo(req, env, ruta, url); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/email/')) {
      try { return await rutaEmail(req, env, ruta); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta.startsWith('/api/usdt/')) {
      try { return await rutaUsdt(req, env, ruta, url); }
      catch (e) { return json({ mensaje: 'Error interno: ' + (e && e.message ? e.message : e) }, 500); }
    }

    if (ruta === '/api/version' && req.method === 'GET') {
      const fila = await env.DB.prepare("SELECT v FROM kv WHERE k = 'ver'").first();
      return json({ ver: fila ? fila.v : '0' });
    }

    // Fotos de perfil: se guardan aparte para que la lista de usuarios no crezca sin límite
    if (ruta.startsWith('/api/av/') && req.method === 'GET') {
      const id = ruta.slice(8).replace(/[^a-f0-9]/g, '').slice(0, 40);
      try {
        const f = await env.DB.prepare('SELECT tipo, data FROM av_img WHERE id = ?').bind(id).first();
        if (!f) return new Response('No encontrada', { status: 404, headers: CORS });
        const bin = atob(f.data); const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, { headers: { ...CORS, 'Content-Type': f.tipo, 'Cache-Control': 'public, max-age=31536000, immutable' } });
      } catch (e) { return new Response('No encontrada', { status: 404, headers: CORS }); }
    }

    if (ruta !== '/api/state') return json({ mensaje: 'Ruta no encontrada' }, 404);

    if (req.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT k, v FROM kv WHERE k IN (?, ?, ?)').bind(...CLAVES).all();
      const record = { usuarios: [], solicitudes: { recargas: [], depositos: [] }, config: {} };
      for (const fila of results) record[fila.k] = JSON.parse(fila.v);
      limpiarAdmin(record.usuarios, env);
      // Una sola vez: si la config trae imágenes pesadas, las pasa a su tabla (así la tienda baja y guarda rápido)
      try {
        const filaCfg = results.find((f) => f.k === 'config');
        if (filaCfg && filaCfg.v.length > 150000) {
          const n = await offloadImgs(env, record.config, url.origin);
          if (n > 0) await env.DB.prepare("UPDATE kv SET v = ? WHERE k = 'config' AND v = ?").bind(JSON.stringify(record.config), filaCfg.v).run();
        }
      } catch (e) { /* se reintenta en la próxima lectura */ }
      return json({ record });
    }

    if (req.method === 'PUT') {
      if (env.CLAVE_ESCRITURA && req.headers.get('X-Clave') !== env.CLAVE_ESCRITURA) return json({ mensaje: 'No autorizado' }, 401);
      let cuerpo;
      try { cuerpo = await req.json(); } catch (e) { return json({ mensaje: 'JSON no válido' }, 400); }
      if (Array.isArray(cuerpo.usuarios)) {
        // Sin el pase de admin nadie puede subirse de rango; con él, sí.
        if (!(await tokenAdminValido(req, env))) {
          const previo = (await leerKv(env, 'usuarios')) || [];
          const rangos = new Map((Array.isArray(previo) ? previo : []).map((u) => [String(u.correo || '').toLowerCase().trim(), u.rango]));
          // Revendedor Pro: los precios especiales solo los cambia el admin; un usuario no puede ponerse los suyos
          const pros = new Map((Array.isArray(previo) ? previo : []).map((u) => [String(u.correo || '').toLowerCase().trim(), u.proPrecios]));
          for (const u of cuerpo.usuarios) {
            const k = String((u && u.correo) || '').toLowerCase().trim();
            if (rangos.has(k) && rangos.get(k) !== undefined) u.rango = rangos.get(k); else delete u.rango;
            if (pros.has(k) && pros.get(k) !== undefined) u.proPrecios = pros.get(k); else delete u.proPrecios;
          }
        }
        // Usuarios nuevos: solo entran si verificaron su correo con el código (el admin queda exento)
        if (!(await tokenAdminValido(req, env))) {
          const previoEmail = (await leerKv(env, 'usuarios')) || [];
          cuerpo.usuarios = await emailFiltrarNuevos(env, cuerpo.usuarios, previoEmail);
        }
        // Vigilancia: si alguien (sin pase de admin) sube el saldo de una cuenta desde la web, queda anotado para que el CEO lo revise
        if (!(await tokenAdminValido(req, env))) {
          try {
            const prev = (await leerKv(env, 'usuarios')) || [];
            const pm = new Map((Array.isArray(prev) ? prev : []).map((u) => [String(u.correo || '').toLowerCase().trim(), u.balanceUSDT === undefined ? Number(u.balance || 0) : Number(u.balanceUSDT || 0)]));
            const subidas = [];
            for (const u of cuerpo.usuarios) {
              const k = String((u && u.correo) || '').toLowerCase().trim();
              if (!pm.has(k)) continue;
              const nuevo = u.balanceUSDT === undefined ? Number(u.balance || 0) : Number(u.balanceUSDT || 0);
              if (nuevo > pm.get(k) + 0.0001) subidas.push([k, pm.get(k), nuevo]);
            }
            if (subidas.length) {
              await env.DB.prepare('CREATE TABLE IF NOT EXISTS saldo_alertas (ts INTEGER, correo TEXT, antes REAL, despues REAL)').run();
              for (const x of subidas.slice(0, 20)) await env.DB.prepare('INSERT INTO saldo_alertas (ts, correo, antes, despues) VALUES (?, ?, ?, ?)').bind(Date.now(), x[0], x[1], x[2]).run();
              await env.DB.prepare('DELETE FROM saldo_alertas WHERE ts < ?').bind(Date.now() - 30 * 86400000).run();
            }
          } catch (e) { /* la vigilancia nunca bloquea un guardado */ }
        }
        limpiarAdmin(cuerpo.usuarios, env); // borra cualquier contraseña de admin que hubiera quedado guardada
        // Pasa las imágenes pesadas (base64) a su propia tabla; en el usuario queda solo el enlace
        try { await offloadImgs(env, cuerpo.usuarios, url.origin); } catch (e) { /* si falla, se queda como estaba */ }
        try { if (cuerpo.config && typeof cuerpo.config === 'object') await offloadImgs(env, cuerpo.config, url.origin); } catch (e) { /* idem */ }
      }
      if (!Array.isArray(cuerpo.usuarios) && cuerpo.config && typeof cuerpo.config === 'object') { try { await offloadImgs(env, cuerpo.config, url.origin); } catch (e) { /* idem */ } }
      const sentencias = CLAVES
        .filter((k) => cuerpo[k] !== undefined)
        .map((k) => env.DB.prepare('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(cuerpo[k])));
      sentencias.push(env.DB.prepare("INSERT INTO kv (k, v) VALUES ('ver', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(Date.now())));
      try { if (sentencias.length) await env.DB.batch(sentencias); }
      catch (e) { return json({ mensaje: 'No se pudo guardar: ' + String(e && e.message ? e.message : e).slice(0, 160) }, 500); }
      try { await revProcesar(env); } catch (e) { /* se repite en el cron */ }
      return json({ ok: true });
    }

    return json({ mensaje: 'Método no permitido' }, 405);
  },

  // Cada minuto: revisa pagos nuevos aunque nadie tenga la tienda abierta
  async scheduled(event, env, ctx) {
    globalThis.__RPC_BSC = env.RPC_BSC || '';
    ctx.waitUntil((async () => {
      try { await escanear(env, true); } catch (e) { /* se reintenta al minuto siguiente */ }
      try { await limpiar(env); } catch (e) {}
      try { await revProcesar(env); } catch (e) {}
      try { await rbxCron(env); } catch (e) {}
      try { await coRevisarSaldo(env); } catch (e) {}
      try { if (new Date(event.scheduledTime).getUTCMinutes() % 5 === 0) await coSyncOfertas(env); } catch (e) {}
      try { await coCola(env); } catch (e) {}
      try { await coRespaldo(env); } catch (e) {}
      try { await saldoConciliar(env); } catch (e) {}
      try { if (new Date(event.scheduledTime).getUTCMinutes() % 10 === 0) await saldoLimpiar(env); } catch (e) {}
      // Precios FIJOS: ya no suben solos. Solo cambian cuando el CEO los edita (o si activas la variable CO_AUTOPRECIO=1).
      try { if (env.CO_AUTOPRECIO === '1' && new Date(event.scheduledTime).getUTCMinutes() % 30 === 0) await coSincronizarPrecios(env); } catch (e) {}
    })());
  },
};
