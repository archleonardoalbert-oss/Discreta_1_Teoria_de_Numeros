// Cómo se ve una máquina de Turing: la cinta con su cabezal, el grafo de estados y la tabla de transiciones,
// las tres sincronizadas con el mismo instante de la ejecución. Todo son primitivas puras, como el resto del motor.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from './colores.js';
import { arco, caja, circulo, linea, luz, poligono, recortar, texto, trazo } from './primitivas.js';
import { clamp, ev, mix, smooth } from './tiempo.js';
import { ejecutar, filas } from '../nucleo/turing.js';

const MOV = { ID: { [-1]: 'I', 1: 'D', 0: 'P' }, num: { [-1]: '-1', 1: '+1', 0: '0' } };
/** La etiqueta de una regla como la escribe la conferencia: «0:X,D» o «0:X:+1» (con dos cintas, «a:$:a:a:-1,+1»). */
export function etiqueta(M, f) {
  const m = MOV[M.estilo ?? 'num'];
  if (M.cintas > 1) return `${f.lee.join(':')}:${f.escribe.join(':')}:${f.mueve.map((v) => m[v]).join(',')}`;
  return M.estilo === 'ID' ? `${f.lee[0]}:${f.escribe[0]},${m[f.mueve[0]]}` : `${f.lee[0]}:${f.escribe[0]}:${m[f.mueve[0]]}`;
}
/** Color de un símbolo de cinta: las marcas en rosa, el blanco apagado, lo demás violeta. */
export const colorSimbolo = (s, blanco) => (s === blanco ? GRIS : /^[XxyY]$/.test(s) ? ROSA : VIOLETA);

// ---------------------------------------------------------------- el instante de una ejecución
/**
 * Dado t ∈ [0, N] (N = pasos de la ejecución), qué se ve: la configuración k = ⌊t⌋ y el avance f hacia la k + 1,
 * en tres tiempos: se enciende la regla (f < 0,3), se escribe (0,3–0,6) y se mueve el cabezal (0,6–1).
 */
export function instante(M, entrada, t, { max = 400 } = {}) {
  const r = ejecutar(M, entrada, { max });
  const N = r.reglas.length, tt = clamp(t, 0, N), k = Math.min(N, Math.floor(tt)), f = k >= N ? 0 : tt - k;
  const regla = k < N ? r.reglas[k] : null;
  return {
    ...r, N, k, f, regla, conf: r.confs[k], sig: r.confs[Math.min(N, k + 1)],
    fRegla: regla ? ev(f, 0, 0.3) : 0, fEscribe: regla ? ev(f, 0.3, 0.6) : 0, fMueve: regla ? ev(f, 0.6, 1) : 0,
    terminado: tt >= N,
  };
}

// ---------------------------------------------------------------- la cinta
/**
 * Dibuja una cinta. `centro` es la celda (fraccionaria) que queda en el medio; `cab` la posición (fraccionaria) del
 * cabezal; `escritura` = { pos, de, a, t } anima un símbolo que se reescribe; `estado` va en la etiqueta del cabezal.
 */
export function cinta(P, celdas, op = {}) {
  const { y = 110, celda = 54, x0 = 550, ancho = 1000, centro = 0, cab = null, estado = null, blanco = '$', alfa = 1,
    escritura = null, colorCab = ORO, etiqueta: nombre = null, resaltar = {}, tam = celda * 0.46, cabArriba = true } = op;
  const n = Math.ceil(ancho / celda) + 2, desde = Math.floor(centro - n / 2), xDe = (i) => x0 + (i - centro) * celda;
  for (let i = desde; i <= desde + n; i++) {
    const x = xDe(i), borde = clamp(1 - (Math.abs(x - x0) - ancho / 2 + celda * 1.5) / (celda * 1.5));
    if (borde <= 0.01) continue;
    const a = alfa * borde, s = celdas[i] ?? blanco, res = resaltar[i];
    P.push(caja(x - celda / 2 + 2, y - celda / 2, celda - 4, celda, { color: res ?? CIAN, radio: 7, alfa: a * (s === blanco ? 0.35 : 0.75), brillo: res ? 12 : 4, alfaRelleno: res ? 0.12 : 0.04, ancho: res ? 2 : 1.2 }));
    if (escritura && escritura.pos === i && escritura.t > 0 && escritura.t < 1) {
      // el símbolo viejo sube y se apaga; el nuevo baja brillando en oro y se asienta en su color
      const u = escritura.t;
      P.push(texto(x, y - u * celda * 0.45, escritura.de, { tam, mono: true, color: colorSimbolo(escritura.de, blanco), alfa: a * (1 - u) }));
      P.push(texto(x, y + (1 - u) * -celda * 0.45, escritura.a, { tam, mono: true, color: mezcla(ORO, colorSimbolo(escritura.a, blanco), u), alfa: a * u, brillo: 14 * (1 - u) }));
    } else {
      const sim = escritura && escritura.pos === i && escritura.t >= 1 ? escritura.a : s;
      P.push(texto(x, y, sim, { tam: sim === blanco ? tam * 0.75 : tam, mono: true, color: colorSimbolo(sim, blanco), alfa: a * (sim === blanco ? 0.35 : 1), brillo: sim === blanco ? 0 : 4 }));
    }
    if (op.indices) P.push(texto(x, y + celda / 2 + 12, String(i + 1), { tam: 10, color: GRIS, alfa: a * 0.6 }));
  }
  if (nombre) P.push(texto(x0 - ancho / 2 - 8, y, nombre, { tam: 13, color: GRIS, alfa, ancla: 'r' }));
  if (cab != null) {
    const x = xDe(cab), s = cabArriba ? -1 : 1, yb = y + s * (celda / 2 + 6);
    P.push(caja(x - celda / 2 - 1, y - celda / 2 - 3, celda + 2, celda + 6, { color: colorCab, radio: 9, alfa, brillo: 18, alfaRelleno: 0.06, ancho: 2.2 }));
    P.push(poligono([[x, yb], [x - 9, yb + s * 13], [x + 9, yb + s * 13]], { color: colorCab, alfa }));
    if (estado) {
      const w = Math.max(44, estado.length * 11 + 22), yc = yb + s * 31;
      P.push(caja(x - w / 2, yc - 14, w, 28, { color: colorCab, radio: 14, alfa, brillo: 14, alfaRelleno: 0.16 }));
      P.push(texto(x, yc + 1, estado, { tam: 16, color: BLANCO, alfa, peso: 600 }));
    }
  }
  return { xDe };
}

/** Celda (fraccionaria) en el centro de la vista: fija sobre la entrada y solo se desplaza si el cabezal se escapa. */
export function vista(largo, cab, visibles = 15) {
  const c0 = (Math.max(largo, 1) - 1) / 2, margen = visibles / 2 - 2;
  if (cab == null) return c0;
  if (cab > c0 + margen) return cab - margen;
  if (cab < c0 - margen) return cab + margen;
  return c0;
}

// ---------------------------------------------------------------- el grafo de estados
const R_NODO = 30;
function flecha(P, pts, op) {
  const a = pts[pts.length - 1], b = pts[pts.length - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 11;
  P.push(trazo(pts, op));
  P.push(poligono([a, [a[0] - L * Math.cos(ang - 0.4), a[1] - L * Math.sin(ang - 0.4)], [a[0] - L * Math.cos(ang + 0.4), a[1] - L * Math.sin(ang + 0.4)]], { color: op.color, alfa: op.alfa ?? 1 }));
}
/** Recorta los extremos de una polilínea para que empiece y termine en el borde de los círculos. */
function aBorde(pts, r1, r2) {
  const lon = (q) => { let s = 0; for (let i = 1; i < q.length; i++) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return s; };
  const L = lon(pts), rev = [...pts].reverse();
  const corta = (q, d) => { let s = 0; for (let i = 1; i < q.length; i++) { const seg = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (s + seg >= d) { const t = (d - s) / seg; return [[q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t], ...q.slice(i)]; } s += seg; } return q.slice(-1); };
  if (L < r1 + r2 + 4) return pts;
  return corta([...corta(pts, r1)].reverse(), r2).reverse();
}

/** La geometría de las aristas de una máquina: una por pareja de estados, con todas sus etiquetas apiladas. */
export function aristas(M) {
  const grupos = new Map();
  for (const f of filas(M)) {
    const k = `${f.q}>${f.a}`;
    if (!grupos.has(k)) grupos.set(k, { de: f.q, a: f.a, reglas: [] });
    grupos.get(k).reglas.push(f);
  }
  const out = [];
  for (const g of grupos.values()) {
    const [x1, y1] = M.pos[g.de], [x2, y2] = M.pos[g.a];
    let pts, lab;
    if (g.de === g.a) {
      // lazo encima (o debajo si `M.lazosAbajo` lo pide): un arco de circunferencia que sale y vuelve al nodo
      const abajo = M.lazosAbajo?.includes(g.de), s = abajo ? 1 : -1, r = 17, cy = y1 + s * (R_NODO + 13);
      pts = [];
      for (let i = 0; i <= 32; i++) { const ang = Math.PI * 1.17 - (i / 32) * Math.PI * 1.34; pts.push([x1 + r * Math.cos(ang), cy - r * Math.sin(ang)]); }
      if (abajo) pts = pts.map(([px, py]) => [px, 2 * cy - py]);
      lab = [x1, cy + s * (r + 12)];
    } else {
      const doble = grupos.has(`${g.a}>${g.de}`), curva = M.curvas?.[`${g.de}>${g.a}`] ?? (doble ? 0.18 : 0);
      pts = curva ? arco([x1, y1], [x2, y2], curva, 30) : [[x1, y1], [x2, y2]];
      pts = aBorde(pts, R_NODO, R_NODO + 2);
      const mm = recortar(pts, 0.5), m = mm[mm.length - 1], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
      const lado = curva ? Math.sign(curva) : -1; // las rectas, con la etiqueta encima
      lab = [m[0] + (-dy / d) * 15 * lado, m[1] + (dx / d) * 15 * lado];
    }
    // una máquina puede fijar a mano dónde va la etiqueta de una flecha, para evitar cruces
    if (M.etiquetas?.[`${g.de}>${g.a}`]) lab = M.etiquetas[`${g.de}>${g.a}`];
    out.push({ ...g, pts, lab });
  }
  return out;
}

/**
 * Dibuja el grafo. `activo` es el estado actual; `regla` la regla que se está usando (su clave) y `t` su avance,
 * que hace correr una luz por la flecha. `apagar` atenúa todo menos lo activo.
 */
export function grafo(P, M, op = {}) {
  const { activo = null, regla = null, t = 0, alfa = 1, apagar = 0, fin = null, marcarFinales = true, tam = 14, rotulos = true, marcadas = [], colorMarca = ROSA, brilloMarca = 1 } = op;
  for (const g of aristas(M)) {
    const usa = regla && g.reglas.some((f) => f.k === regla), marca = g.reglas.some((f) => marcadas.includes(f.k));
    const a = alfa * (usa || marca ? 1 : 1 - 0.6 * apagar);
    flecha(P, g.pts, { color: usa ? mezcla(GRIS, ORO, Math.min(1, t * 3)) : marca ? mezcla(GRIS, colorMarca, brilloMarca) : GRIS, ancho: usa ? 2.6 : marca ? 2.6 : 1.5, alfa: a * (usa || marca ? 1 : 0.8), brillo: usa ? 10 : marca ? 12 * brilloMarca : 0 });
    if (usa && t > 0 && t < 1) { const p = recortar(g.pts, t); const q = p[p.length - 1]; P.push(luz(q[0], q[1], { r: 6, color: ORO, alfa, brillo: 22 })); }
    if (rotulos && M.lazosEnLinea?.includes(g.de) && g.de === g.a) {
      // todas las reglas del lazo en una sola línea
      const enUso = g.reglas.some((f) => f.k === regla);
      P.push(texto(g.lab[0], g.lab[1], g.reglas.map((f) => etiqueta(M, f)).join('  '), { tam, mono: true, color: enUso ? ORO : TEXTO, alfa: a * (enUso ? 1 : 0.85), brillo: enUso ? 8 : 0 }));
    } else if (rotulos) g.reglas.forEach((f, i) => {
      const enUso = regla === f.k, n = g.reglas.length, dy = (i - (n - 1) / 2) * (tam + 3) * (g.de === g.a ? 1 : 1);
      const yy = g.de === g.a ? g.lab[1] - (M.lazosAbajo?.includes(g.de) ? -1 : 1) * (n - 1 - i) * (tam + 3) : g.lab[1] + dy;
      const mf = marcadas.includes(f.k);
      P.push(texto(g.lab[0], yy, etiqueta(M, f), { tam: enUso || mf ? tam + 1 : tam, mono: true, color: enUso ? ORO : mf ? mezcla(TEXTO, colorMarca, brilloMarca) : TEXTO, alfa: a * (enUso || mf ? 1 : 0.85), brillo: enUso ? 8 : mf ? 8 * brilloMarca : 0 }));
    });
  }
  // flecha de entrada al estado inicial
  const [xi, yi] = M.pos[M.inicial];
  flecha(P, [[xi - R_NODO - 38, yi], [xi - R_NODO - 2, yi]], { color: GRIS, ancho: 1.5, alfa: alfa * (1 - 0.6 * apagar) });
  for (const [q, [x, y]] of Object.entries(M.pos)) {
    const es = q === activo, fin_ = M.finales.includes(q);
    const col = es ? (fin === 'rechaza' ? ROJO : ORO) : fin_ && marcarFinales ? mezcla(CIAN, ORO, 0.25) : CIAN;
    const a = alfa * (es ? 1 : 1 - 0.55 * apagar);
    P.push(circulo(x, y, R_NODO, { color: col, ancho: es ? 2.6 : 1.6, alfa: a, brillo: es ? 22 : 6, relleno: col, alfaRelleno: es ? 0.22 : 0.05 }));
    if (fin_) P.push(circulo(x, y, R_NODO - 5, { color: col, ancho: 1.3, alfa: a, brillo: es ? 12 : 0 }));
    P.push(texto(x, y + 1, q, { tam: 17, color: es ? BLANCO : TEXTO, alfa: a, peso: es ? 600 : 400 }));
  }
}

// ---------------------------------------------------------------- la tabla
/** La tabla de transiciones, con la fila de la regla `activa` resaltada. */
export function tabla(P, M, op = {}) {
  const { x = 760, y = 200, activa = null, alfa = 1, alto = 380, ancho = 310, tam: tamMax = 15, sinNuevo = false } = op;
  const fs = filas(M), cab = M.cintas > 1 ? ['Estado', 'Lee', 'Escribe', 'Mueve', 'Nuevo'] : ['Estado', 'Lee', 'Escribe', 'Mueve', 'Nuevo'];
  const dy = Math.min(26, alto / (fs.length + 1)), tam = Math.min(tamMax, dy * 0.66), cols = [0.1, 0.3, 0.5, 0.7, 0.9].map((c) => x + c * ancho);
  const m = MOV[M.estilo ?? 'num'];
  cab.forEach((c, i) => P.push(texto(cols[i], y, c, { tam: tam * 0.85, color: GRIS, alfa, espaciado: 0.6 })));
  P.push(linea([x, y + dy * 0.55], [x + ancho, y + dy * 0.55], { color: GRIS, ancho: 1, alfa: alfa * 0.5 }));
  fs.forEach((f, r) => {
    const yy = y + (r + 1) * dy, es = f.k === activa;
    if (es) P.push(caja(x - 4, yy - dy / 2, ancho + 8, dy, { color: ORO, radio: 6, alfa, brillo: 12, alfaRelleno: 0.14, ancho: 1.4 }));
    const vals = [f.q, f.lee.join(' '), f.escribe.join(' '), f.mueve.map((v) => m[v]).join(','), f.a];
    vals.forEach((v, i) => P.push(texto(cols[i], yy, v, { tam, mono: i > 0 && i < 4, color: es ? (i === 0 || i === 4 ? BLANCO : ORO) : i === 2 && /[Xxy]/.test(v) ? ROSA : TEXTO, alfa: alfa * (es ? 1 : 0.82) })));
  });
}

// ---------------------------------------------------------------- el veredicto
export function veredicto(P, M, ins, op = {}) {
  const { x = 550, y = 590, alfa = 1, tam = 17 } = op;
  if (!ins.terminado) return;
  const c = ins.conf, blanco = M.blanco, leido = c.cab.map((i, k) => c.cintas[k][i] ?? blanco).join(', ');
  const t = ins.fin === 'acepta' ? `ACEPTA · se trabó en ${c.q}, que es un estado final`
    : ins.fin === 'rechaza' ? `RECHAZA · se trabó en ${c.q} leyendo ${leido}: no hay regla, y ${c.q} no es final`
      : `después de ${ins.N} pasos sigue funcionando…`;
  P.push(texto(x, y, t, { tam, color: ins.fin === 'acepta' ? ORO : ins.fin === 'rechaza' ? ROJO : GRIS, alfa, brillo: 8 }));
}

/**
 * La máquina entera en marcha: cinta arriba, grafo a la izquierda y tabla a la derecha, todos en el instante t.
 * Devuelve el instante, por si la escena quiere añadir algo.
 */
export function maquinaEnMarcha(P, M, entrada, t, op = {}) {
  const { alfa = 1, yCinta = 96, conTabla = true, conGrafo = true, desplazaGrafo = [0, 0], tablaOp = {}, max = 400, visibles = 15, celda = 54, veredictoY = 604, grafoOp = {} } = op;
  const ins = instante(M, entrada, t, { max });
  const c = ins.conf, r = ins.regla;
  const cabPos = c.cab[0] + (r ? r.mueve[0] * ins.fMueve : 0);
  const centro = vista(entrada.length, cabPos, visibles);
  for (let k = 0; k < M.cintas; k++) {
    const ck = c.cab[k] + (r ? r.mueve[k] * ins.fMueve : 0);
    const esc = r ? { pos: c.cab[k], de: r.lee[k], a: r.escribe[k], t: r.escribe[k] === r.lee[k] ? 0 : ins.fEscribe } : null;
    cinta(P, c.cintas[k], { y: yCinta + k * (celda + 64), celda, centro: M.cintas > 1 ? vista(entrada.length, ck, visibles) : centro, cab: ck, blanco: M.blanco, alfa,
      estado: k === 0 ? (ins.fMueve > 0.5 && r ? r.q : c.q) : null, escritura: esc, etiqueta: M.cintas > 1 ? `cinta ${k + 1}` : null, ancho: M.cintas > 1 ? 900 : 1000, x0: M.cintas > 1 ? 590 : 550, cabArriba: k === 0 ? false : false });
  }
  const estadoVis = r && ins.fMueve > 0.5 ? r.q : c.q;
  if (conGrafo) {
    const M2 = desplazaGrafo[0] || desplazaGrafo[1] ? { ...M, pos: Object.fromEntries(Object.entries(M.pos).map(([q, [x, y]]) => [q, [x + desplazaGrafo[0], y + desplazaGrafo[1]]])) } : M;
    grafo(P, M2, { activo: estadoVis, regla: r && ins.f < 0.98 ? `${r.de}|${r.lee.join('|')}` : null, t: ins.fRegla, alfa, fin: ins.terminado ? ins.fin : null, ...grafoOp });
  }
  if (conTabla) tabla(P, M, { activa: r ? `${r.de}|${r.lee.join('|')}` : null, alfa, ...tablaOp });
  veredicto(P, M, ins, { alfa, y: veredictoY });
  return ins;
}

// ---------------------------------------------------------------- editar la entrada con clics
/**
 * Escribir en la cinta con el ratón: un clic en una celda de la entrada cambia su símbolo (en el orden del alfabeto),
 * un clic en la celda siguiente al final añade uno, y un clic en ⌫ borra el último. Devuelve 'repetir' o false.
 */
export function editarEntrada(e, [x, y], { alfabeto, yCinta = 96, celda = 54, maxLargo = 10, x0 = 550, borrar = [1040, 96] } = {}) {
  const w = e.estado.entrada ?? '';
  if (Math.hypot(x - borrar[0], y - borrar[1]) < 24) { if (!w.length) return false; e.estado.entrada = w.slice(0, -1); return 'repetir'; }
  if (Math.abs(y - yCinta) > celda / 2 + 4) return false;
  const centro = vista(w.length + 1, null), i = Math.round((x - x0) / celda + centro);
  if (i >= 0 && i < w.length) { const s = alfabeto[(alfabeto.indexOf(w[i]) + 1) % alfabeto.length]; e.estado.entrada = w.slice(0, i) + s + w.slice(i + 1); return 'repetir'; }
  if (i === w.length && w.length < maxLargo) { e.estado.entrada = w + alfabeto[0]; return 'repetir'; }
  return false;
}
/** La cinta en modo edición: la entrada, una celda «+» al final y el botón ⌫. */
export function cintaEditable(P, M, entrada, { yCinta = 96, celda = 54, alfa = 1, x0 = 550, borrar = [1040, 96] } = {}) {
  const celdas = {}; [...entrada].forEach((s, i) => { celdas[i] = s; });
  const centro = vista(entrada.length + 1, null);
  cinta(P, celdas, { y: yCinta, celda, centro, blanco: M.blanco, alfa, x0 });
  const xMas = x0 + (entrada.length - centro) * celda;
  P.push(texto(xMas, yCinta, '+', { tam: 24, color: ORO, alfa: alfa * 0.8 }));
  P.push(circulo(borrar[0], borrar[1], 20, { color: ROSA, ancho: 1.4, alfa: alfa * 0.8, relleno: ROSA, alfaRelleno: 0.08 }));
  P.push(texto(borrar[0], borrar[1] + 1, '⌫', { tam: 18, color: ROSA, alfa }));
}
