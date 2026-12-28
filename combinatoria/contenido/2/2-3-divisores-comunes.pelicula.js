// Película 2-3 · Los divisores del mcd: los divisores de 24 y de 36 forman dos redes (potencias de 2 por potencias de 3).
// Al encajarlas, su zona común es exactamente la red de divisores de 12 = (24, 36).
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const PASO = 88, BASE = 470;
const red = (i, j) => Array.from({ length: (i + 1) * (j + 1) }, (_, k) => [k % (i + 1), Math.floor(k / (i + 1))]);
const valor = (i, j) => 2 ** i * 3 ** j;

/** Dibuja una red de divisores con origen en (ox, BASE). */
function dibujarRed(ctx, ox, oy, I, J, c, alfa, esComun, luz, escala = 1) {
  if (alfa <= 0.01) return;
  const P = (i, j) => [ox + i * PASO * escala, oy - j * PASO * escala];
  ctx.lineWidth = 1.2;
  for (const [i, j] of red(I, J)) {
    const [x, y] = P(i, j);
    if (i < I) { const [x2, y2] = P(i + 1, j); ctx.strokeStyle = rgba(c, 0.35 * alfa); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
    if (j < J) { const [x2, y2] = P(i, j + 1); ctx.strokeStyle = rgba(c, 0.35 * alfa); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
  }
  for (const [i, j] of red(I, J)) {
    const [x, y] = P(i, j), comun = esComun(i, j);
    cuenta(ctx, x, y, 20 * escala, comun ? mezcla(c, COL.oro, luz) : c, alfa, valor(i, j), comun ? luz * 0.6 : 0);
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Las redes de divisores de 24 y de 36 se superponen; la zona común es la red de divisores de 12.',
  estado: () => ({ a: [3, 1], b: [2, 2], redes: 0, encaje: 0, luz: 0, salta: 0, divide: 0, poster: 0 }),
  leyendas: {
    'Dos redes': 'Los divisores de <span class="v">24</span> $= 2^3 \\cdot 3$ forman una red: hacia la derecha se multiplica por 2, hacia arriba por 3. Los de <span class="c">36</span> $= 2^2 \\cdot 3^2$, otra.',
    'Encajar': 'Deslizamos una red sobre la otra hasta que el 1 coincide. Los puntos que están en las dos se encienden: son los <span class="o">divisores comunes</span>.',
    'La red del 12': 'La zona común se separa… y es exactamente la red de divisores de $12 = 2^2 \\cdot 3$: ni un punto más, ni uno menos. $(24, 36) = 12$.',
    'Dividir': 'Al dividir entre el mcd, $24 / 12 = 2$ y $36 / 12 = 3$: las redes encogen hasta que solo comparten el 1. $(2, 3) = 1$.',
    'Póster': '$d \\mid a$ y $d \\mid b$ $\\iff$ $d \\mid (a, b)$: los divisores comunes son los divisores del mcd.',
  },
  leyendaTocar: 'Cambia los exponentes de 2 y de 3 de cada número. La zona común siempre es la red del mcd.',
  linea(tl, st) {
    tl.addLabel('Dos redes').to(st, { redes: 1, duration: 2, ease: 'power2.out' }).to({}, { duration: 1.6 })
      .addLabel('Encajar').to(st, { encaje: 1, duration: 2.2, ease: 'power3.inOut' }).to(st, { luz: 1, duration: 1, ease: 'power2.out' }).to({}, { duration: 1.6 })
      .addLabel('La red del 12').to(st, { salta: 1, duration: 2.2, ease: 'power3.inOut' }).to({}, { duration: 2 })
      .addLabel('Dividir').to(st, { divide: 1, duration: 2, ease: 'power3.inOut' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { divide: 0, salta: 0, poster: 1, duration: 1.6, ease: 'power3.inOut' }).to({}, { duration: 2 });
  },
  pintar(ctx, st) {
    const [ia, ja] = st.a, [ib, jb] = st.b, ig = Math.min(ia, ib), jg = Math.min(ja, jb);
    const A = valor(ia, ja), B = valor(ib, jb), G = valor(ig, jg);
    const e = cubica(st.encaje), d = suave(st.divide);
    const comun = (i, j) => i <= ig && j <= jg;
    // posiciones: separadas, luego encajadas en el centro
    const oxA = lerp(70, 300, e), oxB = lerp(600, 300, e);
    const aRed = st.redes * (1 - d);
    dibujarRed(ctx, oxB, BASE, ib, jb, COL.cian, aRed * (e > 0.5 ? 0.85 : 1), comun, 0);
    dibujarRed(ctx, oxA, BASE, ia, ja, COL.violeta, aRed, comun, st.luz * (1 - st.salta));
    rotulo(ctx, `divisores de ${A}`, oxA, BASE + 46, COL.violeta, 15, 'left', 600, aRed * (1 - e * 0.4));
    rotulo(ctx, `divisores de ${B}`, lerp(oxB, oxB - 20, e), lerp(BASE + 46, BASE - Math.max(ja, jb) * PASO - 40, e), COL.cian, 15, 'left', 600, aRed * (1 - e * 0.4));
    // la zona común salta a su sitio: la red del mcd
    if (st.salta > 0 || st.poster > 0) {
      const s = cubica(st.salta), ox = lerp(300, 700, s);
      dibujarRed(ctx, ox, lerp(BASE, BASE - 40, s), ig, jg, COL.oro, Math.max(st.salta, st.poster) * (1 - d), () => true, 1);
      rotulo(ctx, `divisores de ${G}`, ox, lerp(BASE, BASE - 40, s) + 46, COL.oro, 15, 'left', 600, s * (1 - d));
      if (st.poster > 0) rotuloColores(ctx, [['divisores comunes = divisores de ', COL.texto], [`(${A}, ${B}) = ${G}`, COL.oro]], 500, 90, 18, 600, st.poster, 'center');
    }
    // dividir entre el mcd: las redes de 2 y de 3
    if (d > 0) {
      const ia2 = ia - ig, ja2 = ja - jg, ib2 = ib - ig, jb2 = jb - jg;
      dibujarRed(ctx, 250, BASE - 60, ia2, ja2, COL.violeta, d, (i, j) => i === 0 && j === 0, 1, 1.2);
      dibujarRed(ctx, 620, BASE - 60, ib2, jb2, COL.cian, d, (i, j) => i === 0 && j === 0, 1, 1.2);
      rotuloColores(ctx, [[`${A} / ${G} = ${valor(ia2, ja2)}`, COL.violeta], ['    ', COL.gris], [`${B} / ${G} = ${valor(ib2, jb2)}`, COL.cian]], 500, 110, 18, 600, d, 'center');
      rotulo(ctx, `solo comparten el 1: (${valor(ia2, ja2)}, ${valor(ib2, jb2)}) = 1`, 500, 140, COL.oro, 16, 'center', 600, d);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { encaje: 1, luz: 1, salta: 0, poster: 1, divide: 0 }); P.decir('<b>Reto:</b> elige dos números cuya zona común tenga <b>exactamente 4</b> puntos.'); },
    salir(st) { st.a = [3, 1]; st.b = [2, 2]; },
    panel(div, st, P) {
      const fila = (k, nom, c) => `<div class="fila"><span class="etq" style="color:var(--${c})">${nom} = 2^</span><button type="button" data-e="${k}0-">−</button><span class="valor v${k}0"></span><button type="button" data-e="${k}0+">+</button><span class="etq">· 3^</span><button type="button" data-e="${k}1-">−</button><span class="valor v${k}1"></span><button type="button" data-e="${k}1+">+</button></div>`;
      div.innerHTML = fila('a', 'a', 'violeta') + fila('b', 'b', 'cian');
      const pintar = () => { for (const k of ['a', 'b']) for (const n of [0, 1]) div.querySelector(`.v${k}${n}`).textContent = st[k][n]; };
      div.querySelectorAll('[data-e]').forEach((bt) => bt.addEventListener('click', () => {
        const [k, n, s] = [bt.dataset.e[0], +bt.dataset.e[1], bt.dataset.e[2] === '+' ? 1 : -1];
        const v = [...st[k]]; v[n] = clamp(v[n] + s, 0, n === 0 ? 4 : 2); st[k] = v; pintar();
        const ig = Math.min(st.a[0], st.b[0]), jg = Math.min(st.a[1], st.b[1]), pts = (ig + 1) * (jg + 1);
        P.decir(pts === 4 ? `<b class="o">¡Eso es!</b> La zona común tiene 4 puntos: es la red de $(a, b) = ${valor(ig, jg)}$, que tiene 4 divisores.` : `La zona común tiene ${pts} punto${pts > 1 ? 's' : ''}: los divisores de $(a, b) = ${valor(ig, jg)}$.`);
      }));
      pintar();
    },
  },
};
