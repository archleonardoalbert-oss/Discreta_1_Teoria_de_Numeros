// Mundial 2025: las visualizaciones (para entender qué se pide) y las animaciones de las soluciones.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, orbe, texto, trazo } from '../../../motor/primitivas.js';
import { ev, mix } from '../../../motor/tiempo.js';
import { cascada, filaX, formula, rotulo } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. números perfectos de Euclides
const barraDivisores = (P, divs, y, a, { total = 28, x0 = 160, w = 780, color = (d) => ORO } = {}) => {
  let x = x0; const u = w / total;
  divs.forEach((d, i) => {
    const al = Array.isArray(a) ? a[i] : a;
    P.push(caja(x, y, d * u - 3, 40, { color: color(d, i), radio: 4, alfa: al, alfaRelleno: 0.3 }));
    if (d * u > 22) P.push(texto(x + (d * u) / 2, y + 20, String(d), { tam: 15, color: BLANCO, alfa: al }));
    x += d * u;
  });
};
export const vis1 = {
  id: 'm25-vis1', W: 1100, H: 420,
  pasos: [
    { dur: 3000, texto: 'Con $a = 3$: $2^3 - 1 = 7$ es primo y $n = 2^2 \\cdot 7 = 28$.' },
    { dur: 3600, texto: 'Los divisores de 28 distintos de 28 son 1, 2, 4, 7 y 14. Puestos en fila, miden <span class="o">exactamente 28</span>: 28 es perfecto.' },
    { dur: 2800, texto: 'Hay que probar que pasa lo mismo para cualquier $a$ con $2^a - 1$ primo.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(caja(160, 90, 780, 40, { color: GRIS, radio: 4, alfa: ev(q(0), 0, 0.5), alfaRelleno: 0.08 }));
    P.push(texto(550, 60, 'n = 2² · 7 = 28', { tam: 24, color: BLANCO, alfa: ev(q(0), 0, 0.4) }));
    if (paso >= 1) {
      barraDivisores(P, [1, 2, 4, 7, 14], 170, [0, 1, 2, 3, 4].map((i) => (paso === 1 ? cascada(q(1), i, 5, 0, 0.7) : 1)), { color: (d) => (d % 7 ? CIAN : VIOLETA) });
      P.push(texto(550, 250, '1 + 2 + 4 + 7 + 14 = 28', { tam: 22, color: ORO, alfa: paso === 1 ? ev(q(1), 0.7, 1) : 1, brillo: 8 }));
    }
    if (paso === 2) P.push(texto(550, 350, '¿siempre? para todo a con 2ᵃ − 1 primo', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

export const anim1 = {
  id: 'm25-anim1', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: 'Sea $q = 2^a - 1$, primo. Por el Teorema Fundamental, los divisores de $n = 2^{a-1} q$ son $2^i$ y $2^i q$, con $0 \\le i \\le a - 1$: dos filas.' },
    { dur: 3600, texto: 'La fila de arriba suma $1 + 2 + \\cdots + 2^{a-1} = 2^a - 1 = q$.' },
    { dur: 3400, texto: 'La de abajo es la de arriba multiplicada por $q$: suma $q \\cdot q$.' },
    { dur: 3800, texto: 'Todos los divisores suman $q + q^2 = q(q + 1) = q \\cdot 2^a = 2n$. Quitando el propio $n$, los demás suman <span class="o">$n$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], xs = filaX(4, 550, 190);
    const arriba = ['1', '2', '\\cdots', '2^{a-1}'], abajo = ['q', '2q', '\\cdots', '2^{a-1}q'];
    arriba.forEach((t, i) => {
      const a = paso === 0 ? cascada(q(0), i, 4, 0, 0.6) : 1;
      P.push(caja(xs[i] - 70, 70, 140, 60, { color: CIAN, radio: 10, alfa: a, alfaRelleno: paso === 1 ? 0.2 : 0.06 }));
      P.push(formula(xs[i], 100, t, `ar${i}`, a, { tam: 24, color: BLANCO }));
      P.push(caja(xs[i] - 70, 170, 140, 60, { color: VIOLETA, radio: 10, alfa: paso === 0 ? cascada(q(0), i + 4, 8, 0.3, 1) : 1, alfaRelleno: paso === 2 ? 0.2 : 0.06 }));
      P.push(formula(xs[i], 200, abajo[i], `ab${i}`, paso === 0 ? cascada(q(0), i + 4, 8, 0.3, 1) : 1, { tam: 24, color: BLANCO }));
    });
    if (paso >= 1) P.push(formula(980, 100, R`\Sigma = q`, 'sa', paso === 1 ? ev(q(1), 0.4, 0.8) : 1, { tam: 24, color: CIAN, ancla: 'l' }));
    if (paso >= 2) P.push(formula(980, 200, R`\Sigma = q^2`, 'sb', paso === 2 ? ev(q(2), 0.4, 0.8) : 1, { tam: 24, color: VIOLETA, ancla: 'l' }));
    if (paso === 1) P.push(formula(550, 330, R`1 + 2 + \cdots + 2^{a-1} = 2^a - 1`, 'geo', ev(q(1), 0.2, 0.6), { tam: 26 }));
    if (paso === 3) {
      P.push(formula(550, 320, R`q + q^2 = q\,(q + 1) = q \cdot 2^a = 2n`, 'tot', ev(q(3), 0, 0.4), { tam: 28 }));
      P.push(formula(550, 410, R`2n - n = n`, 'perf', ev(q(3), 0.5, 0.9), { tam: 30, color: ORO }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 2. 1 + p + p² + p³ + p⁴ cuadrado
const recta = (P, valor, cuadrados, y, a, { min, max, color = ORO, etiqueta = '' }) => {
  const X = (v) => 120 + ((v - min) / (max - min)) * 860;
  P.push(linea([100, y], [1000, y], { color: GRIS, ancho: 1.2, alfa: a }));
  cuadrados.forEach(([b, t]) => { P.push(linea([X(b), y - 14], [X(b), y + 14], { color: CIAN, ancho: 2, alfa: a })); P.push(formula(X(b), y + 36, t, `c${y}${b}`, a, { tam: 17, color: CIAN })); });
  P.push(circulo(X(valor), y, 8, { color, ancho: 2, relleno: color, alfaRelleno: 0.6, alfa: a, brillo: 12 }));
  if (etiqueta) P.push(texto(X(valor), y - 30, etiqueta, { tam: 16, color, alfa: a }));
};
export const vis2 = {
  id: 'm25-vis2', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'La suma de los divisores de $p^4$ es $1 + p + p^2 + p^3 + p^4$. Con $p = 2$ vale 31, que cae entre $5^2$ y $6^2$: no es un cuadrado.' },
    { dur: 3200, texto: 'Con $p = 5$ vale 781, entre $27^2 = 729$ y $28^2 = 784$: tampoco, aunque se queda cerca.' },
    { dur: 2600, texto: 'Hay que encontrar <em>todos</em> los primos para los que la suma cae justo en un cuadrado.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    recta(P, 31, [[25, '5^2'], [36, '6^2']], 120, ev(q(0), 0, 0.5), { min: 22, max: 38, etiqueta: 'p = 2: 31' });
    if (paso >= 1) recta(P, 781, [[729, '27^2'], [784, '28^2']], 260, paso === 1 ? ev(q(1), 0, 0.5) : 1, { min: 720, max: 790, etiqueta: 'p = 5: 781' });
    if (paso === 2) P.push(texto(550, 390, '¿para qué primos cae justo en un cuadrado?', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

export const anim2 = {
  id: 'm25-anim2', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Si $S = 1 + p + p^2 + p^3 + p^4 = m^2$, multiplicando por 4: $(2m)^2 = 4p^4 + 4p^3 + 4p^2 + 4p + 4$. Empieza como el cuadrado de $2p^2 + p$.' },
    { dur: 4200, texto: 'Se compara con dos cuadrados cercanos: $(2m)^2 - (2p^2 + p)^2 = 3p^2 + 4p + 4 > 0$ y $(2p^2 + p + 2)^2 - (2m)^2 = 5p^2 > 0$.' },
    { dur: 3600, texto: '$2m$ queda <b>estrictamente</b> entre $2p^2 + p$ y $2p^2 + p + 2$. Entre esos dos enteros solo hay uno: $2m = 2p^2 + p + 1$.' },
    { dur: 3800, texto: 'Al elevar al cuadrado e igualar: $p^2 - 2p - 3 = 0$, es decir, $(p - 3)(p + 1) = 0$. Solo <span class="o">$p = 3$</span>, y en efecto $1 + 3 + 9 + 27 + 81 = 121 = 11^2$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(formula(550, 60, R`(2m)^2 = 4p^4 + 4p^3 + 4p^2 + 4p + 4`, 'base', paso === 0 ? ev(q(0), 0, 0.4) : 1, { tam: 26 }));
    if (paso === 0) { P.push(formula(550, 160, R`(2p^2 + p)^2 = 4p^4 + 4p^3 + p^2`, 'c0', ev(q(0), 0.5, 0.9), { tam: 24, color: CIAN })); return P; }
    const X = (v) => 180 + v * 370, y = 270;
    P.push(linea([120, y], [980, y], { color: GRIS, ancho: 1.2 }));
    [[0, '(2p^2+p)^2'], [1, '(2p^2+p+1)^2'], [2, '(2p^2+p+2)^2']].forEach(([v, t]) => {
      const a = v === 1 ? (paso >= 2 ? (paso === 2 ? ev(q(2), 0.4, 0.8) : 1) : 0) : paso === 1 ? ev(q(1), 0, 0.4) : 1;
      P.push(linea([X(v), y - 16], [X(v), y + 16], { color: v === 1 ? ORO : CIAN, ancho: 2.5, alfa: a }));
      P.push(formula(X(v), y + 44, t, `cu${v}`, a, { tam: 18, color: v === 1 ? ORO : CIAN }));
    });
    const pos = paso === 1 ? mix(0.55, 1.35, ev(q(1), 0.3, 0.9)) : 1;
    P.push(circulo(X(pos), y, 9, { color: ROSA, ancho: 2, relleno: ROSA, alfaRelleno: 0.7, brillo: 14 }));
    P.push(formula(X(pos), y - 40, '(2m)^2', 'dm', 1, { tam: 18, color: ROSA }));
    if (paso === 1) {
      P.push(formula(550, 140, R`(2m)^2 - (2p^2+p)^2 = 3p^2 + 4p + 4 > 0`, 'd1', ev(q(1), 0.1, 0.4), { tam: 22, color: CIAN }));
      P.push(formula(550, 190, R`(2p^2+p+2)^2 - (2m)^2 = 5p^2 > 0`, 'd2', ev(q(1), 0.4, 0.7), { tam: 22, color: CIAN }));
    }
    if (paso === 2) P.push(formula(550, 160, R`2m = 2p^2 + p + 1`, 'eq', ev(q(2), 0.5, 0.9), { tam: 28, color: ORO }));
    if (paso === 3) {
      P.push(formula(550, 150, R`4p^4 + 4p^3 + 5p^2 + 2p + 1 = 4p^4 + 4p^3 + 4p^2 + 4p + 4`, 'ig', ev(q(3), 0, 0.3), { tam: 20 }));
      P.push(formula(550, 410, R`p^2 - 2p - 3 = (p - 3)(p + 1) = 0 \ \Rightarrow\ p = 3`, 'sol', ev(q(3), 0.3, 0.7), { tam: 26, color: ORO }));
      P.push(formula(550, 470, R`1 + 3 + 9 + 27 + 81 = 121 = 11^2`, 'comp', ev(q(3), 0.7, 1), { tam: 20, color: CIAN }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 3. (4!)ⁿ | (4n)!
const COL_EQ = [ORO, CIAN, VIOLETA, ROSA];
export const vis3 = {
  id: 'm25-vis3', W: 1100, H: 440,
  pasos: [
    { dur: 3000, texto: 'Fíjate primero en que $4^n 6^n = 24^n = (4!)^n$. Con $n = 2$: $(4!)^2 = 576$ y $8! = 40\\,320$.' },
    { dur: 3200, texto: '$40\\,320 = 576 \\cdot 70$: el cociente es entero. Hay que probar que siempre lo es, y <b>contando</b>: el cociente tiene que contar algo.' },
    { dur: 2800, texto: 'Una idea de qué cosas tienen $4n$ elementos y grupos de 4: $4n$ personas y $n$ equipos.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(formula(550, 80, R`4^n 6^n = 24^n = (4!)^n`, 'id', ev(q(0), 0, 0.4), { tam: 28 }));
    P.push(formula(550, 170, R`n = 2:\quad \frac{8!}{(4!)^2} = \frac{40\,320}{576}`, 'n2', ev(q(0), 0.4, 0.8), { tam: 26 }));
    if (paso >= 1) P.push(formula(550, 250, R`= 70`, 'setenta', paso === 1 ? ev(q(1), 0, 0.4) : 1, { tam: 28, color: CIAN }));
    if (paso === 2) filaX(8, 550, 70).forEach((x, i) => P.push(orbe(x, 350, String(i + 1), { r: 20, color: BLANCO, alfa: cascada(q(2), i, 8, 0, 0.8), tamLetra: 14 })));
    return P;
  },
};

const PERM = [5, 2, 8, 1, 7, 4, 3, 6];
export const anim3 = {
  id: 'm25-anim3', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Problema: ¿de cuántas formas se reparten $4n$ personas en $n$ equipos con nombre (el 1, el 2, …), de 4 personas cada uno? Con $n = 2$, 8 personas.' },
    { dur: 3600, texto: 'Una forma de hacerlo: se ponen las $4n$ personas en fila ($(4n)!$ filas) y las 4 primeras van al equipo 1, las 4 siguientes al 2, y así.' },
    { dur: 4000, texto: 'Muchas filas dan el mismo reparto: las que solo cambian el orden <em>dentro</em> de cada tramo de 4. Son $4!$ por equipo, $(4!)^n$ en total, y cada reparto sale exactamente así de veces.' },
    { dur: 3600, texto: 'Así que el número de repartos es $\\frac{(4n)!}{(4!)^n}$. Como cuenta algo, es un entero: $(4!)^n = 4^n 6^n$ divide a $(4n)!$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], xs = filaX(8, 550, 100);
    if (paso === 0) {
      xs.forEach((x, i) => P.push(orbe(x, 140, String(i + 1), { r: 24, color: BLANCO, alfa: cascada(q(0), i, 8, 0, 0.6), tamLetra: 15 })));
      [0, 1].forEach((e) => { P.push(caja(160 + e * 420, 260, 360, 90, { color: COL_EQ[e], radio: 12, alfa: ev(q(0), 0.6, 0.9), alfaRelleno: 0.05 })); P.push(texto(340 + e * 420, 380, `equipo ${e + 1}`, { tam: 17, color: COL_EQ[e], alfa: ev(q(0), 0.6, 0.9) })); });
      return P;
    }
    const filas = paso === 2 ? [PERM, [2, 5, 1, 8, 6, 3, 4, 7], [8, 1, 5, 2, 7, 6, 4, 3]] : [PERM];
    filas.forEach((f, r) => {
      const y = 100 + r * 110, a = r === 0 ? 1 : cascada(q(2), r - 1, 2, 0.2, 0.9);
      [0, 1].forEach((e) => P.push(caja(xs[e * 4] - 34, y - 34, 4 * 100 - 32, 68, { color: COL_EQ[e], radio: 12, alfa: a * (paso === 1 ? ev(q(1), 0.4, 0.8) : 1), alfaRelleno: 0.06 })));
      f.forEach((v, i) => P.push(orbe(xs[i], y, String(v), { r: 24, color: COL_EQ[Math.floor(i / 4)], alfa: paso === 1 ? cascada(q(1), i, 8, 0, 0.6) : a, tamLetra: 15 })));
    });
    if (paso === 1) P.push(formula(550, 300, R`(4n)! = 8! \text{ filas}`, 'filas', ev(q(1), 0.6, 1), { tam: 26 }));
    if (paso === 2) P.push(texto(550, 450, 'las tres filas dan el mismo reparto: {1, 2, 5, 8} y {3, 4, 6, 7}', { tam: 17, color: ORO, alfa: ev(q(2), 0.7, 1) }));
    if (paso === 3) {
      P.push(formula(550, 280, R`\#\{\text{repartos}\} = \frac{(4n)!}{(4!)^n} \in \mathbb{Z}`, 'rep', ev(q(3), 0, 0.4), { tam: 30 }));
      P.push(formula(550, 400, R`(4!)^n = 4^n 6^n \ \Big|\ (4n)!`, 'div', ev(q(3), 0.5, 0.9), { tam: 30, color: ORO }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 4. Erdős–Szekeres con iguales
/** Para cada posición, (i, d, e): las subsecuencias creciente, decreciente y de iguales más largas que empiezan ahí. */
export function etiquetasES(l) {
  const et = l.map(() => [1, 1, 1]);
  for (let j = l.length - 1; j >= 0; j--) for (let k = j + 1; k < l.length; k++) {
    if (l[j] < l[k]) et[j][0] = Math.max(et[j][0], et[k][0] + 1);
    if (l[j] > l[k]) et[j][1] = Math.max(et[j][1], et[k][1] + 1);
    if (l[j] === l[k]) et[j][2] = Math.max(et[j][2], et[k][2] + 1);
  }
  return et;
}
const barras = (P, l, x0, y0, a, { resalta = [], color = ORO, d = 80 } = {}) => l.forEach((v, i) => {
  const on = resalta.includes(i);
  P.push(caja(x0 + i * d, y0 - v * 30, 50, v * 30, { color: on ? color : GRIS, radio: 4, alfa: a * (on || !resalta.length ? 1 : 0.4), alfaRelleno: on ? 0.35 : 0.1 }));
  P.push(texto(x0 + i * d + 25, y0 + 18, String(v), { tam: 15, color: on ? color : BLANCO, alfa: a }));
});
export const vis4 = {
  id: 'm25-vis4', W: 1100, H: 460,
  pasos: [
    { dur: 3600, texto: 'Con $n = t = 2$ y $r = 1$, el largo es $2 \\cdot 2 \\cdot 1 + 1 = 5$. La lista 2, 1, 4, 3 tiene 4: ninguna creciente de 3, ninguna decreciente de 3, ningún par de iguales.' },
    { dur: 3400, texto: 'Al añadir un quinto número, pase lo que pase aparece algo. Con un 5 aparece la creciente <span class="o">2, 4, 5</span>.' },
    { dur: 3400, texto: 'Con un 3 aparece el par de iguales <span class="c">3, 3</span>. El examen pide demostrar que con $ntr + 1$ números siempre aparece una de las tres.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { barras(P, [2, 1, 4, 3], 330, 300, ev(q(0), 0, 0.5)); return P; }
    if (paso === 1) { barras(P, [2, 1, 4, 3, 5], 300, 300, 1, { resalta: [0, 2, 4] }); return P; }
    barras(P, [2, 1, 4, 3, 3], 300, 300, 1, { resalta: [3, 4], color: CIAN });
    return P;
  },
};

const L4 = [3, 1, 3, 2, 4, 2, 1, 3, 2];
export const anim4 = {
  id: 'm25-anim4', W: 1100, H: 540,
  pasos: [
    { dur: 4200, texto: 'A cada número $a_j$ se le pone una etiqueta $(i_j, d_j, e_j)$: lo que mide la subsecuencia más larga que <b>empieza en él</b>, creciente, decreciente o de iguales.' },
    { dur: 4400, texto: 'Dos números $a_j$, $a_k$ con $j < k$ nunca tienen la misma etiqueta. Si $a_j < a_k$, $a_j$ se pone delante de la creciente de $a_k$: <span class="o">$i_j > i_k$</span>.' },
    { dur: 3800, texto: 'Igual en los otros casos: si $a_j > a_k$, $d_j > d_k$; si $a_j = a_k$, $e_j > e_k$. Siempre hay una coordenada distinta.' },
    { dur: 4200, texto: 'Si todas cumplieran $i \\le n$, $d \\le t$, $e \\le r$, solo habría $ntr$ etiquetas para $ntr + 1$ números: por el palomar, dos se repetirían. Así que alguna etiqueta se pasa.' },
  ],
  primitivas({ q, paso }) {
    const P = [], et = etiquetasES(L4), x0 = 150, d = 92;
    barras(P, L4, x0, 250, 1, { d, resalta: paso === 1 ? [3, 4] : paso === 2 ? [2, 7] : [] });
    et.forEach((e, j) => P.push(texto(x0 + j * d + 25, 300, `(${e.join(',')})`, { tam: 14, color: paso === 0 ? ORO : GRIS, alfa: paso === 0 ? cascada(q(0), j, 9, 0.1, 0.9) : 1, mono: true })));
    if (paso === 1) {
      P.push(trazo([[x0 + 3 * d + 25, 170], [x0 + 4 * d + 25, 110]], { color: ORO, ancho: 2.5, alfa: ev(q(1), 0.3, 0.7), brillo: 8 }));
      P.push(formula(550, 400, R`a_4 = 2 < a_5 = 4:\quad i_4 = 2 > i_5 = 1`, 'c1', ev(q(1), 0.5, 0.9), { tam: 24 }));
    }
    if (paso === 2) P.push(formula(550, 400, R`a_3 = 3 = a_8:\quad e_3 = 2 > e_8 = 1`, 'c2', ev(q(2), 0.3, 0.7), { tam: 24, color: CIAN }));
    if (paso === 3) {
      P.push(texto(550, 370, 'con n = t = r = 2 solo hay 2 · 2 · 2 = 8 etiquetas «pequeñas»', { tam: 18, color: BLANCO, alfa: ev(q(3), 0, 0.4) }));
      P.push(texto(550, 410, '9 números, 9 etiquetas distintas → alguna se pasa de 2', { tam: 18, color: ORO, alfa: ev(q(3), 0.4, 0.8) }));
      et.forEach((e, j) => { if (e[0] > 2 || e[1] > 2 || e[2] > 2) P.push(caja(x0 + j * d - 14, 287, 78, 26, { color: ROJO, radio: 6, alfa: ev(q(3), 0.7, 1), alfaRelleno: 0.1, brillo: 10 })); });
    }
    return P;
  },
};

// ---------------------------------------------------------------- 5. bloques maximales impares
const cadena = (P, s, x, y, a, { tam = 34, marca = true } = {}) => {
  const bloques = s.match(/0+|1+/g); let j = 0;
  bloques.forEach((b) => {
    const malo = marca && b.length % 2 === 0;
    P.push(caja(x + j * (tam + 4) - 3, y - 3, b.length * (tam + 4) + 2, tam + 6, { color: malo ? ROJO : b[0] === '1' ? ORO : CIAN, radio: 7, alfa: a * 0.8, alfaRelleno: malo ? 0.25 : 0.06 }));
    for (const c of b) { P.push(texto(x + j * (tam + 4) + tam / 2, y + tam / 2, c, { tam: tam * 0.5, color: BLANCO, alfa: a, mono: true })); j++; }
  });
};
export const vis5 = {
  id: 'm25-vis5', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'Un bloque maximal es un tramo de símbolos iguales que no se puede alargar. 0001011 tiene los bloques 000, 1, 0 y 11.' },
    { dur: 3200, texto: 'Valen las cadenas cuyos bloques miden todos un número impar. 0001011 no vale, por el <span class="rj">11</span>; 0001000 sí.' },
    { dur: 2600, texto: 'Se pide una fórmula recurrente para el número de cadenas buenas de largo $n$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    cadena(P, '0001011', 400, 80, ev(q(0), 0, 0.5), { marca: paso >= 1 });
    if (paso >= 1) { cadena(P, '0001000', 400, 180, paso === 1 ? ev(q(1), 0.3, 0.7) : 1); P.push(texto(720, 97, '✗', { tam: 24, color: ROJO, alfa: paso === 1 ? ev(q(1), 0.1, 0.4) : 1 })); P.push(texto(720, 197, '✓', { tam: 24, color: CIAN, alfa: paso === 1 ? ev(q(1), 0.5, 0.8) : 1 })); }
    if (paso === 2) P.push(formula(550, 340, R`b_n = \;?\quad(b_{n-1},\ b_{n-2},\ \ldots)`, 'pide', ev(q(2), 0.2, 0.6), { tam: 26 }));
    return P;
  },
};

export const anim5 = {
  id: 'm25-anim5', W: 1100, H: 520,
  pasos: [
    { dur: 3800, texto: 'Una cadena buena es lo mismo que su primer símbolo (2 opciones) y los largos de sus bloques: una <b>composición</b> de $n$ en partes impares. Así $b_n = 2c_n$.' },
    { dur: 4000, texto: 'En una composición de $n$ en impares, mira la última parte. Si es 1, se quita y queda una de $n - 1$.' },
    { dur: 4000, texto: 'Si es 3 o más, se le restan 2 (sigue impar) y queda una de $n - 2$. Las dos operaciones se deshacen: $c_n = c_{n-1} + c_{n-2}$.' },
    { dur: 3600, texto: 'Con $c_1 = c_2 = 1$ sale Fibonacci, y $b_n = b_{n-1} + b_{n-2}$ con $b_1 = b_2 = 2$: 2, 2, 4, 6, 10, 16, 26, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      cadena(P, '0001000', 330, 90, ev(q(0), 0, 0.4));
      P.push(formula(550, 220, R`0001000 \ \longleftrightarrow\ (\text{empieza por } 0;\ 3 + 1 + 3)`, 'comp', ev(q(0), 0.4, 0.8), { tam: 24 }));
      return P;
    }
    if (paso === 1 || paso === 2) {
      const ej = paso === 1 ? [['3 + 1 + 1', '3 + 1'], ['1 + 3 + 1', '1 + 3']] : [['3 + 3', '3 + 1'], ['1 + 5', '1 + 3'], ['1 + 1 + 1 + 3', '1 + 1 + 1 + 1']];
      ej.forEach(([a, b], r) => {
        const al = cascada(q(paso), r, ej.length, 0, 0.8), y = 90 + r * 80;
        P.push(texto(380, y, a, { tam: 22, color: BLANCO, alfa: al, mono: true, ancla: 'r' }));
        P.push(texto(550, y, paso === 1 ? 'quitar el 1 →' : 'restar 2 a la última →', { tam: 16, color: paso === 1 ? CIAN : VIOLETA, alfa: al }));
        P.push(texto(720, y, b, { tam: 22, color: paso === 1 ? CIAN : VIOLETA, alfa: al, mono: true, ancla: 'l' }));
      });
      P.push(texto(550, 380, paso === 1 ? 'composiciones de 5 → de 4' : 'composiciones de 6 → de 4', { tam: 16, color: GRIS, alfa: ev(q(paso), 0.6, 1) }));
      if (paso === 2) P.push(formula(550, 450, R`c_n = c_{n-1} + c_{n-2}`, 'rec', ev(q(2), 0.6, 1), { tam: 28 }));
      return P;
    }
    P.push(formula(550, 120, R`b_n = b_{n-1} + b_{n-2},\quad b_1 = b_2 = 2`, 'b', ev(q(3), 0, 0.4), { tam: 30 }));
    [2, 2, 4, 6, 10, 16, 26, 42].forEach((v, i) => P.push(orbe(filaX(8, 550, 110)[i], 280, String(v), { r: 28, color: i < 2 ? CIAN : ORO, alfa: cascada(q(3), i, 8, 0.3, 1), tamLetra: 16 })));
    return P;
  },
};
