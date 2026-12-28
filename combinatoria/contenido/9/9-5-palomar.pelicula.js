// Película 9-5 · Principio del palomar: siete palomas caen con física de verdad en tres casillas. Luego un adversario las
// reparte lo más parejo que puede y, aun así, una casilla llega a tres.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, hueco, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const SUELO = 505, IZQ = 110, DER = 890, techo = (m, n) => Math.ceil(m / n);
/** El mundo: n casillas pegadas, con paredes entre ellas de altura `alto`. */
const mundo = (n, r, alto = 190) => ({ n, r, alto, w: (DER - IZQ) / n });
/** Un paso de física: gravedad, choques entre bolas y con suelo, paredes y tabiques. */
function paso(B, M, dt, agarrada = -1) {
  const { n, r, w, alto } = M; B.forEach((b, i) => { if (i !== agarrada) { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.998; } });
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, s = 2 * r - d; if (s <= 0) continue; const nx = dx / d, ny = dy / d, pa = i === agarrada ? 0 : j === agarrada ? 1 : 0.5, pb = 1 - pa; a.x -= nx * s * pa; a.y -= ny * s * pa; b.x += nx * s * pb; b.y += ny * s * pb; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = (1 + (Math.abs(v) > 60 ? 0.35 : 0)) * v; if (i !== agarrada) { a.vx += k * nx * pa; a.vy += k * ny * pa; } if (j !== agarrada) { b.vx -= k * nx * pb; b.vy -= k * ny * pb; } } }
    B.forEach((b, i) => { const roce = i === agarrada ? 1 : 0.985; if (b.y > SUELO - r) { b.y = SUELO - r; if (b.vy > 0) b.vy = b.vy > 70 ? -b.vy * 0.36 : 0; b.vx *= roce; } if (b.x < IZQ + r) { b.x = IZQ + r; if (b.vx < 0) b.vx *= -0.4; } if (b.x > DER - r) { b.x = DER - r; if (b.vx > 0) b.vx *= -0.4; } for (let k = 1; k < n; k++) { const X = IZQ + k * w, top = SUELO - alto, qy = Math.max(top, b.y), dx = b.x - X, dy = b.y - qy, d = Math.hypot(dx, dy), m = r + 4; if (d >= m) continue; const nx = d > 0.01 ? dx / d : 1, ny = d > 0.01 ? dy / d : 0; b.x = X + nx * m; b.y = qy + ny * m; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.35 * v * nx; b.vy -= 1.35 * v * ny; } } });
  }
}
const casilla = (b, M) => clamp(Math.floor((b.x - IZQ) / M.w), 0, M.n - 1), cuentaPor = (B, M) => { const c = Array(M.n).fill(0); B.forEach((b) => { c[casilla(b, M)]++; }); return c; };

// La caída de la película se simula una vez y se guarda fotograma a fotograma, para que el tiempo se pueda arrastrar.
const MU = mundo(3, 35), FOTOS = 360, NIDO = Array.from({ length: 7 }, (_, i) => [200 + i * 100, 110 + (i % 2) * 48]);
const CAIDA = (() => { let mejor = null; for (let s = 1; s < 60 && !mejor; s++) { const az = (i) => { const v = Math.sin(s * 37.7 + i * 91.3) * 43758.5; return (v - Math.floor(v)) * 2 - 1; }, B = NIDO.map(([x, y], i) => ({ x, y, vx: az(i) * 330, vy: az(i + 9) * 120 })), L = []; for (let f = 0; f < FOTOS; f++) { L.push(B.map((b) => [b.x, b.y])); for (let q = 0; q < 3; q++) paso(B, MU, 1 / 180); } if (cuentaPor(B, MU).join() === '1,4,2') mejor = { L, fin: cuentaPor(B, MU) }; } return mejor; })();
if (!CAIDA) throw new Error('9-5: ninguna semilla reparte 1, 4, 2');
const FIN = CAIDA.L[FOTOS - 1], centro = (k) => IZQ + (k + 0.5) * MU.w, plaza = (k, i) => (i < 2 ? [centro(k) + (i ? 46 : -46), SUELO - 35] : [centro(k), SUELO - 35 - 54]);
// El adversario va llenando por vueltas; se lleva primero las bolas más altas, que no tienen a nadie encima.
const ORDEN = FIN.map((_, i) => i).sort((a, b) => FIN[a][1] - FIN[b][1]), DESTINO = ORDEN.map((_, i) => [i % 3, Math.floor(i / 3)]);

function paloma(ctx, x, y, r, ala, a, c, luz = 0, vuelo = 0) {
  if (a <= 0) return; if (luz > 0) brillo(ctx, x, y, r * 2.4, COL.oro, 0.55 * luz * a);
  if (vuelo > 0) { const h = Math.sin(ala) * r * 1.15; ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.62), a * vuelo); ctx.strokeStyle = rgba(c, a * vuelo); ctx.lineWidth = 1.8; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.3, y - r * 0.35); ctx.quadraticCurveTo(x + s * r * 1.35, y - r * 0.6 - h * 0.7, x + s * r * (1 + 1.25 * vuelo), y - h); ctx.quadraticCurveTo(x + s * r * 1.2, y + r * 0.35 - h * 0.25, x + s * r * 0.35, y + r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.3), a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.6; ctx.stroke(); const e = r / 35; ctx.fillStyle = rgba(COL.texto, a); for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * 10 * e, y - 6 * e, 3.6 * e, 0, TAU); ctx.fill(); } ctx.fillStyle = rgba(COL.texto, 0.85 * a); ctx.beginPath(); ctx.moveTo(x - 6 * e, y + 3 * e); ctx.lineTo(x + 6 * e, y + 3 * e); ctx.lineTo(x, y + 13 * e); ctx.closePath(); ctx.fill();
}
function casillas(ctx, M, a, luces = [], rec = false) { for (let k = 0; k < M.n; k++) { const x = IZQ + k * M.w, l = luces[k] ?? 0; if (l > 0) { ctx.fillStyle = rgba(COL.oro, 0.13 * l * a); ctx.fillRect(x + 4, SUELO - M.alto, M.w - 8, M.alto); } } void rec; ctx.strokeStyle = rgba(COL.cian, 0.9 * a); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(IZQ - 4, SUELO - M.alto); ctx.lineTo(IZQ - 4, SUELO + 4); ctx.lineTo(DER + 4, SUELO + 4); ctx.lineTo(DER + 4, SUELO - M.alto); ctx.stroke(); for (let k = 1; k < M.n; k++) { ctx.beginPath(); ctx.moveTo(IZQ + k * M.w, SUELO - M.alto); ctx.lineTo(IZQ + k * M.w, SUELO + 4); ctx.stroke(); } ctx.lineCap = 'butt'; }

export default {
  W: 1000, H: 620,
  descripcion: 'Siete palomas caen en tres casillas y quedan 1, 4 y 2; aunque se repartan lo más parejo posible, una casilla llega a 3, porque dos por casilla solo hacen seis plazas.',
  estado: () => ({ m: 7, n: 3, entra: 0, posa: 0, cae: 0, max: 0, justo: 0, plazas: 0, poster: 0, B: null, toma: -1, ant: null, quieto: 0, dicho: false, golpe: 0 }),
  leyendas: {
    'Gancho': '7 palomas y 3 casillas. ¿Seguro que en alguna acaban juntas al menos 2? ¿Y 3?',
    'Caer': 'Caen como quieran. Esta vez una casilla se ha quedado con 4. Pero ha sido suerte: otra vez puede salir distinto.',
    'El giro': 'Ahora un <b>adversario</b> las reparte lo más parejo que puede, una por casilla en cada vuelta. La séptima no tiene escapatoria: alguna casilla llega a <span class="o">3</span>.',
    'Por qué': 'Si ninguna pasara de 2, solo habría $3 \\cdot 2 = 6$ plazas. Y son 7 palomas: <b>una se queda sin sitio</b>.',
    'Póster': 'Con $m$ palomas y $n$ casillas, alguna tiene al menos <span class="o">$\\lceil m/n \\rceil$</span>: aquí, $\\lceil 7/3 \\rceil = 3$. No dice cuál; dice que existe.',
  },
  leyendaTocar: 'Agarra las palomas y lánzalas. Cambia cuántas hay y cuántas casillas.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.6 }).to({}, { duration: 2.6 })
      .addLabel('Caer').to(st, { posa: 1, duration: 0.8 }).to(st, { cae: 1, duration: 6, ease: 'none' }).to(st, { max: 1, duration: 0.6 }).to({}, { duration: 1.8 })
      .addLabel('El giro').to(st, { max: 0, duration: 0.4 }).to(st, { justo: 7, duration: 8.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Por qué').to(st, { plazas: 1, duration: 4.4, ease: 'none' }).to({}, { duration: 2.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t, dt, P) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t, dt, P);
    const [re, po] = relevo(st.poster), hechas = Math.floor(st.justo + 1e-6), f = st.cae * (FOTOS - 1), i0 = Math.floor(f), i1 = Math.min(FOTOS - 1, i0 + 1), Q = NIDO.map((_, i) => [lerp(CAIDA.L[i0][i][0], CAIDA.L[i1][i][0], f - i0), lerp(CAIDA.L[i0][i][1], CAIDA.L[i1][i][1], f - i0)]), oro = clamp((st.justo - 6.75) * 4), saca = clamp(st.plazas * 4), llena = clamp(st.plazas * 3 - 1.4);
    const quedan = [...CAIDA.fin]; if (st.justo > 0) quedan.fill(0); const llegadas = [0, 0, 0]; DESTINO.forEach(([k], i) => { if (st.justo - i >= 0.95) llegadas[k]++; }); casillas(ctx, MU, st.entra, [Math.max(0, oro * (1 - saca), po), st.max, 0]);
    // --- las plazas: dos por casilla
    if (st.justo > 0) for (let k = 0; k < 3; k++) for (let i = 0; i < 2; i++) hueco(ctx, ...plaza(k, i), 36, clamp(st.justo * 2) * 0.8);
    const vuelo = st.entra * (1 - st.posa), [sx, sy] = [500, 215];
    NIDO.forEach(([nx, ny], i) => {
      let [x, y] = Q[i], luz = 0, c = COL.violeta; const o = ORDEN.indexOf(i), [k, h] = DESTINO[o], u = clamp((st.justo - o) / 0.95);
      if (st.cae === 0) { x = nx + Math.sin(t * 0.9 + i * 1.7) * 26 * vuelo; y = ny + Math.cos(t * 1.3 + i) * 18 * vuelo + (1 - st.entra) * -160; }
      // sin suelo debajo no hay paloma: el adversario las aparca arriba antes de repartirlas
      const alza = cubica(clamp(st.justo * 4)), [ax, ay] = [200 + o * 100, 92]; if (st.justo > 0) { x = lerp(x, ax, alza); y = lerp(y, ay, alza); if (u > 0) { const [px, py] = plaza(k, h), w = cubica(u); x = lerp(ax, px, w); y = lerp(ay, py, w * w); } }
      if (o === 6) { luz = Math.max(oro * (1 - saca), saca); c = mezcla(COL.violeta, COL.oro, luz); if (saca > 0) { const back = po; x = lerp(x, sx, cubica(saca) * (1 - back)); y = lerp(y, sy + Math.sin(t * 2.4) * 6, cubica(saca) * (1 - back)); } } paloma(ctx, x, y, 35, t * 9 + i, st.entra, c, luz, vuelo > 0.01 ? vuelo : 0);
    });
    if (st.entra > 0 && st.posa < 1) rotulo(ctx, '7 palomas, 3 casillas', 500, 268, COL.oro, 28, 'center', 600, st.entra * (1 - st.posa) * 1);
    for (let k = 0; k < 3; k++) { const v = st.justo > 0 ? llegadas[k] : quedan[k], gana = st.justo > 0 ? llegadas[k] === 3 : quedan[k] === 4; rotulo(ctx, st.plazas > 0 && k === 0 && po < 0.95 ? 2 : v, centro(k), 558, gana && (saca < 1 || po >= 0.95) ? COL.oro : COL.texto, 34, 'center', 700, (st.justo > 0 ? clamp(st.justo * 3) : st.max) * (st.plazas > 0 && k === 0 ? Math.max(1 - clamp(st.plazas * 9), clamp(st.plazas * 9 - 2)) : 1)); }
    if (st.max > 0) rotulo(ctx, 'esta vez, 4 juntas', 500, 240, COL.oro, 25, 'center', 600, st.max); if (oro > 0 && st.plazas <= 0) rotulo(ctx, 'lo más parejo posible, y aun así 3', 500, 240, COL.oro, 25, 'center', 600, oro);
    if (st.plazas > 0) { rotuloColores(ctx, [['2 + 2 + 2 = ', COL.cian], ['6 plazas', COL.cian]], 500, 606, 24, 700, llena * re, 'center'); rotulo(ctx, 'la séptima no cabe', 500, 145, COL.oro, 27, 'center', 700, clamp(st.plazas * 4 - 3) * re); }
    if (po > 0) { rotulo(ctx, 'en alguna casilla hay al menos', 500, 118, COL.gris, 23, 'center', 600, po); rotuloColores(ctx, [['⌈m / n⌉', COL.oro], ['   ⌈7 / 3⌉ = 3', COL.texto]], 500, 188, 42, 700, po, 'center'); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { m: 7, n: 3, B: null, toma: -1, quieto: 0, dicho: false }); P.decir('<b>Reto:</b> consigue que ninguna casilla pase de 2.'); },
    salir(st) { Object.assign(st, { m: 7, n: 3, B: null, toma: -1, quieto: 0 }); },
    abajo(x, y, st) { const M = mundoDe(st), i = (st.B ?? []).findIndex((b) => Math.hypot(b.x - x, b.y - y) < M.r + 6); st.toma = i; st.quieto = 0; st.dicho = false; if (i >= 0) { st.B[i].vx = st.B[i].vy = 0; st.meta = [x, y]; } },
    mover(x, y, st, P, agarrando) { if (agarrando && st.toma >= 0) st.meta = [clamp(x, 30, 970), clamp(y, 20, SUELO - 10)]; },
    arriba(st) { st.toma = -1; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">palomas</span><button type="button" data-k="m" data-v="-1">−</button><span class="valor vm"></span><button type="button" data-k="m" data-v="1">+</button></div><div class="fila"><span class="etq">casillas</span><button type="button" data-k="n" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-k="n" data-v="1">+</button></div><div class="fila"><button type="button" class="s">soltar otra vez</button><button type="button" class="j">el reparto más justo</button></div>';
      const pinta = () => { div.querySelector('.vm').textContent = st.m; div.querySelector('.vn').textContent = st.n; }, otra = () => { st.B = null; st.quieto = 0; st.dicho = false; }; pinta();
      div.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.k; st[k] = clamp(st[k] + +b.dataset.v, k === 'm' ? 1 : 2, k === 'm' ? 20 : 6); pinta(); otra(); })); div.querySelector('.s').addEventListener('click', otra);
      div.querySelector('.j').addEventListener('click', () => { const M = mundoDe(st); otra(); st.B = Array.from({ length: st.m }, (_, i) => ({ x: IZQ + ((i % st.n) + 0.5) * M.w + (Math.random() - 0.5) * 8, y: SUELO - M.r - Math.floor(i / st.n) * M.r * 2.1 - 60, vx: 0, vy: 0 })); });
    },
  },
};
const mundoDe = (st) => mundo(st.n, clamp(Math.min(35, ((DER - IZQ) / st.n) * 0.22, 118 / Math.sqrt(st.m) + 4), 15, 35), 190);
function pintarTocar(ctx, st, t, dt, P) {
  const M = mundoDe(st), tope = techo(st.m, st.n); st.B ??= Array.from({ length: st.m }, (_, i) => ({ x: 160 + Math.random() * 680, y: 60 - Math.floor(i / 7) * 70 + Math.random() * 40, vx: (Math.random() - 0.5) * 500, vy: 0 }));
  const h = Math.min(0.034, dt || 0.016), q = 4; if (st.toma >= 0 && st.B[st.toma]) { const b = st.B[st.toma]; b.vx = clamp((st.meta[0] - b.x) * 16, -2200, 2200); b.vy = clamp((st.meta[1] - b.y) * 16, -2200, 2200); } for (let i = 0; i < q; i++) { if (st.toma >= 0 && st.B[st.toma]) { const b = st.B[st.toma]; b.x += (b.vx * h) / q; b.y += (b.vy * h) / q; } paso(st.B, M, h / q, st.toma); }
  const vel = Math.max(0, ...st.B.map((b) => Math.hypot(b.vx, b.vy))), dentro = st.B.every((b) => b.y > SUELO - M.alto - M.r); st.quieto = vel < 45 && dentro && st.toma < 0 ? st.quieto + h : 0; const C2 = cuentaPor(st.B, M), max = Math.max(...C2), listo = st.quieto > 0.5;
  if (listo && !st.dicho) { st.dicho = true; P.decir(max === tope ? `La casilla más llena tiene ${max}, el mínimo posible: $\\lceil ${st.m}/${st.n} \\rceil = ${tope}$. ${tope > 1 ? `Para que ninguna pasara de ${tope - 1} harían falta ${st.m} plazas y solo hay $${st.n} \\cdot ${tope - 1} = ${st.n * (tope - 1)}$.` : 'Hay casillas de sobra: aquí el palomar no obliga a nada.'}` : `Esta vez la más llena tiene <b>${max}</b>. Repartiendo mejor se puede bajar hasta ${tope}. ¿Y más abajo?`); }
  casillas(ctx, M, 1, C2.map((v) => (listo && v >= tope ? 1 : 0))); st.B.forEach((b, i) => { const g = listo && C2[casilla(b, M)] >= tope; paloma(ctx, b.x, b.y, M.r, t * 9, 1, i === st.toma ? COL.cian : g ? COL.oro : COL.violeta, 0, 0); }); C2.forEach((v, k) => rotulo(ctx, v, IZQ + (k + 0.5) * M.w, 558, listo && v >= tope ? COL.oro : COL.texto, 34, 'center', 700, 1));
  rotuloColores(ctx, [['⌈', COL.gris], [st.m, COL.violeta], [' / ', COL.gris], [st.n, COL.cian], ['⌉ = ', COL.gris], [tope, COL.oro]], 500, 606, 26, 700, 1, 'center');
}
