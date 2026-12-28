// Película 9-2 · Cada uno cuenta una vez: un sismógrafo escribe cuántas veces se lleva contado a x. Sube con cada
// conjunto, baja con cada pareja, sube con cada trío… y siempre acaba en 1.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';
import { C } from '../../motor/pascal.js';

/** Los subconjuntos no vacíos de {1..t}, por tamaño: un término de la fórmula por cada uno. */
const subconjuntos = (t) => Array.from({ length: (1 << t) - 1 }, (_, i) => i + 1).map((m) => ({ m, j: [...m.toString(2)].filter((b) => b === '1').length })).sort((a, b) => a.j - b.j || a.m - b.m);
/** Lo contado tras los k primeros términos enteros: 1 − (−1)^k · C(t − 1, k). */
export const parcial = (t, k) => { let s = 0; for (let j = 1; j <= Math.min(k, t); j++) s += (j % 2 ? 1 : -1) * C(t, j); return s; };
const firma = (v) => (v < 0 ? `−${-v}` : `${v}`), conSigno = (v) => (v < 0 ? `−${-v}` : `+${v}`);

/** La rosa de t conjuntos que contienen a x. `luce(i)` enciende el pétalo i. */
function rosa(ctx, cx, cy, R, t, nace, luce, a, late) {
  for (let i = 0; i < t; i++) { const u = clamp(nace - i); if (u <= 0) continue; const b = -Math.PI / 2 + (i / t) * TAU, x = cx + Math.cos(b) * R * 0.52 * (t > 1 ? 1 : 0), y = cy + Math.sin(b) * R * 0.52 * (t > 1 ? 1 : 0), l = luce(i); ctx.fillStyle = rgba(COL.violeta, (0.05 + 0.2 * l) * a * u); ctx.beginPath(); ctx.arc(x, y, R * 0.72 * suave(u), 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(mezcla(COL.violeta, COL.texto, l * 0.7), (0.5 + 0.5 * l) * a * u); ctx.lineWidth = 1.6 + 2.2 * l; ctx.stroke(); }
  brillo(ctx, cx, cy, 34 + late * 14, COL.oro, 0.6 * a); ctx.fillStyle = rgba(COL.tinta, a); ctx.beginPath(); ctx.arc(cx, cy, 17, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(COL.oro, a); ctx.lineWidth = 2.5; ctx.stroke(); rotulo(ctx, 'x', cx, cy + 7, COL.oro, 22, 'center', 700, a);
}
/** El papel del sismógrafo, escrito hasta el término `v` (0 … 2^t − 1). Devuelve lo contado y el término en curso. */
function sismo(ctx, t, v, { x0 = 430, x1 = 900, y0 = 330, u = 36, a = 1, aguja = 1, cab = 70, tam = 25 }) {
  const dx = (x1 - x0) / Math.max(1, t), Y = (q) => y0 - q * u, total = (1 << t) - 1; let hecho = 0, k = 0; while (k < t && hecho + C(t, k + 1) <= v + 1e-6) hecho += C(t, ++k); const f = k < t ? (v - hecho) / C(t, k + 1) : 0, val = parcial(t, k) + (k < t ? (k % 2 ? -1 : 1) * C(t, k + 1) * f : 0);
  ctx.strokeStyle = rgba(COL.gris, 0.55 * a); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 - 10, Y(0)); ctx.lineTo(x1 + 24, Y(0)); ctx.stroke(); rotulo(ctx, '0', x0 - 24, Y(0) + 6, COL.gris, 17, 'center', 600, a); ctx.setLineDash([7, 6]); ctx.strokeStyle = rgba(COL.oro, 0.75 * a); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 - 10, Y(1)); ctx.lineTo(x1 + 24, Y(1)); ctx.stroke(); ctx.setLineDash([]); if (u > 15) rotulo(ctx, '1', x0 - 24, Y(1) + 6, COL.oro, 17, 'center', 700, a);
  for (let j = 1; j <= t; j++) { const c = j % 2 ? COL.cian : COL.rosa, l = j <= k || (j === k + 1 && f > 0) ? 1 : 0.3; ctx.strokeStyle = rgba(COL.gris, 0.16 * a); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + j * dx, cab + 16); ctx.lineTo(x0 + j * dx, 560); ctx.stroke(); rotulo(ctx, conSigno((j % 2 ? 1 : -1) * C(t, j)), x0 + (j - 0.5) * dx, cab, c, tam, 'center', 700, a * l); }
  const L = [[x0, Y(0)]]; for (let j = 1; j <= k; j++) L.push([x0 + j * dx, Y(parcial(t, j))]); if (f > 0) L.push([x0 + (k + f) * dx, Y(val)]); ctx.lineJoin = 'round'; for (let i = 1; i < L.length; i++) { ctx.strokeStyle = rgba(i % 2 ? COL.cian : COL.rosa, a); ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(...L[i - 1]); ctx.lineTo(...L[i]); ctx.stroke(); } ctx.lineJoin = 'miter';
  for (let j = 1; j <= k; j++) { const p = parcial(t, j), arriba = p >= 1; if (dx > 38) rotulo(ctx, firma(p), x0 + j * dx, Y(p) + (arriba ? -14 : 30), j === t ? COL.oro : COL.texto, j === t ? 26 : 20, 'center', 700, a); }
  const [px, py] = L[L.length - 1]; if (aguja > 0) { ctx.strokeStyle = rgba(COL.texto, 0.8 * a * aguja); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 62, Y(0)); ctx.stroke(); ctx.fillStyle = rgba(COL.gris, a * aguja); ctx.beginPath(); ctx.arc(px + 62, Y(0), 7, 0, TAU); ctx.fill(); } const fin = v >= total && t > 0; if (fin) brillo(ctx, px, py, 60, COL.oro, 0.6 * a); ctx.fillStyle = rgba(fin ? COL.oro : COL.texto, a); ctx.beginPath(); ctx.arc(px, py, 7, 0, TAU); ctx.fill(); return { val, k, f };
}
const S3 = subconjuntos(3), S5 = subconjuntos(5), luceEn = (S, v) => { const i = Math.min(S.length - 1, Math.floor(v)); return (p) => (v > 0 && v < S.length && (S[i].m >> p) & 1 ? 1 : 0); };
// Las 31 fichas de «Por qué»: arriba las que suman y abajo las que restan, en columnas por tamaño.
const FICHAS = S5.map(({ m, j }) => ({ m, j, nom: [1, 2, 3, 4, 5].filter((i) => (m >> (i - 1)) & 1).join('') })), SITIO = new Map();
[1, 2, 3, 4, 5].forEach((j) => { const L = FICHAS.filter((f) => f.j === j).sort((a, b) => (a.m & 1) - (b.m & 1) || a.m - b.m); L.forEach((f, i) => { const n = L.length, col = n > 1 ? i % 2 : 0.5, fila = Math.floor(i / 2); SITIO.set(f.m, [150 + (j - 1) * 175 + (col - 0.5) * 52, 318 + (j % 2 ? -1 : 1) * (44 + fila * 44)]); }); });
const PAREJAS = FICHAS.filter((f) => !(f.m & 1)).map((f) => [f.m, f.m | 1]);

export default {
  W: 1000, H: 620,
  descripcion: 'Un sismógrafo anota cuántas veces se ha contado a un elemento que está en 5 conjuntos: 5, −5, 5, 0 y al final 1; las fichas se cancelan de dos en dos y solo queda una.',
  estado: () => ({ t: 5, v: 0, entra: 0, k3: 0, crece: 0, k5: 0, fichas: 0, pares: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'x está en 3 conjuntos. La fórmula lo suma por cada <span class="c">conjunto</span>, lo resta por cada <span class="r">pareja</span> y lo suma por el <span class="c">trío</span>: $3 - 3 + 1$. Justo <span class="o">1</span>. ¿Casualidad?',
    'Seguir a uno': 'Ahora x está en <b>5</b> conjuntos. La fórmula lo nombra 31 veces: una por cada grupo de conjuntos que se cruzan en él.',
    'El giro': 'La aguja anota lo contado: sube 5, baja 10, sube 10, baja 5, sube 1. Da bandazos de lado a lado… y se para en <span class="o">1</span>.',
    'Por qué': 'Cada ficha es un grupo de conjuntos. Junta cada grupo <b>sin</b> el 1 con el mismo grupo <b>más</b> el 1: uno suma y el otro resta, y se cancelan. Solo el grupo $\\{1\\}$ se queda sin pareja, porque la suya sería el grupo vacío.',
    'Póster': 'Esté x en 1, 2, 3… o 6 conjuntos, la aguja siempre acaba en <span class="o">1</span>: $\\binom{t}{1} - \\binom{t}{2} + \\binom{t}{3} - \\cdots = 1$.',
  },
  leyendaTocar: 'Elige en cuántos conjuntos está x. Arrastra a lo ancho sobre el papel para avanzar o retroceder la aguja.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4 }).to(st, { k3: 7, duration: 4.4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Seguir a uno').to(st, { crece: 1, duration: 2.4, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { k5: 31, duration: 10, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Por qué').to(st, { fichas: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1.6 }).to(st, { pares: 1, duration: 6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 3.2, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const late = Math.sin(t * 3) * 0.5 + 0.5, [a3, a5] = relevo(st.crece), [fuera, dentro] = relevo(clamp(st.fichas * 2)), sig = clamp(st.poster * 4), en = 1 - clamp(st.poster * 5);
    // --- la rosa y el papel
    if (st.fichas < 0.5) {
      const nace = 3 * clamp(st.entra * 1.4) + 2 * clamp(st.crece * 2 - 1), n = st.crece < 0.5 ? 3 : 5, S = n === 3 ? S3 : S5, v = n === 3 ? st.k3 : st.k5, luce = luceEn(S, v), al = st.entra * fuera; rosa(ctx, 205, 300, 145, n, n === 3 ? nace : 5 * clamp(st.crece * 2 - 1), luce, al * (n === 3 ? a3 : a5), late);
      rotuloColores(ctx, [['x está en ', COL.gris], [n, COL.violeta], [' conjuntos', COL.gris]], 205, 545, 22, 600, al * (n === 3 ? a3 : a5), 'center'); if (v > 0 && v < S.length) { const q = S[Math.floor(v)]; rotuloColores(ctx, [[q.j % 2 ? '+1' : '−1', q.j % 2 ? COL.cian : COL.rosa]], 205, 95, 34, 700, al, 'center'); }
      sismo(ctx, n, v, { a: al * (n === 3 ? a3 : a5), u: n === 3 ? 58 : 36, y0: n === 3 ? 360 : 330 });
    }
    // --- las fichas que se cancelan
    if (dentro > 0 && en > 0) {
      ctx.strokeStyle = rgba(COL.gris, 0.5 * dentro * en); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(60, 318); ctx.lineTo(940, 318); ctx.stroke(); const vac = clamp(st.pares * 4); [1, 2, 3, 4, 5].forEach((j) => rotulo(ctx, conSigno((j % 2 ? 1 : -1) * C(5, j)), 150 + (j - 1) * 175, j % 2 ? 372 : 282, j % 2 ? COL.cian : COL.rosa, 28, 'center', 700, dentro * en * (1 - vac)));
      const dib = (m, x, y, a, k = 1) => { const f = FICHAS.find((q) => q.m === m); cuenta(ctx, x, y, 19 * k, f.j % 2 ? COL.cian : COL.rosa, a, f.nom); };
      PAREJAS.forEach(([p, q], i) => { const nace = (m) => clamp(st.fichas * 3 - 1 - (FICHAS.findIndex((f) => f.m === m) / 31)), v = clamp(st.pares * 5.2 - 0.5 - (i / PAREJAS.length) * 3.4), g = cubica(clamp(v * 1.3)), [x1, y1] = SITIO.get(p), [x2, y2] = SITIO.get(q), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vive = 1 - clamp((v - 0.72) * 8); if (v > 0 && v < 0.75) { ctx.strokeStyle = rgba(COL.texto, 0.35 * en); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(lerp(x1, mx, g), lerp(y1, my, g)); ctx.lineTo(lerp(x2, mx, g), lerp(y2, my, g)); ctx.stroke(); } if (vive > 0) { dib(p, lerp(x1, mx - 12, g), lerp(y1, my, g), nace(p) * vive * en); dib(q, lerp(x2, mx + 12, g), lerp(y2, my, g), nace(q) * vive * en); } const d = clamp((v - 0.72) / 0.28); if (d > 0 && d < 1) { ctx.strokeStyle = rgba(COL.texto, (1 - d) * en); ctx.lineWidth = 2.4 * (1 - d); ctx.beginPath(); ctx.arc(mx, my, 12 + d * 34, 0, TAU); ctx.stroke(); } });
      const s = clamp(st.pares * 6 - 5), [sx, sy] = SITIO.get(1), n1 = clamp(st.fichas * 3 - 1); if (s > 0) brillo(ctx, lerp(sx, 500, cubica(s)), lerp(sy, 270, cubica(s)), 130 * s, COL.oro, 0.6 * en); cuenta(ctx, lerp(sx, 500, cubica(s)), lerp(sy, 270, cubica(s)), lerp(19, 46, cubica(s)), mezcla(COL.cian, COL.oro, s), n1 * en, '1'); rotuloColores(ctx, [['queda una sola ficha: ', COL.gris], ['+1', COL.oro]], 500, 420, 28, 700, clamp(s * 3 - 2) * en, 'center');
    }
    // --- las seis trazas que acaban en el mismo punto
    if (sig >= 1 || st.poster > 0.25) {
      const p = clamp((st.poster - 0.25) / 0.75), x0 = 100, w = 760, y0 = 335, u = 21, Y = (v) => y0 - v * u; ctx.strokeStyle = rgba(COL.gris, 0.5 * clamp(p * 5)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x0 + w + 40, Y(0)); ctx.stroke(); rotulo(ctx, '0', x0 - 18, Y(0) + 6, COL.gris, 18, 'center', 600, clamp(p * 5));
      for (let n = 6; n >= 1; n--) { const c = mezcla(COL.cian, COL.violeta, (n - 1) / 5), v = clamp(p * 1.5 - (6 - n) * 0.09) * n, L = [[x0, Y(0)]]; for (let k = 1; k <= Math.floor(v); k++) L.push([x0 + (k / n) * w, Y(parcial(n, k))]); const k = Math.floor(v); if (v > k && k < n) L.push([x0 + (v / n) * w, Y(lerp(parcial(n, k), parcial(n, k + 1), v - k))]); ctx.strokeStyle = rgba(c, 0.95); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); L.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); ctx.lineJoin = 'miter'; if (n > 1) rotulo(ctx, n === 6 ? 't = 6' : n, x0 + w / n - (n === 6 ? 14 : 0), Y(n) - 12, c, 19, 'center', 700, clamp(v - 1)); }
      const f = clamp(p * 5 - 4); brillo(ctx, x0 + w, Y(1), 70, COL.oro, 0.7 * f); ctx.fillStyle = rgba(COL.oro, f); ctx.beginPath(); ctx.arc(x0 + w, Y(1), 9, 0, TAU); ctx.fill(); rotulo(ctx, '1', x0 + w + 32, Y(1) + 12, COL.oro, 40, 'center', 700, f); rotulo(ctx, 'siempre se para en 1', 500, 590, COL.oro, 26, 'center', 600, f);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { t: 5, v: 31 }); P.decir('<b>Reto:</b> hay un $t$ con el que la aguja llega a separarse <b>exactamente 35</b> del 1. ¿Cuál? Fíjate en la fila de distancias.'); },
    salir(st) { Object.assign(st, { t: 5, v: 0 }); },
    abajo(x, y, st) { arrastra(x, st); },
    mover(x, y, st, P, agarrando) { if (agarrando) arrastra(x, st); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">x está en</span><button type="button" data-v="-1">−</button><span class="valor vt"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="ini">al principio</button><button type="button" class="paso">un término</button><button type="button" class="fin">hasta el final</button></div>';
      const pinta = () => { div.querySelector('.vt').textContent = st.t; }, total = () => (1 << st.t) - 1; pinta();
      div.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { st.parar('v'); st.t = clamp(st.t + +b.dataset.v, 0, 10); st.v = total(); pinta(); dice(st, P); }));
      div.querySelector('.ini').addEventListener('click', () => { st.parar('v'); st.v = 0; }); div.querySelector('.fin').addEventListener('click', () => { st.anima({ v: total(), duration: 2.4, ease: 'none' }); dice(st, P); });
      div.querySelector('.paso').addEventListener('click', () => { st.parar('v'); let h = 0, k = 0; while (k < st.t && h + C(st.t, k + 1) <= st.v + 1e-6) h += C(st.t, ++k); if (k < st.t) st.anima({ v: h + C(st.t, k + 1), duration: 0.8, ease: 'none' }); });
    },
  },
};
function arrastra(x, st) { const { t } = st, f = clamp((x - 430) / 470) * t, k = Math.min(t - 1, Math.floor(f)); if (t < 1) return; st.parar('v'); let h = 0; for (let j = 1; j <= k; j++) h += C(t, j); st.v = f >= t ? (1 << t) - 1 : h + (f - k) * C(t, k + 1); }
function dice(st, P) {
  const { t } = st; if (t === 0) { P.decir('x no está en ningún conjunto: la fórmula no lo nombra nunca y cuenta 0. También está bien: no es de la unión.'); return; } const D = Array.from({ length: t }, (_, i) => C(t - 1, i + 1));
  P.decir(t === 8 ? '<b class="o">¡Es 8!</b> Las distancias son 7, 21, 35, 35, 21, 7, 1, 0: la <b>fila 7</b> del triángulo de Pascal. Tras $k$ términos, la aguja está a $\\binom{t-1}{k}$ del 1.' : `Con ${t}, lo máximo que se separa del 1 es ${Math.max(...D)}. ${t > 2 ? '¿Te suenan esas distancias?' : ''}`);
}
function pintarTocar(ctx, st, t) {
  const n = st.t, S = n ? subconjuntos(n) : [], v = clamp(st.v, 0, S.length), ext = Math.max(2, ...Array.from({ length: n }, (_, i) => Math.abs(parcial(n, i + 1)))), u = Math.min(58, 165 / ext); rosa(ctx, 205, 275, 145, n, n, luceEn(S, v), 1, Math.sin(t * 3) * 0.5 + 0.5); rotuloColores(ctx, [['x está en ', COL.gris], [n, COL.violeta], [n === 1 ? ' conjunto' : ' conjuntos', COL.gris]], 205, 505, 21, 600, 1, 'center');
  const { val, k, f } = sismo(ctx, n, v, { u, y0: 310, cab: 58, tam: n > 7 ? 17 : 23 }); rotuloColores(ctx, [['contado: ', COL.gris], [firma(Math.round(val)), v >= S.length && n ? COL.oro : COL.texto]], 205, 545, 23, 700, 1, 'center'); void f; if (!n) return;
  rotulo(ctx, 'distancia al 1', 415, 596, COL.gris, 16, 'right', 600, 1); for (let j = 1; j <= k; j++) rotulo(ctx, C(n - 1, j), 430 + (j * 470) / n, 596, COL.texto, n > 7 ? 16 : 20, 'center', 700, 1);
}
