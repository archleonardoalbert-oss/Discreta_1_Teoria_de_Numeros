// Película 4-6 · Polinomios en el reloj: la gráfica de f(x) mod n es papel pintado. Una baldosa de n columnas,
// usada como sello, coincide con toda la gráfica; basta mirar una baldosa para conocer las raíces de todo ℤ.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const XMIN = -20, XMAX = 20, SX = 22, SUELO = 478;
const mod = (a, n) => ((a % n) + n) % n;
const X = (x) => 500 + x * SX;
const ORDEN_SELLOS = [1, -1, 2, -2, 3, -3, 4, -4];
const num = (k) => String(k).replace('-', '−');

/** Valor de c2·x² + c1·x + c0 módulo n. */
export const f = (c, x, n) => mod(c[0] * x * x + c[1] * x + c[2], n);
export const raices = (c, n) => Array.from({ length: n }, (_, x) => x).filter((x) => f(c, x, n) === 0);

function formula(c) {
  const t = [];
  if (c[0]) t.push(`${c[0] === 1 ? '' : c[0]}x²`);
  if (c[1]) t.push(`${c[1] === 1 ? '' : c[1]}x`);
  if (c[2] || !t.length) t.push(`${c[2]}`);
  return t.join(' + ');
}

export default {
  W: 1000, H: 620,
  descripcion: 'La gráfica de x² + 1 módulo 5 entre −20 y 20 es una baldosa de 5 columnas repetida; sus raíces son x ≡ 2 y x ≡ 3.',
  estado: () => ({ c: [1, 0, 1], n: 5, gancho: 0, puntos: 0, recorte: 0, sello: 0, raiz: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Para qué enteros $x$ es $x^2 + 1$ múltiplo de 5? Hay infinitos $x$ que probar…',
    'La gráfica': 'Dibujamos los puntos $(x, \\; x^2 + 1 \\bmod 5)$ para $x$ de $-20$ a $20$. La altura es el resto: de 0 a 4.',
    'El giro': 'Recortamos 5 columnas, de $x = 0$ a $x = 4$, y las usamos como sello. Estampado una y otra vez, a izquierda y derecha, coincide con toda la gráfica: es <b>papel pintado</b>.',
    'Raíces': 'Los puntos en el suelo son las soluciones: $x = 2$ y $x = 3$ en la baldosa. Y cada uno arrastra su clase entera: todos los $x \\equiv 2$ y $x \\equiv 3 \\pmod 5$.',
    'Póster': 'Si $a \\equiv b \\pmod n$, entonces $f(a) \\equiv f(b)$: basta probar $n$ valores.',
  },
  leyendaTocar: 'Cambia los coeficientes del polinomio y el módulo. Los puntos dorados del suelo son las raíces.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('La gráfica').to(st, { gancho: 0.35, puntos: 1, duration: 4, ease: 'none' }).to({}, { duration: 1.2 })
      .addLabel('El giro').to(st, { recorte: 1, duration: 1.4, ease: 'power2.out' }).to(st, { sello: ORDEN_SELLOS.length, duration: 8, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Raíces').to(st, { raiz: 1, duration: 2.4, ease: 'power1.inOut' }).to({}, { duration: 2.4 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar', n = st.n, c = st.c;
    const dy = Math.min(72, 300 / Math.max(1, n - 1)), Y = (v) => SUELO - v * dy;
    const aP = tocar ? 1 : st.puntos, rz = new Set(raices(c, n)), aR = tocar ? 1 : st.raiz;
    // la fórmula
    rotuloColores(ctx, [['f(x) = ', COL.gris], [formula(c), COL.texto], [`   (mod ${n})`, COL.gris]], 500, 52, 22, 600, tocar ? 1 : Math.max(st.gancho, st.puntos > 0 ? 1 : 0), 'center');
    if (!tocar && st.gancho > 0 && st.puntos === 0) rotulo(ctx, '¿para qué x es x² + 1 múltiplo de 5?', 500, 300, COL.texto, 26, 'center', 600, st.gancho);
    if (aP <= 0.01) return;
    // las filas (restos) y el eje
    for (let v = 0; v < n; v++) {
      ctx.strokeStyle = rgba(v === 0 ? COL.oro : COL.gris, (v === 0 ? 0.35 : 0.12) * aP); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(XMIN) - 10, Y(v)); ctx.lineTo(X(XMAX) + 10, Y(v)); ctx.stroke();
      rotulo(ctx, v, X(XMIN) - 22, Y(v) + 4, v === 0 ? COL.oro : COL.gris, 12, 'right', 600, aP);
    }
    for (let x = XMIN; x <= XMAX; x += 5) rotulo(ctx, num(x), X(x), SUELO + 28, COL.gris, 11, 'center', 600, aP);
    // las columnas de las raíces: cada raíz arrastra su clase
    if (aR > 0) for (let x = XMIN; x <= XMAX; x++) if (rz.has(mod(x, n))) {
      const a = aR * clamp(aR * 2.2 - Math.abs(x) / 30);
      ctx.fillStyle = rgba(COL.oro, 0.07 * a); ctx.fillRect(X(x) - SX / 2 + 2, Y(n - 1) - 18, SX - 4, SUELO - Y(n - 1) + 30);
    }
    // los puntos
    const barrido = XMIN + (XMAX - XMIN + 1) * aP;
    for (let x = XMIN; x <= XMAX; x++) {
      if (x > barrido) break;
      const v = f(c, x, n), raiz = v === 0, enT = x >= 0 && x < n && (tocar || st.recorte > 0);
      if (raiz && aR > 0) brillo(ctx, X(x), Y(v), 16, COL.oro, 0.6 * aR);
      ctx.fillStyle = rgba(raiz && aR > 0 ? mezcla(COL.cian, COL.oro, aR) : enT ? COL.violeta : COL.cian, 0.95); ctx.beginPath(); ctx.arc(X(x), Y(v), raiz && aR > 0 ? 5.5 : 4.5, 0, Math.PI * 2); ctx.fill();
    }
    // la baldosa (x de 0 a n − 1) y el sello
    const aT = tocar ? 1 : st.recorte;
    if (aT > 0) {
      const marco = (dx, alfa, c2, alzado = 0, w = 1.8) => {
        ctx.strokeStyle = rgba(c2, alfa); ctx.lineWidth = w;
        ctx.strokeRect(X(dx) - SX / 2, Y(n - 1) - 18 - alzado, n * SX, SUELO - Y(n - 1) + 36);
      };
      marco(0, 0.9 * aT, COL.violeta);
      if (!tocar) {
        const k = Math.floor(st.sello), fr = st.sello - k;
        for (let i = 0; i < Math.min(k, ORDEN_SELLOS.length); i++) {
          const d = ORDEN_SELLOS[i] * n; if (X(d) < 20 || X(d + n - 1) > 980) continue;
          marco(d, 0.35 * (1 - st.poster * 0.3), COL.violeta, 0, 1.2);
        }
        if (k < ORDEN_SELLOS.length && st.sello > 0) {
          const d = ORDEN_SELLOS[k] * n, mueve = suave(clamp(fr / 0.7)), prensa = clamp((fr - 0.7) / 0.3), alz = Math.sin(Math.PI * mueve) * 34 * (1 - prensa);
          const dx = lerp(0, d, mueve);
          // el sello: una copia de la baldosa en el aire
          for (let x = 0; x < n; x++) {
            const v = f(c, x, n);
            ctx.strokeStyle = rgba(COL.oro, 0.95); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(x + dx), Y(v) - alz, 7, 0, Math.PI * 2); ctx.stroke();
          }
          marco(dx, 0.9, COL.oro, alz, 2);
          if (prensa > 0) brillo(ctx, X(d + (n - 1) / 2), Y((n - 1) / 2), 90, COL.oro, 0.35 * Math.sin(Math.PI * prensa));
        }
      }
      rotulo(ctx, 'baldosa', X((n - 1) / 2), Y(n - 1) - 30, COL.violeta, 13, 'center', 600, aT);
    }
    if (aR > 0) {
      const lista = [...rz].join(', ');
      rotuloColores(ctx, rz.size ? [['raíces:  x ≡ ', COL.gris], [lista, COL.oro], [`  (mod ${n})`, COL.gris]] : [['sin raíces: ningún punto toca el suelo', COL.rosa]], 500, 84, 18, 600, aR, 'center');
    }
    if (st.poster > 0 && !tocar) rotuloColores(ctx, [['a ≡ b  ⇒  f(a) ≡ f(b)', COL.texto], [':  basta probar n valores', COL.oro]], 500, 586, 19, 600, st.poster, 'center');
    void t;
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra un polinomio de <b>grado 2</b> con <b>4 raíces</b> módulo 8.'); },
    salir(st) { Object.assign(st, { c: [1, 0, 1], n: 5 }); },
    panel(div, st, P) {
      const fila = (i, nom) => `<div class="fila"><span class="etq">${nom}</span><button type="button" data-v="${i}-">−</button><span class="valor v${i}"></span><button type="button" data-v="${i}+">+</button></div>`;
      div.innerHTML = fila(0, 'x²') + fila(1, 'x') + fila(2, 'término') + fila('n', 'módulo n');
      const pintar = () => { [0, 1, 2].forEach((i) => { div.querySelector(`.v${i}`).textContent = st.c[i]; }); div.querySelector('.vn').textContent = st.n; };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1;
        if (k === 'n') st.n = clamp(st.n + s, 2, 12); else { const c = [...st.c]; c[+k] = clamp(c[+k] + s, 0, 12); st.c = c; }
        pintar();
        const r = raices(st.c, st.n), grado2 = st.c[0] % st.n !== 0;
        if (st.n === 8 && grado2 && r.length === 4) P.decir(`<b class="o">¡Eso es!</b> $${formula(st.c)}$ tiene 4 raíces módulo 8: ${r.join(', ')}. En un reloj que no es primo, un polinomio de grado 2 puede tener más de 2 raíces.`);
        else P.decir(`${r.length === 0 ? 'Sin raíces' : r.length === 1 ? 'Una raíz' : `${r.length} raíces`} módulo ${st.n}${r.length ? `: ${r.join(', ')}` : ''}.`);
      }));
      pintar();
    },
  },
};
