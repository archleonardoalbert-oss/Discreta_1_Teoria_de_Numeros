// Película 9-4 · Caminos sombreados: los 3003 caminos dibujados a la vez como hilos translúcidos. Los segmentos sombreados
// son puertas; quedarse con los que cruzan exactamente dos adelgaza el enjambre hasta su silueta dorada.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo, distanciaSegmento } from '../../motor/pinceles.js';
import { C } from '../../motor/pascal.js';

const W = 10, H = 5, S = 65, X0 = 62, Y0 = 480, px = (c, f) => [X0 + c * S, Y0 - f * S];
const PUERTAS = { AB: [2, 2, 0], CD: [4, 2, 0], EF: [6, 2, 1], GH: [7, 2, 1] }, NOMBRES = Object.keys(PUERTAS), clave = (c, f, v) => `${c},${f},${v}`, INDICE = Object.fromEntries(NOMBRES.map((n, i) => [clave(...PUERTAS[n]), i]));
const azar = (i) => { const v = Math.sin(i * 78.233) * 43758.5453; return v - Math.floor(v); };
// Los 3003 caminos: qué pasos son hacia arriba, y por qué puertas pasan.
const CAMINOS = (() => { const L = []; for (let a = 0; a < 15; a++) for (let b = a + 1; b < 15; b++) for (let c = b + 1; c < 15; c++) for (let d = c + 1; d < 15; d++) for (let e = d + 1; e < 15; e++) { const up = new Set([a, b, c, d, e]), P = [[0, 0]]; let x = 0, y = 0, m = 0; for (let i = 0; i < 15; i++) { const v = up.has(i) ? 1 : 0, q = INDICE[clave(x, y, v)]; if (q !== undefined) m |= 1 << q; if (v) y++; else x++; P.push([x, y]); } L.push({ P, m, n: [0, 1, 2, 3].filter((i) => (m >> i) & 1).length }); } return L; })();
const POR = NOMBRES.map((_, i) => CAMINOS.filter((k) => (k.m >> i) & 1).length), CON = [0, 1, 2, 3].map((n) => CAMINOS.filter((k) => k.n === n).length);
const MUESTRAS = [[0, 1, 3, 9, 14], [2, 3, 6, 11, 12], [3, 7, 8, 10, 13], [5, 6, 9, 10, 11]].map((U) => { const P = [[0, 0]]; let x = 0, y = 0; for (let i = 0; i < 15; i++) { if (U.includes(i)) y++; else x++; P.push([x, y]); } return P; });

// Las capas: cada una es un puñado de hilos dibujado una sola vez, y luego solo se compone.
const CAPAS = new Map(), ESC = 2;
function capa(id, vale, color, alfa, ancho = 1) {
  if (CAPAS.has(id)) return CAPAS.get(id); if (typeof document === 'undefined') return null;
  const l = document.createElement('canvas'); l.width = 760 * ESC; l.height = 420 * ESC; const g = l.getContext('2d'); g.scale(ESC, ESC); g.translate(0, -110); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(color, alfa); g.lineWidth = ancho; g.lineJoin = 'round';
  CAMINOS.forEach((k, i) => { if (!vale(k)) return; const dx = (azar(i) - 0.5) * 22, dy = (azar(i + 5000) - 0.5) * 22; g.beginPath(); k.P.forEach(([c, f], j) => { const e = Math.min(1, Math.min(j, 15 - j) / 1.5), [x, y] = px(c, f); if (j) g.lineTo(x + dx * e, y + dy * e); else g.moveTo(x, y); }); g.stroke(); });
  CAPAS.set(id, l); return l;
}
const pega = (ctx, l, a) => { if (!l || a <= 0.003) return; ctx.globalAlpha = clamp(a); ctx.drawImage(l, 0, 110, 760, 420); ctx.globalAlpha = 1; };
/** Deja ver solo lo que está a `s` pasos o menos de O: el frente del enjambre es una antidiagonal. */
const frente = (ctx, s, dibuja) => { if (s >= 15) return dibuja(); const u = (s + 0.15) * S; ctx.save(); ctx.beginPath(); ctx.moveTo(X0 - 60, Y0 + 60); ctx.lineTo(X0 + u + 60, Y0 + 60); ctx.lineTo(X0 - 60, Y0 - u - 60); ctx.closePath(); ctx.clip(); dibuja(); ctx.restore(); };
function rejilla(ctx, a, w = W, h = H) { ctx.strokeStyle = rgba(COL.gris, 0.3 * a); ctx.lineWidth = 1; for (let c = 0; c <= w; c++) { ctx.beginPath(); ctx.moveTo(...px(c, 0)); ctx.lineTo(...px(c, h)); ctx.stroke(); } for (let f = 0; f <= h; f++) { ctx.beginPath(); ctx.moveTo(...px(0, f)); ctx.lineTo(...px(w, f)); ctx.stroke(); } }
function extremo(ctx, c, f, n, a, col = COL.oro) { const [x, y] = px(c, f); brillo(ctx, x, y, 34, col, 0.5 * a); ctx.fillStyle = rgba(COL.tinta, a); ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(col, a); ctx.lineWidth = 2.5; ctx.stroke(); rotulo(ctx, n, x, y + 6, col, 18, 'center', 700, a); }
function puerta(ctx, [c, f, v], a, c2 = COL.cian, ancho = 8) { if (a <= 0) return; const [x1, y1] = px(c, f), [x2, y2] = px(c + (v ? 0 : 1), f + (v ? 1 : 0)); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(c2, 0.25 * a); ctx.lineWidth = ancho * 2.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = rgba(c2, a); ctx.lineWidth = ancho; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineCap = 'butt'; }
const RP = { AB: [2.5, 2, 0, 32], CD: [4.5, 2, 0, 32], EF: [6, 2.5, -30, 6], GH: [7, 2.5, 30, 6] };
const nombrePuerta = (ctx, n, a, c = COL.cian) => { const [q, r, dx, dy] = RP[n], [x, y] = px(q, r); rotulo(ctx, n, x + dx, y + dy, c, 19, 'center', 700, a); };

export default {
  W: 1000, H: 620,
  descripcion: 'Los 3003 caminos de una cuadrícula de 10 por 5 dibujados a la vez; al quedarse con los que cruzan exactamente dos de las cuatro puertas quedan 411, en oro.',
  estado: () => ({ entra: 0, viaje: 0, enj: 0, puertas: 0, por: 0, filtra: 0, cuenta: 0, poster: 0, D: null, O: [0, 0], P: [10, 5], toma: null, sobre: null }),
  leyendas: {
    'Gancho': 'De O a P, siempre hacia la derecha o hacia arriba: 10 pasos y 5 pasos. Hay cuatro segmentos sombreados. ¿Cuántos caminos cruzan <b>exactamente dos</b>?',
    'El enjambre': 'Aquí están <b>todos</b> a la vez: $\\binom{15}{5} = 3003$ caminos. Brilla más por donde pasan más.',
    'Puertas': 'Cada segmento sombreado es una <span class="c">puerta</span>. Los que cruzan AB son los que van de O a A, por los que van de B a P: $6 \\cdot 120 = 720$. Con las cuatro, $S_1 = 2340$.',
    'El giro': 'Fuera los que no cruzan ninguna, los que cruzan una y los que cruzan tres. El enjambre se adelgaza hasta los <span class="o">411</span> que cruzan justo dos.',
    'Póster': 'Sin enumerar nada: $N(2) = S_2 - \\binom{3}{1}S_3 + \\binom{4}{2}S_4 = 861 - 3 \\cdot 150 + 0 = 411$.',
  },
  leyendaTocar: 'Haz clic en un segmento para poner o quitar una puerta, y arrastra O y P. El grosor de cada segmento es la parte de los caminos que pasa por él.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4 }).to(st, { viaje: 4, duration: 5.6, ease: 'none' })
      .addLabel('El enjambre').to(st, { enj: 15, duration: 5.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Puertas').to(st, { puertas: 1, duration: 0.8 }).to(st, { por: 4, duration: 9, ease: 'none' }).to({}, { duration: 1.2 })
      .addLabel('El giro').to(st, { filtra: 3, duration: 6.6, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster), en = clamp(st.enj * 2), F = [0, 1, 2].map((i) => clamp(st.filtra - i)), k = Math.min(3, Math.floor(st.por)), dentro = st.por > 0 && st.por < 4, f = st.por - k, ver = dentro ? Math.min(clamp(f * 5), clamp((1 - f) * 6)) : 0; rejilla(ctx, st.entra);
    // --- los hilos: cuatro capas, según cuántas puertas cruzan
    frente(ctx, st.enj, () => { const base = 1 - 0.82 * ver; pega(ctx, capa('0', (q) => q.n === 0, COL.violeta, 0.034), base * (1 - F[0])); pega(ctx, capa('1', (q) => q.n === 1, COL.violeta, 0.034), base * (1 - F[1])); pega(ctx, capa('3', (q) => q.n === 3, COL.violeta, 0.034), base * (1 - F[2])); pega(ctx, capa('2', (q) => q.n === 2, COL.violeta, 0.034), base * (1 - F[2])); pega(ctx, capa('2o', (q) => q.n === 2, COL.oro, 0.1), F[2]); if (ver > 0) pega(ctx, capa(`p${k}`, (q) => (q.m >> k) & 1, COL.cian, 0.055), ver); });
    // --- un camino cualquiera, y otro, y otro
    if (st.viaje > 0 && en < 1) { const q = Math.min(3, Math.floor(st.viaje)), u = st.viaje >= 4 ? 1 : clamp((st.viaje - q) * 1.25), P = MUESTRAS[q], s = u * 15, i = Math.min(14, Math.floor(s)), a = 1 - en, [xa, ya] = px(...P[i]), [xb, yb] = px(...P[i + 1]), x = lerp(xa, xb, s - i), y = lerp(ya, yb, s - i); ctx.strokeStyle = rgba(COL.violeta, a); ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...px(0, 0)); for (let j = 1; j <= i; j++) ctx.lineTo(...px(...P[j])); ctx.lineTo(x, y); ctx.stroke(); ctx.lineJoin = 'miter'; brillo(ctx, x, y, 26, COL.texto, 0.7 * a); ctx.fillStyle = rgba(COL.texto, a); ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); }
    NOMBRES.forEach((n, i) => { const luz = Math.max(st.entra * (st.enj > 0 && st.puertas <= 0 ? 0.35 : 0.7), st.puertas), sola = dentro ? lerp(1, i === k ? 1 : 0.3, ver) : 1; puerta(ctx, PUERTAS[n], luz * sola * st.entra); nombrePuerta(ctx, n, luz * sola * st.entra); }); extremo(ctx, 0, 0, 'O', st.entra); extremo(ctx, W, H, 'P', st.entra);
    // --- las cuentas
    if (re > 0) {
      const g = st.entra * re * (1 - clamp(st.enj * 1.5)); rotulo(ctx, '10 pasos', 855, 190, COL.gris, 24, 'center', 600, g); rotulo(ctx, 'a la derecha', 855, 218, COL.gris, 18, 'center', 600, g); rotulo(ctx, '5 pasos', 855, 280, COL.gris, 24, 'center', 600, g); rotulo(ctx, 'hacia arriba', 855, 308, COL.gris, 18, 'center', 600, g);
      const s = Math.floor(st.enj + 1e-6), nn = Array.from({ length: H + 1 }, (_, v) => (s - v >= 0 && s - v <= W ? C(s, v) : 0)).reduce((a, b) => a + b, 0), a1 = clamp(st.enj - 1) * re * (1 - clamp(st.puertas * 1.6)); if (a1 > 0) { rotulo(ctx, nn, 855, 270, COL.texto, 66, 'center', 700, a1); rotulo(ctx, `caminos de ${s} ${s === 1 ? 'paso' : 'pasos'}`, 855, 312, COL.gris, 21, 'center', 600, a1); }
      const a2 = re * (1 - clamp(st.filtra * 4)); if (st.por > 0 && a2 > 0) { NOMBRES.forEach((n, i) => { const u = clamp((st.por - i) * 3 - 0.6); rotulo(ctx, `por ${n}`, 755, 190 + i * 44, i === k && dentro ? COL.cian : COL.gris, 22, 'left', 600, u * a2); rotulo(ctx, POR[i], 955, 190 + i * 44, i === k && dentro ? COL.cian : COL.texto, 24, 'right', 700, u * a2); }); const u = clamp((st.por - 3.6) * 3) * a2; ctx.strokeStyle = rgba(COL.gris, 0.6 * u); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(752, 344); ctx.lineTo(958, 344); ctx.stroke(); rotuloColores(ctx, [['S', COL.texto], ['1', COL.texto, -1]], 755, 384, 27, 700, u); rotulo(ctx, 2340, 955, 384, COL.texto, 27, 'right', 700, u); }
      if (st.filtra > 0) { const a3 = re * clamp(st.filtra * 4 - 1); rotulo(ctx, 'puertas que cruzan', 855, 150, COL.gris, 18, 'center', 600, a3); [0, 1, 2, 3].forEach((n) => { const y = 200 + n * 62, fuera = n === 0 ? F[0] : n === 1 ? F[1] : n === 3 ? F[2] : 0, oro = n === 2 ? F[2] : 0, c = mezcla(COL.texto, COL.oro, oro), a = a3 * (1 - 0.62 * fuera); rotulo(ctx, n, 762, y, mezcla(COL.gris, COL.oro, oro), 24, 'center', 700, a); const w = (CON[n] / CON[0]) * 100; ctx.fillStyle = rgba(mezcla(COL.violeta, COL.oro, oro), 0.6 * a); ctx.fillRect(785, y - 18, w, 22); rotulo(ctx, CON[n], 958, y, c, 24, 'right', 700, a); if (fuera > 0) { ctx.strokeStyle = rgba(COL.rosa, a3); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(748, y - 7); ctx.lineTo(748 + 214 * cubica(fuera), y - 7); ctx.stroke(); } }); }
    }
    if (po > 0) { rotulo(ctx, 'exactamente dos', 855, 150, COL.oro, 21, 'center', 600, po); rotulo(ctx, '411', 855, 228, COL.oro, 72, 'center', 700, po); rotuloColores(ctx, [['S', COL.texto], ['2', COL.texto, -1], [' − 3·S', COL.texto], ['3', COL.texto, -1], [' + 6·S', COL.texto], ['4', COL.texto, -1]], 855, 310, 23, 700, po, 'center'); rotulo(ctx, '861 − 450 + 0', 855, 350, COL.gris, 23, 'center', 600, po); rotulo(ctx, 'de 3003 caminos', 855, 420, COL.gris, 18, 'center', 600, po); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { D: [clave(...PUERTAS.AB), clave(...PUERTAS.EF)], O: [0, 0], P: [10, 5], toma: null }); P.decir('<b>Reto:</b> quita las puertas y pon <b>una sola</b> por la que pase la mitad de los caminos, o lo más cerca posible.'); },
    salir(st) { Object.assign(st, { D: null, O: [0, 0], P: [10, 5], toma: null, sobre: null }); },
    abajo(x, y, st, P) { const cerca = ([c, f]) => Math.hypot(px(c, f)[0] - x, px(c, f)[1] - y) < 22; if (cerca(st.O)) { st.toma = 'O'; return; } if (cerca(st.P)) { st.toma = 'P'; return; } const e = arista(x, y); if (!e) return; const k = clave(...e); st.D = st.D.includes(k) ? st.D.filter((q) => q !== k) : [...st.D, k].slice(-8); dice(st, P); },
    mover(x, y, st, P, agarrando) { st.sobre = arista(x, y); if (!agarrando || !st.toma) return; const c = Math.round((x - X0) / S), f = Math.round((Y0 - y) / S); if (st.toma === 'O') st.O = [clamp(c, 0, st.P[0]), clamp(f, 0, st.P[1])]; else st.P = [clamp(c, st.O[0], W), clamp(f, st.O[1], H)]; if (st.O.join() === st.P.join()) { if (st.toma === 'O') st.O = [Math.max(0, st.P[0] - 1), st.P[1]]; else st.P = [Math.min(W, st.O[0] + 1), st.O[1]]; if (st.O.join() === st.P.join()) Object.assign(st, { O: [0, 0], P: [W, H] }); } },
    arriba(st, P) { if (st.toma) { st.toma = null; dice(st, P); } },
    panel(div, st, P) { div.innerHTML = '<div class="fila"><button type="button" class="n">quitar puertas</button><button type="button" class="c">las cuatro de clase</button></div><div class="fila"><button type="button" class="o">O y P a las esquinas</button></div>'; div.querySelector('.n').addEventListener('click', () => { st.D = []; dice(st, P); }); div.querySelector('.c').addEventListener('click', () => { st.D = NOMBRES.map((n) => clave(...PUERTAS[n])); Object.assign(st, { O: [0, 0], P: [W, H] }); dice(st, P); }); div.querySelector('.o').addEventListener('click', () => { Object.assign(st, { O: [0, 0], P: [W, H] }); dice(st, P); }); },
  },
};
const ARISTAS = []; for (let c = 0; c <= W; c++) for (let f = 0; f <= H; f++) { if (c < W) ARISTAS.push([c, f, 0]); if (f < H) ARISTAS.push([c, f, 1]); }
function arista(x, y) { let b = null, d = 16; for (const [c, f, v] of ARISTAS) { const h = distanciaSegmento(x, y, ...px(c, f), ...px(c + (v ? 0 : 1), f + (v ? 1 : 0))); if (h < d) { d = h; b = [c, f, v]; } } return b; }
const cam = (a, b) => (b[0] < a[0] || b[1] < a[1] ? 0 : C(b[0] - a[0] + b[1] - a[1], b[0] - a[0]));
const pasa = (st, [c, f, v]) => cam(st.O, [c, f]) * cam([c + (v ? 0 : 1), f + (v ? 1 : 0)], st.P);
/** Cuántos caminos cruzan 0, 1, 2… puertas, contados casilla a casilla. */
function reparto(st) { const D = new Set(st.D), M = new Map(), [a, b] = st.O, [c, d] = st.P; for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) { const v = Array(st.D.length + 1).fill(0); if (x === a && y === b) v[0] = 1; for (const [px1, py1, k] of [[x - 1, y, 0], [x, y - 1, 1]]) { const u = M.get(`${px1},${py1}`); if (!u) continue; const s = D.has(clave(px1, py1, k)) ? 1 : 0; u.forEach((q, i) => { if (q) v[i + s] += q; }); } M.set(`${x},${y}`, v); } return M.get(`${c},${d}`); }
function dice(st, P) {
  const T = cam(st.O, st.P); if (st.D.length !== 1) { const R = reparto(st); P.decir(st.D.length ? `De los ${T} caminos, ${R.map((v, i) => [v, i]).filter(([v]) => v).map(([v, i]) => `${v} ${v === 1 ? 'cruza' : 'cruzan'} ${i}`).join(', ')}.` : `Sin puertas hay ${T} caminos. Pon <b>una</b> en el sitio justo.`); return; }
  const n = pasa(st, st.D[0].split(',').map(Number)), dif = (v) => Math.abs(2 * v - T), mejor = Math.min(...ARISTAS.map((e) => dif(pasa(st, e)))), pc = `${n} de ${T}, el ${((100 * n) / T).toFixed(1).replace('.', ',')} %`; P.decir(dif(n) === mejor ? `<b class="o">¡${mejor ? 'No hay ninguna más cerca' : 'Justo la mitad'}!</b> ${pc}. ${mejor ? 'Ahora mueve O o P: ¿cuándo sale la mitad <b>exacta</b>?' : ''}` : `Por ahí pasan ${pc}. Se puede afinar más.`);
}
function pintarTocar(ctx, st, t) {
  st.D ??= []; const T = cam(st.O, st.P); rejilla(ctx, 1); for (const e of ARISTAS) { const q = pasa(st, e) / T; if (q <= 0) continue; const [c, f, v] = e; ctx.strokeStyle = rgba(mezcla(COL.violeta, COL.texto, q * 0.5), 0.25 + 0.75 * Math.sqrt(q)); ctx.lineWidth = 1 + 17 * q; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...px(c, f)); ctx.lineTo(...px(c + (v ? 0 : 1), f + (v ? 1 : 0))); ctx.stroke(); } ctx.lineCap = 'butt';
  if (st.sobre && !st.toma) { const n = pasa(st, st.sobre); puerta(ctx, st.sobre, 0.4, COL.texto, 4); rotuloColores(ctx, [['por aquí pasan ', COL.gris], [n, COL.cian], [` de ${T}`, COL.gris]], 370, 560, 22, 600, 1, 'center'); } st.D.forEach((k) => puerta(ctx, k.split(',').map(Number), 0.85 + 0.15 * Math.sin(t * 3), COL.cian, 7)); extremo(ctx, ...st.O, 'O', 1); extremo(ctx, ...st.P, 'P', 1);
  rotulo(ctx, 'caminos', 855, 108, COL.gris, 18, 'center', 600, 1); rotulo(ctx, T, 855, 166, COL.texto, 50, 'center', 700, 1); rotulo(ctx, 'puertas que cruzan', 855, 222, COL.gris, 17, 'center', 600, 1); const R = reparto(st), max = Math.max(...R); let fin = R.length; while (fin > 1 && !R[fin - 1]) fin--; for (let i = 0; i < fin; i++) { const y = 262 + i * 40; rotulo(ctx, i, 760, y, COL.gris, 21, 'center', 700, 1); ctx.fillStyle = rgba(i ? COL.cian : COL.gris, 0.5); ctx.fillRect(780, y - 17, (R[i] / max) * 105, 21); rotulo(ctx, R[i], 960, y, COL.texto, 21, 'right', 700, 1); }
}
