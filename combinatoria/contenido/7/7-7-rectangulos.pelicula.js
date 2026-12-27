// Película 7-7 · Rectángulos de un tablero: las líneas son las cuerdas de un telar. Se pulsan dos verticales y dos
// horizontales, vibran, y se enciende el rectángulo que encierran. C(5, 2) · C(4, 2) = 60.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, binomio, distanciaSegmento } from '../../motor/pinceles.js';

const pares = (m) => { const r = []; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) r.push([i, j]); return r; };
export const cuentaRect = (f, c) => pares(f + 1).length * pares(c + 1).length;
export const cuadrados = (f, c) => { let s = 0; for (let k = 1; k <= Math.min(f, c); k++) s += (f - k + 1) * (c - k + 1); return s; };

const caja = (f, c, cx = 380, cy = 325, an = 560, al = 400) => { const p = Math.min(an / c, al / f); return { p, x: (i) => cx + (i - c / 2) * p, y: (j) => cy + (j - f / 2) * p }; };

/** Una cuerda de (x1, y1) a (x2, y2) que vibra con amplitud `v`. */
function cuerda(ctx, x1, y1, x2, y2, v, t, c, w, alfa) {
  ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1);
  if (v < 0.02) ctx.lineTo(x2, y2);
  else { const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; for (let k = 1; k <= 28; k++) { const s = k / 28, d = Math.sin(Math.PI * s) * Math.sin(t * 46) * v * 9 + Math.sin(3 * Math.PI * s) * Math.sin(t * 71) * v * 3; ctx.lineTo(lerp(x1, x2, s) + nx * d, lerp(y1, y2, s) + ny * d); } }
  ctx.stroke();
}

/** El telar: f filas × c columnas de casillas. `vib` = { v: [amplitud por vertical], h: [por horizontal] }. */
function telar(ctx, f, c, B, { alfa = 1, crece = 1, vib = { v: [], h: [] }, marcadas = { v: [], h: [] }, t = 0 }) {
  const m = 26;
  for (let i = 0; i <= c; i++) { const u = cubica(clamp(crece * 2 - i / (c + 1))), on = marcadas.v.includes(i), y0 = B.y(0) - m, y1 = B.y(f) + m; if (u <= 0) continue; if (on) brillo(ctx, B.x(i), y0, 16, COL.violeta, 0.7 * alfa); cuerda(ctx, B.x(i), y0, B.x(i), lerp(y0, y1, u), vib.v[i] ?? 0, t + i, on ? COL.violeta : COL.gris, on ? 3 : 1.6, (on ? 1 : 0.6) * alfa); ctx.fillStyle = rgba(on ? COL.violeta : COL.gris, alfa); ctx.beginPath(); ctx.arc(B.x(i), y0, on ? 6 : 4, 0, Math.PI * 2); ctx.fill(); }
  for (let j = 0; j <= f; j++) { const u = cubica(clamp(crece * 3 - 1 - j / (f + 1))), on = marcadas.h.includes(j), x0 = B.x(0) - m, x1 = B.x(c) + m; if (u <= 0) continue; if (on) brillo(ctx, x0, B.y(j), 16, COL.cian, 0.7 * alfa); cuerda(ctx, x0, B.y(j), lerp(x0, x1, u), B.y(j), vib.h[j] ?? 0, t + j * 2, on ? COL.cian : COL.gris, on ? 3 : 1.6, (on ? 1 : 0.6) * alfa); ctx.fillStyle = rgba(on ? COL.cian : COL.gris, alfa); ctx.beginPath(); ctx.arc(x0, B.y(j), on ? 6 : 4, 0, Math.PI * 2); ctx.fill(); }
}
function rectangulo(ctx, B, [a, b], [p, q], a1, borde = 1) { const x = B.x(a), y = B.y(p), w = B.x(b) - x, h = B.y(q) - y; ctx.fillStyle = rgba(COL.oro, 0.24 * a1); ctx.fillRect(x, y, w, h); if (borde) { ctx.strokeStyle = rgba(COL.oro, a1 * borde); ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); } }

const PV = pares(5), PH = pares(4), TODOS = PV.flatMap((v) => PH.map((h) => [v, h]));

export default {
  W: 1000, H: 620,
  descripcion: 'En un tablero de 3 × 4, elegir dos de las 5 líneas verticales y dos de las 4 horizontales da cada rectángulo una sola vez: 10 · 6 = 60.',
  estado: () => ({ f: 3, c: 4, sv: [], sh: [], solo: false, hallados: [], tablero: 0, muestra: 0, telar: 0, v1: 0, v2: 0, h1: 0, h2: 0, rect: 0, cambia: 0, monta: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Un tablero de 3 filas y 4 columnas. ¿Cuántos rectángulos hay? No solo las 12 casillas: también los de $2 \\times 3$, el tablero entero…',
    'Cuerdas': 'Olvida las casillas y mira las <b>líneas</b>: son las cuerdas de un telar, <span class="v">5 verticales</span> y <span class="c">4 horizontales</span>. Una más que columnas y una más que filas.',
    'El giro': 'Pulsa dos verticales y dos horizontales: encierran <span class="o">un rectángulo</span>, y solo uno. Pulsarlas en otro orden da el mismo: se eligen <b>sin orden</b>, son combinaciones.',
    'El montaje': 'Hay $\\binom{5}{2} = 10$ pares verticales y $\\binom{4}{2} = 6$ horizontales. Cada par con cada par da un rectángulo distinto: $10 \\cdot 6 = 60$.',
    'Póster': 'En un tablero de $m$ filas y $n$ columnas hay $\\binom{m+1}{2}\\binom{n+1}{2}$ rectángulos.',
  },
  leyendaTocar: 'Haz clic cerca de una cuerda para pulsarla. Dos verticales y dos horizontales encierran un rectángulo.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { tablero: 1, duration: 1.4, ease: 'power2.out' }).to(st, { muestra: 5, duration: 4, ease: 'none' })
      .addLabel('Cuerdas').to(st, { telar: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { v1: 1, duration: 0.8, ease: 'none' }).to(st, { v2: 1, duration: 0.8, ease: 'none' }).to(st, { h1: 1, duration: 0.8, ease: 'none' }).to(st, { h2: 1, duration: 0.8, ease: 'none' }).to(st, { rect: 1, duration: 0.8 }).to({}, { duration: 1.2 }).to(st, { cambia: 1, duration: 3.2, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('El montaje').to(st, { monta: 60, duration: 11, ease: 'power2.in' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const B = caja(3, 4), al = st.tablero, k = Math.floor(st.monta), montando = st.monta > 0;
    // las casillas del tablero, que se apagan cuando mandan las cuerdas
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = rgba((i + j) % 2 ? COL.violeta : COL.cian, 0.07 * al * (1 - 0.75 * clamp(st.telar))); ctx.fillRect(B.x(i), B.y(j), B.p, B.p); }
    if (st.telar === 0) { ctx.strokeStyle = rgba(COL.gris, 0.7 * al); ctx.lineWidth = 1.6; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(B.x(i), B.y(0)); ctx.lineTo(B.x(i), B.y(3)); ctx.stroke(); } for (let j = 0; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(B.x(0), B.y(j)); ctx.lineTo(B.x(4), B.y(j)); ctx.stroke(); } }
    // unos cuantos rectángulos de muestra
    if (st.muestra > 0 && st.telar === 0) { const M = [[[1, 2], [1, 2]], [[0, 3], [0, 2]], [[2, 4], [2, 3]], [[0, 4], [0, 3]], [[3, 4], [0, 3]]], i = Math.min(4, Math.floor(st.muestra)), f = st.muestra - i; rectangulo(ctx, B, ...M[i], st.muestra >= 5 ? 0 : Math.sin(Math.PI * clamp(f))); }
    const enc = (u) => (u > 0 && u < 1 ? Math.exp(-u * 1.4) : u >= 1 ? 0.05 : 0), amb = montando ? 0 : 1;
    const [mv, mh] = montando ? TODOS[Math.min(59, k)] : [[1, 3], [0, 2]], esta = st.poster > 0 ? [[1, 3], [0, 2]] : [mv, mh];
    const marcadas = montando ? { v: esta[0], h: esta[1] } : { v: [st.v1 > 0 && 1, st.v2 > 0 && 3].filter((x) => x), h: [st.h1 > 0 ? 0 : -1, st.h2 > 0 ? 2 : -1].filter((x) => x >= 0) };
    if (st.telar > 0) {
      const vib = { v: [], h: [] }, c = st.cambia; vib.v[1] = amb * enc(st.v1); vib.v[3] = amb * enc(st.v2); vib.h[0] = amb * enc(st.h1); vib.h[2] = amb * enc(st.h2);
      if (c > 0 && c < 1) { const f = (c * 4) % 1, q = Math.floor(c * 4); const e = Math.exp(-f * 2.5); if (q === 0) vib.v[3] = e; if (q === 1) vib.v[1] = e; if (q === 2) vib.h[2] = e; if (q === 3) vib.h[0] = e; }
      if (montando && st.poster === 0) { const e = Math.exp(-(st.monta - k) * 2) * 0.7; mv.forEach((i) => { vib.v[i] = e; }); mh.forEach((j) => { vib.h[j] = e; }); }
      if ((st.rect > 0 && !montando) || montando) rectangulo(ctx, B, ...esta, montando ? 1 : st.rect);
      telar(ctx, 3, 4, B, { alfa: al, crece: montando || st.v1 > 0 ? 1 : st.telar, vib, marcadas, t });
      const u = clamp(st.telar * 2 - 1);
      if (!montando) { rotuloColores(ctx, [['5', COL.violeta], [' verticales', COL.gris]], 850, 250, 22, 600, u, 'center'); rotuloColores(ctx, [['4', COL.cian], [' horizontales', COL.gris]], 850, 290, 22, 600, u, 'center'); }
      if (c > 0 && !montando) rotulo(ctx, 'otro orden, el mismo rectángulo', 380, 588, COL.oro, 19, 'center', 600, clamp(c * 3));
    }
    if (montando) {
      const n = Math.min(60, k + (st.monta >= 60 ? 0 : 1)), P = clamp(st.poster * 2 - 1), S = clamp(1 - st.poster * 2);
      rotulo(ctx, n, 850, 220, n === 60 ? COL.oro : COL.texto, 64, 'center', 700, 1); rotulo(ctx, 'rectángulos', 850, 252, COL.gris, 18, 'center', 600, 1);
      // la rejilla de 10 × 6: una casilla por rectángulo
      for (let q = 0; q < 60; q++) { const x = 760 + Math.floor(q / 6) * 18, y = 300 + (q % 6) * 18; ctx.fillStyle = rgba(q < n ? COL.oro : COL.gris, (q < n ? (q === n - 1 && n < 60 ? 1 : 0.55) : 0.15) * S); ctx.fillRect(x, y, 14, 14); }
      rotulo(ctx, '10 pares', 847, 432, COL.violeta, 16, 'center', 600, S); rotulo(ctx, '× 6 pares', 847, 456, COL.cian, 16, 'center', 600, S);
      if (P > 0) { binomio(ctx, 5, 2, 800, 350, 30, COL.violeta, P); binomio(ctx, 4, 2, 900, 350, 30, COL.cian, P); rotulo(ctx, '·', 850, 362, COL.gris, 34, 'center', 700, P); rotulo(ctx, '= 10 · 6 = 60', 850, 440, COL.oro, 26, 'center', 600, P); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { sv: [], sh: [], hallados: [], vib: { v: [], h: [] } }); P.decir('<b>Reto:</b> ¿cuántos de los rectángulos de un $8 \\times 8$ son <b>cuadrados</b>? Pon el tablero de $8 \\times 8$, activa «solo cuadrados» y piensa cuántos hay de cada tamaño.'); },
    salir(st) { Object.assign(st, { f: 3, c: 4, sv: [], sh: [], solo: false, hallados: [] }); },
    abajo(x, y, st, P) {
      const B = caja(st.f, st.c); let mejor = { d: 22 };
      for (let i = 0; i <= st.c; i++) { const d = distanciaSegmento(x, y, B.x(i), B.y(0) - 26, B.x(i), B.y(st.f) + 26); if (d < mejor.d) mejor = { d, t: 'v', i }; }
      for (let j = 0; j <= st.f; j++) { const d = distanciaSegmento(x, y, B.x(0) - 26, B.y(j), B.x(st.c) + 26, B.y(j)); if (d < mejor.d) mejor = { d, t: 'h', i: j }; }
      if (!mejor.t) return; const k = mejor.t === 'v' ? 'sv' : 'sh', i = mejor.i; st.vib[mejor.t][i] = 1;
      st[k] = st[k].includes(i) ? st[k].filter((q) => q !== i) : [...st[k].slice(-1), i];
      if (st.sv.length === 2 && st.sh.length === 2) {
        const v = [...st.sv].sort((a, b) => a - b), h = [...st.sh].sort((a, b) => a - b), cl = `${v}|${h}`, an = v[1] - v[0], alt = h[1] - h[0], ya = st.hallados.includes(cl);
        if (st.solo && an !== alt) { P.decir(`Ese es de $${alt} \\times ${an}$: no es cuadrado. Las dos parejas de cuerdas tienen que estar a la <b>misma distancia</b>.`); return; }
        if (!ya) st.hallados = [...st.hallados, cl]; const tot = st.solo ? cuadrados(st.f, st.c) : cuentaRect(st.f, st.c);
        P.decir(`Rectángulo de $${alt} \\times ${an}$${ya ? ', que ya tenías' : ''}. Llevas ${st.hallados.length} de ${tot}.`);
      }
    },
    panel(div, st, P) {
      div.innerHTML = [['f', 'filas'], ['c', 'columnas']].map(([v, e]) => `<div class="fila"><span class="etq">${e}</span><button type="button" data-v="${v}-">−</button><span class="valor v${v}"></span><button type="button" data-v="${v}+">+</button></div>`).join('') + '<div class="fila"><button type="button" class="solo"></button></div>';
      const pintar = () => { div.querySelector('.vf').textContent = st.f; div.querySelector('.vc').textContent = st.c; div.querySelector('.solo').textContent = `solo cuadrados: ${st.solo ? 'sí' : 'no'}`; }, limpia = () => Object.assign(st, { sv: [], sh: [], hallados: [] }); pintar();
      const decir = () => { if (st.solo && st.f === 8 && st.c === 8) P.decir('<b class="o">204.</b> Un cuadrado de lado $k$ usa dos verticales a distancia $k$ ($9 - k$ maneras) y dos horizontales a distancia $k$ (otras $9 - k$): $8^2 + 7^2 + \\cdots + 1^2 = 204$, de los 1296 rectángulos.'); else P.decir(st.solo ? `En el tablero de $${st.f} \\times ${st.c}$ hay ${cuadrados(st.f, st.c)} cuadrados.` : `$\\binom{${st.f + 1}}{2}\\binom{${st.c + 1}}{2} = ${pares(st.f + 1).length} \\cdot ${pares(st.c + 1).length} = ${cuentaRect(st.f, st.c)}$ rectángulos.`); };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const v = bt.dataset.v[0]; st[v] = clamp(st[v] + (bt.dataset.v[1] === '+' ? 1 : -1), 1, 8); limpia(); pintar(); decir(); }));
      div.querySelector('.solo').addEventListener('click', () => { st.solo = !st.solo; limpia(); pintar(); decir(); });
    },
  },
};

function pintarTocar(ctx, st, t) {
  const { f, c } = st, B = caja(f, c); st.vib ??= { v: [], h: [] }; for (const k of ['v', 'h']) st.vib[k] = Array.from(st.vib[k], (a) => (a ?? 0) * 0.965);
  for (let i = 0; i < c; i++) for (let j = 0; j < f; j++) { ctx.fillStyle = rgba((i + j) % 2 ? COL.violeta : COL.cian, 0.03); ctx.fillRect(B.x(i), B.y(j), B.p, B.p); }
  const lleno = st.sv.length === 2 && st.sh.length === 2, v = [...st.sv].sort((a, b) => a - b), h = [...st.sh].sort((a, b) => a - b), vale = lleno && (!st.solo || v[1] - v[0] === h[1] - h[0]);
  if (vale) rectangulo(ctx, B, v, h, 1); telar(ctx, f, c, B, { vib: st.vib, marcadas: { v: st.sv, h: st.sh }, t });
  const tot = st.solo ? cuadrados(f, c) : cuentaRect(f, c); rotulo(ctx, tot, 850, 250, COL.oro, 58, 'center', 700, 1); rotulo(ctx, st.solo ? (tot === 1 ? 'cuadrado' : 'cuadrados') : tot === 1 ? 'rectángulo' : 'rectángulos', 850, 284, COL.gris, 18, 'center', 600, 1);
  if (st.solo) { const K = Math.min(f, c); for (let k = 1; k <= K; k++) rotuloColores(ctx, [[`lado ${k}: `, COL.gris], [`${f - k + 1} · ${c - k + 1} = ${(f - k + 1) * (c - k + 1)}`, COL.texto]], 850, 318 + k * 26, 16, 600, 1, 'center'); }
  else { binomio(ctx, c + 1, 2, 808, 360, 24, COL.violeta, 1); binomio(ctx, f + 1, 2, 892, 360, 24, COL.cian, 1); rotulo(ctx, '·', 850, 370, COL.gris, 28, 'center', 700, 1); }
}
