// Película 1-6 · Primos: las piedras se colocan en bandejas de distintos anchos. Si la última fila queda completa,
// forman un rectángulo; el 7 deja siempre una fila rota. Después, la criba: cada primo derriba a sus múltiplos y a cada
// compuesto lo derriba primero su menor divisor, que siempre es primo.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo } from '../../motor/pinceles.js';

const BX = 270, BY = 520; // centro inferior de la bandeja
const COLS = 8, CEL = 54, GX = 548, GY = 150; // la criba: del 2 al 49, en 8 columnas
const ONDA = { 2: COL.cian, 3: COL.violeta, 5: COL.rosa, 7: [150, 200, 120] };
const menorDivisor = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
const celda = (v) => { const i = v - 2; return [GX + (i % COLS) * CEL + CEL / 2, GY + Math.floor(i / COLS) * CEL + CEL / 2]; };

/** Posición de la piedra i con la bandeja de ancho w (entero). */
function hueco(i, w, n, sp) {
  const filas = Math.ceil(n / w), c = i % w, f = Math.floor(i / w);
  return [BX + (c - (w - 1) / 2) * sp, BY - 20 - f * sp, filas];
}

export default {
  W: 1000, H: 620,
  descripcion: 'Doce piedras se colocan en rectángulos de varios anchos; siete piedras nunca lo consiguen. Después, la criba de Eratóstenes del 2 al 49.',
  estado: () => ({ n: 12, w: 3, caer: 0, bandeja: 1, criba: 0, onda: 0, poster: 0, quitar: 0 }),
  leyendas: {
    'Rectángulos': '12 piedras caen en una bandeja de ancho 3 y quedan en un <span class="o">rectángulo</span> de 3 × 4. También caben en anchos 2, 4 y 6. Con ancho 5, la última fila queda <span class="r">rota</span>.',
    'El 7': 'Con 7 piedras, ningún ancho entre 2 y 6 deja la última fila completa. El 7 solo forma la fila $1 \\times 7$: es <span class="o">primo</span>.',
    'La criba': 'Del 2 al 49: cada primo lanza una onda que derriba a sus múltiplos. A cada compuesto lo derriba primero su <b>menor divisor</b>, y ese siempre es primo.',
    'Póster': '$n$ es compuesto si forma un rectángulo con los dos lados mayores que 1. Quedan en pie los <span class="o">primos</span>.',
  },
  leyendaTocar: 'Cambia el número de piedras y el ancho de la bandeja. Las piedras vuelan a su nuevo sitio.',
  linea(tl, st) {
    tl.addLabel('Rectángulos')
      .to(st, { caer: 1, duration: 2.2, ease: 'power1.in' })
      .to({}, { duration: 1 })
      .to(st, { w: 4, duration: 1.1, ease: 'power3.inOut' }).to({}, { duration: 0.8 })
      .to(st, { w: 2, duration: 1.1, ease: 'power3.inOut' }).to({}, { duration: 0.8 })
      .to(st, { w: 6, duration: 1.1, ease: 'power3.inOut' }).to({}, { duration: 0.8 })
      .to(st, { w: 5, duration: 1.1, ease: 'power3.inOut' }).to({}, { duration: 1.4 })
      .addLabel('El 7')
      .to(st, { quitar: 1, duration: 0.9 })
      .to(st, { w: 2, duration: 1, ease: 'power3.inOut' }).to({}, { duration: 0.6 })
      .to(st, { w: 3, duration: 1, ease: 'power3.inOut' }).to({}, { duration: 0.6 })
      .to(st, { w: 4, duration: 1, ease: 'power3.inOut' }).to({}, { duration: 0.6 })
      .to(st, { w: 7, duration: 1.2, ease: 'power3.inOut' }).to({}, { duration: 1.4 })
      .addLabel('La criba')
      .to(st, { criba: 1, duration: 1.2, ease: 'power2.out' })
      .to(st, { onda: 4, duration: 9, ease: 'none' })
      .to({}, { duration: 0.8 })
      .addLabel('Póster')
      .to(st, { poster: 1, w: 3, quitar: 0, duration: 1.6, ease: 'power3.inOut' })
      .to({}, { duration: 2 });
  },
  pintar(ctx, st, t) {
    // --- la bandeja
    const n = st.modo === 'tocar' ? st.n : Math.round(lerp(12, 7, clamp(st.quitar))), nTotal = st.modo === 'tocar' ? st.n : 12;
    const w0 = Math.floor(st.w), w1 = Math.ceil(st.w), fr = suave(st.w - w0), wE = Math.round(st.w);
    const maxFilas = Math.ceil(n / Math.max(1, Math.min(w0, w1))), sp = Math.min(38, 360 / Math.max(w1, 1), 340 / Math.max(maxFilas, 1));
    const aB = st.bandeja * (st.criba > 0 && st.poster < 1 ? 1 - 0.35 * st.criba : 1);
    const filas = Math.ceil(n / wE), completa = n % wE === 0, quieto = Math.abs(st.w - wE) < 0.02;
    // marco de la bandeja
    const ancho = wE * sp + 16;
    ctx.strokeStyle = rgba(COL.gris, 0.45 * aB); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(BX - ancho / 2, BY - 20 - (filas - 0.5) * sp - 10); ctx.lineTo(BX - ancho / 2, BY); ctx.lineTo(BX + ancho / 2, BY); ctx.lineTo(BX + ancho / 2, BY - 20 - (filas - 0.5) * sp - 10); ctx.stroke();
    rotulo(ctx, `ancho ${wE}`, BX, BY + 22, COL.cian, 13, 'center', 600, aB);
    for (let i = 0; i < nTotal; i++) {
      const [xa, ya] = hueco(i, w0, n, sp), [xb, yb] = hueco(i, w1, n, sp);
      let x = lerp(xa, xb, fr), y = lerp(ya, yb, fr);
      const caida = cubica(clamp(st.caer * 1.6 - i / nTotal * 0.6)); y = lerp(y - 420, y, caida);
      const sobra = i >= n, aI = aB * (st.modo === 'tocar' ? 1 : caida) * (sobra ? 1 - clamp(st.quitar * 2) : 1);
      if (aI <= 0.01) continue;
      const enRota = quieto && !completa && Math.floor(i / wE) === filas - 1;
      const c = enRota ? COL.rosa : quieto && completa && wE > 1 && wE < n ? mezcla(COL.violeta, COL.oro, 0.6) : COL.violeta;
      cuenta(ctx, x, y, sp * 0.4, c, aI, '', 0);
    }
    if (quieto && aB > 0.05 && n > 1) {
      if (completa && wE > 1 && wE < n) {
        const x0 = BX - wE * sp / 2 - 4, y1 = BY - 20 + sp / 2 + 4, y0 = BY - 20 - (filas - 0.5) * sp - 4;
        ctx.strokeStyle = rgba(COL.oro, 0.9 * aB); ctx.lineWidth = 2; ctx.strokeRect(x0, y0, wE * sp + 8, y1 - y0);
        rotulo(ctx, `${n} = ${wE} × ${filas}`, BX, y0 - 14, COL.oro, 17, 'center', 600, aB);
      } else if (!completa) rotulo(ctx, 'fila rota', BX, BY - 20 - (filas - 0.5) * sp - 22, COL.rosa, 15, 'center', 600, aB);
      else rotulo(ctx, `${n} = 1 × ${n}: solo la fila`, BX, BY - 20 - (filas - 0.5) * sp - 22, COL.oro, 15, 'center', 600, aB);
    }
    rotulo(ctx, `${n} piedras`, BX, 80, COL.violeta, 18, 'center', 600, aB);
    // --- la criba
    if (st.criba > 0) {
      const a = st.criba, primosOnda = [2, 3, 5, 7];
      for (let v = 2; v <= 49; v++) {
        const [x, y] = celda(v), d = menorDivisor(v), esPrimo = d === v;
        // ¿cuándo lo alcanza la onda de su menor divisor? (índice de onda + fracción según la distancia)
        const k = primosOnda.indexOf(d), golpe = !esPrimo && k >= 0 ? clamp((st.onda - k) * 1.6 - (v / d - 2) / Math.max(1, 49 / d - 1) * 0.6) : 0;
        const derribado = golpe >= 1, pilar = esPrimo && st.onda >= primosOnda.indexOf(v) && primosOnda.includes(v);
        const c = esPrimo ? (st.onda > 3.9 || pilar ? COL.oro : COL.violeta) : mezcla(COL.violeta, ONDA[d] ?? COL.gris, golpe);
        const alfa = a * (derribado ? 0.42 : 1);
        if (golpe > 0 && golpe < 1) brillo(ctx, x, y, 30, ONDA[d], 0.5 * Math.sin(golpe * Math.PI));
        cuenta(ctx, x, y, 19, c, alfa, v, esPrimo && st.onda > 3.9 ? 0.5 : 0);
        if (golpe > 0.2 && d <= 7) rotulo(ctx, `÷${d}`, x + 17, y - 14, ONDA[d], 10, 'center', 600, a * golpe);
      }
      // anillo de la onda en curso
      const k = Math.floor(st.onda), fr2 = st.onda - k;
      if (k < 4 && st.onda > 0) { const p = primosOnda[k], [x, y] = celda(p); ctx.strokeStyle = rgba(ONDA[p], (1 - fr2) * 0.8 * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 20 + fr2 * 260, 0, Math.PI * 2); ctx.stroke(); }
      rotulo(ctx, 'LA CRIBA DEL 2 AL 49', GX, GY - 22, COL.gris, 11, 'left', 600, a);
    }
    if (st.poster > 0) rotulo(ctx, 'compuesto ⟺ rectángulo con lados > 1', GX + COLS * CEL / 2, GY + 6 * CEL + 40, COL.texto, 15, 'center', 600, st.poster);
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { criba: 1, onda: 4, poster: 1, caer: 1, bandeja: 1 }); P.decir('<b>Reto:</b> con hasta 36 piedras, encuentra el número que forma rectángulo con <b>más</b> anchos distintos (sin contar 1 ni el propio número), y uno que lo haga con <b>exactamente 3</b>.'); },
    salir(st) { st.n = 12; st.w = 3; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">piedras</span><button type="button" data-d="n-">−</button><span class="valor vn">12</span><button type="button" data-d="n+">+</button></div><div class="fila"><span class="etq">ancho</span><button type="button" data-d="w-">−</button><span class="valor vw">3</span><button type="button" data-d="w+">+</button></div>';
      const vn = div.querySelector('.vn'), vw = div.querySelector('.vw');
      const anchos = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((w) => w > 1 && w < n && n % w === 0);
      div.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
        const d = b.dataset.d;
        if (d[0] === 'n') st.n = clamp(st.n + (d[1] === '+' ? 1 : -1), 2, 36);
        const wObj = clamp(Math.round(st.w) + (d === 'w+' ? 1 : d === 'w-' ? -1 : 0), 1, Math.min(12, st.n));
        if (Math.ceil(st.n / wObj) > 12) { P.decir('Con ese ancho la bandeja no cabe: prueba uno mayor.'); return; }
        window.gsap.to(st, { w: wObj, duration: 0.8, ease: 'power3.inOut', overwrite: true });
        vn.textContent = st.n; vw.textContent = wObj;
        const a = anchos(st.n);
        if (a.length === 7) P.decir('<b class="o">¡El máximo!</b> 36 forma rectángulo con 7 anchos: 2, 3, 4, 6, 9, 12 y 18.');
        else if (a.length === 3) P.decir(`<b class="o">Exactamente 3:</b> ${st.n} con anchos ${a.join(', ')}. Tiene 5 divisores: es $2^4$.`);
        else P.decir(a.length ? `${st.n} forma rectángulo con ${a.length} ancho${a.length > 1 ? 's' : ''}: ${a.join(', ')}.` : `${st.n} es primo: ningún ancho entre 2 y ${st.n - 1} lo consigue.`);
      }));
    },
  },
};
