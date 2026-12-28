// Película 8-9 · Composiciones: una tira de luces con unas tijeras en cada hueco. Cada tijera corta o no: 2ⁿ⁻¹ maneras.
// Con trozos de 1 y de 2 son embaldosados, y crecen 1, 2, 3, 5, 8…: los cuadrados de la espiral de Fibonacci.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, TONO = [COL.texto, COL.violeta, COL.cian, COL.rosa, COL.oro, COL.texto, COL.violeta, COL.cian];
/** Las composiciones de n con partes permitidas, como listas. */
export const composiciones = (n, vale = () => true) => (n === 0 ? [[]] : Array.from({ length: n }, (_, i) => i + 1).filter(vale).flatMap((p) => composiciones(n - p, vale).map((r) => [p, ...r])));
/** Cuántas hay, sin escribirlas. */
export const cuantas = (n, vale = () => true) => { const T = [1]; for (let m = 1; m <= n; m++) { T[m] = 0; for (let p = 1; p <= m; p++) if (vale(p)) T[m] += T[m - p]; } return T[n]; };
const partes = (n, cortes) => { const r = []; let v = 1; for (let i = 1; i < n; i++) if (cortes & (1 << (i - 1))) { r.push(v); v = 1; } else v++; r.push(v); return r; };

function tijera(ctx, x, y, e, cierra, c, alfa) { const a = lerp(0.5, 0.06, cierra); ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = 3 * e; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * s * 26 * e, y + Math.cos(a) * 26 * e); ctx.lineTo(x + Math.sin(a) * s * 20 * e, y - Math.cos(a) * 20 * e); ctx.stroke(); ctx.beginPath(); ctx.arc(x + Math.sin(a) * s * 27 * e, y - Math.cos(a) * 27 * e, 7 * e, 0, TAU); ctx.stroke(); } ctx.lineCap = 'butt'; }
/** La tira de n luces. `abre[i]` (0…1) separa el hueco i; devuelve la x de cada hueco. */
function tira(ctx, n, abre, { y = 230, p = 120, alfa = 1, t = 0, tij = 1 }) {
  const s = p * 0.42, W = n * p + abre.reduce((a, b) => a + b, 0) * s, X = [], H = []; let x = 500 - W / 2; for (let i = 0; i < n; i++) { X.push(x + p / 2); x += p; if (i < n - 1) { H.push(x + (abre[i] * s) / 2); x += abre[i] * s; } }
  let grupo = 0; X.forEach((q, i) => { if (i && abre[i - 1] > 0.5) grupo++; const c = TONO[1 + (grupo % 4)], ini = i === 0 || abre[i - 1] > 0.5; ctx.strokeStyle = rgba(c, 0.9 * alfa); ctx.lineWidth = 7; if (!ini) { ctx.beginPath(); ctx.moveTo(X[i - 1], y); ctx.lineTo(q, y); ctx.stroke(); } });
  grupo = 0; X.forEach((q, i) => { if (i && abre[i - 1] > 0.5) grupo++; const c = TONO[1 + (grupo % 4)]; brillo(ctx, q, y, p * 0.55, c, (0.55 + 0.15 * Math.sin(t * 3 + i)) * alfa); ctx.fillStyle = rgba(c, alfa); ctx.beginPath(); ctx.arc(q, y, p * 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(COL.texto, 0.7 * alfa); ctx.beginPath(); ctx.arc(q - p * 0.06, y - p * 0.06, p * 0.05, 0, TAU); ctx.fill(); });
  if (tij > 0) H.forEach((q, i) => { const e = Math.min(1, p / 95); tijera(ctx, q, y - p * 0.62 + abre[i] * p * 0.3, e, abre[i], abre[i] > 0.5 ? COL.oro : COL.gris, alfa * tij); });
  return { X, H, W };
}
/** Una fila de baldosas de medidas `P`, con casillas de lado p y esquina izquierda en x. */
function baldosas(ctx, x, y, P, p, alto, alfa, { num = true, tono = null } = {}) { let q = x; P.forEach((v) => { const c = tono ?? ([COL.violeta, COL.cian, COL.rosa, COL.texto][(v - 1) % 4]); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.3), alfa); ctx.strokeStyle = rgba(c, 0.95 * alfa); ctx.lineWidth = p > 20 ? 2 : 1.2; ctx.beginPath(); ctx.roundRect(q + 1.5, y - alto / 2, v * p - 3, alto, Math.min(7, p * 0.2)); ctx.fill(); ctx.stroke(); if (num && p > 24) rotulo(ctx, v, q + (v * p) / 2, y + alto * 0.24, COL.texto, Math.round(alto * 0.62), 'center', 700, alfa); q += v * p; }); }

const FIB = [1, 1, 2, 3, 5, 8, 13], F12 = (p) => p <= 2;
// Los cuadrados de la espiral: cada uno se apoya en el lado largo de los anteriores.
const ESPIRAL = (() => { const R = [[0, 0, 1]]; let c = [0, 0, 1, 1]; FIB.slice(1).forEach((f, i) => { const [x0, y0, x1, y1] = c, d = i % 4; if (d === 0) { R.push([x1, y0, f]); c = [x0, y0, x1 + f, y1]; } else if (d === 1) { R.push([x1 - f, y0 - f, f]); c = [x0, y0 - f, x1, y1]; } else if (d === 2) { R.push([x0 - f, y0, f]); c = [x0 - f, y0, x1, y1]; } else { R.push([x0, y1, f]); c = [x0, y0, x1, y1 + f]; } }); return { R, c }; })();

export default {
  W: 1000, H: 620,
  descripcion: 'Una tira de 4 luces con 3 tijeras da las 8 composiciones de 4; con trozos de 1 y 2, los embaldosados crecen 1, 2, 3, 5, 8, 13 y llenan la espiral de Fibonacci.',
  estado: () => ({ n: 4, cortes: 0, permit: [1, 2, 3, 4, 5, 6, 7, 8], vistos: [], entra: 0, demo: 0, todas: 0, solo: 0, filas: 0, recur: 0, espiral: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿De cuántas formas se escribe 4 como suma <b>ordenada</b>? $4$, $3 + 1$, $1 + 3$, $2 + 2$… Una composición es <b>partir</b> una tira de 4 luces en trozos.',
    'Tijeras': 'Entre 4 luces hay 3 huecos, con unas tijeras en cada uno. Cada tijera <span class="o">corta</span> o no corta: $2 \\cdot 2 \\cdot 2 = 2^3 = 8$ composiciones.',
    'El giro': 'Ahora solo con trozos de <span class="v">1</span> y de <span class="c">2</span>: son maneras de <b>embaldosar</b> una franja. Cada una acaba en un 1, sobre una franja de $n - 1$, o en un 2, sobre una de $n - 2$: por eso se <b>suman</b> las dos anteriores.',
    'La espiral': '1, 2, 3, 5, 8, 13… Son los números de <span class="o">Fibonacci</span>: los lados de los cuadrados que se van apoyando unos en otros en esta espiral.',
    'Póster': 'Hay $2^{n-1}$ composiciones de $n$. Con partes 1 y 2 hay $f(n) = f(n-1) + f(n-2)$: Fibonacci.',
  },
  leyendaTocar: 'Haz clic en las tijeras para cortar. Con los botones decides qué tamaños de trozo se permiten.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4, ease: 'power2.out' }).to(st, { demo: 4, duration: 5.4, ease: 'none' })
      .addLabel('Tijeras').to(st, { todas: 8, duration: 9.6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { entra: 0, duration: 0.7 }).to(st, { solo: 1, duration: 0.7 }).to(st, { filas: 5, duration: 6, ease: 'none' }).to(st, { recur: 1, duration: 3 }).to({}, { duration: 2.6 })
      .addLabel('La espiral').to(st, { solo: 0, duration: 0.8 }).to(st, { espiral: 1, duration: 6.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.6 }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    // --- la tira y sus tijeras
    if (st.entra > 0) {
      const al = st.entra, D = [0b000, 0b100, 0b001, 0b010, 0b010], enD = st.todas === 0, k = enD ? Math.min(3, Math.floor(st.demo)) : Math.min(7, Math.floor(st.todas)), f = cubica(clamp(((enD ? st.demo : st.todas) - k) * 2.2)), de = enD ? D[k] : k ? k - 1 : 0b010, a = enD ? (st.demo >= 4 ? D[4] : D[k + 1]) : k, fin = !enD && st.todas >= 8, A = [0, 1, 2].map((i) => { const p = (de >> i) & 1, q = ((fin ? 7 : a) >> i) & 1; return lerp(p, q, enD && st.demo === 0 ? 0 : fin ? 1 : f); });
      const y = lerp(270, 150, cubica(clamp(st.todas * 1.5))), p = lerp(150, 118, cubica(clamp(st.todas * 1.5))); tira(ctx, 4, A, { y, p, alfa: al, t, tij: enD ? 0.35 : 1 }); const P = partes(4, A.reduce((s, v, i) => s | (v > 0.5 ? 1 << i : 0), 0)); rotuloColores(ctx, [['4 = ', COL.gris], [P.join(' + '), COL.texto]], 500, y + p * 0.72 + 22, 36, 700, al, 'center');
      if (!enD) { for (let i = 0; i < 8; i++) { const u = clamp((st.todas - i) * 2 - 0.9); if (u <= 0) continue; const Q = partes(4, i), x = 195 + (i % 4) * 205, yy = 410 + Math.floor(i / 4) * 92; baldosas(ctx, x - 80, yy, Q, 40, 36, u * al); rotulo(ctx, Q.join(' + '), x, yy + 42, COL.gris, 18, 'center', 600, u * al); } if (fin) rotuloColores(ctx, [['2 · 2 · 2 = ', COL.texto], ['8', COL.oro]], 500, 600, 28, 700, al, 'center'); }
    }
    // --- embaldosados con 1 y 2: una columna por cada n
    if (st.solo > 0) {
      const al = st.solo, p = 25, h = 21, dy = 27, X = [70, 135, 230, 355, 510], yB = 520; for (let n = 1; n <= 5; n++) {
        const u = clamp(st.filas - n + 1), L = composiciones(n, F12).sort((a, b) => a[a.length - 1] - b[b.length - 1] || 0); if (u <= 0) continue;
        L.forEach((P, i) => { const acaba = P[P.length - 1], v = cubica(clamp(u * 1.8 - (i / L.length) * 0.8)), base = P.slice(0, -1), y = yB - (L.length - 1 - i) * dy - (acaba === 2 ? 0 : st.recur * 12); if (v <= 0) return; baldosas(ctx, X[n - 1] + lerp(-24, 0, v), y, base, p, h, al * v * (n === 5 || st.recur === 0 ? 1 : 1)); baldosas(ctx, X[n - 1] + base.reduce((a, b) => a + b, 0) * p, lerp(y - 60, y, v), [acaba], p, h, al * v); });
        rotulo(ctx, `n = ${n}`, X[n - 1] + (n * p) / 2, 556, COL.gris, 17, 'center', 600, al * u); rotulo(ctx, cuantas(n, F12), X[n - 1] + (n * p) / 2, 594, u >= 1 ? COL.oro : COL.gris, 28, 'center', 700, al * u);
      }
      const r = st.recur; if (r > 0) { const x = 660, c = (y1, y2, col, txt) => { ctx.strokeStyle = rgba(col, r * al); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 14, y1); ctx.lineTo(x, y1); ctx.lineTo(x, y2); ctx.lineTo(x - 14, y2); ctx.stroke(); rotuloColores(ctx, txt, x + 16, (y1 + y2) / 2 + 7, 21, 600, r * al); }; c(yB - 7 * dy - 24, yB - 3 * dy, COL.violeta, [['acaban en 1: ', COL.gris], ['5', COL.violeta], [' = f(4)', COL.gris]]); c(yB - 2 * dy - 12, yB + 12, COL.cian, [['acaban en 2: ', COL.gris], ['3', COL.cian], [' = f(3)', COL.gris]]); rotuloColores(ctx, [['f(5) = ', COL.gris], ['5', COL.violeta], [' + ', COL.gris], ['3', COL.cian], [' = ', COL.gris], ['8', COL.oro]], 805, 220, 29, 700, al * clamp(r * 3 - 2), 'center'); }
      if (st.filas > 0) rotuloColores(ctx, [['solo trozos de ', COL.gris], ['1', COL.violeta], [' y de ', COL.gris], ['2', COL.cian]], 250, 90, 24, 600, al, 'center');
    }
    // --- la espiral áurea
    if (st.espiral > 0) {
      const u = st.espiral, { R, c } = ESPIRAL, N = R.length, vista = (k) => { let b = [0, 0, 1, 1]; for (let i = 0; i <= Math.min(N - 1, k); i++) { const [x, y, f] = R[i]; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + f), Math.max(b[3], y + f)]; } return b; }, q = u * N, k = Math.floor(q), g = suave(clamp((q - k) * 2)), b0 = vista(k - 1), b1 = vista(k), b = b0.map((v, i) => lerp(v, b1[i], g)), p = st.poster, an = lerp(900, 560, p), e = Math.min(an / (b[2] - b[0]), 540 / (b[3] - b[1]), 150), ox = lerp(500, 310, p) - ((b[0] + b[2]) / 2) * e, oy = 315 - ((b[1] + b[3]) / 2) * e; void c;
      R.forEach(([x, y, f], i) => { const v = clamp(q - i); if (v <= 0) return; const X = ox + x * e, Y = oy + y * e, L = f * e, col = mezcla(COL.violeta, COL.cian, i / (N - 1)); ctx.fillStyle = rgba(mezcla(COL.tinta, col, 0.24), v); ctx.strokeStyle = rgba(col, v); ctx.lineWidth = 2; ctx.fillRect(X, Y, L, L); ctx.strokeRect(X, Y, L, L); rotulo(ctx, f, X + L / 2, Y + L / 2 + Math.min(70, L * 0.42) * 0.36, COL.texto, Math.min(70, Math.max(9, L * 0.42)), 'center', 700, clamp(v * 2 - 1) * (L > 13 ? 1 : 0)); });
      ctx.strokeStyle = rgba(COL.oro, 1); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); R.forEach(([x, y, f], i) => { const v = clamp(q - i); if (v <= 0) return; const [cx, cy, a] = i === 0 ? [x + f, y, Math.PI] : [[x, y, Math.PI / 2], [x, y + f, 0], [x + f, y + f, -Math.PI / 2], [x + f, y, Math.PI]][(i - 1) % 4], s = -Math.PI / 2; ctx.moveTo(ox + cx * e + Math.cos(a) * f * e, oy + cy * e + Math.sin(a) * f * e); ctx.arc(ox + cx * e, oy + cy * e, f * e, a, a + s * v, true); }); ctx.stroke(); ctx.lineCap = 'butt';
      if (p > 0) { rotuloColores(ctx, [['2', COL.oro], ['n−1', COL.oro, 1], [' composiciones', COL.gris]], 800, 210, 25, 600, p, 'center'); rotulo(ctx, 'con trozos de 1 y 2:', 800, 320, COL.gris, 20, 'center', 600, p); rotulo(ctx, 'f(n) = f(n−1) + f(n−2)', 800, 360, COL.oro, 25, 'center', 600, p); rotulo(ctx, '1, 2, 3, 5, 8, 13, …', 800, 404, COL.texto, 23, 'center', 600, p); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { n: 5, cortes: 0b0010, permit: [1, 2, 3, 4, 5, 6, 7, 8], vistos: [] }); P.decir('<b>Reto:</b> permite solo trozos <b>impares</b> y mira las barras. ¿Qué números salen?'); },
    salir(st) { Object.assign(st, { n: 4, cortes: 0, permit: [1, 2, 3, 4, 5, 6, 7, 8], vistos: [] }); },
    abajo(x, y, st, P) { const i = (st._H ?? []).findIndex((h) => Math.abs(h - x) < 30); if (i < 0 || y > 230) return; st.cortes ^= 1 << i; decir(st, P); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">luces</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><span class="etq">trozos permitidos</span>' + [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `<button type="button" data-p="${p}">${p}</button>`).join('') + '</div><div class="fila"><button type="button" class="t">todos</button><button type="button" class="d">1 y 2</button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelectorAll('[data-p]').forEach((b) => { const s = st.permit.includes(+b.dataset.p); b.style.opacity = s ? '1' : '.35'; b.setAttribute('aria-pressed', s); }); }, regla = () => { st.vistos = []; pintar(); const S = [...st.permit].sort().join(), v = Array.from({ length: 8 }, (_, i) => cuantas(i + 1, (p) => st.permit.includes(p))); P.decir(S === '1,3,5,7' ? '<b class="o">¡Fibonacci otra vez!</b> 1, 1, 2, 3, 5, 8, 13, 21. Si el último trozo es un 1, se quita y queda una de $n - 1$; si no, se le quitan 2 y queda una de $n - 2$.' : S === '1,2' ? 'Fibonacci: 1, 2, 3, 5, 8, 13, 21, 34.' : S === '1,2,3,4,5,6,7,8' ? 'Con todos los trozos salen las potencias de 2: $2^{n-1}$.' : `Con esos trozos: ${v.join(', ')}.`); }; pintar();
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 1, 8); st.cortes &= (1 << (st.n - 1)) - 1; st.vistos = []; pintar(); }));
      div.querySelectorAll('[data-p]').forEach((bt) => bt.addEventListener('click', () => { const p = +bt.dataset.p; st.permit = st.permit.includes(p) ? st.permit.filter((q) => q !== p) : [...st.permit, p]; regla(); }));
      div.querySelector('.t').addEventListener('click', () => { st.permit = [1, 2, 3, 4, 5, 6, 7, 8]; regla(); }); div.querySelector('.d').addEventListener('click', () => { st.permit = [1, 2]; regla(); });
    },
  },
};
function decir(st, P) { const Q = partes(st.n, st.cortes), mal = Q.filter((p) => !st.permit.includes(p)), T = cuantas(st.n, (p) => st.permit.includes(p)); if (mal.length) { P.decir(`$${st.n} = ${Q.join(' + ')}$, pero los trozos de ${[...new Set(mal)].join(' y ')} no están permitidos.`); return; } st.vistos = [...new Set([...st.vistos, Q.join()])]; P.decir(`$${st.n} = ${Q.join(' + ')}$. Llevas ${st.vistos.length} de ${T}.`); }
function pintarTocar(ctx, st, t) {
  const { n } = st; if (!st._a || st._a.length !== n - 1) st._a = Array.from({ length: n - 1 }, (_, i) => (st.cortes >> i) & 1); st._a = st._a.map((v, i) => lerp(v, (st.cortes >> i) & 1, 0.2)); const p = Math.min(118, 820 / (n + (n - 1) * 0.42)); st._H = tira(ctx, n, st._a, { y: 140, p, t }).H; const Q = partes(n, st.cortes), ok = Q.every((q) => st.permit.includes(q)); rotuloColores(ctx, [[`${n} = `, COL.gris], ...Q.flatMap((q, i) => [[i ? ' + ' : '', COL.gris], [`${q}`, st.permit.includes(q) ? COL.texto : COL.rojo]])], 500, 252, 32, 700, 1, 'center');
  const V = Array.from({ length: 8 }, (_, i) => cuantas(i + 1, (q) => st.permit.includes(q))), max = Math.max(1, ...V); V.forEach((v, i) => { const x = 500 + (i - 3.5) * 100, h = (v / max) * 200, es = i + 1 === n; ctx.fillStyle = rgba(es ? COL.oro : COL.violeta, es ? 0.85 : 0.45); ctx.fillRect(x - 32, 560 - h, 64, h); rotulo(ctx, v, x, 550 - h, es ? COL.oro : COL.texto, 21, 'center', 700, 1); rotulo(ctx, i + 1, x, 590, es ? COL.oro : COL.gris, 18, 'center', 600, 1); }); ctx.strokeStyle = rgba(COL.gris, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(90, 561); ctx.lineTo(910, 561); ctx.stroke(); rotulo(ctx, 'n', 60, 590, COL.gris, 18, 'center', 600, 1); if (!ok) rotulo(ctx, 'hay un trozo no permitido', 500, 286, COL.rojo, 17, 'center', 600, 1);
}
