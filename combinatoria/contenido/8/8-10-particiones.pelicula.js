// Película 8-10 · Stirling y Bell: cada grupo es una isla de mercurio que envuelve a sus miembros. Las 15 maneras de
// agrupar a 4 amigos se transforman unas en otras fundiendo y separando gotas: 1 + 7 + 6 + 1.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, LETRAS = 'abcdef', TONO = [COL.violeta, COL.cian, COL.texto, COL.rosa, COL.oro, mezcla(COL.violeta, COL.cian, 0.5)];
/** Las particiones de n amigos como cadenas: p[i] = número de la isla de i, numeradas por orden de llegada. */
export const particiones = (n) => { let L = [[]]; for (let i = 0; i < n; i++) L = L.flatMap((p) => { const k = Math.max(-1, ...p) + 1; return Array.from({ length: k + 1 }, (_, g) => [...p, g]); }); return L; };
export const S = (n, k) => (n === k ? 1 : k < 1 || k > n ? 0 : S(n - 1, k - 1) + k * S(n - 1, k));
const islas = (p) => Math.max(...p) + 1, normal = (p) => { const m = new Map(); return p.map((g) => { if (!m.has(g)) m.set(g, m.size); return m.get(g); }); };

/** Una gota que envuelve los puntos P: círculos unidos por cuellos. `U(i, j)` (0…1) es lo soldados que están i y j. */
function gota(ctx, P, r, U, c, alfa, luz = 0) {
  const traza = () => { ctx.beginPath(); for (const [x, y] of P) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const u = U(i, j); if (u <= 0.02) continue; const [x1, y1] = P[i], [x2, y2] = P[j], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y2 - y1) / d, ny = -(x2 - x1) / d, w = r * 0.86, m = r * lerp(-0.35, 0.72, u), mx = (x1 + x2) / 2, my = (y1 + y2) / 2; if (m <= 0) { for (const [xa, ya, s] of [[x1, y1, 1], [x2, y2, -1]]) { const nx = (s * (y2 - y1)) / d, ny = (-s * (x2 - x1)) / d, L = d * 0.5 * clamp(u * 2.4), ex = xa + ((x2 - x1) / d) * L * s, ey = ya + ((y2 - y1) / d) * L * s; ctx.moveTo(xa + nx * w, ya + ny * w); ctx.quadraticCurveTo(lerp(xa, ex, 0.55) + nx * w * 0.35, lerp(ya, ey, 0.55) + ny * w * 0.35, ex, ey); ctx.quadraticCurveTo(lerp(xa, ex, 0.55) - nx * w * 0.35, lerp(ya, ey, 0.55) - ny * w * 0.35, xa - nx * w, ya - ny * w); ctx.closePath(); } continue; } ctx.moveTo(x1 + nx * w, y1 + ny * w); ctx.quadraticCurveTo(mx + nx * (2 * m - w), my + ny * (2 * m - w), x2 + nx * w, y2 + ny * w); ctx.lineTo(x2 - nx * w, y2 - ny * w); ctx.quadraticCurveTo(mx - nx * (2 * m - w), my - ny * (2 * m - w), x1 - nx * w, y1 - ny * w); ctx.closePath(); }
    // el hueco que queda entre tres bien soldados también es isla
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) { const [min, med] = [U(i, j), U(j, k), U(i, k)].sort((x, y) => x - y); if (min <= 0.02 || med <= 0.85) continue; const [a, b, c] = [P[i], P[j], P[k]], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); ctx.moveTo(...a); for (const q of s > 0 ? [b, c] : [c, b]) ctx.lineTo(...q); ctx.closePath(); } };
  if (luz > 0) for (const [x, y] of P) brillo(ctx, x, y, r * 1.9, COL.oro, 0.35 * luz * alfa); ctx.globalAlpha = alfa; ctx.lineJoin = 'round'; traza(); ctx.strokeStyle = rgba(c, 1); ctx.lineWidth = Math.max(2, r * 0.14); ctx.stroke(); traza(); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.24), 1); ctx.fill('nonzero'); ctx.lineJoin = 'miter'; ctx.globalAlpha = 1;
}
/** Dónde se pone un recién llegado que se une a la isla d: pegado a ella y lejos de los demás. */
function junto(Q, p, d, e) {
  const M = Q.filter((_, i) => p[i] === d), O = Q.filter((_, i) => p[i] !== d), medio = (L) => [L.reduce((s, q) => s + q[0], 0) / L.length, L.reduce((s, q) => s + q[1], 0) / L.length], [mx, my] = medio(M), [ox, oy] = medio(O);
  let dx = mx - ox, dy = my - oy; if (M.length > 1) { const ax = M[1][0] - M[0][0], ay = M[1][1] - M[0][1], s = Math.sign(-ay * dx + ax * dy) || 1; dx = -ay * s; dy = ax * s; } const h = Math.hypot(dx, dy) || 1, k = e * (M.length > 1 ? 0.85 : 1.05); return [mx + (dx / h) * k, my + (dy / h) * k];
}
/** Dibuja a los amigos en P repartidos según `une(i, j)` (0…1), con el color de su isla. */
function escena(ctx, P, une, color, r, alfa, { nombres = true, luz = () => 0 } = {}) {
  const n = P.length, padre = P.map((_, i) => i), raiz = (i) => (padre[i] === i ? i : raiz(padre[i])); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (une(i, j) > 0.02) padre[raiz(j)] = raiz(i);
  for (const g of new Set(P.map((_, i) => raiz(i)))) { const M = P.map((_, i) => i).filter((i) => raiz(i) === g); gota(ctx, M.map((i) => P[i]), r, (a, b) => une(M[a], M[b]), color(M[0]), alfa, luz(M[0])); }
  if (r > 12) P.forEach(([x, y], i) => { const q = r * 0.42; ctx.fillStyle = rgba(COL.texto, 0.95 * alfa); ctx.beginPath(); ctx.arc(x, y, q, 0, TAU); ctx.fill(); if (nombres) rotulo(ctx, LETRAS[i], x, y + q * 0.42, COL.tinta, Math.round(q * 1.25), 'center', 700, alfa); }); else P.forEach(([x, y]) => { ctx.fillStyle = rgba(COL.texto, 0.95 * alfa); ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fill(); });
}
// Dónde se pone cada amigo: en un cuadrado que se deforma para que los de una misma isla queden juntos.
const BASE = [[-1, -0.72], [1, -0.72], [-1, 0.72], [1, 0.72]];
function sitio(p, base = BASE, junta = 0.34) { const n = p.length, k = islas(p), C = Array.from({ length: k }, (_, g) => { const M = p.map((q, i) => (q === g ? i : -1)).filter((i) => i >= 0); return [M.reduce((s, i) => s + base[i][0], 0) / M.length, M.reduce((s, i) => s + base[i][1], 0) / M.length]; }); const cruz = n === 4 && k === 2 && p.filter((g) => g === 0).length === 2; if (cruz && p[0] === p[3]) return [[-0.85, -0.55], [0.85, -0.55], [0.85, 0.55], [-0.85, 0.55]]; return base.map(([x, y], i) => { const [cx, cy] = C[p[i]]; return [lerp(x, cx, junta), lerp(y, cy, junta)]; }); }

const TODAS = particiones(4), ORDEN = (() => { const g = [1, 2, 3, 4].flatMap((k) => TODAS.filter((p) => islas(p) === k)); return g; })(), COLX = { 1: 640, 2: 725, 3: 845, 4: 935 };
const icono = (i) => { const k = islas(ORDEN[i]), M = ORDEN.map((p, q) => (islas(p) === k ? q : -1)).filter((q) => q >= 0), f = M.indexOf(i), alto = M.length; return [COLX[k], 290 + (f - (alto - 1) / 2) * 66]; };
const mini = (ctx, p, x, y, alfa, r = 9, e = 17) => { const Q = sitio(p).map(([a, b]) => [x + a * e, y + b * e]); escena(ctx, Q, (i, j) => (p[i] === p[j] ? 1 : 0), (i) => TONO[p[i]], r, alfa, { nombres: false }); };

export default {
  W: 1000, H: 620,
  descripcion: 'Cuatro amigos se agrupan en islas que se funden y se separan; las 15 particiones se ordenan en columnas de 1, 7, 6 y 1 según el número de islas.',
  estado: () => ({ n: 4, k: 2, resp: 0, vistos: [], entra: 0, viaje: 0, cuenta: 0, llega: 0, une: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Cuatro amigos se reparten en grupos de trabajo. Los grupos no tienen nombre ni orden: solo importa <b>quién está con quién</b>. ¿De cuántas maneras?',
    'Islas': 'Cada grupo es una <b>isla</b> de mercurio que envuelve a sus miembros. Aquí, todos juntos: una sola isla.',
    'El giro': 'Las islas se separan y se funden, y pasan por <b>todas</b> las maneras de agruparse. Ordenadas por cuántas islas tienen: 1, 7, 6 y 1. En total, 15.',
    'La recurrencia': '¿Por qué hay 7 con dos islas? Mira al último en llegar, $d$. O forma <span class="o">su propia</span> isla, y los otros tres están juntos: 1. O se une a <b>una de las dos</b> islas de los otros tres: $2 \\cdot 3 = 6$.',
    'Póster': 'Los números de Stirling: $S(n, k) = S(n-1, k-1) + k\\,S(n-1, k)$. Y su suma, el número de Bell: $B(4) = 1 + 7 + 6 + 1 = 15$.',
  },
  leyendaTocar: 'Arrastra a los amigos: al acercarse, sus islas se funden; al alejarse, se separan.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Islas').to(st, { une: 1, duration: 2.2, ease: 'power1.inOut' }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { cuenta: 1, duration: 0.8 }).to(st, { viaje: 14, duration: 19, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('La recurrencia').to(st, { llega: 1, duration: 9, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const rec = clamp(st.llega * 14), sale = 1 - clamp(st.llega * 20), [re, po] = relevo(st.poster);
    // --- la escena grande, que recorre las quince
    if (st.entra > 0 && sale > 0) {
      const g = cubica(st.cuenta), cx = lerp(500, 300, g), e = lerp(165, 145, g), r = 56, k = Math.min(13, Math.floor(st.viaje)), f = st.viaje >= 14 ? 1 : suave(clamp((st.viaje - k) * 1.7 - 0.45)), a = st.une < 1 ? [0, 1, 2, 3] : ORDEN[k], b = st.une < 1 ? [0, 0, 0, 0] : ORDEN[k + 1], u = st.une < 1 ? st.une : st.viaje > 0 ? f : 0, B0 = BASE.map(([x, y]) => [x * 1.15, y * 1.15]), A = st.une < 1 ? B0 : sitio(a), Z = sitio(b), al = st.entra * sale;
      const P = A.map(([x, y], i) => [cx + lerp(x, Z[i][0], u) * e + Math.sin(t * 1.3 + i * 2) * 3, 300 + lerp(y, Z[i][1], u) * e + Math.cos(t * 1.1 + i) * 3]); escena(ctx, P, (i, j) => { const p = a[i] === a[j] ? 1 : 0, q = b[i] === b[j] ? 1 : 0; return lerp(p, q, u); }, (i) => { const p = TONO[normal(a)[i]], q = TONO[normal(b)[i]]; return mezcla(p, q, u); }, r, al);
      if (st.une === 0) rotulo(ctx, '¿de cuántas maneras se agrupan?', 500, 560, COL.oro, 25, 'center', 600, al); else { const q = u > 0.5 ? b : a; if (st.cuenta > 0 || st.une >= 1) rotulo(ctx, Array.from({ length: islas(q) }, (_, h) => `{${q.map((z, i) => (z === h ? LETRAS[i] : '')).join('')}}`).join('  '), cx, 545, COL.texto, 25, 'center', 600, al * Math.abs(u - 0.5) * 2); }
      if (g > 0) { for (let i = 0; i < 15; i++) { const v = clamp((st.viaje - i + 0.6) * 3), [x, y] = icono(i); if (v <= 0) { ctx.strokeStyle = rgba(COL.gris, 0.3 * g * al); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.stroke(); continue; } const aqui = i === Math.min(14, Math.floor(st.viaje + 0.45)); if (aqui) brillo(ctx, x, y, 44, COL.oro, 0.55 * al); mini(ctx, ORDEN[i], x, y, v * al); } for (const h of [1, 2, 3, 4]) { const v = clamp((st.viaje - (ORDEN.length - 1 - [...ORDEN].reverse().findIndex((p) => islas(p) === h)) + 0.4) * 3); rotulo(ctx, S(4, h), COLX[h], 580, COL.oro, 30, 'center', 700, v * al); rotulo(ctx, h === 1 ? '1 isla' : `${h}`, COLX[h], 48, COL.gris, 17, 'center', 600, g * al); } }
    }
    // --- la llegada de d
    if (rec > 0 && re > 0) {
      const al = rec * re, u = st.llega, v1 = clamp(u * 5 - 0.6), v2 = clamp(u * 4 - 1.5), B3 = [[-0.95, -0.55], [0.95, -0.55], [0, 0.75]], p3 = particiones(3), dibu = (p, x, y, r, e, a2, d = null, f = 0) => { const Q = sitio(p, B3, 0.4).map(([a, b]) => [x + a * e, y + b * e]), L = [...Q], q = [...p]; if (d !== null) { const [tx, ty] = d < islas(p) ? junto(Q, p, d, e) : [x + e * 1.75, y]; L.push([lerp(x + e * 2.4, tx, f), lerp(y - e * 1.8, ty, f)]); q.push(d); } escena(ctx, L, (i, j) => (q[i] === q[j] ? (i === 3 || j === 3 ? clamp(f * 2 - 1) : 1) : 0), (i) => (d !== null && q[i] === d ? COL.oro : TONO[q[i]]), r, a2); };
      rotulo(ctx, 'd, solo en su isla', 215, 74, COL.oro, 23, 'center', 600, al * v1); dibu(p3[0], 175, 300, 32, 62, al * v1, 1, cubica(clamp(u * 5 - 1.2))); rotuloColores(ctx, [['S(3, 1) = ', COL.gris], ['1', COL.oro]], 215, 540, 27, 700, al * clamp(u * 5 - 2), 'center');
      rotulo(ctx, 'd se une a una de las 2', 680, 74, COL.oro, 23, 'center', 600, al * v2); p3.filter((p) => islas(p) === 2).forEach((p, i) => [0, 1].forEach((d) => { const w = clamp(u * 4 - 1.6 - i * 0.35 - d * 0.18); if (w > 0) dibu(p, 470 + i * 205, 190 + d * 205, 25, 47, al * w, d, cubica(clamp(u * 4 - 2 - i * 0.35 - d * 0.18))); })); rotuloColores(ctx, [['2 · S(3, 2) = 2 · 3 = ', COL.gris], ['6', COL.oro]], 680, 540, 27, 700, al * clamp(u * 5 - 4), 'center');
      ctx.strokeStyle = rgba(COL.gris, 0.4 * al * v2); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(374, 60); ctx.lineTo(374, 560); ctx.stroke(); rotuloColores(ctx, [['S(4, 2) = 1 + 6 = ', COL.texto], ['7', COL.oro]], 500, 600, 28, 700, al * clamp(u * 10 - 9), 'center');
    }
    if (po > 0) {
      for (const h of [1, 2, 3, 4]) { const L = ORDEN.filter((p) => islas(p) === h), x = [95, 235, 400, 535][h - 1]; L.forEach((p, i) => mini(ctx, p, x, 262 + (i - (L.length - 1) / 2) * 66, po, 10, 19)); rotulo(ctx, S(4, h), x, 562, COL.oro, 32, 'center', 700, po); rotulo(ctx, h === 1 ? '1 isla' : `${h} islas`, x, 596, COL.gris, 17, 'center', 600, po); }
      rotulo(ctx, 'S(n, k)  =', 640, 210, COL.oro, 25, 'left', 600, po); rotulo(ctx, 'S(n−1, k−1)', 672, 258, COL.texto, 25, 'left', 600, po); rotulo(ctx, 'solo en su isla', 672, 282, COL.gris, 16, 'left', 600, po); rotulo(ctx, '+  k · S(n−1, k)', 640, 334, COL.texto, 25, 'left', 600, po); rotulo(ctx, 'se une a una de las k', 672, 358, COL.gris, 16, 'left', 600, po); rotulo(ctx, 'B(4) = 15', 640, 440, COL.oro, 30, 'left', 700, po);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { vistos: [], P: null, resp: 10 }); P.decir('<b>Reto:</b> calcula $S(5, 2)$ con la recurrencia y escríbelo <b>antes</b> de formar los grupos.'); },
    salir(st) { Object.assign(st, { n: 4, P: null, vistos: [], agarra: -1 }); },
    abajo(x, y, st) { let b = -1, d = 46; (st.P ?? []).forEach(([a, c], i) => { const h = Math.hypot(a - x, c - y); if (h < d) { d = h; b = i; } }); st.agarra = b; },
    mover(x, y, st, P, agarrando) { if (agarrando && st.agarra >= 0) st.P[st.agarra] = [clamp(x, 50, 610), clamp(y, 60, 560)]; },
    arriba(st, P) { if (!(st.agarra >= 0)) return; st.agarra = -1; const p = grupos(st.P), cl = p.join(''); st.vistos = [...new Set([...st.vistos, cl])]; const k = islas(p); P.decir(`${k === 1 ? 'Una isla' : `${k} islas`}. Llevas ${st.vistos.filter((v) => islas([...v].map(Number)) === k).length} de las ${S(st.n, k)} que hay con ${k}, y ${st.vistos.length} de las ${bell(st.n)} en total.`); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">amigos</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><span class="etq">S(5, 2) =</span><button type="button" data-r="-1">−</button><span class="valor vr"></span><button type="button" data-r="1">+</button><button type="button" class="ok">comprobar</button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vr').textContent = st.resp; }; pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 2, 6); st.P = null; st.vistos = []; pintar(); }));
      div.querySelectorAll('[data-r]').forEach((bt) => bt.addEventListener('click', () => { st.resp = clamp(st.resp + +bt.dataset.r, 0, 60); pintar(); }));
      div.querySelector('.ok').addEventListener('click', () => P.decir(st.resp === 15 ? '<b class="o">¡Eso es!</b> $S(5, 2) = S(4, 1) + 2 \\cdot S(4, 2) = 1 + 2 \\cdot 7 = 15$: el quinto se queda solo, o se une a una de las dos islas.' : `No son ${st.resp}. El quinto amigo o se queda solo, y los otros 4 forman <b>una</b> isla, o se une a una de <b>dos</b>: $S(4, 1) + 2 \\cdot S(4, 2)$. Los tienes en la tabla.`));
    },
  },
};
const bell = (n) => Array.from({ length: n }, (_, i) => S(n, i + 1)).reduce((a, b) => a + b, 0), CERCA = 128;
const grupos = (P) => { const g = P.map((_, i) => i), raiz = (i) => (g[i] === i ? i : raiz(g[i])); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < CERCA) g[raiz(j)] = raiz(i); return normal(P.map((_, i) => raiz(i))); };
function pintarTocar(ctx, st, t) {
  const n = st.n; st.P ??= Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * TAU; return [325 + Math.cos(a) * 195, 310 + Math.sin(a) * 190]; });
  const p = grupos(st.P), Q = st.P.map(([x, y], i) => [x + Math.sin(t * 1.3 + i * 2) * 2, y + Math.cos(t * 1.1 + i) * 2]); escena(ctx, Q, (i, j) => (p[i] === p[j] ? clamp((CERCA + 30 - Math.hypot(Q[i][0] - Q[j][0], Q[i][1] - Q[j][1])) / 40) : clamp((CERCA + 26 - Math.hypot(Q[i][0] - Q[j][0], Q[i][1] - Q[j][1])) / 90) * 0), (i) => TONO[p[i]], 46, 1, { luz: (i) => (i === st.agarra ? 1 : 0) });
  // la tabla de Stirling hasta la fila de los amigos que hay
  const X = (k) => 690 + k * 52, Y = (m) => 100 + m * 46; rotulo(ctx, 'S(n, k)', 690, 66, COL.gris, 17, 'center', 600, 1); for (let k = 1; k <= Math.min(5, n); k++) rotulo(ctx, k, X(k), 100, COL.gris, 17, 'center', 600, 1); for (let m = 1; m <= Math.min(n, 5); m++) { rotulo(ctx, m, 690, Y(m) + 6, COL.gris, 17, 'center', 600, 1); for (let k = 1; k <= m; k++) { const aqui = m === n && k === islas(p), tapa = m === 5 && k === 2 && !st.vistos.length; rotulo(ctx, tapa ? '?' : S(m, k), X(k), Y(m) + 7, aqui ? COL.oro : COL.texto, 22, 'center', 700, aqui ? 1 : 0.75); } }
  rotuloColores(ctx, [['vistas: ', COL.gris], [`${st.vistos.length}`, COL.texto], [' de ', COL.gris], [`${bell(n)}`, COL.oro]], 820, 440, 24, 600, 1, 'center'); const N = bell(n), cols = Math.min(30, Math.max(5, Math.ceil(Math.sqrt(N * 2.4)))), d = Math.min(22, 300 / cols); for (let i = 0; i < N; i++) { ctx.fillStyle = rgba(i < st.vistos.length ? COL.oro : COL.gris, i < st.vistos.length ? 0.9 : 0.25); ctx.beginPath(); ctx.arc(820 + ((i % cols) - (cols - 1) / 2) * d, 478 + Math.floor(i / cols) * d, d * 0.32, 0, TAU); ctx.fill(); }
}
