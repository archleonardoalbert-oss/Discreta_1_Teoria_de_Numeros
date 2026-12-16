// Extraordinario 2026-27: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, linea, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

const cifras = (P, s, y, a, { x0 = 550, d = 52, nuevas = 0, color = VIOLETA } = {}) => [...s].forEach((c, i) => {
  const x = filaX(s.length, x0, d)[i], nueva = i < nuevas;
  P.push(caja(x - 21, y - 25, 42, 50, { color: nueva ? ORO : color, radio: 8, alfa: a, alfaRelleno: nueva ? 0.18 : 0.1, brillo: nueva ? 12 : 0 }));
  P.push(texto(x, y, c, { tam: 22, color: BLANCO, alfa: a, mono: true }));
});

// ---------------------------------------------------------------- 1. n cifras impares, múltiplo de 5ⁿ
const CADENA = ['5', '75', '375', '9375', '59375'];
export const animP1 = {
  id: 'e2627-anim1', W: 1100, H: 460,
  pasos: [
    { dur: 3000, texto: 'Inducción. Para $n = 1$ sirve el 5: una cifra impar y múltiplo de $5^1$.' },
    { dur: 4400, texto: 'Si $N$ tiene $n$ cifras impares y $N = 5^n m$, se le pone una cifra impar $d$ delante: $N\' = d \\cdot 10^n + N = 5^n(d \\cdot 2^n + m)$. Basta que <span class="o">5 divida a $d \\cdot 2^n + m$</span>.' },
    { dur: 4800, texto: 'Las cifras impares 1, 3, 5, 7, 9 dejan restos 1, 3, 0, 2, 4: todos. Como $2^n$ es coprimo con 5, los $d \\cdot 2^n$ también dejan todos los restos, y uno es $-m$. Con $N = 75$ ($m = 3$, $2^2 = 4$): $d = 3$ da $4 \\cdot 3 + 3 = 15$.' },
    { dur: 4000, texto: 'Así se construye cifra a cifra, siempre por la izquierda: 5, 75, 375, 9375, 59375… y no se acaba nunca.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { cifras(P, '5', 200, ev(q(0), 0, 0.4), { nuevas: 1 }); P.push(formula(550, 320, R`5 = 5^1 \cdot 1`, 'b', ev(q(0), 0.4, 0.8), { tam: 28 })); return P; }
    if (paso === 1) {
      cifras(P, 'd75', 130, ev(q(1), 0, 0.4), { nuevas: 1 });
      P.push(formula(550, 250, R`N' = d \cdot 10^n + 5^n m = 5^n\,(d \cdot 2^n + m)`, 'i', ev(q(1), 0.3, 0.7), { tam: 26 }));
      P.push(formula(550, 340, R`5^{n+1} \mid N' \iff 5 \mid d \cdot 2^n + m`, 'c', ev(q(1), 0.6, 1), { tam: 26, color: ORO }));
      return P;
    }
    if (paso === 2) {
      const xs = filaX(5, 600, 150);
      P.push(texto(200, 110, 'd', { tam: 18, color: CIAN }));
      P.push(texto(200, 190, '4d + 3', { tam: 18, color: GRIS }));
      P.push(texto(200, 270, 'resto entre 5', { tam: 16, color: GRIS }));
      [1, 3, 5, 7, 9].forEach((d, i) => {
        const a = cascada(q(2), i, 5, 0, 0.7), v = 4 * d + 3, ok = v % 5 === 0;
        P.push(orbe(xs[i], 110, String(d), { r: 22, color: ok ? ORO : CIAN, alfa: a, tamLetra: 17 }));
        P.push(texto(xs[i], 190, String(v), { tam: 20, color: BLANCO, alfa: a, mono: true }));
        P.push(orbe(xs[i], 270, String(v % 5), { r: 18, color: ok ? ORO : GRIS, alfa: a, brillo: ok ? 14 : 0, tamLetra: 15 }));
      });
      cifras(P, '375', 380, ev(q(2), 0.75, 1), { nuevas: 1 });
      return P;
    }
    CADENA.forEach((s, i) => cifras(P, s, 70 + i * 82, cascada(q(3), i, 5, 0, 0.8), { x0: 520, nuevas: 1 }));
    CADENA.forEach((s, i) => P.push(texto(860, 70 + i * 82, `= 5^${i + 1} · ${Number(s) / 5 ** (i + 1)}`.replace(/\^(\d)/, (_, k) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k]), { tam: 17, color: GRIS, alfa: cascada(q(3), i, 5, 0.1, 0.9), ancla: 'l' })));
    return P;
  },
};

// ---------------------------------------------------------------- 3. el ascensor
const PISOS = [5, 4, 3, 2];
const edificio = (P, x, a, ocupacion, { vacio = -1, w = 360 } = {}) => PISOS.forEach((piso, i) => {
  const y = 70 + i * 82, mal = piso === vacio;
  P.push(caja(x - w / 2, y - 32, w, 64, { color: mal ? ROJO : GRIS, radio: 6, alfa: a, alfaRelleno: mal ? 0.12 : 0.04, brillo: 0 }));
  P.push(texto(x - w / 2 - 34, y, `${piso}.º`, { tam: 16, color: GRIS, alfa: a }));
  const gente = ocupacion[piso] ?? [];
  gente.forEach((p, j) => P.push(orbe(x - w / 2 + 34 + j * 42, y, String(p), { r: 16, color: VIOLETA, alfa: a, tamLetra: 13 })));
  if (mal) P.push(texto(x, y, 'nadie se baja aquí', { tam: 14, color: ROJO, alfa: a }));
});
export const visP3 = {
  id: 'e2627-vis3', W: 1100, H: 420,
  pasos: [
    { dur: 3800, texto: 'Un reparto posible: en el 2.º se bajan 1 y 5; en el 3.º, 2; en el 4.º, 3, 6 y 8; y en el 5.º, 4 y 7. Las personas son distintas: cambiar a 1 por 2 da otro reparto.' },
    { dur: 3800, texto: 'El ascensor va dejando pasajeros en cada piso, así que un reparto en el que en algún piso <span class="rj">no se baja nadie</span> no cuenta.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { edificio(P, 550, ev(q(0), 0, 0.5), { 2: [1, 5], 3: [2], 4: [3, 6, 8], 5: [4, 7] }); return P; }
    edificio(P, 550, ev(q(1), 0, 0.4), { 2: [1, 5, 2], 4: [3, 6, 8], 5: [4, 7] }, { vacio: 3 });
    return P;
  },
};
export const animP3 = {
  id: 'e2627-anim3', W: 1100, H: 440,
  pasos: [
    { dur: 3600, texto: 'Cada persona elige uno de los 4 pisos: un reparto es una función de las 8 personas en los 4 pisos. Hay $4^8$, y se quieren las que no dejan ningún piso vacío.' },
    { dur: 5200, texto: 'Inclusión-exclusión sobre los pisos vacíos: se restan los repartos con un piso vacío elegido ($\\binom41 3^8$), se suman los de dos ($\\binom42 2^8$) y se restan los de tres ($\\binom43 1^8$).' },
    { dur: 3600, texto: '$4^8 - 4 \\cdot 3^8 + 6 \\cdot 2^8 - 4 = 65536 - 26244 + 1536 - 4 = 40824$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      edificio(P, 380, ev(q(0), 0, 0.4), {}, { w: 300 });
      const eleccion = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 2, 6: 4, 7: 5, 8: 4 };
      [1, 2, 3, 4, 5, 6, 7, 8].forEach((p, i) => {
        const y = 50 + i * 44, yp = 70 + PISOS.indexOf(eleccion[p]) * 82;
        P.push(linea([802, y], [536, yp], { color: CIAN, ancho: 1.3, alfa: 0.55 * cascada(q(0), i, 8, 0.25, 0.85), hasta: cascada(q(0), i, 8, 0.25, 0.85) }));
        P.push(orbe(820, y, String(p), { r: 16, color: VIOLETA, alfa: cascada(q(0), i, 8, 0, 0.5), tamLetra: 13 }));
      });
      P.push(texto(980, 170, '4 opciones', { tam: 16, color: GRIS, alfa: ev(q(0), 0.6, 0.9) }));
      P.push(texto(980, 196, 'por persona', { tam: 16, color: GRIS, alfa: ev(q(0), 0.6, 0.9) }));
      P.push(formula(980, 250, R`4^8`, 't', ev(q(0), 0.7, 1), { tam: 30 }));
      return P;
    }
    if (paso === 1) {
      const t = [[R`4^8`, BLANCO], [R`-\binom41 3^8`, ROSA], [R`+\binom42 2^8`, CIAN], [R`-\binom43 1^8`, ROSA]];
      t.forEach(([f, c], i) => P.push(formula(filaX(4, 550, 230)[i], 120, f, `ie${i}`, cascada(q(1), i, 4, 0, 0.8), { tam: 28, color: c })));
      ['todos', 'un piso vacío', 'dos vacíos', 'tres vacíos'].forEach((s, i) => P.push(texto(filaX(4, 550, 230)[i], 190, s, { tam: 15, color: GRIS, alfa: cascada(q(1), i, 4, 0.1, 0.9) })));
      [0, 1, 2, 3].forEach((k, i) => {
        const x = filaX(4, 550, 230)[i];
        PISOS.forEach((piso, j) => P.push(caja(x - 40, 240 + j * 40, 80, 30, { color: j < k ? ROJO : GRIS, radio: 5, alfa: cascada(q(1), i, 4, 0.1, 0.9), alfaRelleno: j < k ? 0.15 : 0.04, brillo: 0 })));
      });
      return P;
    }
    P.push(formula(550, 160, R`65536 - 26244 + 1536 - 4`, 'n', ev(q(2), 0, 0.4), { tam: 30, color: BLANCO }));
    P.push(formula(550, 280, R`= 40824`, 'r', ev(q(2), 0.4, 0.8), { tam: 40 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. cadenas ternarias por su primer 2
const TERN = Array.from({ length: 27 }, (_, m) => [Math.floor(m / 9), Math.floor(m / 3) % 3, m % 3]);
const cadena = (P, s, x, y, a, { tenue = false, primero = -1 } = {}) => s.forEach((c, i) => {
  const xx = x + (i - 1) * 24, es = i === primero;
  P.push(texto(xx, y, String(c), { tam: 17, color: tenue ? GRIS : es ? ORO : c === 2 ? ROSA : BLANCO, alfa: a * (tenue ? 0.45 : 1), mono: true, peso: es ? 700 : 400 }));
});
export const animP4 = {
  id: 'e2627-anim4', W: 1100, H: 460,
  pasos: [
    { dur: 4000, texto: 'El lado derecho cuenta las cadenas de largo $n$ sobre {0, 1, 2} con <span class="o">algún 2</span>: hay $3^n$ en total y $2^n$ sin ningún 2. Con $n = 3$: $27 - 8 = 19$.' },
    { dur: 4600, texto: 'Clasifícalas por dónde está el <span class="o">primer 2</span>. Si está en el lugar $j + 1$, los $j$ anteriores son 0 o 1 ($2^j$ formas) y los $n - 1 - j$ siguientes son libres ($3^{n-1-j}$).' },
    { dur: 3800, texto: 'Los grupos no se solapan y juntos son todas: $\\sum_{j=0}^{n-1} 2^j\\, 3^{n-1-j} = 3^n - 2^n$. Con $n = 3$: $9 + 6 + 4 = 19$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      TERN.forEach((s, i) => { const sin = !s.includes(2); cadena(P, s, 130 + (i % 9) * 105, 100 + Math.floor(i / 9) * 70, cascada(q(0), i, 27, 0, 0.6), { tenue: sin }); });
      P.push(formula(550, 380, R`3^3 - 2^3 = 19`, 'c', ev(q(0), 0.6, 1), { tam: 30 }));
      return P;
    }
    const grupos = [0, 1, 2].map((j) => TERN.filter((s) => s.indexOf(2) === j));
    const cols = [170, 520, 860];
    grupos.forEach((g, j) => {
      const a = paso === 1 ? cascada(q(1), j, 3, 0, 0.8) : 1;
      P.push(texto(cols[j], 50, `primer 2 en el lugar ${j + 1}`, { tam: 15, color: ORO, alfa: a }));
      g.forEach((s, i) => cadena(P, s, cols[j] + (i % 3 - 1) * 100, 100 + Math.floor(i / 3) * 46, a, { primero: j }));
      const f = [R`2^0 \cdot 3^2 = 9`, R`2^1 \cdot 3^1 = 6`, R`2^2 \cdot 3^0 = 4`][j];
      P.push(formula(cols[j], 280, f, `g${j}`, paso === 1 ? ev(q(1), 0.5 + j * 0.12, 0.8 + j * 0.06) : 1, { tam: 22, color: CIAN }));
    });
    if (paso === 2) P.push(formula(550, 390, R`9 + 6 + 4 = 19 = 3^3 - 2^3`, 's', ev(q(2), 0.1, 0.5), { tam: 30 }));
    return P;
  },
};

// ---------------------------------------------------------------- 6. la máquina que se autorrechaza: la diagonal
const TABLA = [['A', 'R', '∞', 'A'], ['R', 'R', 'A', '∞'], ['∞', 'A', 'A', 'R'], ['A', '∞', 'R', 'R']];
const celda = (P, x, y, t, a, { color = GRIS, luz = false } = {}) => {
  P.push(caja(x - 30, y - 22, 60, 44, { color, radio: 7, alfa: a, alfaRelleno: luz ? 0.18 : 0.05, brillo: luz ? 10 : 0 }));
  P.push(texto(x, y, t, { tam: 19, color: luz ? color : BLANCO, alfa: a, mono: true }));
};
const X6 = (j) => 400 + j * 90, Y6 = (i) => 90 + i * 62;
export const animP6 = {
  id: 'e2627-anim6', W: 1100, H: 460,
  pasos: [
    { dur: 4400, texto: 'Supón que $AR$ es decidible: una máquina $D$ siempre para y acepta $\\langle M \\rangle$ justo cuando $M$ rechaza $\\langle M \\rangle$. En la tabla, $D$ conoce la <span class="o">diagonal</span>: si cada máquina rechaza (R) su propio código o no (A, o no para: ∞).' },
    { dur: 4600, texto: 'Con $D$ se construye $N$: ante $\\langle M \\rangle$ ejecuta $D$ y responde lo mismo. $N$ siempre para y su fila es <span class="c">A</span> donde la diagonal dice R, y <span class="rs">R</span> donde no.' },
    { dur: 4600, texto: '$N$ es una máquina más, así que tiene su fila y su casilla en la diagonal. Si $N$ rechaza $\\langle N \\rangle$, $D$ acepta y $N$ acepta. Si no lo rechaza, $D$ rechaza y $N$ rechaza. <span class="rj">Las dos opciones se contradicen.</span>' },
    { dur: 3400, texto: 'Así que no existe $D$: $AR$ no es decidible. (Sí es semidecidible: basta simular $M$ sobre $\\langle M \\rangle$ y aceptar si la rechaza.)' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const filas = paso >= 2 ? 5 : 4;
    for (let j = 0; j < filas; j++) P.push(texto(X6(j), 40, j === 4 ? '⟨N⟩' : `⟨M${j + 1}⟩`, { tam: 15, color: CIAN }));
    for (let i = 0; i < 4; i++) {
      P.push(texto(290, Y6(i), `M${i + 1}`, { tam: 16, color: VIOLETA }));
      for (let j = 0; j < filas; j++) {
        const t = j < 4 ? TABLA[i][j] : '…', diag = i === j;
        celda(P, X6(j), Y6(i), t, 1, { color: diag ? ORO : GRIS, luz: diag && paso >= 0 });
      }
    }
    if (paso >= 1) {
      const a = paso === 1 ? ev(q(1), 0.2, 0.7) : 1;
      P.push(texto(290, Y6(4) + 10, 'N', { tam: 18, color: ORO, alfa: a }));
      for (let j = 0; j < 4; j++) {
        const r = TABLA[j][j] === 'R' ? 'A' : 'R';
        celda(P, X6(j), Y6(4) + 10, r, paso === 1 ? ev(q(1), 0.3 + j * 0.1, 0.6 + j * 0.1) : 1, { color: r === 'A' ? CIAN : ROSA, luz: true });
      }
    }
    if (paso >= 2) {
      celda(P, X6(4), Y6(4) + 10, '?', paso === 2 ? ev(q(2), 0.2, 0.6) : 1, { color: ROJO, luz: true });
      P.push(linea([X6(0) - 40, Y6(0) - 30], [X6(4) + 40, Y6(4) + 40], { color: ORO, discontinua: true, alfa: 0.5 }));
    }
    if (paso === 3) P.push(texto(900, 400, 'no existe D', { tam: 22, color: ROJO, alfa: ev(q(3), 0.2, 0.6) }));
    return P;
  },
};
