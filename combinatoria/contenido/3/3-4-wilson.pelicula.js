// Película 3-4 · Teorema de Wilson: un telar en el reloj de p. Cada hora tensa una cuerda hasta la hora con la que
// multiplica 1; el tejido es simétrico y solo el 1 y el p − 1 se quedan sin pareja. Al tensarse, cada cuerda es un 1.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const CX = 500, CY = 288, RAD = 205;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const inverso = (a, n) => { for (let b = 1; b < n; b++) if ((a * b) % n === 1) return b; return 0; };
const pos = (a, n, r = RAD) => { const t = -Math.PI / 2 + (a / n) * Math.PI * 2; return [CX + Math.cos(t) * r, CY + Math.sin(t) * r]; };
/** Cuerdas del telar de n: parejas {a, b} con ab ≡ 1, solitarias (a² ≡ 1) y horas sin inverso. */
export function telar(n) {
  const cuerdas = [], solas = [], rotas = [];
  for (let a = 1; a < n; a++) {
    if (mcd(a, n) !== 1) { rotas.push(a); continue; }
    const b = inverso(a, n); if (b === a) solas.push(a); else if (a < b) cuerdas.push([a, b]);
  }
  return { cuerdas, solas, rotas };
}
const factorialMod = (n) => { let f = 1; for (let k = 2; k < n; k++) f = (f * k) % n; return f; };

function reloj(ctx, n, T, alfa, st, t) {
  if (alfa <= 0.01) return;
  const { cuerdas, solas, rotas } = T, K = cuerdas.length, teje = st.modo === 'tocar' ? K : st.teje * K, pr = st.modo === 'tocar' ? 0 : st.prod;
  // el eje del espejo
  ctx.strokeStyle = rgba(COL.gris, 0.25 * alfa * clamp(teje - K + 1)); ctx.setLineDash([4, 6]); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(CX, CY - RAD - 10); ctx.lineTo(CX, CY + RAD + 10); ctx.stroke(); ctx.setLineDash([]);
  // cuerdas
  cuerdas.forEach(([a, b], i) => {
    const f = suave(clamp(teje - i)); if (f <= 0) return;
    const u = suave(clamp(pr * (1 + 0.08 * K) - 0.08 * i)), [x1, y1] = pos(a, n, RAD - 14), [x2, y2] = pos(b, n, RAD - 14), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const c = Math.min(a, n - a, b, n - b) % 2 ? COL.cian : COL.violeta, ax = lerp(x1, mx, u), ay = lerp(y1, my, u), bx = lerp(x1, x2, f), by = lerp(y1, y2, f);
    const ex = lerp(bx, mx, u), ey = lerp(by, my, u);
    if (u < 0.98) { ctx.strokeStyle = rgba(c, 0.85 * alfa * (1 - u * 0.4)); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke(); }
    if (u > 0.6) rotulo(ctx, '1', mx, my + 5, COL.oro, 15, 'center', 700, alfa * clamp((u - 0.6) * 3) * (1 - clamp((pr - 0.92) * 12)));
  });
  // horas rotas (sin inverso): la cuerda cuelga y tiembla
  rotas.forEach((a) => {
    const [x, y] = pos(a, n, RAD - 14), d = Math.hypot(CX - x, CY - y), vx = (CX - x) / d, vy = (CY - y) / d, w = Math.sin(t * 7 + a) * 6;
    ctx.strokeStyle = rgba(COL.rojo, 0.8 * alfa); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + vx * 30 - vy * w, y + vy * 30 + vx * w, x + vx * 55, y + vy * 55); ctx.stroke();
  });
  // las horas
  for (let a = 1; a < n; a++) {
    const [x, y] = pos(a, n), sola = solas.includes(a), rota = rotas.includes(a);
    const c = sola ? COL.oro : rota ? COL.rojo : COL.texto;
    if (sola) brillo(ctx, x, y, 30, COL.oro, 0.45 * alfa);
    ctx.strokeStyle = rgba(c, 0.8 * alfa); ctx.lineWidth = 1.3; ctx.fillStyle = rgba(COL.tinta, 0.9 * alfa);
    ctx.beginPath(); ctx.arc(x, y, n > 16 ? 13 : 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    rotulo(ctx, a, x, y + 4, c, n > 16 ? 12 : 15, 'center', 600, alfa);
  }
  const [x0, y0] = pos(0, n); rotulo(ctx, '0', x0, y0 + 4, COL.gris, 12, 'center', 400, 0.4 * alfa);
}

export default {
  W: 1000, H: 620,
  descripcion: 'El telar de Wilson: en el reloj de 23 cada hora se une con su inversa; solo el 1 y el 22 quedan solos, y el producto 22! es −1 módulo 23.',
  estado: () => ({ n: 23, gancho: 0, siete: 0, teje7: 0, veinte: 0, teje: 0, prod: 0, poster: 0 }),
  leyendas: {
    'Gancho': '$6! + 1 = 721 = 7 \\cdot 103$: múltiplo de 7. Pero $5! + 1 = 121$ no es múltiplo de 6. ¿Qué tiene de especial un primo?',
    'El telar': 'En el reloj de 7, cada hora tensa una cuerda hasta la hora con la que multiplica 1: $2 \\cdot 4 = 8 \\equiv 1$ y $3 \\cdot 5 = 15 \\equiv 1$. El 1 y el 6 son su propia pareja.',
    'El giro': 'Con $p = 23$ el telar se teje despacio: diez cuerdas, con simetría de espejo ($a \\leftrightarrow -a$). Y otra vez solo dos horas se quedan solas: el 1 y el 22.',
    'El producto': 'Ahora se multiplican todas las horas. Cada cuerda se tensa hasta ser un 1 y desaparece. Queda $22! \\equiv 1 \\cdot 22 \\equiv -1 \\pmod{23}$.',
    'Póster': 'Teorema de Wilson: si $p$ es primo, $(p - 1)! \\equiv -1 \\pmod{p}$.',
  },
  leyendaTocar: 'Elige $n$. Con un compuesto, algunas horas no tienen pareja (en rojo) y el tejido se deshace.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('El telar').to(st, { gancho: 0, duration: 0.6 }).to(st, { siete: 1, duration: 0.9 }).to(st, { teje7: 1, duration: 2.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { siete: 0, duration: 0.7, ease: 'power2.in' }).to(st, { veinte: 1, duration: 0.9, ease: 'power2.out' }).to(st, { teje: 1, duration: 9, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('El producto').to(st, { prod: 1, duration: 5, ease: 'power1.inOut' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { prod: 0, poster: 1, duration: 1.6, ease: 'power2.inOut' }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar';
    // el gancho: dos cuentas
    if (st.gancho > 0 && !tocar) {
      rotuloColores(ctx, [['6! + 1 = 721 = ', COL.texto], ['7', COL.oro], [' · 103', COL.texto]], 500, 250, 30, 600, st.gancho, 'center');
      rotuloColores(ctx, [['5! + 1 = 121', COL.texto], ['  no es múltiplo de 6', COL.rosa]], 500, 320, 22, 600, st.gancho, 'center');
    }
    if (tocar) {
      const n = st.n, T = telar(n);
      reloj(ctx, n, T, 1, st, t);
      const f = factorialMod(n), primo = T.rotas.length === 0;
      rotuloColores(ctx, [[`(${n} − 1)! ≡ `, COL.texto], [`${f === n - 1 ? '−1' : f}`, primo ? COL.oro : COL.rosa], [` (mod ${n})`, COL.gris]], 500, 588, 20, 600, 1, 'center');
      return;
    }
    // el telar de 7
    if (st.siete > 0) reloj(ctx, 7, telar(7), st.siete, { ...st, teje: st.teje7, prod: 0 }, t);
    // el telar de 23
    if (st.veinte > 0) {
      const T = telar(23); reloj(ctx, 23, T, st.veinte, st, t);
      if (st.prod > 0) {
        const a = clamp(st.prod * 1.4 - 0.4);
        rotuloColores(ctx, [['22! ≡ ', COL.texto], ['1', COL.oro], [' · ', COL.gris], ['22', COL.oro], [' · 1 · 1 ⋯ 1', COL.texto], [' ≡ 22 ≡ ', COL.gris], ['−1', COL.oro], [' (mod 23)', COL.gris]], 500, 588, 20, 600, a, 'center');
      }
      if (st.poster > 0) rotuloColores(ctx, [['p primo  ⇒  ', COL.texto], ['(p − 1)! ≡ −1 (mod p)', COL.oro]], 500, 588, 21, 600, st.poster, 'center');
      if (st.teje >= 1 && st.prod === 0 && st.poster === 0) rotulo(ctx, '10 cuerdas · 2 horas solas', 500, 588, COL.gris, 16, 'center', 600, st.veinte);
    }
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra el <b>único</b> compuesto $n$ con $(n - 1)!$ no múltiplo de $n$.'); },
    salir(st) { st.n = 23; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">n</span><button type="button" data-v="-1">−</button><span class="valor vn">23</span><button type="button" data-v="1">+</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        st.n = clamp(st.n + +bt.dataset.v, 3, 31); div.querySelector('.vn').textContent = st.n;
        const T = telar(st.n), f = factorialMod(st.n);
        if (st.n === 4) P.decir('<b class="o">¡Eso es!</b> $3! = 6 \\equiv 2 \\pmod 4$: el 4 es el único compuesto en el que $(n - 1)!$ no es múltiplo de $n$. En cualquier otro compuesto $n = ab$ los dos factores aparecen por separado en $(n - 1)!$.');
        else P.decir(T.rotas.length ? `$${st.n}$ es compuesto: ${T.rotas.length} hora${T.rotas.length > 1 ? 's' : ''} sin pareja, y $(${st.n} - 1)! \\equiv ${f} \\pmod{${st.n}}$.` : `$${st.n}$ es primo: todas las horas tienen pareja y $(${st.n} - 1)! \\equiv -1$.`);
      }));
    },
  },
};
