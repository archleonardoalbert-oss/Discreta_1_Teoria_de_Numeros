// Película 2-2 · Fabricar el mcd: una rana con saltos ±a y ±b. Ronda a ronda, las casillas que alcanza se extienden
// como una mancha de tinta, y la mancha siempre deja un peine con dientes cada (a, b).
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const XC = 520, SC = 14, LIM = 30, Y0 = 130, FILA = 44, RONDAS = 7, YR = 500;
const X = (v) => XC + v * SC;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };

/** Casillas alcanzadas en cada ronda (BFS) y, para cada una, de dónde viene: [{ casilla: [x, y] }]. */
export function rondas(a, b, n = RONDAS) {
  const visto = new Map([[0, [0, 0]]]), capas = [new Set([0])]; let frente = [0];
  for (let r = 1; r <= n; r++) {
    const nuevo = [];
    for (const v of frente) for (const [d, dx, dy] of [[a, 1, 0], [-a, -1, 0], [b, 0, 1], [-b, 0, -1]]) {
      const w = v + d; if (Math.abs(w) > 160 || visto.has(w)) continue;
      const [x, y] = visto.get(v); visto.set(w, [x + dx, y + dy]); nuevo.push(w);
    }
    frente = nuevo; capas.push(new Set(visto.keys()));
  }
  return { capas, receta: visto };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una rana con saltos de 6 y de 10 alcanza, ronda a ronda, solo las casillas pares: un peine de paso 2, que es el mcd.',
  estado: () => ({ a: 6, b: 10, fase: 0, rana: 0, tinta: 0, peine: 0, camino: 0, cambio: 0, poster: 0, destino: 2 }),
  leyendas: {
    'La rana': 'Una rana en el 0 que solo sabe saltar <span class="v">±6</span> o <span class="c">±10</span>. Llegar a la casilla $c$ es escribir $c = 6x + 10y$.',
    'La tinta': 'Ronda a ronda, las casillas a las que llega se encienden, como una mancha de tinta que se extiende. Cada fila es una ronda más.',
    'El peine': 'La mancha nunca toca los impares: deja un <span class="o">peine</span> de paso 2. Y llega al 2: $2 = 6 \\cdot 2 + 10 \\cdot (-1)$. El paso del peine es $(6, 10) = 2$.',
    'Otros saltos': 'Con saltos de 6 y 9 el peine tiene paso $(6, 9) = 3$. Con 6 y 7 la tinta lo cubre todo: $(6, 7) = 1$.',
    'Póster': 'Las combinaciones $ax + by$ son exactamente los múltiplos de $(a, b)$, y $(a, b)$ es la menor positiva.',
  },
  leyendaTocar: 'Cambia los saltos de la rana. Haz clic en una casilla de la última fila para ver cómo llega.',
  linea(tl, st) {
    tl.addLabel('La rana')
      .to(st, { rana: 1, duration: 2.2, ease: 'power2.out' })
      .to({}, { duration: 1.2 })
      .addLabel('La tinta')
      .to(st, { tinta: RONDAS, duration: 6, ease: 'none' })
      .to({}, { duration: 1 })
      .addLabel('El peine')
      .to(st, { peine: 1, duration: 1.2, ease: 'power2.out' })
      .to(st, { camino: 1, duration: 2.6, ease: 'power1.inOut' })
      .to({}, { duration: 1.6 })
      .addLabel('Otros saltos')
      .to(st, { camino: 0, duration: 0.6 })
      .to(st, { fase: 1, duration: 0.01 })
      .fromTo(st, { tinta: 0 }, { tinta: RONDAS, duration: 3.2, ease: 'none', immediateRender: false })
      .to({}, { duration: 1 })
      .to(st, { fase: 2, duration: 0.01 })
      .fromTo(st, { tinta: 0 }, { tinta: RONDAS, duration: 3.2, ease: 'none', immediateRender: false })
      .to({}, { duration: 1 })
      .addLabel('Póster')
      .to(st, { fase: 0, duration: 0.01 })
      .to(st, { poster: 1, camino: 1, duration: 1.6 })
      .to({}, { duration: 2 });
  },
  pintar(ctx, st, t) {
    // en la película, la fase elige los saltos; en «Tócalo», los botones
    const FASES = [[10, 2], [9, 3], [7, 1]], f = FASES[Math.round(st.fase)] ?? FASES[0];
    const a = st.a, b = st.modo === 'tocar' ? st.b : f[0], g = mcd(a, b), { capas, receta } = rondas(a, b);
    const filasVisibles = st.tinta;
    // las filas de rondas
    for (let r = 0; r <= RONDAS; r++) {
      const ar = clamp(filasVisibles - r + 1), y = Y0 + r * FILA;
      if (ar <= 0) continue;
      rotulo(ctx, r === 0 ? 'salida' : `ronda ${r}`, X(-LIM) - 14, y + 4, COL.gris, 11, 'right', 600, ar);
      for (let v = -LIM; v <= LIM; v++) {
        const en = capas[r].has(v), esNueva = en && (r === 0 || !capas[r - 1].has(v));
        if (!en) { if (r === RONDAS && st.peine > 0) { ctx.fillStyle = rgba(COL.gris, 0.25 * ar); ctx.fillRect(X(v) - 1, y - 1, 2, 2); } continue; }
        ctx.fillStyle = rgba(esNueva ? COL.cian : mezcla(COL.cian, COL.violeta, 0.4), (esNueva ? 0.95 : 0.55) * ar);
        ctx.beginPath(); ctx.arc(X(v), y, esNueva ? 5 : 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // el peine en la última fila
    if (st.peine > 0 && filasVisibles >= RONDAS) {
      const y = Y0 + RONDAS * FILA;
      for (let v = -LIM; v <= LIM; v++) if (v % g === 0) { ctx.strokeStyle = rgba(COL.oro, 0.6 * st.peine); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(v), y + 8); ctx.lineTo(X(v), y + 22); ctx.stroke(); }
      rotulo(ctx, `paso del peine: (${a}, ${b}) = ${g}`, 500, y + 44, COL.oro, 16, 'center', 600, st.peine);
    }
    // la recta de la rana y el camino a la casilla destino
    const yR = 70;
    ctx.strokeStyle = rgba(COL.gris, 0.4 * st.rana); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(-LIM), yR); ctx.lineTo(X(LIM), yR); ctx.stroke();
    for (let v = -LIM; v <= LIM; v += 5) rotulo(ctx, String(v).replace('-', '−'), X(v), yR + 18, COL.gris, 10, 'center', 400, st.rana);
    if (st.rana > 0 && st.camino <= 0) {
      // los cuatro saltos posibles
      [[a, COL.violeta], [-a, COL.violeta], [b, COL.cian], [-b, COL.cian]].forEach(([d, c], i) => {
        const u = suave(clamp(st.rana * 2 - i * 0.25)); if (u <= 0) return;
        ctx.strokeStyle = rgba(c, 0.8 * u); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(0), yR); ctx.quadraticCurveTo(X(d * u / 2), yR - Math.abs(d) * 2.2 * u, X(d * u), yR); ctx.stroke();
        rotulo(ctx, (d > 0 ? '+' : '−') + Math.abs(d), X(d), yR - Math.abs(d) * 1.2 - 6 - (i >= 2 ? 14 : 0), c, 12, 'center', 600, u);
      });
    }
    const destino = st.modo === 'tocar' ? st.destino : f[1], rec = receta.get(destino);
    if (st.camino > 0 && rec) {
      const [x, y] = rec, saltos = [...Array(Math.abs(x)).fill(Math.sign(x) * a), ...Array(Math.abs(y)).fill(Math.sign(y) * b)];
      const k = st.camino * saltos.length; let pos = 0;
      saltos.forEach((d, i) => {
        const u = cubica(clamp(k - i)); if (u <= 0) return;
        const c = Math.abs(d) === a ? COL.violeta : COL.cian;
        ctx.strokeStyle = rgba(c, 0.9); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X(pos), yR);
        ctx.quadraticCurveTo(X(pos + d * u / 2), yR - (24 + i * 6) * u, X(pos + d * u), yR); ctx.stroke(); pos += d;
      });
      rotuloColores(ctx, [[`${destino} = `, COL.oro], [`${a}·(${x})`, COL.violeta], [' + ', COL.gris], [`${b}·(${y})`, COL.cian]], 960, 40, 15, 600, st.camino, 'right');
    }
    // la rana
    const k = st.camino > 0 && rec ? st.camino : 0;
    const xr = k > 0 ? (() => { const [x, y] = rec, saltos = [...Array(Math.abs(x)).fill(Math.sign(x) * a), ...Array(Math.abs(y)).fill(Math.sign(y) * b)]; const kk = k * saltos.length; let p = 0; saltos.forEach((d, i) => { p += d * cubica(clamp(kk - i)); }); return p; })() : 0;
    cuenta(ctx, X(xr), yR, 11, COL.oro, st.rana, '', 0.4);
    if (st.camino >= 0.999 && rec) brillo(ctx, X(destino), yR, 26, COL.oro, 0.5);
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { tinta: RONDAS, peine: 1, camino: 0, rana: 1 }); P.decir('<b>Reto:</b> con dos saltos de <b>al menos 10</b>, consigue que la rana llegue al 1.'); },
    salir(st) { Object.assign(st, { a: 6, b: 10, destino: 2 }); },
    abajo(x, y, st, P) {
      const v = Math.round((x - XC) / SC); if (Math.abs(v) > LIM) return;
      const { receta } = rondas(st.a, st.b);
      if (!receta.has(v)) { P.decir(`La rana no llega al ${v}: no es múltiplo de $(${st.a}, ${st.b}) = ${mcd(st.a, st.b)}$.`); return; }
      st.destino = v; st.camino = 0; window.gsap.to(st, { camino: 1, duration: 1.6, ease: 'power1.inOut' });
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">salto a</span><button type="button" data-v="a-">−</button><span class="valor va">6</span><button type="button" data-v="a+">+</button></div><div class="fila"><span class="etq">salto b</span><button type="button" data-v="b-">−</button><span class="valor vb">10</span><button type="button" data-v="b+">+</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), 2, 15); div.querySelector(`.v${k}`).textContent = st[k];
        st.camino = 0; st.tinta = 0; window.gsap.to(st, { tinta: RONDAS, duration: 1.6, ease: 'none' });
        const g = mcd(st.a, st.b);
        P.decir(g === 1 && st.a >= 10 && st.b >= 10 ? `<b class="o">¡Eso es!</b> Con ${st.a} y ${st.b}, $(${st.a}, ${st.b}) = 1$: la rana llega a todas las casillas, también al 1. Haz clic en él.` : `$(${st.a}, ${st.b}) = ${g}$: la rana llega a los múltiplos de ${g}.`);
      }));
    },
  },
};
