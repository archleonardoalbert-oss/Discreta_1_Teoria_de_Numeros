// Prueba Final 2025 · modelo B: animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, orbe, texto, trazo, arco } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 3. repartir los exponentes de 2004 en tres casillas
const CAS = filaX(3, 550, 280);
const casillas = (P, a, rot = ['a + 1', 'b + 1', 'c + 1']) => CAS.forEach((x, i) => {
  P.push(caja(x - 110, 170, 220, 150, { color: CIAN, radio: 12, alfa: a, alfaRelleno: 0.05, brillo: 0 }));
  P.push(texto(x, 345, rot[i], { tam: 17, color: CIAN, alfa: a }));
});
// un reparto concreto: 2·167 | 3 | 2  →  (334, 3, 2)
const FICHAS = [['2', ORO, 0], ['2', ORO, 2], ['3', VIOLETA, 1], ['167', ROSA, 0]];
export const animP3 = {
  id: 'f25b-anim3', W: 1100, H: 440,
  pasos: [
    { dur: 4400, texto: '$2004^{2004} = 2^{4008} \\cdot 3^{2004} \\cdot 167^{2004}$. Sus divisores son $2^a 3^b 167^c$, y tienen $(a+1)(b+1)(c+1)$ divisores. Se quiere que ese producto sea $2004 = 2^2 \\cdot 3 \\cdot 167$.' },
    { dur: 4800, texto: 'Así que hay que repartir los factores primos de 2004 en tres casillas ordenadas. Los dos 2 se reparten de $\\binom42 = 6$ formas (estrellas y barras), el 3 de 3 formas y el 167 de 3. Por ejemplo, $334 \\cdot 3 \\cdot 2$.' },
    { dur: 3800, texto: 'Cada casilla vale como mucho 2004, así que los exponentes nunca se pasan de los de $2004^{2004}$. Total: $6 \\cdot 3 \\cdot 3 = 54$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      P.push(formula(550, 110, R`2004^{2004} = 2^{4008} \cdot 3^{2004} \cdot 167^{2004}`, 'f', ev(q(0), 0, 0.4), { tam: 28 }));
      P.push(formula(550, 230, R`d = 2^a\, 3^b\, 167^c \ \Rightarrow\ \tau(d) = (a+1)(b+1)(c+1)`, 'd', ev(q(0), 0.3, 0.7), { tam: 26, color: BLANCO }));
      P.push(formula(550, 340, R`(a+1)(b+1)(c+1) = 2004 = 2^2 \cdot 3 \cdot 167`, 'e', ev(q(0), 0.6, 1), { tam: 26 }));
      return P;
    }
    casillas(P, 1);
    const cuenta = [0, 0, 0];
    FICHAS.forEach(([t, c, k], i) => {
      const a = paso === 1 ? cascada(q(1), i, 4, 0, 0.7) : 1, n = cuenta[k]++;
      P.push(orbe(CAS[k] - 50 + n * 100, 245, t, { r: t === '167' ? 30 : 24, color: c, alfa: a, tamLetra: t === '167' ? 15 : 18 }));
    });
    if (paso === 1) {
      P.push(texto(550, 80, '334 · 3 · 2 = 2004', { tam: 20, color: BLANCO, alfa: ev(q(1), 0.7, 1) }));
      return P;
    }
    P.push(formula(550, 90, R`\binom{4}{2} \cdot 3 \cdot 3 = 6 \cdot 3 \cdot 3 = 54`, 'r', ev(q(2), 0, 0.4), { tam: 32 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. palabras especiales: cada letra tiene dos sucesoras
const NOD = { a: [330, 260], b: [550, 110], c: [770, 260] };
const flecha = (P, de, a, color, alf, curva = 0.25) => {
  if (de === a) { const [x, y] = NOD[de]; P.push(circulo(x, y + 52, 22, { color, ancho: 2, alfa: alf })); return; }
  const pts = arco(NOD[de], NOD[a], curva);
  P.push(trazo(pts, { color, ancho: 2.2, alfa: alf }));
  const [x1, y1] = pts[pts.length - 6], [x2, y2] = pts[pts.length - 3], ang = Math.atan2(y2 - y1, x2 - x1);
  P.push(linea([x2, y2], [x2 - 12 * Math.cos(ang - 0.4), y2 - 12 * Math.sin(ang - 0.4)], { color, ancho: 2.2, alfa: alf }));
  P.push(linea([x2, y2], [x2 - 12 * Math.cos(ang + 0.4), y2 - 12 * Math.sin(ang + 0.4)], { color, ancho: 2.2, alfa: alf }));
};
const recorte = (de, a) => { const [x1, y1] = NOD[de], [x2, y2] = NOD[a], d = Math.hypot(x2 - x1, y2 - y1), k = 34 / d; return [[x1 + (x2 - x1) * k, y1 + (y2 - y1) * k], [x2 - (x2 - x1) * k, y2 - (y2 - y1) * k]]; };
const flechaR = (P, de, a, color, alf) => {
  if (de === a) return flecha(P, de, a, color, alf);
  const [p, q2] = recorte(de, a), pts = arco(p, q2, 0.25);
  P.push(trazo(pts, { color, ancho: 2.2, alfa: alf }));
  const [x1, y1] = pts[pts.length - 4], [x2, y2] = pts[pts.length - 1], ang = Math.atan2(y2 - y1, x2 - x1);
  for (const s of [-0.45, 0.45]) P.push(linea([x2, y2], [x2 - 13 * Math.cos(ang + s), y2 - 13 * Math.sin(ang + s)], { color, ancho: 2.2, alfa: alf }));
};
const SUC = { a: ['a', 'c'], b: ['b', 'a'], c: ['c', 'b'] };
const PROH = { a: 'b', b: 'c', c: 'a' };
export const animP4 = {
  id: 'f25b-anim4', W: 1100, H: 460,
  pasos: [
    { dur: 4600, texto: '«Después de una a no puede haber una b» se entiende <span class="o">justo después</span>: es la lectura del problema original. Así, cada letra prohíbe una sola sucesora: a no va seguida de b, b no de c y c no de a.' },
    { dur: 4600, texto: 'La primera letra tiene 3 opciones. Cada letra siguiente tiene exactamente <span class="c">2</span>: repetir la anterior o pasar a la que la anterior no prohíbe. Por ejemplo, <code>accbbab</code>.' },
    { dur: 3600, texto: 'Con 7 letras: $3 \\cdot 2^6 = 192$ palabras especiales.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const a0 = paso === 0 ? ev(q(0), 0, 0.4) : 1;
    for (const [l, [x, y]] of Object.entries(NOD)) P.push(orbe(x, y, l, { r: 30, color: VIOLETA, alfa: a0, tamLetra: 22 }));
    if (paso === 0) { for (const [l, p] of Object.entries(PROH)) flechaR(P, l, p, ROJO, ev(q(0), 0.4, 0.8) * 0.8); P.push(texto(550, 410, 'prohibido: ab, bc, ca', { tam: 17, color: ROJO, alfa: ev(q(0), 0.6, 1) })); return P; }
    for (const [l, ss] of Object.entries(SUC)) for (const s of ss) flechaR(P, l, s, CIAN, (paso === 1 ? ev(q(1), 0, 0.4) : 1) * 0.85);
    if (paso === 1) {
      const w = 'accbbab';
      [...w].forEach((c, i) => P.push(texto(filaX(7, 550, 46)[i], 410, c, { tam: 24, color: ORO, mono: true, alfa: cascada(q(1), i, 7, 0.3, 1) })));
      return P;
    }
    P.push(formula(550, 410, R`3 \cdot 2^6 = 192`, 'r', ev(q(2), 0, 0.4), { tam: 32 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. una distancia que se repite infinitas veces
const K = 3, COL = [CIAN, ROSA, ORO];
const S5 = [0, 1, 0, 2, 2, 1, 0, 1, 1, 0, 2, 0, 1, 2, 1, 0, 2, 2, 0, 1];
const X5 = (i) => 90 + i * 48;
const reps = Array.from({ length: S5.length / (K + 1) }, (_, b) => {
  const blo = S5.slice(b * (K + 1), (b + 1) * (K + 1));
  for (let t = 1; t <= K; t++) for (let i = 0; i + t < blo.length; i++) if (blo[i] === blo[i + t]) return { i: b * (K + 1) + i, t };
  return null;
});
const MEJOR = [1, 2, 3].reduce((m, t) => (reps.filter((x) => x && x.t === t).length > reps.filter((x) => x && x.t === m).length ? t : m), 1);
export const animP5 = {
  id: 'f25b-anim5', W: 1100, H: 460,
  pasos: [
    { dur: 4600, texto: 'Corta la cadena en bloques de $k + 1$ posiciones seguidas. Con $k = 3$ símbolos, en cada bloque de 4 hay dos posiciones con el mismo símbolo, a distancia entre 1 y $k$ (palomar).' },
    { dur: 4400, texto: 'Hay infinitos bloques y solo $k$ distancias posibles. Por el palomar otra vez, alguna distancia $t$ sale en infinitos bloques.' },
    { dur: 3800, texto: 'Cada uno de esos bloques da un $n$ distinto con $S_n = S_{n+t}$ (los bloques no se solapan): hay infinitos.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    S5.forEach((c, i) => P.push(caja(X5(i) - 20, 160 - 20, 40, 40, { color: COL[c], radio: 6, alfa: cascada(paso === 0 ? q(0) : 1, i, S5.length, 0, 0.4), alfaRelleno: 0.25, brillo: 0 })));
    for (let b = 0; b <= S5.length / (K + 1); b++) P.push(linea([X5(b * (K + 1)) - 24, 120], [X5(b * (K + 1)) - 24, 200], { color: GRIS, alfa: (paso === 0 ? ev(q(0), 0.3, 0.6) : 1) * 0.8 }));
    P.push(texto(X5(S5.length - 1) + 44, 160, '…', { tam: 24, color: GRIS, alfa: paso === 0 ? ev(q(0), 0.3, 0.6) : 1 }));
    reps.forEach((r, b) => {
      if (!r) return;
      const a = paso === 0 ? cascada(q(0), b, reps.length, 0.45, 1) : 1;
      const dest = paso === 2 && r.t !== MEJOR ? 0.25 : 1;
      P.push(trazo(arco([X5(r.i), 136], [X5(r.i + r.t), 136], -0.6), { color: BLANCO, ancho: 2, alfa: a * dest }));
      P.push(texto((X5(r.i) + X5(r.i + r.t)) / 2, 96 - r.t * 4, `t = ${r.t}`, { tam: 13, color: BLANCO, alfa: a * dest }));
    });
    if (paso >= 1) {
      const cuenta = [1, 2, 3].map((t) => reps.filter((r) => r && r.t === t).length);
      [1, 2, 3].forEach((t, i) => {
        const a = paso === 1 ? cascada(q(1), i, 3, 0, 0.7) : 1, x = filaX(3, 550, 200)[i], gana = t === MEJOR;
        P.push(caja(x - 70, 270, 140, 110, { color: gana && paso === 2 ? ORO : GRIS, radio: 10, alfa: a, alfaRelleno: 0.05, brillo: gana && paso === 2 ? 12 : 0 }));
        P.push(texto(x, 300, `t = ${t}`, { tam: 17, color: BLANCO, alfa: a }));
        P.push(texto(x, 345, '●'.repeat(cuenta[i]) + (gana ? ' …' : ''), { tam: 18, color: gana ? ORO : GRIS, alfa: a }));
      });
    }
    if (paso === 2) P.push(texto(550, 420, `infinitos n con Sₙ = Sₙ₊${'₀₁₂₃'[MEJOR]}`, { tam: 18, color: ORO, alfa: ev(q(2), 0.3, 0.7) }));
    return P;
  },
};
