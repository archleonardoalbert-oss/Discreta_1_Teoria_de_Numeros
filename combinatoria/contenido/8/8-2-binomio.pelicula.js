// Película 8-2 · Binomio de Newton: desarrollar (a + b)⁴ es escribir 16 palabras, una letra por paréntesis. Cada palabra
// es una bola que cae por una máquina de clavos: a, izquierda; b, derecha. Los cajones se llenan con 1, 4, 6, 4 y 1.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, binomio } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, SUP = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'];
export const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
const mono = (n, k) => { const a = n - k, s = (a ? `a${SUP[a]}` : '') + (k ? `b${SUP[k]}` : ''); return s || '1'; };
export const palabra = (v, n) => Array.from({ length: n }, (_, i) => ((v >> (n - 1 - i)) & 1 ? 'b' : 'a')).join('');

/** Medidas de la máquina de n filas de clavos. */
const maquina = (n, cx = 500, y0 = 96) => { const dx = Math.min(104, 820 / (n + 1)), dy = Math.min(62, 300 / n); return { n, cx, dx, dy, y0, clavo: (i, j) => [cx + (j - i / 2) * dx, y0 + i * dy], cajon: (k) => cx + (k - n / 2) * dx, suelo: 566, boca: y0 + n * dy + 8 }; };

/** La bola de palabra w en el instante u (0…1): salta de clavo en clavo y cae en el montón a la altura `h`. */
function bola(M, w, u, h) {
  const n = M.n, T = n + 1.4, s = clamp(u) * T, i = Math.floor(s); let j = 0; for (let q = 0; q < Math.min(i, n); q++) if (w[q] === 'b') j++;
  if (s < 0.001) return [M.cx, M.y0 - 60, 0];
  if (i < n) { const [x0, y0] = i === 0 && s < 0 ? [M.cx, 0] : M.clavo(i, j), f = s - i, d = w[i] === 'b' ? 1 : -1, x1 = x0 + (d * M.dx) / 2, y1 = y0 + M.dy; return [lerp(x0, x1, suave(f)), y0 - 13 + (y1 - y0) * f * f - Math.sin(Math.PI * Math.min(1, f * 1.7)) * 13 * (f < 0.59 ? 1 : 0), Math.min(n, i + 1)]; }
  const f = clamp((s - n) / 1.4), x = M.cajon(j), y0 = M.clavo(n, 0)[1] - 13; return [x, lerp(y0, h, f * f), n];
}

function clavos(ctx, M, alfa, pascal = 0) {
  for (let i = 0; i < M.n; i++) for (let j = 0; j <= i; j++) { const [x, y] = M.clavo(i, j); ctx.fillStyle = rgba(COL.gris, alfa * (1 - 0.75 * pascal)); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); if (pascal > 0) rotulo(ctx, C(i, j), x, y + 8, COL.cian, M.dy > 45 ? 22 : 17, 'center', 700, alfa * pascal); }
  ctx.strokeStyle = rgba(COL.gris, 0.55 * alfa); ctx.lineWidth = 2; for (let k = 0; k <= M.n + 1; k++) { const x = M.cx + (k - (M.n + 1) / 2) * M.dx; ctx.beginPath(); ctx.moveTo(x, M.boca + 6); ctx.lineTo(x, M.suelo); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(M.cx - ((M.n + 1) / 2) * M.dx, M.suelo); ctx.lineTo(M.cx + ((M.n + 1) / 2) * M.dx, M.suelo); ctx.stroke();
}
const TONO = (n, k) => mezcla(COL.violeta, COL.cian, n ? k / n : 0);
/** Alto de la bola q-ésima de un cajón: si no caben de una en una, se aprietan. */
const altura = (M, q, total, r) => { const paso = Math.min(r * 2 + 1, (M.suelo - M.boca - 26) / Math.max(1, total)); return M.suelo - r - 2 - q * paso; };

// Las 16 palabras, en el orden en que caen: mezcladas, para que los cajones crezcan a la vez.
const ORDEN = [3, 9, 1, 14, 6, 8, 12, 0, 5, 11, 2, 10, 15, 4, 13, 7], PALS = ORDEN.map((v) => palabra(v, 4));

export default {
  W: 1000, H: 620,
  descripcion: 'Las 16 palabras de cuatro letras a y b caen como bolas por una máquina de clavos y llenan cinco cajones con 1, 4, 6, 4 y 1: los coeficientes de (a + b)⁴.',
  estado: () => ({ n: 4, kP: 2, pred: 0, bolas: [], soltado: false, formula: 0, elige: 0, cae: 0, pascal: 0, poster: 0 }),
  leyendas: {
    'Gancho': '$(a + b)^4$ son cuatro paréntesis multiplicándose. Al desarrollarlo salen $4a^3b$ y $6a^2b^2$. ¿De dónde vienen el 4 y el 6?',
    'Palabras': 'Desarrollar es coger <b>una letra de cada paréntesis</b>: $a$ o $b$. Cada elección escribe una palabra de cuatro letras, y hay $2^4 = 16$.',
    'El giro': 'Cada palabra es una bola. En cada fila de clavos obedece a una letra: <span class="v">$a$, a la izquierda</span>; <span class="c">$b$, a la derecha</span>. Su cajón solo depende de <b>cuántas</b> $b$ tiene.',
    'Contar': '$aabb$, $abab$, $baab$… todas son $a^2b^2$. En ese cajón caen tantas como maneras de elegir qué 2 de los 4 paréntesis dan $b$: $\\binom{4}{2} = 6$. Y en cada clavo, los caminos que llegan forman el triángulo de Pascal.',
    'Póster': 'Binomio de Newton: $(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k$.',
  },
  leyendaTocar: 'Suelta una bola y sigue su palabra, o suelta las $2^n$ a la vez.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { formula: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('Palabras').to(st, { elige: 16, duration: 9.5, ease: 'power1.in' }).to({}, { duration: 1.4 })
      .addLabel('El giro').to(st, { formula: 0, duration: 0.7 }).to(st, { cae: 1, duration: 13, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Contar').to(st, { pascal: 1, duration: 2.4 }).to({}, { duration: 3.4 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    // --- los cuatro paréntesis, y la letra que se coge de cada uno
    if (st.formula > 0) {
      const al = st.formula, k = Math.min(15, Math.floor(st.elige)), f = st.elige - k, w = palabra(k, 4), g = cubica(clamp(st.elige * 2)), Y = lerp(290, 118, g);
      for (let i = 0; i < 4; i++) {
        const x = 500 + (i - 1.5) * 190, on = st.elige > 0 && st.elige < 16; rotulo(ctx, '(', x - 72, Y + 14, COL.gris, 46, 'center', 400, al); rotulo(ctx, ')', x + 72, Y + 14, COL.gris, 46, 'center', 400, al); rotulo(ctx, '+', x, Y + 10, COL.gris, 28, 'center', 400, al);
        for (const [l, d, c] of [['a', -38, COL.violeta], ['b', 38, COL.cian]]) { const es = on && w[i] === l; if (es) { ctx.fillStyle = rgba(c, 0.18 * al); ctx.beginPath(); ctx.arc(x + d, Y, 25, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, al); ctx.lineWidth = 2; ctx.stroke(); } rotulo(ctx, l, x + d, Y + 10, c, 32, 'center', 700, al * (on && !es ? 0.3 : 1)); }
      }
      if (g < 1) { rotuloColores(ctx, [['= a', COL.texto], ['4', COL.texto, 1], [' + ', COL.gris], ['4', COL.oro], ['a', COL.texto], ['3', COL.texto, 1], ['b + ', COL.texto], ['6', COL.oro], ['a', COL.texto], ['2', COL.texto, 1], ['b', COL.texto], ['2', COL.texto, 1], [' + ', COL.gris], ['4', COL.oro], ['ab', COL.texto], ['3', COL.texto, 1], [' + b', COL.texto], ['4', COL.texto, 1]], 500, 410, 30, 600, al * (1 - clamp(g * 3)), 'center'); }
      for (let q = 0; q < 16; q++) { const u = clamp(st.elige - q); if (u <= 0) continue; const W = palabra(q, 4), x = 500 + ((q % 4) - 1.5) * 190, y = 260 + Math.floor(q / 4) * 88; [...W].forEach((l, i) => { const x0 = 500 + (i - 1.5) * 190 + (l === 'a' ? -38 : 38), v = q === k && f < 1 ? cubica(clamp(u * 1.8)) : 1; rotulo(ctx, l, lerp(x0, x + (i - 1.5) * 25, v), lerp(118, y, v), l === 'a' ? COL.violeta : COL.cian, 30, 'center', 700, al); }); }
      if (st.elige >= 16) rotuloColores(ctx, [['2 · 2 · 2 · 2 = ', COL.texto], ['16 palabras', COL.oro]], 500, 596, 22, 600, al, 'center');
    }
    // --- la máquina
    if (st.formula < 1 && st.elige >= 16) {
      const M = maquina(4), al = 1 - st.formula, hechas = Array(5).fill(0); clavos(ctx, M, al, st.pascal);
      const en = 16, dur = 0.34, paso = (1 - dur) / (en - 1); let ultima = null; const totales = Array.from({ length: 5 }, (_, k) => C(4, k));
      PALS.forEach((w, q) => { const u = (st.cae - q * paso) / dur, k = [...w].filter((c) => c === 'b').length, h = altura(M, hechas[k], totales[k], 15); if (u <= 0) return; hechas[k]++; const [x, y] = bola(M, w, u, h); if (u < 1) ultima ??= { w, n: Math.min(4, Math.floor(u * 5.4) + 1) }; ctx.fillStyle = rgba(TONO(4, k), 0.95 * al); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill(); if (u >= 1) rotulo(ctx, w, x, y + 4, COL.tinta, 11, 'center', 700, al); });
      if (ultima) [...ultima.w].forEach((l, i) => rotulo(ctx, l, 120 + i * 34, 130, l === 'a' ? COL.violeta : COL.cian, 40, 'center', 700, i < ultima.n ? 1 : 0.18));
      if (st.pascal > 0) for (let k = 0; k <= 4; k++) { brillo(ctx, M.cajon(k), M.boca - 14, 26, COL.oro, 0.5 * st.pascal); rotulo(ctx, C(4, k), M.cajon(k), M.boca - 6, COL.oro, 26, 'center', 700, st.pascal); }
      if (st.cae >= 1) for (let k = 0; k <= 4; k++) rotulo(ctx, mono(4, k), M.cajon(k), 596, TONO(4, k), 24, 'center', 700, clamp(st.pascal * 2 + 0.4) * al);
      if (st.poster > 0) { rotuloColores(ctx, [['(a + b)', COL.oro], ['n', COL.oro, 1], [' = Σ', COL.oro]], 690, 110, 27, 600, st.poster); binomio(ctx, 'n', 'k', 895, 102, 21, COL.oro, st.poster); rotuloColores(ctx, [['a', COL.oro], ['n−k', COL.oro, 1], [' b', COL.oro], ['k', COL.oro, 1]], 800, 168, 27, 600, st.poster); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { bolas: [], soltado: false, pred: 0 }); P.decir('<b>Reto:</b> elige un cajón, predice cuántas de las $2^n$ bolas caerán en él y suéltalas todas.'); },
    salir(st) { Object.assign(st, { n: 4, kP: 2, pred: 0, bolas: [], soltado: false }); },
    abajo(x, y, st) { const M = maquina(st.n), k = Math.round((x - M.cx) / M.dx + st.n / 2); if (y > M.boca - 20 && k >= 0 && k <= st.n) { st.kP = k; st._pinta?.(); } },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">exponente n</span><button type="button" data-v="n-1">−</button><span class="valor vn"></span><button type="button" data-v="n+1">+</button></div><div class="fila"><span class="etq">cajón k</span><button type="button" data-v="kP-1">−</button><span class="valor vk"></span><button type="button" data-v="kP+1">+</button></div><div class="fila"><span class="etq">mi predicción</span><button type="button" data-v="pred-10">−10</button><button type="button" data-v="pred-1">−</button><span class="valor vp"></span><button type="button" data-v="pred+1">+</button><button type="button" data-v="pred+10">+10</button></div><div class="fila"><button type="button" class="una">una bola</button><button type="button" class="todas"></button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.kP; div.querySelector('.vp').textContent = st.pred; div.querySelector('.todas').textContent = `soltar las ${2 ** st.n}`; }; pintar(); st._pinta = pintar;
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const [, c, d] = /^([a-zA-Z]+)([+-]\d+)$/.exec(bt.dataset.v); if (c === 'n') { st.n = clamp(st.n + +d, 1, 8); st.kP = Math.min(st.kP, st.n); st.bolas = []; st.soltado = false; } else if (c === 'kP') st.kP = clamp(st.kP + +d, 0, st.n); else st.pred = clamp(st.pred + +d, 0, 99); pintar(); }));
      const ahora = () => performance.now();
      div.querySelector('.una').addEventListener('click', () => { if (st.soltado) { st.bolas = []; st.soltado = false; } st.bolas.push({ w: palabra(Math.floor(Math.random() * 2 ** st.n), st.n), t: ahora(), dur: 700 + st.n * 330 }); });
      div.querySelector('.todas').addEventListener('click', () => {
        const N = 2 ** st.n, W = Array.from({ length: N }, (_, v) => palabra(v, st.n)); for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [W[i], W[j]] = [W[j], W[i]]; }
        const cada = Math.min(260, 4200 / N), dur = 700 + st.n * 200; st.bolas = W.map((w, i) => ({ w, t: ahora() + i * cada, dur })); st.soltado = true; const { n, kP: k, pred } = st, v = C(n, k), marca = st.bolas;
        P.decir('Cada palabra cae exactamente una vez…'); setTimeout(() => { if (st.modo !== 'tocar' || st.bolas !== marca) return; P.decir(pred === v ? `<b class="o">¡Clavado!</b> $\\binom{${n}}{${k}} = ${v}$: las palabras con ${k} letra${k === 1 ? '' : 's'} $b$ entre ${n}.` : `En el cajón ${k} han caído <b>${v}</b>, y habías dicho ${pred}. Son las palabras con ${k} letra${k === 1 ? '' : 's'} $b$: $\\binom{${n}}{${k}} = ${v}$.`); }, N * cada + dur);
      });
    },
  },
};

function pintarTocar(ctx, st) {
  const M = maquina(st.n), n = st.n, ahora = performance.now(), r = Math.min(13, M.dx * 0.2), en = Array(n + 1).fill(0), tot = Array(n + 1).fill(0), k = (w) => [...w].filter((c) => c === 'b').length; st.bolas.forEach((b) => tot[k(b.w)]++);
  const xk = M.cajon(st.kP); ctx.fillStyle = rgba(COL.oro, 0.08); ctx.fillRect(xk - M.dx / 2, M.boca + 6, M.dx, M.suelo - M.boca - 6); clavos(ctx, M, 1); let viva = null; const caidas = Array(n + 1).fill(0);
  st.bolas.forEach((b) => { const u = (ahora - b.t) / b.dur, c = k(b.w); if (u <= 0) return; const [x, y] = bola(M, b.w, u, altura(M, en[c]++, Math.max(tot[c], 8), r)); if (u < 1) viva = { b, u }; else caidas[c]++; ctx.fillStyle = rgba(TONO(n, c), 0.95); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(COL.tinta, 0.8); ctx.lineWidth = 1; ctx.stroke(); });
  if (viva) { const m = Math.min(n, Math.floor(viva.u * (n + 1.4)) + 1); [...viva.b.w].forEach((l, i) => rotulo(ctx, l, 60 + i * 24, 80, l === 'a' ? COL.violeta : COL.cian, 32, 'center', 700, i < m ? 1 : 0.18)); }
  for (let c = 0; c <= n; c++) { rotulo(ctx, mono(n, c), M.cajon(c), 588, c === st.kP ? COL.oro : TONO(n, c), M.dx > 85 ? 20 : 17, 'center', 700, 1); if (caidas[c]) rotulo(ctx, caidas[c], M.cajon(c), 612, COL.texto, 17, 'center', 600, 1); }
  rotuloColores(ctx, [['cajón ', COL.gris], [`${st.kP}`, COL.oro], [': predigo ', COL.gris], [`${st.pred}`, COL.oro]], 950, 60, 20, 600, 1, 'right');
}
