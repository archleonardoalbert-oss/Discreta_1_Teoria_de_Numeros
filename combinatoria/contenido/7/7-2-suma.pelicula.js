// Película 7-2 · Principio de la suma: una gota cae en un estanque de puntos enteros. La onda enciende, de una en una,
// las distancias x² + y² = 0, 1, 2…; la de 3 pasa en silencio. Las ondas no se tocan: 1 + 4 + 4 + 0 + 4 + 8 = 21.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, aPasos } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, CX = 320, CY = 325;
/** Los puntos enteros con x² + y² = m. */
export const onda = (m) => { const P = [], r = Math.floor(Math.sqrt(m)); for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (x * x + y * y === m) P.push([x, y]); return P; };
const tono = (m) => (m === 0 ? COL.oro : m % 2 ? COL.violeta : COL.cian);

/** El estanque: `m` es el radio al cuadrado al que ha llegado la onda; `esc`, los píxeles por unidad. */
function estanque(ctx, m, esc, alfa, t, { tenue = 0, anillos = 0, fresca = 0 } = {}) {
  const r = Math.sqrt(Math.max(0, m)) * esc, K = Math.ceil(265 / esc);
  // el agua: unas ondas suaves que siempre se mueven
  for (let k = 0; k < 6; k++) { const rr = ((t * 26 + k * 48) % 288); ctx.strokeStyle = rgba(COL.gris, 0.09 * (1 - rr / 288) * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(CX, CY, rr, 0, TAU); ctx.stroke(); }
  if (m >= 0) {
    for (const [d, w, a] of [[0, 2.6, 0.9], [-9, 1.4, 0.4], [-18, 1, 0.2]]) if (r + d > 2 && fresca > 0) { ctx.strokeStyle = rgba(COL.cian, a * fresca * alfa); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(CX, CY, r + d, 0, TAU); ctx.stroke(); }
  }
  if (anillos > 0) for (let s = 1; s <= m + 1e-6; s++) { const P = onda(s); ctx.strokeStyle = rgba(P.length ? tono(s) : COL.gris, (P.length ? 0.35 : 0.3) * anillos * alfa); ctx.lineWidth = 1.2; ctx.setLineDash(P.length ? [] : [3, 6]); ctx.beginPath(); ctx.arc(CX, CY, Math.sqrt(s) * esc, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  for (let x = -K; x <= K; x++) for (let y = -K; y <= K; y++) {
    const X = CX + x * esc, Y = CY - y * esc, d = x * x + y * y; if (Math.hypot(X - CX, Y - CY) > 272) continue;
    const toca = m >= d - 1e-6, nuevo = toca ? clamp(1 - (m - d) * 2.5) * fresca : 0;
    if (nuevo > 0) brillo(ctx, X, Y, 16 + 16 * nuevo, d === 0 ? COL.oro : tono(d), 0.8 * nuevo * alfa);
    ctx.fillStyle = rgba(toca ? tono(d) : mezcla(COL.gris, COL.texto, d <= 5 ? tenue : 0), (toca ? 1 : 0.3 + 0.5 * (d <= 5 ? tenue : 0)) * alfa); ctx.beginPath(); ctx.arc(X, Y, toca ? Math.min(7.5, esc * 0.17) + 3 * nuevo : Math.min(3.4, esc * 0.09), 0, TAU); ctx.fill();
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'La onda de una gota enciende los puntos enteros a distancia al cuadrado 0, 1, 2, 3, 4 y 5: 1, 4, 4, 0, 4 y 8 puntos; en total, 21.',
  estado: () => ({ r2: 5, entra: 0, duda: 0, gota: 0, m: -0.3, suma: 0, poster: 0, mT: -0.3 }),
  leyendas: {
    'Gancho': '¿Cuántos puntos enteros $(x, y)$ cumplen $x^2 + y^2 \\le 5$? Contándolos a ojo es fácil saltarse uno, o contarlo dos veces.',
    'La gota': 'Los contaremos por <b>trozos</b>. Cae una gota en el origen. $S_0$ son los puntos con $x^2 + y^2 = 0$: solo el origen, 1.',
    'El giro': 'La onda sale por turnos: $x^2 + y^2 = 1$, luego 2, luego 3… Enciende 4 puntos, 4 más, y la del <span class="r">3 pasa en silencio</span>: ningún par de cuadrados suma 3. Después, 4 y 8.',
    'Sumar': 'Un punto está a una sola distancia, así que está en <b>una sola onda</b>: nadie se cuenta dos veces y nadie se escapa. El total es la suma: $1 + 4 + 4 + 0 + 4 + 8 = 21$.',
    'Póster': 'Principio de la suma: si se parte $A$ en trozos que no se cortan, $|A| = |A_1| + \\cdots + |A_k|$.',
  },
  leyendaTocar: 'Arrastra por el estanque para elegir hasta dónde llega la onda, y suelta para lanzar la gota.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.4, ease: 'power2.out' }).to(st, { duda: 1, duration: 1.2 }).to({}, { duration: 1.8 })
      .addLabel('La gota').to(st, { duda: 0, duration: 0.6 }).to(st, { gota: 1, duration: 1.3, ease: 'power2.in' }).to(st, { m: 0.2, duration: 0.8, ease: 'power1.out' }).to({}, { duration: 1.4 })
      .addLabel('El giro').to(st, { m: 5.2, duration: 10.5, ease: 'none' }).to({}, { duration: 0.8 })
      .addLabel('Sumar').to(st, { suma: 1, duration: 4, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.6 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const m = st.m < 0 ? -1 : aPasos(st.m), esc = 92;
    estanque(ctx, m, esc, st.entra, t, { tenue: st.duda, anillos: clamp(st.suma * 4), fresca: st.m > 0 ? 1 - clamp(st.suma * 4) : 0 });
    if (st.duda > 0) { ctx.strokeStyle = rgba(COL.texto, 0.5 * st.duda); ctx.lineWidth = 1.4; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(CX, CY, Math.sqrt(5) * esc + 9, 0, TAU); ctx.stroke(); ctx.setLineDash([]); rotulo(ctx, 'x² + y² ≤ 5', 790, 290, COL.texto, 28, 'center', 600, st.duda); rotulo(ctx, '¿cuántos?', 790, 336, COL.oro, 22, 'center', 600, st.duda); }
    if (st.gota > 0 && st.gota < 1) { const y = lerp(-20, CY, st.gota); ctx.fillStyle = rgba(COL.oro, 0.95); ctx.beginPath(); ctx.arc(CX, y, 8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(CX - 6, y - 5); ctx.lineTo(CX, y - 24); ctx.lineTo(CX + 6, y - 5); ctx.fill(); }
    // la tabla de las ondas
    if (st.m > -0.29) {
      let total = 0;
      for (let s = 0; s <= 5; s++) {
        const u = clamp((m - s) * 3 + 1), n = onda(s).length, y = 130 + s * 62; if (u <= 0) continue;
        rotuloColores(ctx, [['S', tono(s)], [`${s}`, tono(s), -1]], 660, y + 7, 22, 600, u);
        for (let i = 0; i < n; i++) { const v = clamp(u * 2 - i / n); ctx.fillStyle = rgba(tono(s), v); ctx.beginPath(); ctx.arc(722 + i * 19, y, 6.5, 0, TAU); ctx.fill(); }
        if (!n) rotulo(ctx, 'silencio', 722, y + 6, COL.rosa, 17, 'left', 600, u);
        rotulo(ctx, n, 925, y + 8, n ? COL.texto : COL.rosa, 24, 'right', 600, u);
        // la suma baja por la columna
        const pasa = clamp(st.suma * 7 - s); if (pasa > 0) { total += n; brillo(ctx, 918, y, 24, COL.oro, 0.6 * Math.sin(Math.PI * clamp(st.suma * 7 - s))); }
      }
      if (st.suma > 0) { ctx.strokeStyle = rgba(COL.gris, 0.7); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(870, 478); ctx.lineTo(935, 478); ctx.stroke(); rotulo(ctx, total, 925, 516, st.suma > 0.86 ? COL.oro : COL.texto, 32, 'right', 700, 1); }
    }
    if (st.poster > 0) rotuloColores(ctx, [['|A| = ', COL.texto], ['1', tono(0)], [' + ', COL.gris], ['4', tono(1)], [' + ', COL.gris], ['4', tono(2)], [' + ', COL.gris], ['0', COL.rosa], [' + ', COL.gris], ['4', tono(4)], [' + ', COL.gris], ['8', tono(5)], [' = 21', COL.oro]], 790, 580, 20, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { st.r2 = 5; st.mT = 5; P.decir('<b>Reto:</b> encuentra el <b>primer</b> valor de $x^2 + y^2$ cuya onda enciende 12 puntos.'); },
    salir(st) { st.r2 = 5; },
    abajo(x, y, st) { if (Math.hypot(x - CX, y - CY) < 290) { st.tira = true; st.parar('mT'); apuntar(st, x, y); } },
    mover(x, y, st, P, agarrando) { if (agarrando && st.tira) apuntar(st, x, y); },
    arriba(st, P) { if (st.tira) { st.tira = false; lanzar(st); decir(st, P); } },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">llega hasta</span><button type="button" data-v="-1">−</button><span class="valor vr"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="gota">lanzar la gota</button></div>';
      st._vr = div.querySelector('.vr'); st._vr.textContent = st.r2;
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.r2 = clamp(st.r2 + +bt.dataset.v, 0, 50); st._vr.textContent = st.r2; st.anima({ mT: st.r2, duration: 0.5 }); decir(st, P); }));
      div.querySelector('.gota').addEventListener('click', () => lanzar(st));
    },
  },
};

const escala = (r2) => Math.min(92, 258 / Math.max(1, Math.sqrt(r2) + 0.35));
function apuntar(st, x, y) { const e = st._esc ?? 92; st.r2 = clamp(Math.round((Math.hypot(x - CX, y - CY) / e) ** 2), 0, 50); st.mT = st.r2; if (st._vr) st._vr.textContent = st.r2; }
function lanzar(st) { st.mT = 0; st.anima({ mT: st.r2, duration: Math.min(5, 0.6 + st.r2 * 0.25), ease: 'none' }); }
function decir(st, P) {
  const n = onda(st.r2).length;
  if (st.r2 === 25) P.decir('<b class="o">¡Eso es!</b> $S_{25}$ enciende 12 puntos: $(\\pm 5, 0)$, $(0, \\pm 5)$, y las 8 combinaciones de $\\pm 3$ y $\\pm 4$. Antes del 25 ninguna onda pasa de 8.');
  else P.decir(n ? `La onda del ${st.r2} enciende ${n} punto${n === 1 ? '' : 's'}.` : `La onda del ${st.r2} pasa en silencio: no hay dos cuadrados que sumen ${st.r2}.`);
}

function pintarTocar(ctx, st, t) {
  const quieto = st.tira; st._esc = quieto ? st._esc : lerp(st._esc ?? 92, escala(st.r2), 0.12);
  const m = quieto ? st.r2 : aPasos(st.mT); estanque(ctx, m, st._esc, 1, t, { anillos: 0.6, fresca: 1 });
  // las ondas como barras: alto = puntos encendidos
  let total = 0; const w = Math.min(34, 330 / (st.r2 + 1)), x0 = 640, yB = 470;
  ctx.strokeStyle = rgba(COL.gris, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 - 6, yB); ctx.lineTo(x0 + 336, yB); ctx.stroke();
  for (const h of [4, 8, 12]) { ctx.strokeStyle = rgba(COL.gris, 0.18); ctx.beginPath(); ctx.moveTo(x0 - 6, yB - h * 22); ctx.lineTo(x0 + 336, yB - h * 22); ctx.stroke(); rotulo(ctx, h, x0 - 14, yB - h * 22 + 5, COL.gris, 13, 'right', 600, 1); }
  for (let s = 0; s <= Math.min(st.r2, Math.floor(m + 1e-6)); s++) {
    const n = onda(s).length, x = x0 + s * w; total += n;
    if (n) { ctx.fillStyle = rgba(tono(s), s === st.r2 ? 1 : 0.6); ctx.fillRect(x + w * 0.12, yB - n * 22, w * 0.76, n * 22); } else { ctx.fillStyle = rgba(COL.rosa, 0.9); ctx.beginPath(); ctx.arc(x + w / 2, yB - 5, Math.min(3, w * 0.3), 0, TAU); ctx.fill(); }
    if (w > 18 || s % 5 === 0) rotulo(ctx, s, x + w / 2, yB + 20, COL.gris, 13, 'center', 600, 1);
  }
  rotulo(ctx, 'puntos que enciende cada onda', 808, 156, COL.gris, 15, 'center', 600, 1);
  rotuloColores(ctx, [['hasta ', COL.gris], [`${Math.min(st.r2, Math.floor(m + 1e-6))}`, COL.texto], [':  ', COL.gris], [`${total}`, COL.oro], [` punto${total === 1 ? '' : 's'}`, COL.gris]], 808, 545, 22, 600, 1, 'center');
}
