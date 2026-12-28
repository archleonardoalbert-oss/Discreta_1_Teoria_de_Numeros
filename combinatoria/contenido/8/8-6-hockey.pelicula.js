// Película 8-6 · El palo de hockey: cada subconjunto levanta una bandera en su mayor elemento. Agrupados por la bandera
// salen 1, 3, 6 y 10; esas columnas vuelan al triángulo de Pascal y forman el mango, y su suma, 20, la pala.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, cuenta, rotulo, rotuloColores, binomio, relevo } from '../../motor/pinceles.js';
import { C, triangulo } from '../../motor/pascal.js';

const TAU = Math.PI * 2, TRIOS = [], TONO = { 3: COL.violeta, 4: COL.cian, 5: COL.texto, 6: COL.rosa };
for (let a = 1; a <= 6; a++) for (let b = a + 1; b <= 6; b++) for (let c = b + 1; c <= 6; c++) TRIOS.push([a, b, c]);

/** Un subconjunto de {1, …, 6} como tira de seis casillas, con la bandera en su mayor elemento. */
function tira(ctx, x, y, S, e, bandera, alfa, col) {
  const w = 17 * e, m = Math.max(...S); for (let i = 1; i <= 6; i++) { const px = x + (i - 3.5) * w, en = S.includes(i); ctx.fillStyle = rgba(en ? col : COL.gris, (en ? 0.9 : 0.16) * alfa); ctx.beginPath(); ctx.roundRect(px - w * 0.43, y - w * 0.43, w * 0.86, w * 0.86, 3 * e); ctx.fill(); if (en && e > 0.9) rotulo(ctx, i, px, y + w * 0.27, COL.tinta, Math.round(13 * e), 'center', 700, alfa); }
  if (bandera > 0) { const px = x + (m - 3.5) * w, h = 22 * e * bandera, y0 = y - w * 0.43; ctx.strokeStyle = rgba(COL.oro, alfa); ctx.lineWidth = Math.max(1, 1.8 * e); ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, y0 - h); ctx.stroke(); ctx.fillStyle = rgba(COL.oro, alfa * bandera); ctx.beginPath(); ctx.moveTo(px, y0 - h); ctx.lineTo(px + 12 * e, y0 - h + 4.5 * e); ctx.lineTo(px, y0 - h + 9 * e); ctx.fill(); }
}
/** El triángulo con el palo de columna k que llega a la fila n: mango en (k…n, k) y pala en (n + 1, k + 1). */
function conPalo(ctx, S, filas, r, tam, alfa, k, n, { mango = 1, pala = 1, tono = null } = {}) {
  if (mango > 0) { const [x1, y1] = S(k, k), [x2, y2] = S(n, k), [x3, y3] = S(n + 1, k + 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, a] of [[r * 2.5, 0.14], [r * 2.1, 0.16]]) { ctx.strokeStyle = rgba(COL.oro, a * alfa * mango); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, mango), lerp(y1, y2, mango)); if (pala > 0) ctx.lineTo(lerp(x2, x3, pala), lerp(y2, y3, pala)); ctx.stroke(); } ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; }
  for (let i = 0; i <= filas; i++) for (let j = 0; j <= i; j++) { const [x, y] = S(i, j), enM = j === k && i >= k && i <= n && mango > (n > k ? (i - k) / (n - k) : 0) - 0.01 && mango > 0, enP = i === n + 1 && j === k + 1 && pala >= 1, c = enP ? COL.oro : enM ? (tono?.(i) ?? COL.texto) : COL.gris; if (enP) brillo(ctx, x, y, r * 3, COL.oro, 0.85 * alfa); ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(c, (enM || enP ? 1 : 0.35) * alfa); ctx.lineWidth = enM || enP ? 2.4 : 1.2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); const v = C(i, j); rotulo(ctx, v, x, y + tam * 0.36, c, v > 99 ? tam * 0.82 : tam, 'center', 700, alfa * (enM || enP ? 1 : 0.65)); }
}
const SP = triangulo(340, 62, 86, 82), COLX = { 3: 170, 4: 370, 5: 590, 6: 830 };

export default {
  W: 1000, H: 620,
  descripcion: 'Los 20 subconjuntos de tres elementos de {1, …, 6}, agrupados por su mayor elemento, son 1 + 3 + 6 + 10; en el triángulo de Pascal forman un palo de hockey cuya pala es 20.',
  estado: () => ({ kT: 2, nT: 5, entra: 0, trios: 0, iza: 0, agrupa: 0, vuela: 0, pala: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Baja en diagonal por el triángulo: $1 + 3 + 6 + 10 = 20$. Y el 20 está justo en el <b>recodo</b>, como la pala de un palo de hockey. ¿Casualidad?',
    'Banderas': 'El 20 cuenta los subconjuntos de 3 números de $\\{1, \\ldots, 6\\}$. Cada uno levanta una <span class="o">bandera</span> en su número <b>mayor</b>.',
    'El giro': 'Los agrupamos por la bandera. Si está en el 5, los otros dos salen de $\\{1, 2, 3, 4\\}$: $\\binom{4}{2} = 6$. Los grupos miden 1, 3, 6 y 10, y vuelan a su sitio: son el mango, y su total, la pala.',
    'Póster': '$\\sum_{j=k}^{n} \\binom{j}{k} = \\binom{n+1}{k+1}$: se clasifica cada subconjunto de $k + 1$ elementos por su mayor elemento.',
  },
  leyendaTocar: 'Arrastra por el triángulo: el palo empieza en el borde y llega hasta la casilla que señales.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('Banderas').to(st, { entra: 0, duration: 0.7 }).to(st, { trios: 1, duration: 3, ease: 'none' }).to(st, { iza: 1, duration: 2.4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { agrupa: 1, duration: 4, ease: 'none' }).to({}, { duration: 2.4 }).to(st, { vuela: 1, duration: 4, ease: 'none' }).to(st, { pala: 1, duration: 1.4, ease: 'power2.in' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.8 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    if (st.entra > 0) { const u = st.entra, dentro = clamp(u * 4), m = st.trios > 0 ? 1 : clamp(u * 2.2 - 0.6); conPalo(ctx, triangulo(500, 60, 90, 84), 6, 27, 22, dentro, 2, 5, { mango: m, pala: clamp(u * 5 - 4) }); rotuloColores(ctx, [['1 + 3 + 6 + 10', COL.texto], [' = ', COL.gris], ['20', COL.oro]], 830, 130, 26, 600, clamp(u * 5 - 4), 'center'); }
    // --- los veinte subconjuntos, sus banderas y sus grupos
    if (st.trios > 0) {
      const v = st.vuela, tri = clamp(v * 3); if (tri > 0) conPalo(ctx, SP, 6, 26, 21, tri, 2, 5, { mango: v >= 1 ? 1 : 0, pala: st.pala, tono: (i) => TONO[i + 1] });
      const cuantos = { 3: 0, 4: 0, 5: 0, 6: 0 };
      TRIOS.forEach((S, i) => {
        const m = S[2], q = cuantos[m]++, u = cubica(clamp(st.trios * 2 - i * 0.05)), b = clamp(st.iza * 3 - i * 0.1), g = cubica(clamp(st.agrupa * 2 - (m - 3) * 0.2 - q * 0.03)), w = cubica(clamp(v * 1.7 - 0.2 - (m - 3) * 0.14)), col = m === 6 ? 2 : 1, x0 = 500 + ((i % 4) - 1.5) * 225, y0 = 118 + Math.floor(i / 4) * 105, x1 = COLX[m] + (m === 6 ? (q % 2 ? 62 : -62) : 0), y1 = 160 + Math.floor(q / col) * 66, [x2, y2] = SP(m - 1, 2), al = u * clamp((1 - w) * 5), e = lerp(lerp(1.55, 1.02, g), 0.25, w); if (al <= 0) return;
        tira(ctx, lerp(lerp(x0, x1, g), x2, w), lerp(lerp(y0, y1, g), y2, w), S, e, b, al, mezcla(COL.violeta, TONO[m], g));
      });
      const a = clamp(st.agrupa * 3 - 2) * clamp(1 - v * 4); for (const m of [3, 4, 5, 6]) { rotuloColores(ctx, [['mayor ', COL.gris], [`${m}`, COL.oro]], COLX[m], 92, 21, 600, a, 'center'); const n = C(m - 1, 2), y = 160 + Math.ceil(n / (m === 6 ? 2 : 1)) * 66 + 4; rotulo(ctx, n, COLX[m], y, TONO[m], 34, 'center', 700, a); }
      if (st.iza > 0.9 && st.agrupa === 0) rotulo(ctx, 'la bandera, en el mayor', 500, 50, COL.oro, 22, 'center', 600, st.iza * 10 - 9);
      if (st.pala >= 1 || st.poster > 0) {
        const p = st.poster, s = clamp(1 - p * 2), r = clamp(p * 2 - 1); [3, 4, 5, 6].forEach((m, i) => rotuloColores(ctx, [[`mayor ${m}:  `, COL.gris], [`${C(m - 1, 2)}`, TONO[m]]], 800, 190 + i * 44, 24, 600, s, 'center')); ctx.strokeStyle = rgba(COL.gris, 0.7 * s); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(720, 344); ctx.lineTo(880, 344); ctx.stroke(); rotuloColores(ctx, [['en total:  ', COL.gris], ['20', COL.oro]], 800, 384, 28, 700, s, 'center');
        if (r > 0) { rotulo(ctx, 'Σ', 690, 272, COL.oro, 46, 'center', 600, r); rotulo(ctx, 'j = k … n', 690, 306, COL.gris, 15, 'center', 600, r); binomio(ctx, 'j', 'k', 765, 256, 30, COL.texto, r); rotulo(ctx, '=', 822, 270, COL.gris, 32, 'center', 700, r); binomio(ctx, 'n+1', 'k+1', 895, 256, 30, COL.oro, r); }
      }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { kT: 2, nT: 5 }); P.decir('<b>Reto:</b> usa el palo para sacar $1 + 2 + \\cdots + 9$ <b>sin sumar</b>. ¿En qué diagonal viven los números 1, 2, 3, …?'); },
    salir(st) { Object.assign(st, { kT: 2, nT: 5 }); },
    abajo(x, y, st, P) { senala(x, y, st, P); }, mover(x, y, st, P, agarrando) { if (agarrando) senala(x, y, st, P); },
    panel(div, st, P) { div.innerHTML = '<div class="fila"><span class="etq">diagonal k</span><button type="button" data-v="k-">−</button><span class="valor vk"></span><button type="button" data-v="k+">+</button></div><div class="fila"><span class="etq">llega a la fila n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div>'; st._pinta = () => { div.querySelector('.vk').textContent = st.kT; div.querySelector('.vn').textContent = st.nT; }; st._pinta(); div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const s = bt.dataset.v[1] === '+' ? 1 : -1; if (bt.dataset.v[0] === 'k') { st.kT = clamp(st.kT + s, 0, 9); st.nT = Math.max(st.nT, st.kT); } else st.nT = clamp(st.nT + s, st.kT, 9); st._pinta(); decir(st, P); })); },
  },
};
const ST = triangulo(430, 40, 74, 52);
function senala(x, y, st, P) { let b = null, d = 34; for (let n = 0; n <= 9; n++) for (let k = 0; k <= n; k++) { const [a, c] = ST(n, k), h = Math.hypot(a - x, c - y); if (h < d) { d = h; b = [n, k]; } } if (!b || (b[0] === st.nT && b[1] === st.kT)) return; [st.nT, st.kT] = b; st._pinta?.(); decir(st, P); }
function decir(st, P) {
  const { kT: k, nT: n } = st, S = Array.from({ length: n - k + 1 }, (_, i) => C(k + i, k)), t = C(n + 1, k + 1), suma = `$${S.length > 7 ? `${S.slice(0, 3).join(' + ')} + \\cdots + ${S[S.length - 1]}` : S.join(' + ')} = \\binom{${n + 1}}{${k + 1}} = ${t}$`;
  P.decir(k === 1 && n === 9 ? '<b class="o">¡Eso es!</b> En la diagonal $k = 1$ están los números naturales: $1 + 2 + \\cdots + 9 = \\binom{10}{2} = \\frac{10 \\cdot 9}{2} = 45$. En general, $1 + \\cdots + n = \\binom{n+1}{2}$.' : k === 1 ? `${suma}. Es la diagonal de los naturales: llega hasta el 9.` : `${suma}.`);
}
function pintarTocar(ctx, st) {
  const { kT: k, nT: n } = st; conPalo(ctx, ST, 10, 21, 17, 1, k, n, {}); const S = Array.from({ length: n - k + 1 }, (_, i) => C(k + i, k)); S.forEach((v, i) => rotulo(ctx, v, 915, 70 + i * 34, COL.texto, 22, 'right', 600, 1)); const y = 70 + S.length * 34; ctx.strokeStyle = rgba(COL.gris, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(850, y - 20); ctx.lineTo(925, y - 20); ctx.stroke(); rotulo(ctx, C(n + 1, k + 1), 915, y + 12, COL.oro, 30, 'right', 700, 1);
}
