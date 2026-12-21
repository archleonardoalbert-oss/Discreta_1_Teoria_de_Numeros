// Película 4-2 · Las clases de restos: una máquina clasificadora. Los enteros, también los negativos, ruedan por una
// rampa y cada uno cae, siempre, en uno solo de los n tubos: el de su resto. Los tubos parten ℤ.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const RAMPA = 130, FONDO = 470, MONEDA = 15, ALTO = 33;
const TONOS = [COL.violeta, COL.cian, COL.texto, mezcla(COL.violeta, COL.rosa, 0.6), mezcla(COL.cian, COL.texto, 0.5), mezcla(COL.violeta, COL.cian, 0.5), mezcla(COL.rosa, COL.texto, 0.4), mezcla(COL.cian, COL.violeta, 0.2)];
const mod = (a, n) => ((a % n) + n) % n;
const DESDE = -8, HASTA = 15, MONEDAS = Array.from({ length: HASTA - DESDE + 1 }, (_, i) => DESDE + i);
const num = (k) => String(k).replace('-', '−');
const xTubo = (r, n) => 500 + (r - (n - 1) / 2) * Math.min(130, 780 / n);

/** Posición de una moneda que rueda hasta el agujero de su tubo y cae a su altura en la pila (u de 0 a 1). */
function trayecto(u, r, j, n) {
  const xh = xTubo(r, n), corre = 0.62;
  if (u <= corre) { const f = suave(u / corre); return [lerp(30, xh, f), RAMPA - MONEDA, f * (xh - 30) / MONEDA]; }
  const f = (u - corre) / (1 - corre); return [xh, lerp(RAMPA - MONEDA, FONDO - j * ALTO, f * f), (xh - 30) / MONEDA];
}

function maquina(ctx, n, alfa, etiquetas) {
  // la rampa, con un agujero sobre cada tubo
  ctx.strokeStyle = rgba(COL.gris, 0.7 * alfa); ctx.lineWidth = 2;
  let x = 20;
  for (let r = 0; r < n; r++) { const xh = xTubo(r, n); ctx.beginPath(); ctx.moveTo(x, RAMPA); ctx.lineTo(xh - MONEDA - 4, RAMPA); ctx.stroke(); x = xh + MONEDA + 4; }
  ctx.beginPath(); ctx.moveTo(x, RAMPA); ctx.lineTo(990, RAMPA); ctx.stroke();
  // los tubos
  for (let r = 0; r < n; r++) {
    const xh = xTubo(r, n), c = TONOS[r % TONOS.length];
    ctx.strokeStyle = rgba(c, 0.55 * alfa); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(xh - MONEDA - 4, RAMPA); ctx.lineTo(xh - MONEDA - 4, FONDO + MONEDA + 4); ctx.lineTo(xh + MONEDA + 4, FONDO + MONEDA + 4); ctx.lineTo(xh + MONEDA + 4, RAMPA); ctx.stroke();
    rotulo(ctx, `[${r}]`, xh, FONDO + 46, c, 18, 'center', 600, alfa);
    if (etiquetas > 0) rotulo(ctx, `…, ${num(r - 2 * n)}, ${num(r - n)}, ${r}, ${r + n}, …`, xh, FONDO + 68, c, 11, 'center', 600, alfa * etiquetas);
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una máquina clasificadora: los enteros de −8 a 15 ruedan por una rampa y cada uno cae en el tubo de su resto módulo 4; los cuatro tubos son las clases [0], [1], [2], [3].',
  estado: () => ({ n: 4, maq: 0, rueda: 0, etiquetas: 0, particion: 0, poster: 0, lanza: 0, k: -1000000 }),
  leyendas: {
    'Gancho': 'En el reloj de 4, ¿cuántos tipos de enteros hay? Una máquina con 4 tubos lo va a averiguar.',
    'La máquina': 'Los enteros, también los negativos, ruedan en orden por la rampa y caen en el tubo de su resto: $-8$ en el 0, $-7$ en el 1, $-6$ en el 2…',
    'El giro': 'Los cuatro tubos se llenan a la vez. Cada tubo es una <b>clase</b>: $[r] = \\{\\ldots, r - 4, r, r + 4, \\ldots\\}$, los enteros congruentes con $r$.',
    'Partición': 'Ningún entero cae en dos tubos y ninguno se queda fuera: el resto de dividir entre 4 existe y es único. Los tubos <span class="o">parten</span> $\\mathbb{Z}$.',
    'Póster': '$\\mathbb{Z} = [0] \\cup [1] \\cup \\cdots \\cup [n - 1]$, sin solapes.',
  },
  leyendaTocar: 'Escribe cualquier entero, por ejemplo $-1000000$, y échalo a la máquina. Cambia el número de tubos con los botones.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { maq: 1, duration: 1.6, ease: 'power2.out' }).to({}, { duration: 1.6 })
      .addLabel('La máquina').to(st, { rueda: MONEDAS.length + 1.6, duration: 13, ease: 'power1.in' }).to({}, { duration: 0.6 })
      .addLabel('El giro').to(st, { etiquetas: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 3 })
      .addLabel('Partición').to(st, { particion: 1, duration: 3.6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar', n = st.n, alfa = tocar ? 1 : st.maq;
    maquina(ctx, n, alfa, tocar ? 1 : st.etiquetas);
    // las monedas: cada una rueda y cae en su tubo
    const enTubo = Array(n).fill(0), rueda = tocar ? 99 : st.rueda;
    MONEDAS.forEach((k, i) => {
      const r = mod(k, n), j = enTubo[r]++, u = clamp((rueda - i * 0.9) / 1.6); if (u <= 0 || j >= 6) return;
      const [x, y] = trayecto(u, r, j, n), c = u >= 1 ? TONOS[r % TONOS.length] : COL.texto;
      if (u >= 1 && u < 1.0001 && !tocar) brillo(ctx, x, y, 24, c, 0.3);
      cuenta(ctx, x, y, MONEDA, c, alfa, num(k), 0);
    });
    // la partición: la recta de los enteros, cada uno pintado con el color de su único tubo
    if (st.particion > 0 && !tocar) {
      const a = st.particion, y = 598, X = (k) => 500 + (k - 3.5) * 37;
      ctx.strokeStyle = rgba(COL.gris, 0.4 * a); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, y - 14); ctx.lineTo(960, y - 14); ctx.stroke();
      MONEDAS.forEach((k, i) => {
        const b = clamp(a * MONEDAS.length * 1.2 - i); if (b <= 0) return;
        ctx.fillStyle = rgba(TONOS[mod(k, n)], b); ctx.beginPath(); ctx.arc(X(k), y - 14, 5, 0, Math.PI * 2); ctx.fill();
        if (k % 2 === 0) rotulo(ctx, num(k), X(k), y + 6, COL.gris, 10, 'center', 600, b);
      });
      rotulo(ctx, 'cada entero, de un solo color: ninguno en dos tubos, ninguno fuera', 500, 34, COL.oro, 16, 'center', 600, a);
    }
    if (st.poster > 0 && !tocar) rotuloColores(ctx, [['ℤ = ', COL.texto], ['[0]', TONOS[0]], [' ∪ ', COL.gris], ['[1]', TONOS[1]], [' ∪ ', COL.gris], ['[2]', TONOS[2]], [' ∪ ', COL.gris], ['[3]', TONOS[3]], ['   sin solapes', COL.oro]], 500, 64, 20, 600, st.poster, 'center');
    // la moneda que echas tú
    if (tocar && st.lanza > 0) {
      const k = st.k, r = mod(k, n), q = (k - r) / n, [x, y] = trayecto(st.lanza, r, 6.3, n);
      brillo(ctx, x, y, 30, COL.oro, 0.5); cuenta(ctx, x, y, MONEDA + 3, COL.oro, 1, '', 0.6);
      rotulo(ctx, num(k), x + 26, y + 5, COL.oro, 15, 'left', 700, 1);
      if (st.lanza >= 1) rotuloColores(ctx, [[`${num(k)} = ${n} · (${num(q)}) + `, COL.texto], [`${r}`, COL.oro], [`   →  tubo [${r}]`, COL.gris]], 500, 40, 19, 600, 1, 'center');
    }
    void t;
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { lanza: 0 }); P.decir('<b>Reto:</b> intenta construir un entero que caiga en <b>dos</b> tubos.'); },
    salir(st) { Object.assign(st, { n: 4, lanza: 0, k: -1000000 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">tubos</span><button type="button" data-v="-1">−</button><span class="valor vn">4</span><button type="button" data-v="1">+</button></div><div class="fila"><span class="etq">entero</span><input type="text" class="ent" value="-1000000" style="width:8em" inputmode="numeric"><button type="button" class="echa">echar</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 2, 8); div.querySelector('.vn').textContent = st.n; st.lanza = 0; }));
      div.querySelector('.echa').addEventListener('click', () => {
        const txt = div.querySelector('.ent').value.replace('−', '-').trim(), k = Number.parseInt(txt, 10);
        if (!Number.isSafeInteger(k)) { P.decir('Escribe un entero (sin decimales), por ejemplo $-1000000$.'); return; }
        st.k = k; st.lanza = 0; window.gsap.to(st, { lanza: 1, duration: 1.8, ease: 'none' });
        const r = mod(k, st.n);
        P.decir(`$${k} = ${st.n} \\cdot (${(k - r) / st.n}) + ${r}$ con $0 \\le ${r} < ${st.n}$: cae en el tubo $[${r}]$. Ese resto es <b>único</b> (algoritmo de la división), así que ningún entero puede caer en dos tubos.`);
      });
    },
  },
};
