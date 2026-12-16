// Ejercicios extra: animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. suma y diferencia de dos primos
const TERNAS = [[3, 5, 7], [9, 11, 13], [15, 17, 19], [27, 29, 31], [39, 41, 43]];
export const animP1 = {
  id: 'ejx-anim1', W: 1100, H: 460,
  pasos: [
    { dur: 4400, texto: 'Si $p$ es suma de dos primos y $p > 2$, $p$ es impar: un sumando es par, o sea 2. Así $p = q + 2$ y <span class="o">$p - 2$ es primo</span>.' },
    { dur: 4000, texto: 'Si $p = r - s$ con $r, s$ primos, $r > p$ es impar, así que $s$ es par: $s = 2$ y <span class="o">$p + 2$ es primo</span>.' },
    { dur: 5000, texto: 'Entonces $p - 2$, $p$, $p + 2$ son primos. Pero dejan restos distintos entre 3, así que uno es múltiplo de 3 y tiene que ser el 3 mismo: $p - 2 = 3$, $p = 5$. Y sí: $5 = 2 + 3 = 7 - 2$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      P.push(formula(550, 130, R`p = \text{impar} = \text{par} + \text{impar} = 2 + q`, 'a', ev(q(0), 0, 0.4), { tam: 30 }));
      P.push(formula(550, 280, R`q = p - 2`, 'b', ev(q(0), 0.5, 0.9), { tam: 32, color: CIAN }));
      return P;
    }
    if (paso === 1) {
      P.push(formula(550, 130, R`p = r - s,\quad r > p \text{ impar} \ \Rightarrow\ s = 2`, 'c', ev(q(1), 0, 0.4), { tam: 30 }));
      P.push(formula(550, 280, R`r = p + 2`, 'd', ev(q(1), 0.5, 0.9), { tam: 32, color: CIAN }));
      return P;
    }
    TERNAS.forEach((t, i) => {
      const y = 70 + i * 74, a = cascada(q(2), i, 5, 0, 0.8);
      t.forEach((v, j) => {
        const tres = v % 3 === 0;
        P.push(orbe(filaX(3, 480, 110)[j], y, String(v), { r: 26, color: tres ? (v === 3 ? ORO : ROJO) : VIOLETA, alfa: a, brillo: tres ? 14 : 0, tamLetra: 16 }));
      });
      P.push(texto(760, y, i === 0 ? 'el múltiplo de 3 es el 3: sirve' : 'un múltiplo de 3 que no es primo', { tam: 15, color: i === 0 ? ORO : GRIS, alfa: a, ancla: 'l' }));
    });
    P.push(texto(480, 22, 'p − 2      p      p + 2', { tam: 15, color: CIAN, alfa: ev(q(2), 0, 0.3) }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. 495 divide a 273x49y5
const CIF = ['2', '7', '3', 'x', '4', '9', 'y', '5'];
const cifrasN = (P, a, { signos = false, final = false } = {}) => CIF.forEach((c, i) => {
  const x = filaX(8, 550, 78)[i], inc = c === 'x' || c === 'y';
  const t = final ? { x: '7', y: '8' }[c] ?? c : c;
  P.push(caja(x - 28, 110 - 32, 56, 64, { color: inc ? ORO : VIOLETA, radio: 9, alfa: a, alfaRelleno: 0.12 }));
  P.push(texto(x, 110, t, { tam: 26, color: BLANCO, alfa: a, mono: true }));
  if (signos) { const s = (7 - i) % 2 === 0 ? '+' : '−'; P.push(texto(x, 168, s, { tam: 22, color: s === '+' ? CIAN : ROSA, alfa: a })); }
});
export const animP4 = {
  id: 'ejx-anim4', W: 1100, H: 440,
  pasos: [
    { dur: 4400, texto: '$495 = 5 \\cdot 9 \\cdot 11$. El 5 ya divide (acaba en 5). Para el 9, la suma de cifras: $30 + x + y$ tiene que ser múltiplo de 9, así que $x + y = 6$ o $15$.' },
    { dur: 4600, texto: 'Para el 11, la suma alternada desde la derecha: $5 - y + 9 - 4 + x - 3 + 7 - 2 = 12 + x - y$ tiene que ser múltiplo de 11. Con cifras, solo puede ser $x - y = -1$: $y = x + 1$.' },
    { dur: 3600, texto: 'Entonces $x + y = 2x + 1$ es impar: vale 15, y $x = 7$, $y = 8$. El número es $27\\,374\\,985 = 495 \\cdot 55\\,303$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      cifrasN(P, ev(q(0), 0, 0.4));
      P.push(formula(550, 260, R`2 + 7 + 3 + x + 4 + 9 + y + 5 = 30 + x + y \equiv 0 \pmod 9`, 's9', ev(q(0), 0.3, 0.7), { tam: 24 }));
      P.push(formula(550, 340, R`x + y \in \{6, 15\}`, 'r9', ev(q(0), 0.6, 1), { tam: 28, color: CIAN }));
      return P;
    }
    if (paso === 1) {
      cifrasN(P, 1, { signos: true });
      P.push(formula(550, 270, R`12 + x - y \equiv 0 \pmod{11}`, 's11', ev(q(1), 0.3, 0.7), { tam: 26 }));
      P.push(formula(550, 350, R`y = x + 1`, 'r11', ev(q(1), 0.6, 1), { tam: 28, color: CIAN }));
      return P;
    }
    cifrasN(P, 1, { final: true });
    P.push(formula(550, 270, R`2x + 1 = 15 \ \Rightarrow\ x = 7,\ y = 8`, 'fin', ev(q(2), 0, 0.4), { tam: 28 }));
    P.push(formula(550, 350, R`27\,374\,985 = 495 \cdot 55\,303`, 'comp', ev(q(2), 0.4, 0.8), { tam: 26, color: BLANCO }));
    return P;
  },
};
