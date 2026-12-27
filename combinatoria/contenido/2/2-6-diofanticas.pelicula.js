// Película 2-6 · Ecuaciones diofánticas: un rayo recto, ax + by = c, cruza un huerto de árboles plantados en los
// puntos enteros. Al deslizarlo, solo destella cuando (a, b) divide a c, y los árboles que toca están equiespaciados.
import { COL, rgba, clamp, lerp, brillo, rotulo, rotuloColores, aPasos } from '../../motor/pinceles.js';

const OX = 240, OY = 400, U = 35, XMIN = -6, XMAX = 14, YMIN = -5, YMAX = 8;
const PX = (x) => OX + x * U, PY = (y) => OY - y * U;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
const franqueos = (a, b, c) => { const s = []; for (let x = 0; a * x <= c; x++) if ((c - a * x) % b === 0) s.push([x, (c - a * x) / b]); return s; };

/** La solución con el menor x ≥ 0, o null si (a, b) no divide a c. */
const particular = (a, b, c) => { for (let x = 0; x < b; x++) if (Number.isInteger((c - a * x) / b)) return [x, (c - a * x) / b]; return null; };
const signo = (v) => (v < 0 ? '−' : '+');
const recta = (v0, paso) => `${String(v0).replace('-', '−')} ${signo(paso)} ${Math.abs(paso) === 1 ? '' : Math.abs(paso)}t`;

export default {
  W: 1000, H: 620,
  descripcion: 'Un huerto de puntos enteros y el rayo 4x + 6y = c: solo toca árboles cuando c es par, y los toca a intervalos regulares.',
  estado: () => ({ a: 4, b: 6, c: 10, huerto: 0, rayo: 0, barrido: 0, paso: 0, poster: 0 }),
  leyendas: {
    'El huerto': 'Sellos de 4 y de 6 céntimos. Cada punto entero $(x, y)$ es un árbol del huerto. Los de la zona cian, con $x, y \\ge 0$, son franqueos de verdad.',
    'El rayo': 'Las soluciones de $4x + 6y = 10$ forman una recta. Los árboles que toca son las soluciones <b>enteras</b>. En la zona cian solo hay uno: $4 \\cdot 1 + 6 \\cdot 1 = 10$.',
    'Deslizar': 'Deslizamos $c$ y el rayo se mueve en paralelo. Solo destella cuando $c$ es par, es decir, cuando $(4, 6) = 2$ divide a $c$. Con $c = 11$ pasa limpio entre los árboles.',
    'El paso': 'De un árbol al siguiente siempre se avanza lo mismo: $\\left(\\frac{6}{2}, -\\frac{4}{2}\\right) = (3, -2)$. Las soluciones son $x = 1 + 3t$, $y = 1 - 2t$.',
    'Póster': '$ax + by = c$ tiene solución entera si y solo si $(a, b) \\mid c$, y entonces todas son $x = x_0 + \\frac{b}{d}t$, $y = y_0 - \\frac{a}{d}t$.',
  },
  leyendaTocar: 'Arrastra arriba y abajo para mover el rayo (cambiar $c$). Cambia $a$ y $b$ con los botones.',
  linea(tl, st) {
    tl.addLabel('El huerto').to(st, { huerto: 1, duration: 2, ease: 'power2.out' }).to({}, { duration: 1.4 })
      .addLabel('El rayo').to(st, { rayo: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Deslizar').to(st, { barrido: 1, duration: 0.01 }).to(st, { c: 0, duration: 1.2, ease: 'power2.inOut' }).to(st, { c: 24, duration: 9, ease: 'none' }).to(st, { c: 11, duration: 1.2, ease: 'power2.inOut' }).to({}, { duration: 1.8 })
      .addLabel('El paso').to(st, { c: 10, barrido: 0, duration: 1.2, ease: 'power2.inOut' }).to(st, { paso: 1, duration: 2.2, ease: 'power2.inOut' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2 });
  },
  pintar(ctx, st) {
    const { a, b } = st, c = aPasos(st.c), d = mcd(a, b);
    // la zona de franqueos (x, y ≥ 0)
    ctx.fillStyle = rgba(COL.cian, 0.06 * st.huerto); ctx.fillRect(PX(0) - U / 2, PY(YMAX) - U / 2, PX(XMAX) - PX(0) + U, PY(0) - PY(YMAX) + U);
    // ejes
    ctx.strokeStyle = rgba(COL.gris, 0.5 * st.huerto); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(PX(XMIN), OY); ctx.lineTo(PX(XMAX), OY); ctx.moveTo(OX, PY(YMIN)); ctx.lineTo(OX, PY(YMAX)); ctx.stroke();
    rotulo(ctx, 'x', PX(XMAX) + 12, OY + 4, COL.gris, 13, 'center', 600, st.huerto);
    rotulo(ctx, 'y', OX, PY(YMAX) - 12, COL.gris, 13, 'center', 600, st.huerto);
    // el rayo: ax + by = c
    const aR = st.rayo || (st.modo === 'tocar' ? 1 : 0);
    if (aR > 0) {
      const y1 = (c - a * XMIN) / b, y2 = (c - a * XMAX) / b;
      ctx.save(); ctx.beginPath(); ctx.rect(PX(XMIN), PY(YMAX), PX(XMAX) - PX(XMIN), PY(YMIN) - PY(YMAX)); ctx.clip();
      const g = ctx.createLinearGradient(PX(XMIN), 0, PX(XMAX), 0); g.addColorStop(0, rgba(COL.oro, 0.15 * aR)); g.addColorStop(0.5, rgba(COL.oro, 0.75 * aR)); g.addColorStop(1, rgba(COL.oro, 0.15 * aR));
      ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(PX(XMIN), PY(y1)); ctx.lineTo(PX(XMAX), PY(y2)); ctx.stroke();
      ctx.restore();
      rotuloColores(ctx, [[`${a}x + ${b}y = `, COL.texto], [Math.abs(c - Math.round(c)) < 0.02 ? `${Math.round(c)}` : c.toFixed(1).replace('.', ','), COL.oro]], 960, 60, 20, 600, aR, 'right');
    }
    // los árboles
    const enRayo = (x, y) => Math.abs(a * x + b * y - c) < 0.02;
    for (let x = XMIN; x <= XMAX; x++) for (let y = YMIN; y <= YMAX; y++) {
      const aH = st.huerto * clamp((st.huerto * 1.6 - (Math.abs(x) + Math.abs(y)) / 30) * 3);
      const toca = aR > 0 && enRayo(x, y), zona = x >= 0 && y >= 0;
      if (toca) { brillo(ctx, PX(x), PY(y), 22, COL.oro, 0.55 * aR); }
      ctx.fillStyle = rgba(toca ? COL.oro : zona ? COL.cian : COL.gris, (toca ? 1 : zona ? 0.75 : 0.45) * aH);
      ctx.beginPath(); ctx.arc(PX(x), PY(y), toca ? 5 : 2.6, 0, Math.PI * 2); ctx.fill();
    }
    // el contador de franqueos
    if (aR > 0) {
      const cE = Math.round(c), exacto = Math.abs(c - cE) < 0.02, fr = exacto && cE >= 0 ? franqueos(a, b, cE) : [];
      rotulo(ctx, exacto ? (cE % d === 0 ? `(${a}, ${b}) = ${d} divide a ${cE}` : `(${a}, ${b}) = ${d} no divide a ${cE}: ningún árbol`) : '', 960, 88, exacto && cE % d === 0 ? COL.oro : COL.rosa, 14, 'right', 600, aR);
      if (exacto && cE >= 0) {
        rotulo(ctx, `franqueos (x, y ≥ 0): ${fr.length}`, 960, 112, COL.cian, 14, 'right', 600, aR);
        fr.slice(0, 5).forEach(([x, y], i) => rotulo(ctx, `${a}·${x} + ${b}·${y}`, 960, 136 + i * 20, COL.cian, 13, 'right', 400, aR));
      }
    }
    // el paso entre árboles, desde la solución particular de esta ecuación
    const base = st.paso > 0 && Math.abs(c - Math.round(c)) < 0.02 ? particular(a, b, Math.round(c)) : null;
    if (base) {
      const [x0, y0] = base, dx = b / d, dy = -a / d, dentro = (x, y) => x >= XMIN && x <= XMAX && y >= YMIN && y <= YMAX;
      const T = []; for (let t = -40; t <= 40; t++) if (dentro(x0 + dx * t, y0 + dy * t) && dentro(x0 + dx * (t + 1), y0 + dy * (t + 1))) T.push(t);
      T.forEach((t, i) => {
        const xa = x0 + dx * t, ya = y0 + dy * t, u = clamp(st.paso * T.length - i); if (u <= 0) return;
        const baja = clamp(u * 2), corre = clamp(u * 2 - 1);
        ctx.strokeStyle = rgba(COL.violeta, 0.9); ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(PX(xa), PY(ya)); ctx.lineTo(PX(xa), PY(lerp(ya, ya + dy, baja))); if (corre > 0) ctx.lineTo(PX(lerp(xa, xa + dx, corre)), PY(ya + dy)); ctx.stroke(); ctx.setLineDash([]);
      });
      rotuloColores(ctx, [['paso: ', COL.gris], [`(+${dx}, −${a / d})`, COL.violeta]], 960, 290, 17, 600, st.paso, 'right');
      if (st.poster > 0) { rotulo(ctx, `x = ${recta(x0, dx)}`, 960, 326, COL.texto, 17, 'right', 600, st.poster); rotulo(ctx, `y = ${recta(y0, dy)}`, 960, 352, COL.texto, 17, 'right', 600, st.poster); }
    }
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> elige $c$ para que haya <b>exactamente 3</b> franqueos con $x, y \\ge 0$.'); },
    salir(st) { Object.assign(st, { a: 4, b: 6, c: 10 }); },
    abajo(x, y, st) { st.y0 = y; st.c0 = st.c; },
    mover(x, y, st, P, agarrando) {
      if (!agarrando || st.y0 === undefined) return;
      const c = Math.max(0, Math.round(st.c0 + (st.y0 - y) / 10)); if (c === st.c) return;
      st.c = c; const n = franqueos(st.a, st.b, c).length;
      P.decir(n === 3 ? `<b class="o">¡Eso es!</b> Con $c = ${c}$ hay exactamente 3 franqueos: ${franqueos(st.a, st.b, c).map(([p, q]) => `$${st.a} \\cdot ${p} + ${st.b} \\cdot ${q}$`).join(', ')}.` : `$c = ${c}$: ${n} franqueo${n === 1 ? '' : 's'}.`);
    },
    arriba(st) { st.y0 = undefined; },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><span class="etq">a</span><button type="button" data-v="a-">−</button><span class="valor va">4</span><button type="button" data-v="a+">+</button><span class="etq">b</span><button type="button" data-v="b-">−</button><span class="valor vb">6</span><button type="button" data-v="b+">+</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), 1, 12); div.querySelector(`.v${k}`).textContent = st[k]; }));
    },
  },
};
