// Película 5-2 · La ecuación ax ≡ b (mod n): cada hora x lanza una flecha a ax. Solo llegan a los múltiplos de
// d = (a, n); si b es uno de ellos, le llegan d flechas y sus orígenes forman un d-ágono regular.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, CX = 500, CY = 330, R = 205;
const mod = (a, n) => ((a % n) + n) % n;
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const P = (h, n, r = R) => [CX + Math.cos(-Math.PI / 2 + (h / n) * TAU) * r, CY + Math.sin(-Math.PI / 2 + (h / n) * TAU) * r];
export const soluciones = (a, b, n) => Array.from({ length: n }, (_, x) => x).filter((x) => mod(a * x - b, n) === 0);
const CASOS = [{ a: 4, b: 2, n: 6 }, { a: 3, b: 9, n: 7 }, { a: 18, b: 30, n: 42 }];

/** Flecha curva de (x1, y1) a (xf, yf), dibujada hasta la fracción u: el tramo es siempre parte de la misma curva. */
function flecha(ctx, x1, y1, xf, yf, u, c, alfa, w) {
  const cx = lerp((x1 + xf) / 2, CX, 0.45), cy = lerp((y1 + yf) / 2, CY, 0.45), mx = lerp(x1, cx, u), my = lerp(y1, cy, u);
  const x2 = lerp(mx, lerp(cx, xf, u), u), y2 = lerp(my, lerp(cy, yf, u), u);
  ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  const ang = Math.atan2(y2 - my, x2 - mx), L = 7 + w * 2;
  ctx.fillStyle = rgba(c, alfa); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(ang - 0.4), y2 - L * Math.sin(ang - 0.4)); ctx.lineTo(x2 - L * Math.cos(ang + 0.4), y2 - L * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
}

/** El reloj de n con las flechas x → ax, la hora b y el polígono de soluciones. */
function escena(ctx, { a, b, n }, { flechas, elige, poligono, alfa }) {
  if (alfa <= 0.01) return;
  const d = mcd(a, n), bb = mod(b, n), sol = soluciones(a, b, n), grande = n > 20, rr = grande ? 7 : 17;
  const alcanzadas = new Set(Array.from({ length: n }, (_, x) => mod(a * x, n)));
  ctx.strokeStyle = rgba(COL.gris, 0.25 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(CX, CY, R, 0, TAU); ctx.stroke();
  // flechas
  for (let x = 0; x < n; x++) {
    const u = suave(clamp((flechas - (x / n) * 0.6) / 0.4)); if (u <= 0) continue;
    const y = mod(a * x, n), [x1, y1] = P(x, n, R - rr - 4), [x2, y2] = P(y, n, R - rr - 4), aB = y === bb && elige > 0;
    if (x === y) { ctx.strokeStyle = rgba(COL.violeta, 0.6 * u * alfa); ctx.lineWidth = 1.4; const [lx, ly] = P(x, n, R - rr - 18); ctx.beginPath(); ctx.arc(lx, ly, 10, 0, TAU); ctx.stroke(); continue; }
    const c = aB ? COL.oro : COL.violeta, w = aB ? 2.2 : grande ? 0.9 : 1.5;
    flecha(ctx, x1, y1, x2, y2, u, c, (aB ? 0.95 * (1 - 0.55 * poligono) : grande ? 0.28 : 0.55) * alfa * (elige > 0 && !aB ? 1 - 0.5 * elige : 1), w);
  }
  // el polígono de soluciones
  if (poligono > 0 && sol.length > 1) {
    ctx.strokeStyle = rgba(COL.oro, 0.9 * alfa); ctx.lineWidth = 2.4; ctx.beginPath();
    const total = sol.length * poligono;
    for (let i = 0; i <= Math.floor(total); i++) { const [x, y] = P(sol[i % sol.length], n, R); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    const k = Math.floor(total), fr = total - k;
    if (fr > 0 && k < sol.length) { const [x1, y1] = P(sol[k % sol.length], n, R), [x2, y2] = P(sol[(k + 1) % sol.length], n, R); ctx.lineTo(lerp(x1, x2, fr), lerp(y1, y2, fr)); }
    ctx.stroke();
    ctx.fillStyle = rgba(COL.oro, 0.08 * poligono * alfa); ctx.beginPath(); sol.forEach((s, i) => { const [x, y] = P(s, n, R); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill();
  }
  // las horas
  for (let h = 0; h < n; h++) {
    const [x, y] = P(h, n), esSol = sol.includes(h) && elige > 0, esB = h === bb && elige > 0, llega = alcanzadas.has(h) && flechas > 0.6;
    const c = esSol ? COL.oro : esB ? (sol.length ? COL.cian : COL.rosa) : llega ? COL.cian : COL.gris;
    if (esSol) brillo(ctx, x, y, grande ? 18 : 30, COL.oro, 0.6 * elige * alfa);
    ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(c, (llega || esSol || esB ? 0.95 : 0.35) * alfa); ctx.lineWidth = esB ? 2.4 : 1.3;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke();
    if (!grande || esSol || h % 7 === 0) rotulo(ctx, h, x + (grande ? Math.cos(-Math.PI / 2 + (h / n) * TAU) * 18 : 0), y + 4 + (grande ? Math.sin(-Math.PI / 2 + (h / n) * TAU) * 16 : 0), c, grande ? 11 : 14, 'center', 600, alfa);
  }
  return { d, sol };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Flechas x → 4x en el reloj de 6: solo llegan a 0, 2 y 4; al 2 le llegan dos, desde el 2 y el 5. Y 18x ≡ 30 (mod 42) tiene seis soluciones que forman un hexágono.',
  estado: () => ({ a: 18, b: 30, n: 42, gancho: 0, caso: 0, vis: 0, flechas: 0, elige: 0, poligono: 0, falla: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Qué número por 4 deja resto 2 al dividir entre 6? ¿Y resto 3?',
    'Flechas': 'En el reloj de 6, cada hora $x$ lanza una flecha a $4x$. Solo llegan a 0, 2 y 4: los múltiplos de $d = (4, 6) = 2$. Las horas impares se quedan sin flecha.',
    'El giro': 'Al 2 le llegan $d = 2$ flechas, desde el 2 y el 5: son las soluciones de $4x \\equiv 2$, separadas $6/2 = 3$. Al 3 no le llega ninguna: $4x \\equiv 3$ no tiene solución.',
    'Ejemplos': '$3x \\equiv 9 \\pmod 7$: $(3, 7) = 1$, una sola solución, $x = 3$. Y $18x \\equiv 30 \\pmod{42}$: $(18, 42) = 6$ divide a 30, así que hay 6 soluciones… y forman un <span class="o">hexágono</span>.',
    'Póster': '$ax \\equiv b \\pmod n$ tiene solución si y solo si $d = (a, n)$ divide a $b$, y entonces tiene $d$ soluciones, separadas $n/d$.',
  },
  leyendaTocar: 'Elige $a$, $b$ y $n$. Las soluciones forman siempre un polígono regular.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Flechas').to(st, { gancho: 0, duration: 0.6 }).to(st, { vis: 1, duration: 1 }).to(st, { flechas: 1, duration: 3.2, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { elige: 1, duration: 1.2 }).to(st, { poligono: 1, duration: 1.4 }).to({}, { duration: 1.6 }).to(st, { falla: 1, duration: 1 }).to({}, { duration: 1.8 })
      .addLabel('Ejemplos').to(st, { vis: 0, duration: 0.6 }).to(st, { caso: 1, falla: 0, flechas: 0, elige: 0, poligono: 0, duration: 0.01 })
      .to(st, { vis: 1, duration: 0.6 }).to(st, { flechas: 1, duration: 2.2, ease: 'none' }).to(st, { elige: 1, duration: 1 }).to({}, { duration: 1.6 })
      .to(st, { vis: 0, duration: 0.6 }).to(st, { caso: 2, flechas: 0, elige: 0, poligono: 0, duration: 0.01 })
      .to(st, { vis: 1, duration: 0.6 }).to(st, { flechas: 1, duration: 3, ease: 'none' }).to(st, { elige: 1, duration: 1 }).to(st, { poligono: 1, duration: 2.2, ease: 'power1.inOut' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    const tocar = st.modo === 'tocar';
    if (!tocar && st.gancho > 0) {
      rotuloColores(ctx, [['4 · x ≡ ', COL.texto], ['2', COL.oro], ['  (mod 6)  ?', COL.gris]], 500, 270, 30, 600, st.gancho, 'center');
      rotuloColores(ctx, [['4 · x ≡ ', COL.texto], ['3', COL.rosa], ['  (mod 6)  ?', COL.gris]], 500, 330, 30, 600, st.gancho, 'center');
    }
    const caso = tocar ? { a: st.a, b: st.b, n: st.n } : { ...CASOS[Math.round(st.caso)] };
    if (!tocar && Math.round(st.caso) === 0 && st.falla > 0) caso.b = 3;
    const r = escena(ctx, caso, tocar ? { flechas: 1, elige: 1, poligono: 1, alfa: 1 } : { flechas: st.flechas, elige: st.elige, poligono: st.poligono, alfa: st.vis });
    if (!r) return;
    const { d, sol } = r, { a, b, n } = caso, aT = tocar ? 1 : st.vis * Math.max(st.flechas > 0 ? 1 : 0, 0);
    rotuloColores(ctx, [[`${a}x ≡ ${b}`, COL.texto], [`  (mod ${n})`, COL.gris]], 500, 46, 22, 600, aT, 'center');
    if (tocar || st.elige > 0) {
      const txt = mod(b, d) === 0
        ? [[`d = (${a}, ${n}) = ${d}`, COL.texto], [` divide a ${b}: `, COL.gris], [sol.length === 1 ? 'una solución' : `${sol.length} soluciones`, COL.oro], [sol.length > 1 ? `, separadas ${n / d}` : '', COL.gris]]
        : [[`d = (${a}, ${n}) = ${d}`, COL.texto], [` no divide a ${b}: `, COL.gris], ['ninguna solución', COL.rosa]];
      rotuloColores(ctx, txt, 500, 76, 16, 600, tocar ? 1 : st.elige * st.vis, 'center');
      if (sol.length) rotuloColores(ctx, [['x ≡ ', COL.gris], [sol.join(', '), COL.oro]], 500, 600, 17, 600, tocar ? 1 : st.elige * st.vis * clamp(1 - 2 * st.poster), 'center');
    }
    if (!tocar && st.poster > 0) rotuloColores(ctx, [['solución ⟺ d | b', COL.texto], ['   y entonces hay d, separadas n/d', COL.oro]], 500, 600, 18, 600, clamp(2 * st.poster - 1), 'center');
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> con $n = 60$, encuentra $a$ y $b$ con <b>exactamente 12</b> soluciones.'); },
    salir(st) { Object.assign(st, { a: 18, b: 30, n: 42 }); },
    panel(div, st, P) {
      const fila = (k, nom, max) => `<div class="fila"><span class="etq">${nom}</span><button type="button" data-v="${k}-" data-max="${max}">−</button><span class="valor v${k}"></span><button type="button" data-v="${k}+" data-max="${max}">+</button></div>`;
      div.innerHTML = fila('a', 'a', 60) + fila('b', 'b', 60) + fila('n', 'n', 60);
      const pintar = () => ['a', 'b', 'n'].forEach((k) => { div.querySelector(`.v${k}`).textContent = st[k]; });
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), k === 'n' ? 2 : 0, +bt.dataset.max); pintar();
        const s = soluciones(st.a, st.b, st.n);
        if (st.n === 60 && s.length === 12) P.decir(`<b class="o">¡Eso es!</b> $(${st.a}, 60) = 12$ divide a ${st.b}: 12 soluciones, separadas 5, que forman un dodecágono.`);
      }));
      pintar();
    },
  },
};
