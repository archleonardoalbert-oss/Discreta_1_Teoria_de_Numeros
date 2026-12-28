// Película 1-7 · Hay infinitos primos: la caja «todos los primos» se agrieta. Su producto más uno se queda a un paso de
// todos los saltos, y un primo nuevo entra desde fuera. Una y otra vez.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const LISTA = [2, 3, 5, 7];
const CAJA = { x: 70, y: 70, w: 360, h: 120 };
const RX0 = 120, RX1 = 900, RY = 470; // la recta de 0 a N
const PRIMOS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

/** Factores primos de un BigInt (división por tentativa: N es pequeño en esta escena). */
export function factores(N) {
  const f = []; let n = BigInt(N);
  for (let d = 2n; d * d <= n; d += d === 2n ? 1n : 2n) while (n % d === 0n) { f.push(d); n /= d; }
  if (n > 1n) f.push(n);
  return f;
}
const producto = (xs) => xs.reduce((p, x) => p * BigInt(x), 1n);
const posCaja = (i, n, w = CAJA.w) => [CAJA.x + 40 + i * Math.min(62, (w - 80) / Math.max(1, n - 1)), CAJA.y + CAJA.h / 2];

export default {
  W: 1000, H: 620,
  descripcion: 'Una caja con los primos 2, 3, 5 y 7; su producto más uno, 211, se queda a un paso de todos sus saltos y un primo nuevo rompe la caja.',
  estado: () => ({ lista: [...LISTA], caja: 0, torre: 0, mas1: 0, recta: 0, saltos: 0, choque: 0, intruso: 0, grieta: 0, otra: 0, poster: 0 }),
  leyendas: {
    'La lista': 'Supongamos que esta caja tiene <b>todos</b> los primos: 2, 3, 5 y 7. Ni uno más.',
    'Multiplicar y sumar 1': 'Multiplicamos todos y sumamos 1: $N = 2 \\cdot 3 \\cdot 5 \\cdot 7 + 1 = 211$.',
    'Saltar hacia N': 'Cada primo de la caja salta hacia $N$. Todos caen juntos en $N - 1 = 210$, que es múltiplo de cada uno… y se quedan a <span class="rj">uno</span> de $N$. Ninguno divide a $N$.',
    'La grieta': 'Pero $N > 1$ tiene algún divisor primo, y no está en la caja. Aquí $N = 211$ es primo. La caja se agrieta: no tenía todos.',
    'Otra vez': 'Con la caja nueva se repite: $2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 211 + 1 = 44311 = 73 \\cdot 607$. Dos primos nuevos, y $N$ no era primo. Ninguna lista finita los tiene todos.',
  },
  leyendaTocar: 'Elige los primos de la caja. $N$ se calcula y se factoriza al instante: sus factores nunca están en la caja.',
  linea(tl, st) {
    tl.addLabel('La lista')
      .to(st, { caja: 1, duration: 1.8, ease: 'power2.out' })
      .to({}, { duration: 1.4 })
      .addLabel('Multiplicar y sumar 1')
      .to(st, { torre: 1, duration: 1.8, ease: 'power3.inOut' })
      .to(st, { mas1: 1, duration: 1, ease: 'back.out(2)' })
      .to({}, { duration: 1.4 })
      .addLabel('Saltar hacia N')
      .to(st, { recta: 1, duration: 1, ease: 'power2.out' })
      .to(st, { saltos: 1, duration: 4.2, ease: 'power1.inOut' })
      .to(st, { choque: 1, duration: 0.5 })
      .to({}, { duration: 1.6 })
      .addLabel('La grieta')
      .to(st, { intruso: 1, duration: 1.6, ease: 'power3.inOut' })
      .to(st, { grieta: 1, duration: 0.8, ease: 'power2.out' }, '-=0.3')
      .to({}, { duration: 1.6 })
      .addLabel('Otra vez')
      .to(st, { otra: 1, duration: 2.4, ease: 'power3.inOut' })
      .to(st, { poster: 1, duration: 1.2 })
      .to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t) {
    const lista = st.lista, P = producto(lista), N = P + 1n, Nn = Number(N);
    const nuevos = st.modo === 'tocar' ? [...new Set(factores(N).map(Number))] : st.otra > 0 ? [73, 607] : [211];
    const enCaja = st.modo === 'tocar' ? lista : st.otra > 0 ? [...lista, 211] : lista;
    // --- la caja
    const crece = st.modo === 'tocar' ? 0 : suave(st.grieta) * 120;
    const cw = CAJA.w + crece;
    ctx.strokeStyle = rgba(COL.cian, 0.8 * st.caja); ctx.lineWidth = 1.6; ctx.strokeRect(CAJA.x, CAJA.y, cw, CAJA.h);
    rotulo(ctx, 'TODOS LOS PRIMOS', CAJA.x, CAJA.y - 12, COL.cian, 12, 'left', 600, st.caja);
    if (st.grieta > 0 && st.modo !== 'tocar') {
      // la grieta: un zigzag que parte el borde derecho de la caja
      const x = CAJA.x + CAJA.w, a = st.grieta; ctx.strokeStyle = rgba(COL.rojo, a * (1 - st.poster * 0.5)); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, CAJA.y); [[-8, 22], [9, 44], [-6, 70], [10, 96], [0, 120]].forEach(([dx, dy]) => ctx.lineTo(x + dx * a, CAJA.y + dy)); ctx.stroke();
    }
    // las cuentas de la caja (y su viaje hacia la torre)
    const enTorre = st.modo === 'tocar' ? 0 : suave(st.torre) * (1 - suave(st.recta));
    enCaja.forEach((p, i) => {
      const total = enCaja.length + (st.modo === 'tocar' ? 0 : nuevos.length), [x0, y0] = posCaja(i, total, cw), xt = 700 + (i - (enCaja.length - 1) / 2) * 42, yt = 120;
      const x = lerp(x0, xt, enTorre), y = lerp(y0, yt, enTorre) - Math.sin(enTorre * Math.PI) * 40;
      cuenta(ctx, x, y, 19, COL.oro, clamp(st.caja * 1.8 - i * 0.2) || (st.modo === 'tocar' ? 1 : 0), p, 0.3);
    });
    // N, el producto más uno
    const aN = st.modo === 'tocar' ? 1 : st.torre;
    if (aN > 0.02) {
      const txt = `${lista.join(' · ')} + 1`;
      rotuloColores(ctx, [[txt, COL.texto], [' = ', COL.gris], [`${N}`, COL.violeta]], 700, 200, 18, 600, aN * (st.modo === 'tocar' ? 1 : st.mas1 * (1 - st.otra)), 'center');
      rotulo(ctx, 'N', 700, 230, COL.violeta, 14, 'center', 600, aN * (st.modo === 'tocar' ? 1 : st.mas1 * (1 - st.otra)));
    }
    // --- la recta de 0 a N y los saltos de cada primo
    const aR = st.modo === 'tocar' ? (Nn < 5000 ? 1 : 0) : st.recta * (1 - st.otra);
    if (aR > 0.02 && Nn < 5000) {
      const X = (v) => RX0 + (v / Nn) * (RX1 - RX0);
      ctx.strokeStyle = rgba(COL.gris, 0.45 * aR); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), RY); ctx.lineTo(X(Nn), RY); ctx.stroke();
      rotulo(ctx, '0', X(0), RY + 20, COL.gris, 12, 'center', 400, aR);
      rotulo(ctx, `${Nn - 1}`, X(Nn - 1) - 4, RY + 20, COL.gris, 12, 'right', 400, aR);
      rotulo(ctx, `N = ${Nn}`, X(Nn), RY + 40, COL.violeta, 13, 'center', 600, aR);
      const avance = st.modo === 'tocar' ? 1 : st.saltos;
      lista.forEach((p, i) => {
        const y = RY - 34 - i * 34, hasta = (Nn - 1) * avance, alto = Math.min(26, 4 + p * 0.9);
        ctx.strokeStyle = rgba(COL.cian, 0.55 * aR); ctx.lineWidth = 1;
        ctx.beginPath();
        for (let v = 0; v + p <= hasta + 1e-9; v += p) { ctx.moveTo(X(v), y); ctx.quadraticCurveTo(X(v + p / 2), y - alto, X(v + p), y); }
        ctx.stroke();
        rotulo(ctx, `saltos de ${p}`, RX0 - 8, y + 4, COL.cian, 11, 'right', 600, aR);
        if (avance >= 0.999) {
          const c = st.modo === 'tocar' ? 1 : st.choque, xe = X(Nn - 1);
          ctx.strokeStyle = rgba(COL.rojo, c); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xe + 3, y - 6); ctx.lineTo(X(Nn) - 3, y - 6); ctx.stroke();
          if (c > 0) brillo(ctx, X(Nn), y, 16, COL.rojo, 0.4 * c);
        }
      });
      rotulo(ctx, 'todos se quedan a 1 de N', st.modo === 'tocar' ? 120 : 930, RY - 34 - lista.length * 34 - 8, COL.rojo, 13, st.modo === 'tocar' ? 'left' : 'right', 600, st.modo === 'tocar' ? 1 : st.choque);
    }
    // --- el intruso: el divisor primo de N que no estaba en la caja
    const aI = st.modo === 'tocar' ? 1 : st.otra > 0 ? st.otra : st.intruso;
    if (aI > 0.01) {
      nuevos.forEach((p, i) => {
        const fin = posCaja(enCaja.length + i, enCaja.length + nuevos.length, cw);
        const x = st.modo === 'tocar' ? 700 + (i - (nuevos.length - 1) / 2) * 70 : lerp(940, fin[0], cubica(aI)), y = st.modo === 'tocar' ? 120 : lerp(300, fin[1], cubica(aI));
        brillo(ctx, x, y, 34, COL.rosa, 0.3 * aI);
        cuenta(ctx, x, y, 21, COL.rosa, aI, p);
      });
      if (st.modo === 'tocar') rotuloColores(ctx, [['N = ', COL.gris], [`${N}`, COL.violeta], [' = ', COL.gris], [factores(N).join(' · '), COL.rosa]], 700, 262, 16, 600, 1, 'center');
    }
    if (st.otra > 0 && st.modo !== 'tocar') rotuloColores(ctx, [['2 · 3 · 5 · 7 · 211 + 1 = ', COL.texto], ['44311', COL.violeta], [' = ', COL.gris], ['73 · 607', COL.rosa]], 500, 400, 18, 600, st.otra, 'center');
    if (st.poster > 0) rotulo(ctx, 'N = p₁ · p₂ ⋯ pₖ + 1  ⇒  ningún pᵢ divide a N', 500, 560, COL.oro, 17, 'center', 600, st.poster);
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra una caja cuyo $N$ <b>no</b> sea primo. Así se desmonta el error de creer que $N$ siempre es primo.'); },
    salir(st) { st.lista = [...LISTA]; },
    panel(div, st, P) {
      div.innerHTML = `<div class="fila">${PRIMOS.map((p) => `<button type="button" data-p="${p}">${p}</button>`).join('')}</div>`;
      const pintar = () => div.querySelectorAll('[data-p]').forEach((b) => { b.style.borderColor = st.lista.includes(+b.dataset.p) ? 'var(--oro)' : ''; b.style.color = st.lista.includes(+b.dataset.p) ? 'var(--oro)' : ''; });
      div.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
        const p = +b.dataset.p, nueva = st.lista.includes(p) ? st.lista.filter((x) => x !== p) : [...st.lista, p].sort((a, c) => a - c);
        if (!nueva.length) return;
        if (producto(nueva) > 10n ** 12n) { P.decir('Con tantos primos $N$ se hace enorme: quita alguno.'); return; }
        st.lista = nueva; pintar();
        const N = producto(nueva) + 1n, f = factores(N);
        P.decir(f.length === 1 ? `$N = ${N}$ es primo, y no está en la caja.` : `<b class="o">$N = ${N} = ${f.join(' \\cdot ')}$ no es primo</b>, pero ninguno de sus factores está en la caja: siempre hay un primo nuevo.`);
      }));
      pintar();
    },
  },
};
