// Película 11-2 · Las máquinas son cadenas: cada regla se deshace en cinco bloques de ceros, y la máquina entera fluye por
// una hélice de ceros y unos. Leyéndola de vuelta, la máquina se vuelve a montar.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';
import { grafo } from '../../motor/maquina.js';
import { cadenas, ejecutar } from '../../nucleo/turing.js';
import { ALGUN_UNO as M } from '../10/maquinas.js';

const vis = (e, i) => clamp(1 - Math.abs(e - i) * 2.2), SIM = ['0', '1', '$'], FLE = ['−1', '+1', '0'], SUBI = ['₁', '₂', '₃'], CC = [COL.cian, COL.violeta, COL.cian, COL.violeta, COL.rosa], REGLAS0 = [[1, 1, 1, 1, 2], [1, 2, 2, 2, 3]];
/** Los trozos de un código: { s, r, c }, con c = campo (0 a 4) o −1 si es un separador. */
export function trozos(R) { const T = []; R.forEach((q, r) => { if (r) T.push({ s: '11', r: -1, c: -1 }); q.forEach((n, c) => { if (c) T.push({ s: '1', r, c: -1 }); T.push({ s: '0'.repeat(n), r, c }); }); }); return T; }
const bits = (R) => trozos(R).flatMap((q) => [...q.s].map((s) => ({ s, r: q.r, c: q.c }))), BITS = bits(REGLAS0), POS = { q1: [330, 170], q2: [670, 170] };
const arma = (R) => ({ cintas: 1, blanco: '$', inicial: 'q1', finales: ['q2'], estilo: 'num', alfabeto: '01', delta: Object.fromEntries([...R].reverse().map(([i, j, k, l, m]) => [`q${i}|${SIM[j - 1]}`, [`q${k}`, SIM[l - 1], [-1, 1, 0][m - 1]]])) });
const partes = ([i, j, k, l, m]) => [`q${SUBI[i - 1]}`, SIM[j - 1], `q${SUBI[k - 1]}`, SIM[l - 1], FLE[m - 1]];

/** La hélice: un peldaño por bit. `u` ∈ [0, 1] la hace aparecer de izquierda a derecha; `lee` es el lector (en bits). */
function helice(ctx, B, y, t, a, { u = 1, lee = -1, x1 = 56, x2 = 944, amp = 58 } = {}) {
  if (a <= 0) return; const n = B.length, X = (i) => lerp(x1, x2, n < 2 ? 0.5 : i / (n - 1)), F = (x) => x * 0.0135 + t * 0.55, hasta = u * n; for (const s of [0, Math.PI]) { ctx.strokeStyle = rgba(COL.gris, 0.55 * a); ctx.lineWidth = 3; ctx.beginPath(); let hay = false; for (let x = x1 - 20; x <= lerp(x1 - 20, x2 + 20, u); x += 6) { const yy = y + Math.sin(F(x) + s) * amp; if (hay) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); hay = true; } ctx.stroke(); }
  B.forEach((b, i) => { const al = a * clamp(hasta - i); if (al <= 0) return; const x = X(i), h = Math.sin(F(x)) * amp, c = b.c >= 0 ? CC[b.c] : COL.gris, leido = lee >= 0 && i <= lee; ctx.strokeStyle = rgba(c, al * (b.c >= 0 ? 0.75 : 0.35)); ctx.lineWidth = b.c >= 0 ? 5 : 2.4; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h); ctx.stroke(); if (Math.abs(lee - i) < 0.7) brillo(ctx, x, y + amp + 36, 34, COL.texto, 0.6 * al); rotulo(ctx, b.s, x, y + amp + 46, leido || lee < 0 ? c : mezcla(c, COL.tinta, 0.35), 31, 'center', b.c >= 0 ? 800 : 600, al); }); return X;
}
/** Una regla escrita, con cada pieza del color de su campo. */
function regla(ctx, r, x, y, tam, a) { const [i, j, k, l, m] = partes(r); rotuloColores(ctx, [['δ(', COL.gris], [i, CC[0]], [', ', COL.gris], [j, CC[1]], [') = (', COL.gris], [k, CC[2]], [', ', COL.gris], [l, CC[3]], [', ', COL.gris], [m, CC[4]], [')', COL.gris]], x, y, tam, 700, a, 'center'); }
/** La regla deshaciéndose en bloques de ceros: cada pieza cae sobre su bloque. */
function deshace(ctx, r, y1, y2, u, a) {
  const an = 44, T = trozos([r]), L = T.reduce((s, q) => s + q.s.length, 0), P = partes(r), tam = 44, w = tam * 0.6, piezas = ['δ(', P[0], ', ', P[1], ') = (', P[2], ', ', P[3], ', ', P[4], ')'], total = piezas.reduce((s, q) => s + q.length, 0), xs = []; let c = 0, p = 0; piezas.forEach((q, i) => { if (i % 2) xs.push(500 + (c + q.length / 2 - total / 2) * w); c += q.length; }); regla(ctx, r, 500, y1, tam, a * clamp(1 - u * 5));
  T.forEach((q) => { const x = 500 + (p + q.s.length / 2 - L / 2) * an; p += q.s.length; if (q.c < 0) { rotulo(ctx, q.s, x, y2, COL.gris, 62, 'center', 600, a * clamp(u * 5 - 4)); return; } const f = cubica(clamp(u * 3.4 - q.c * 0.22 - 0.4)), v = clamp(u * 3.4 - q.c * 0.22 - 1.4); rotulo(ctx, P[q.c], lerp(xs[q.c], x, f), lerp(y1, y2, f), CC[q.c], tam, 'center', 700, a * clamp(u * 5 - 0.6) * clamp(1 - v * 2.5)); const z = a * clamp(v * 2.5 - 1.2); [...q.s].forEach((o, i) => rotulo(ctx, o, x + (i - (q.s.length - 1) / 2) * an, y2, CC[q.c], 62, 'center', 800, z)); rotulo(ctx, P[q.c], x, y2 + 42, CC[q.c], 23, 'center', 600, z * 0.9); });
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una máquina de dos reglas se deshace en bloques de ceros separados por unos, fluye como una hélice binaria y vuelve a montarse al leerla.',
  estado: () => ({ R: REGLAS0.map((r) => [...r]), esc: 0, g: 0, num: 0, d1: 0, d2: 0, he: 0, lee: -1, poster: 0 }),
  leyendas: {
    'Gancho': 'A una máquina se le da una cadena. ¿Y si queremos darle <b>otra máquina</b>? Un dibujo con círculos y flechas no cabe en una cinta.',
    'Numerar': 'Primero, un número para cada cosa: los estados, los símbolos y los movimientos. Y el número $n$ se escribe con $n$ ceros.',
    'El giro': 'Cada regla son cinco datos, así que son cinco bloques de ceros con un 1 en medio. Las reglas se separan con <b>11</b>. La máquina entera es una tira: $\\langle M \\rangle$.',
    'Al revés': 'Y no se pierde nada. Dentro de una regla nunca hay dos unos seguidos, así que el 11 marca los cortes: leyendo la tira, la máquina se vuelve a <b>montar</b>.',
    'Póster': 'Las máquinas <span class="o">son cadenas</span>. Se pueden guardar, copiar y dar como entrada a otras, y también poner en fila: $M_1, M_2, M_3, \\ldots$',
  },
  leyendaTocar: 'Haz clic en un bloque de ceros para cambiarlo: la máquina de arriba cambia con él.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { g: 1, duration: 4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Numerar').to(st, { esc: 1, duration: 0.8, ease: 'none' }).to(st, { num: 1, duration: 4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { esc: 2, duration: 0.8, ease: 'none' }).to(st, { d1: 1, duration: 4, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { d2: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 1 }).to(st, { esc: 3, duration: 0.8, ease: 'none' }).to(st, { he: 1, duration: 4, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('Al revés').to(st, { lee: 26, duration: 8, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { esc: 4, duration: 0.8, ease: 'none' }).to(st, { poster: 1, duration: 1.4, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [e0, e1, e2, e3, e4] = [0, 1, 2, 3, 4].map((i) => vis(st.esc, i));
    if (e0 > 0) { const u = st.g, cae = cubica(clamp(u * 2 - 0.4)), reb = clamp(u * 2 - 1.4), y = lerp(150, 300, cae) - Math.abs(Math.sin(reb * Math.PI * 2)) * 60 * (1 - reb), tem = Math.sin(t * 22) * 3 * clamp(1 - reb) * (cae >= 1 ? 1 : 0); ctx.save(); ctx.translate(500 + tem, y); ctx.scale(0.86, 0.86); ctx.translate(-500, -170); grafo(ctx, M, POS, { a: e0, r: 40, tam: 21 }); ctx.restore(); for (let i = 0; i < 9; i++) { const x = 500 + (i - 4) * 92; ctx.fillStyle = rgba(mezcla(COL.tinta, COL.cian, 0.07), e0); ctx.strokeStyle = rgba(i === 4 ? COL.texto : COL.cian, e0 * (i === 4 ? 1 : 0.6)); ctx.lineWidth = i === 4 ? 3.4 : 2; ctx.beginPath(); ctx.roundRect(x - 43, 450, 86, 86, 12); ctx.fill(); ctx.stroke(); if (i !== 4) rotulo(ctx, '010011010'[i], x, 508, '010011010'[i] === '1' ? COL.cian : COL.violeta, 40, 'center', 700, e0); else rotulo(ctx, '?', x, 510, COL.oro, 46, 'center', 700, e0 * clamp(u * 3 - 1.6)); } rotulo(ctx, 'no cabe', 860, 350, COL.rojo, 28, 'center', 700, e0 * clamp(reb * 3)); }
    if (e1 > 0) { [['estados', ['q₁', 'q₂', 'q₃'], COL.cian], ['símbolos', SIM, COL.violeta], ['movimientos', FLE, COL.rosa]].forEach(([n, L, c], i) => { const y = 150 + i * 160; rotulo(ctx, n, 60, y + 10, COL.gris, 24, 'left', 600, e1); L.forEach((s, j) => { const u = clamp(st.num * 6 - i * 1.4 - j * 0.35), x = 340 + j * 225; if (i === 2) rotulo(ctx, ['a la izquierda', 'a la derecha', 'quieta'][j], x + 24, y + 58, COL.gris, 17, 'center', 600, e1 * clamp(u * 2)); rotulo(ctx, s, x, y + 14, c, 46, 'center', 700, e1 * clamp(u * 2)); const f = clamp(u * 2 - 0.8); for (let z = 0; z <= j; z++) { const xx = x + 64 + z * 27; brillo(ctx, xx, y, 20, c, 0.3 * f * e1); rotulo(ctx, '0', xx, y + 12, COL.texto, 34, 'center', 800, e1 * f); } }); }); }
    if (e2 > 0) { deshace(ctx, REGLAS0[0], 90, 220, st.d1, e2); if (st.d2 > 0 || st.d1 >= 1) deshace(ctx, REGLAS0[1], 370, 490, st.d2, e2 * (st.d2 > 0 ? 1 : 0)); if (st.d2 <= 0) regla(ctx, REGLAS0[1], 500, 370, 44, e2 * 0.35); }
    if (e3 > 0) { const li = st.lee; helice(ctx, BITS, 370, t, e3, { u: st.he, lee: li }); const c1 = clamp(li - 9), c2 = clamp(li - 25), nada = li < 0; if (!nada) { const X = (i) => lerp(56, 944, i / 25), hay = (e) => (e.nodo ? (e.q === 'q1' ? clamp(li) : c2) : e.L[0].k === 'q1|0' ? c1 : c2); grafo(ctx, M, POS, { a: e3, r: 38, tam: 21, alfaDe: hay }); const xx = X(clamp(li, 0, 25)); ctx.fillStyle = rgba(COL.texto, e3); ctx.beginPath(); ctx.moveTo(xx, 302); ctx.lineTo(xx - 10, 286); ctx.lineTo(xx + 10, 286); ctx.fill(); [[0, 9, 0], [12, 25, 1]].forEach(([a, b, r]) => { const al = clamp(li - b) * e3; if (al > 0) { ctx.strokeStyle = rgba(COL.texto, 0.7 * al); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(a) - 12, 490); ctx.lineTo(X(a) - 12, 502); ctx.lineTo(X(b) + 12, 502); ctx.lineTo(X(b) + 12, 490); ctx.stroke(); regla(ctx, REGLAS0[r], (X(a) + X(b)) / 2, 540, 23, al); } }); } else rotulo(ctx, 'la máquina entera, en 26 ceros y unos', 500, 150, COL.texto, 30, 'center', 700, e3 * clamp(st.he * 5 - 4)); }
    if (e4 > 0) { const a = e4 * clamp(st.poster * 2 + 0.2); grafo(ctx, M, { q1: [330, 190], q2: [670, 190] }, { a, r: 42, tam: 23 }); helice(ctx, BITS, 370, t, a, { amp: 50 }); rotuloColores(ctx, [['⟨M⟩', COL.oro], [': una máquina escrita como una cadena', COL.texto]], 500, 560, 28, 700, e4 * clamp(st.poster * 2 - 0.8), 'center'); }
   
  },
  tocar: {
    entrar(st, P) { st.R = REGLAS0.map((r) => [...r]); P.decir('<b>Reto:</b> esta máquina acepta las cadenas que tienen <b>algún 1</b>. Cambia los bloques para que acepte las que tienen <b>algún 0</b>.'); },
    salir(st) { st.R = REGLAS0.map((r) => [...r]); },
    abajo(x, y, st, P) { const g = geo(st.R).find((q) => q.c >= 0 && x > q.x1 - 5 && x < q.x2 + 5 && Math.abs(y - q.y) < 34); if (!g) return; st.R[g.r][g.c] = (st.R[g.r][g.c] % 3) + 1; juzga(st, P); },
    panel(div, st, P) { div.innerHTML = '<div class="fila"><button type="button" class="ma">+ regla</button><button type="button" class="me">− regla</button></div><div class="fila"><button type="button" class="re">volver al principio</button></div>'; div.querySelector('.ma').addEventListener('click', () => { if (st.R.length < 4) { const libre = [1, 2, 3].flatMap((i) => [1, 2, 3].map((j) => [i, j])).find(([i, j]) => !st.R.some((q) => q[0] === i && q[1] === j)); st.R.push([...libre, ...libre, 2]); juzga(st, P); } }); div.querySelector('.me').addEventListener('click', () => { if (st.R.length > 1) { st.R.pop(); juzga(st, P); } }); div.querySelector('.re').addEventListener('click', () => { st.R = REGLAS0.map((r) => [...r]); }); },
  },
};
const TODAS = cadenas('01', 5), MEMO = new Map(), acierta = (R) => { const k = R.join('|'); if (!MEMO.has(k)) MEMO.set(k, cuantas(R)); return MEMO.get(k); }, cuantas = (R) => { const m = arma(R); return TODAS.filter((w) => (ejecutar(m, w, { max: 80 }).fin === 'acepta') === w.includes('0')).length; }, chocan = (R) => R.some((r, i) => R.some((q, j) => j < i && q[0] === r[0] && q[1] === r[1]));
function juzga(st, P) { if (chocan(st.R)) { P.decir('Dos reglas empiezan por el mismo estado y el mismo símbolo: la máquina no sabría cuál usar. Se queda con la primera.'); return; } const n = acierta(st.R); P.decir(n === 63 ? '<b class="o">¡Conseguido!</b> Ahora acepta justo las cadenas con algún 0. Has programado una máquina editando una tira de ceros.' : `Con «algún 0» acierta ${n} de las 63 cadenas de hasta 5 símbolos.`); }
/** Dónde está cada bloque en el lienzo: una línea por regla. */
function geo(R) { const G = [], an = Math.min(38, 560 / Math.max(...R.map((q) => trozos([q]).reduce((s, z) => s + z.s.length, 0) + 3))); R.forEach((q, r) => { const T = trozos([q]), L = T.reduce((s, z) => s + z.s.length, 0), y = 372 + (r - (R.length - 1) / 2) * 62 + 40; let p = 0; T.forEach((z) => { const x1 = 310 + (p - L / 2) * an, x2 = x1 + z.s.length * an; G.push({ ...z, r, x1, x2, y }); p += z.s.length; }); if (r < R.length - 1) G.push({ s: '11', r: -1, c: -1, x1: 310 + (L / 2) * an + 6, x2: 310 + (L / 2) * an + 6 + 2 * an, y }); }); return G; }
function pintarTocar(ctx, st) {
  const R = st.R, m = arma(R), usa3 = R.some((r) => r[0] === 3 || r[2] === 3), pos = { q1: [usa3 ? 220 : 330, 160], q2: [usa3 ? 780 : 670, 160], ...(usa3 ? { q3: [500, 160] } : {}) }; grafo(ctx, m, pos, { r: 36, tam: 18, curva: usa3 ? { 'q1>q2': 90, 'q2>q1': 90 } : {} }); for (const g of geo(R)) { const c = g.c >= 0 ? CC[g.c] : COL.gris; if (g.c >= 0) { ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.16)); ctx.strokeStyle = rgba(c, 0.8); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(g.x1 - 1, g.y - 25, g.x2 - g.x1 + 2, 50, 9); ctx.fill(); ctx.stroke(); } [...g.s].forEach((s, i) => rotulo(ctx, s, g.x1 + (i + 0.5) * ((g.x2 - g.x1) / g.s.length), g.y + 12, c, Math.min(38, 31 * ((g.x2 - g.x1) / g.s.length) / 27), 'center', g.c >= 0 ? 800 : 600, 1)); }
  R.forEach((r, i) => regla(ctx, r, 806, geo(R).find((g) => g.r === i).y + 7, 22, 1)); rotuloColores(ctx, [['⟨M⟩ = ', COL.oro], [trozos(R).map((q) => q.s).join(''), COL.texto]], 500, 592, Math.min(20, 880 / (trozos(R).reduce((s, q) => s + q.s.length, 0) + 6) / 0.61), 600, 1, 'center'); const n = acierta(R); rotuloColores(ctx, [['«algún 0»: ', COL.gris], [`${n} de 63`, n === 63 ? COL.oro : COL.texto]], 500, 262, 21, 700, 1, 'center');
}
