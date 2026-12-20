// Película 2-1 · Máximo común divisor: un peine de marcas, con dientes cada d, recorre dos varillas mientras d encoge.
// Cuando los dientes caen justo en el final de las dos, destello: d es un divisor común. El primero desde arriba, el mcd.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const X0 = 120, SC = 40, YA = 150, YB = 230, GRUESO = 26;
const BY = 470, BX0 = 120, BW = 760; // el código de barras: eje de d
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

/** Valor de d que se dibuja: se detiene un momento en cada entero. */
const dDibujo = (dp) => { const n = Math.floor(dp); return n + suave(dp - n); };

function varilla(ctx, y, largo, c, alfa, nombre) {
  if (alfa <= 0.01) return;
  ctx.fillStyle = rgba(c, 0.12 * alfa); ctx.fillRect(X0, y - GRUESO / 2, largo * SC, GRUESO);
  ctx.strokeStyle = rgba(c, 0.9 * alfa); ctx.lineWidth = 1.6; ctx.strokeRect(X0, y - GRUESO / 2, largo * SC, GRUESO);
  rotulo(ctx, nombre, X0 - 14, y + 5, c, 15, 'right', 600, alfa);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Un peine de marcas que encoge sobre dos varillas de 12 y 18: destella cuando las marcas caen en los dos extremos; el primer destello es el 6.',
  estado: () => ({ a: 12, b: 18, varillas: 0, peine: 0, dp: 4, barrido: 0, codigo: 0, poster: 0 }),
  leyendas: {
    'Dos varillas': 'Dos varillas, de <span class="v">12</span> y de <span class="c">18</span>. Queremos partir las dos en trozos iguales, sin que sobre nada.',
    'El peine': 'Un peine con dientes cada $d$. Con $d = 4$ el 12 se parte justo, pero al 18 le <span class="r">sobran 2</span>. Con $d = 6$ caen justo en los dos: es un <span class="o">divisor común</span>.',
    'El barrido': 'Ahora $d$ encoge desde arriba: 18, 17, 16… Cada vez que los dientes caen en los dos extremos, destello. El <span class="o">primero</span> es el mayor trozo posible: el 6.',
    'El código': 'El barrido deja un código de barras: arriba los divisores de 12, abajo los de 18, en <span class="o">oro</span> los comunes: 1, 2, 3 y 6.',
    'Póster': 'El máximo común divisor $(a, b)$ es la raya dorada más alta: $(12, 18) = 6$. Y los divisores comunes son justo los divisores de 6.',
  },
  leyendaTocar: 'Arrastra sobre las varillas para cambiar el tamaño $d$ de los trozos. Cambia los largos con los botones.',
  linea(tl, st) {
    tl.addLabel('Dos varillas')
      .to(st, { varillas: 1, duration: 1.6, ease: 'power2.out' })
      .to({}, { duration: 1.2 })
      .addLabel('El peine')
      .to(st, { peine: 1, duration: 1, ease: 'power2.out' })
      .to({}, { duration: 2.2 })
      .to(st, { dp: 6, duration: 1.4, ease: 'power2.inOut' })
      .to({}, { duration: 2 })
      .addLabel('El barrido')
      .to(st, { dp: 18.999, duration: 1.2, ease: 'power2.inOut' })
      .to(st, { barrido: 1, duration: 0.01 })
      .to(st, { dp: 1, duration: 11, ease: 'none' })
      .to({}, { duration: 0.6 })
      .addLabel('El código')
      .to(st, { codigo: 1, duration: 1.2, ease: 'power2.out' })
      .to({}, { duration: 2 })
      .addLabel('Póster')
      .to(st, { dp: 6, poster: 1, duration: 1.6, ease: 'power3.inOut' })
      .to({}, { duration: 2 });
  },
  pintar(ctx, st) {
    const { a, b } = st, d = dDibujo(st.dp), dE = Math.round(d), exacto = Math.abs(d - dE) < 0.03;
    const cabeA = exacto && a % dE === 0, cabeB = exacto && b % dE === 0, comun = cabeA && cabeB;
    // varillas
    varilla(ctx, YA, a, COL.violeta, st.varillas, a);
    varilla(ctx, YB, b, COL.cian, st.varillas, b);
    // el peine: dientes cada d sobre las dos varillas
    if (st.peine > 0) {
      const largo = Math.max(a, b);
      ctx.lineWidth = 1.2;
      for (let k = 0; k * d <= largo + d; k++) {
        const x = X0 + k * d * SC; if (x > 990) break;
        ctx.strokeStyle = rgba(comun ? COL.oro : COL.texto, 0.55 * st.peine);
        ctx.beginPath(); ctx.moveTo(x, YA - GRUESO / 2 - 16); ctx.lineTo(x, YB + GRUESO / 2 + 10); ctx.stroke();
      }
      // lo que sobra al final de cada varilla
      [[a, YA, cabeA, COL.violeta], [b, YB, cabeB, COL.cian]].forEach(([L, y, cabe, c]) => {
        const xf = X0 + L * SC;
        if (cabe) brillo(ctx, xf, y, 30, comun ? COL.oro : c, 0.6 * st.peine);
        else if (exacto) {
          const ultimo = Math.floor(L / dE) * dE, x0 = X0 + ultimo * SC;
          ctx.fillStyle = rgba(COL.rosa, 0.35 * st.peine); ctx.fillRect(x0, y - GRUESO / 2, xf - x0, GRUESO);
          rotulo(ctx, `sobra ${L - ultimo}`, (x0 + xf) / 2, y + GRUESO / 2 + 16, COL.rosa, 12, 'center', 600, st.peine);
        }
      });
      rotulo(ctx, `d = ${exacto ? dE : d.toFixed(1).replace('.', ',')}`, 880, 100, comun ? COL.oro : COL.texto, 22, 'right', 600, st.peine);
      if (comun) rotulo(ctx, dE === mcd(a, b) ? 'el mayor: el mcd' : 'divisor común', 880, 124, COL.oro, 13, 'right', 600, st.peine);
    }
    // el código de barras
    const aC = Math.max(st.barrido, st.codigo);
    if (aC > 0) {
      const dMax = Math.max(a, b), BX = (v) => BX0 + (v / dMax) * BW;
      ctx.strokeStyle = rgba(COL.gris, 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(BX0, BY); ctx.lineTo(BX0 + BW, BY); ctx.stroke();
      for (let v = 1; v <= dMax; v++) {
        rotulo(ctx, v, BX(v), BY + 22, COL.gris, 11, 'center', 400, aC);
        const visto = st.codigo > 0 || d <= v + 0.01; if (!visto) continue;
        const enA = a % v === 0, enB = b % v === 0, ambos = enA && enB;
        if (ambos) { ctx.fillStyle = rgba(COL.oro, 0.9); ctx.fillRect(BX(v) - 3, BY - 100, 6, 100); if (v === mcd(a, b)) brillo(ctx, BX(v), BY - 50, 40, COL.oro, 0.35); }
        else { if (enA) { ctx.fillStyle = rgba(COL.violeta, 0.85); ctx.fillRect(BX(v) - 2, BY - 100, 4, 48); } if (enB) { ctx.fillStyle = rgba(COL.cian, 0.85); ctx.fillRect(BX(v) - 2, BY - 50, 4, 48); } }
      }
      rotulo(ctx, `divisores de ${a}`, BX0 - 10, BY - 74, COL.violeta, 11, 'right', 600, aC);
      rotulo(ctx, `de ${b}`, BX0 - 10, BY - 24, COL.cian, 11, 'right', 600, aC);
      if (st.barrido > 0 && st.codigo < 1 && st.modo !== 'tocar') { ctx.strokeStyle = rgba(COL.texto, 0.5); ctx.beginPath(); ctx.moveTo(BX(d), BY - 110); ctx.lineTo(BX(d), BY + 6); ctx.stroke(); }
      if (st.codigo > 0 || st.modo === 'tocar') rotulo(ctx, `(${a}, ${b}) = ${mcd(a, b)}`, BX(mcd(a, b)), BY - 112, COL.oro, 16, 'center', 600, Math.max(st.codigo, st.modo === 'tocar' ? 1 : 0));
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { codigo: 1, peine: 1, varillas: 1 }); P.decir('<b>Reto:</b> elige dos varillas <b>compuestas</b> (ni 1 ni primos) cuyo único trozo común sea el 1.'); },
    salir(st) { st.a = 12; st.b = 18; },
    abajo(x, y, st) { st.agarra = y > YA - 50 && y < YB + 50; },
    mover(x, y, st, P, agarrando) {
      if (!agarrando || !st.agarra) return;
      const k = Math.round((x - X0) / SC); if (k >= 1 && k <= Math.max(st.a, st.b)) window.gsap.to(st, { dp: k, duration: 0.25, overwrite: true });
    },
    arriba(st) { st.agarra = false; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">varilla a</span><button type="button" data-v="a-">−</button><span class="valor va">12</span><button type="button" data-v="a+">+</button></div><div class="fila"><span class="etq">varilla b</span><button type="button" data-v="b-">−</button><span class="valor vb">18</span><button type="button" data-v="b+">+</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1;
        st[k] = clamp(st[k] + s, 2, 21); div.querySelector(`.v${k}`).textContent = st[k];
        st.dp = Math.min(st.dp, Math.max(st.a, st.b));
        const g = mcd(st.a, st.b), comp = !esPrimo(st.a) && !esPrimo(st.b);
        P.decir(g === 1 && comp ? `<b class="o">¡Eso es!</b> ${st.a} y ${st.b} son compuestos y solo comparten el trozo 1: son <b>primos entre sí</b>.` : `$(${st.a}, ${st.b}) = ${g}$.`);
      }));
    },
  },
};
