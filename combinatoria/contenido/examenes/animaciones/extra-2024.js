// Extraordinario 2024: las visualizaciones (para entender qué se pide) y las animaciones de las soluciones.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. 22!·6! + 1 no es primo
export const anim1 = {
  id: 'e24-anim1', W: 1100, H: 480,
  pasos: [
    { dur: 3600, texto: 'Para que no sea primo basta un divisor. Hay un candidato natural: $22 + 6 = 28$, y $28 + 1 = 29$ es primo. Por Wilson, $28! \\equiv -1 \\pmod{29}$.' },
    { dur: 3200, texto: '$28!$ es $22!$ por los seis últimos factores: $23 \\cdot 24 \\cdot 25 \\cdot 26 \\cdot 27 \\cdot 28$.' },
    { dur: 3600, texto: 'En el reloj de 29, cada uno de esos seis está a la misma distancia de 29 que $6, 5, \\ldots, 1$: $23 \\equiv -6$, …, $28 \\equiv -1$.' },
    { dur: 3400, texto: 'Su producto es $(-6)(-5)\\cdots(-1) = 6!$: seis signos menos, un número par.' },
    { dur: 3600, texto: 'Así $22! \\cdot 6! \\equiv 28! \\equiv -1$: <span class="o">29 divide a $22! \\cdot 6! + 1$</span>, que es mucho mayor que 29. No es primo.' },
  ],
  primitivas({ q, paso }) {
    const P = [], X = (k) => 80 + (k - 1) * 34.5;
    for (let k = 1; k <= 28; k++) {
      const cola = k >= 23, a = paso === 0 ? cascada(q(0), k - 1, 28, 0, 0.7) : 1;
      const color = paso >= 1 && cola ? ROSA : paso >= 1 ? CIAN : BLANCO;
      P.push(orbe(X(k), 150, String(k), { r: 14, color, alfa: a * (paso >= 3 && !cola ? 0.45 : 1), tamLetra: 11 }));
      if (paso >= 2 && cola) {
        const al = paso === 2 ? cascada(q(2), k - 23, 6, 0.1, 0.9) : 1;
        P.push(orbe(X(k), 230, String(k - 29), { r: 14, color: VIOLETA, alfa: al, tamLetra: 11 }));
        P.push(linea([X(k), 166], [X(k), 214], { color: VIOLETA, ancho: 1.5, alfa: al * 0.7 }));
      }
    }
    if (paso === 0) P.push(formula(550, 300, R`28! \equiv -1 \pmod{29}`, 'wil', ev(q(0), 0.6, 1), { tam: 28 }));
    if (paso >= 1) {
      P.push(caja(X(1) - 18, 126, X(22) - X(1) + 36, 48, { color: CIAN, radio: 10, alfa: paso === 1 ? ev(q(1), 0, 0.4) : 0.6, alfaRelleno: 0.03 }));
      P.push(caja(X(23) - 18, 126, X(28) - X(23) + 36, 48, { color: ROSA, radio: 10, alfa: paso === 1 ? ev(q(1), 0.2, 0.6) : 0.8, alfaRelleno: 0.05 }));
      P.push(texto((X(1) + X(22)) / 2, 100, '22!', { tam: 18, color: CIAN }));
      P.push(texto((X(23) + X(28)) / 2, 100, '23 · … · 28', { tam: 16, color: ROSA }));
    }
    if (paso === 3) P.push(formula(550, 330, R`23 \cdot 24 \cdots 28 \equiv (-6)(-5)\cdots(-1) = 6! \pmod{29}`, 'seis', ev(q(3), 0.2, 0.6), { tam: 26 }));
    if (paso === 4) {
      P.push(formula(550, 320, R`22! \cdot 6! \equiv 28! \equiv -1 \pmod{29}`, 'fin', ev(q(4), 0, 0.4), { tam: 26 }));
      P.push(formula(550, 400, R`29 \mid 22! \cdot 6! + 1`, 'div', ev(q(4), 0.4, 0.8), { tam: 30, color: ORO }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 2. sumas de cubos módulo 9
const reloj9 = (P, cx, cy, r, marcados, a, { rojos = [] } = {}) => {
  P.push(circulo(cx, cy, r, { color: GRIS, ancho: 1.4, alfa: a }));
  for (let i = 0; i < 9; i++) {
    const t = (2 * Math.PI * i) / 9, x = cx + Math.sin(t) * r, y = cy - Math.cos(t) * r;
    const on = marcados.includes(i), mal = rojos.includes(i);
    P.push(orbe(x, y, String(i), { r: 17, color: mal ? ROJO : on ? ORO : GRIS, alfa: a * (on || mal ? 1 : 0.5), brillo: on || mal ? 12 : 0, tamLetra: 13 }));
  }
};
export const anim2 = {
  id: 'e24-anim2', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: 'Los cubos dejan pocos restos al dividir entre 9. Para $x = 0, 1, \\ldots, 8$: $x^3 \\bmod 9$ es 0, 1, 8, 0, 1, 8, 0, 1, 8.' },
    { dur: 3000, texto: 'Un cubo cualquiera es congruente con 0, 1 u $8 \\equiv -1$ módulo 9.' },
    { dur: 3600, texto: 'Con $t \\le 3$ cubos, la suma deja resto entre $-3$ y $3$: es decir, 0, 1, 2, 3, 6, 7 u 8. Nunca <span class="rj">4 ni 5</span>.' },
    { dur: 3600, texto: '$2002 = 9 \\cdot 222 + 4$, así que $2002 \\equiv 4$. Además $4^3 = 64 \\equiv 1$ y $2002 = 3 \\cdot 667 + 1$: $2002^{2002} \\equiv 4^{2002} \\equiv 4$.' },
    { dur: 3000, texto: 'El lado derecho deja resto 4, que ninguna suma de 3 o menos cubos alcanza: no hay solución con $t < 4$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      for (let x = 0; x < 9; x++) {
        const a = cascada(q(0), x, 9, 0, 0.9), xx = filaX(9, 550, 105)[x];
        P.push(texto(xx, 110, `${x}³ = ${x ** 3}`, { tam: 15, color: BLANCO, alfa: a }));
        P.push(orbe(xx, 180, String(x ** 3 % 9), { r: 20, color: ORO, alfa: a, tamLetra: 15 }));
      }
      P.push(texto(550, 260, 'resto al dividir entre 9', { tam: 15, color: GRIS, alfa: ev(q(0), 0.6, 1) }));
      return P;
    }
    if (paso === 1) { reloj9(P, 550, 250, 150, [0, 1, 8], ev(q(1), 0, 0.5)); return P; }
    if (paso === 2) {
      reloj9(P, 550, 250, 150, [0, 1, 2, 3, 6, 7, 8], 1, { rojos: [4, 5] });
      P.push(formula(550, 250, R`\{-3, \ldots, 3\}`, 'rango', ev(q(2), 0.3, 0.7), { tam: 24 }));
      return P;
    }
    P.push(formula(550, 120, R`2002 \equiv 4,\quad 4^3 \equiv 1 \pmod 9`, 'mod', paso === 3 ? ev(q(3), 0, 0.4) : 1, { tam: 26 }));
    P.push(formula(550, 210, R`2002^{2002} \equiv 4^{3 \cdot 667 + 1} \equiv 4 \pmod 9`, 'pot', paso === 3 ? ev(q(3), 0.4, 0.8) : 1, { tam: 26, color: CIAN }));
    if (paso === 4) {
      P.push(formula(550, 320, R`x_1^3 + \cdots + x_t^3 \in \{0, \pm 1, \pm 2, \pm 3\} \pmod 9`, 'suma', ev(q(4), 0, 0.4), { tam: 24 }));
      P.push(texto(550, 410, '4 no está: imposible con t < 4', { tam: 22, color: ROJO, alfa: ev(q(4), 0.4, 0.8), brillo: 8 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 3. 3 × 2n con dominós
// Un embaldosado es una lista de fichas [fila, columna, alto, ancho].
const T1 = [[0, 0, 1, 2], [1, 0, 1, 2], [2, 0, 1, 2]];
const T2 = [[0, 0, 2, 1], [0, 1, 2, 1], [2, 0, 1, 2]];
const T3 = [[0, 0, 1, 2], [1, 0, 2, 1], [1, 1, 2, 1]];
const ESC_A = [[0, 0, 2, 1], [2, 0, 1, 2], [0, 1, 1, 2], [1, 1, 1, 2], [2, 2, 1, 2], [0, 3, 2, 1]];
const ESC_B = ESC_A.map(([f, c, h, w]) => [3 - f - h, c, h, w]);
const mover = (t, dc) => t.map(([f, c, h, w]) => [f, c + dc, h, w]);
function domino(P, fichas, x0, y0, u, ancho, a, { color = (k) => (k[2] === 2 ? VIOLETA : CIAN), marco = true } = {}) {
  if (marco) P.push(caja(x0, y0, ancho * u, 3 * u, { color: GRIS, radio: 4, alfa: a * 0.5, alfaRelleno: 0.02 }));
  for (const k of fichas) { const [f, c, h, w] = k; P.push(caja(x0 + c * u + 2.5, y0 + f * u + 2.5, w * u - 5, h * u - 5, { color: color(k), radio: 4, alfa: a, alfaRelleno: 0.3 })); }
}
export const vis3 = {
  id: 'e24-vis3', W: 1100, H: 420,
  pasos: [
    { dur: 3000, texto: 'Un tablero de $3 \\times 2n$ y fichas de dominó ($2 \\times 1$, de pie o tumbadas). Con $n = 1$, un tablero de $3 \\times 2$, hay estas 3 formas.' },
    { dur: 3000, texto: 'Con $n = 2$ ($3 \\times 4$) hay muchas más; aquí, dos de ellas. Se pide cuántas hay para un $n$ cualquiera.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { [T1, T2, T3].forEach((t, i) => domino(P, t, 260 + i * 220, 120, 60, 2, cascada(q(0), i, 3, 0, 0.8))); return P; }
    domino(P, [...T2, ...mover(T3, 2)], 220, 120, 60, 4, ev(q(1), 0, 0.5));
    domino(P, ESC_A, 620, 120, 60, 4, ev(q(1), 0.3, 0.8));
    return P;
  },
};

export const anim3 = {
  id: 'e24-anim3', W: 1100, H: 520,
  pasos: [
    { dur: 3600, texto: 'Mira las rayas verticales que cortan el tablero sin partir ninguna ficha: las <span class="o">fallas</span>. Este embaldosado de $3 \\times 6$ tiene una falla tras la columna 2.' },
    { dur: 4200, texto: 'Lo que queda antes de la primera falla es un <b>bloque indivisible</b>. De anchura 2 hay 3; de anchura 4, 6, 8… hay exactamente 2: estas «escaleras» de fichas tumbadas y su reflejo.' },
    { dur: 4000, texto: 'Contando por la anchura del primer bloque (2, 4, …, 2n): $a_n = 3a_{n-1} + 2a_{n-2} + 2a_{n-3} + \\cdots + 2a_0$, con $a_0 = 1$.' },
    { dur: 4000, texto: 'La misma igualdad para $n - 1$ da $a_{n-1} = 3a_{n-2} + 2a_{n-3} + \\cdots + 2a_0$. Restando las dos: $a_n - a_{n-1} = 3a_{n-1} - a_{n-2}$.' },
    { dur: 3400, texto: '$a_n = 4a_{n-1} - a_{n-2}$, con $a_0 = 1$, $a_1 = 3$: 11, 41, 153, 571, …' },
  ],
  primitivas({ q, paso }) {
    const P = [], u = 52;
    if (paso === 0) {
      domino(P, [...T2, ...mover(ESC_A, 2)], 394, 110, u, 6, ev(q(0), 0, 0.4));
      P.push(linea([394 + 2 * u, 90], [394 + 2 * u, 110 + 3 * u + 20], { color: ORO, ancho: 3, alfa: ev(q(0), 0.4, 0.8), brillo: 14 }));
      P.push(texto(394 + 2 * u, 70, 'falla', { tam: 16, color: ORO, alfa: ev(q(0), 0.5, 0.9) }));
      return P;
    }
    if (paso === 1) {
      [T1, T2, T3].forEach((t, i) => domino(P, t, 140 + i * 140, 90, 44, 2, cascada(q(1), i, 3, 0, 0.4)));
      P.push(texto(290, 260, 'anchura 2: 3 bloques', { tam: 17, color: CIAN, alfa: ev(q(1), 0.2, 0.5) }));
      [ESC_A, ESC_B].forEach((t, i) => domino(P, t, 620 + i * 220, 90, 44, 4, cascada(q(1), i, 2, 0.4, 0.8), { color: () => ORO }));
      P.push(texto(800, 260, 'anchura 4, 6, …: 2 bloques', { tam: 17, color: ORO, alfa: ev(q(1), 0.6, 0.9) }));
      domino(P, [[0, 0, 2, 1], [2, 0, 1, 2], [0, 1, 1, 2], [1, 1, 1, 2], [2, 2, 1, 2], [0, 3, 1, 2], [1, 3, 1, 2], [2, 4, 1, 2], [0, 5, 2, 1]], 420, 330, 40, 6, ev(q(1), 0.7, 1), { color: () => ORO });
      P.push(texto(550, 470, 'la escalera se alarga de 2 en 2', { tam: 15, color: GRIS, alfa: ev(q(1), 0.8, 1) }));
      return P;
    }
    P.push(formula(550, 130, R`a_n = \underbrace{3a_{n-1}}_{\text{anchura } 2} + \underbrace{2a_{n-2}}_{4} + \underbrace{2a_{n-3}}_{6} + \cdots + \underbrace{2a_0}_{2n}`, 'rec1', paso === 2 ? ev(q(2), 0, 0.5) : 1, { tam: 26 }));
    if (paso >= 3) P.push(formula(550, 250, R`a_{n-1} = 3a_{n-2} + 2a_{n-3} + \cdots + 2a_0`, 'rec2', paso === 3 ? ev(q(3), 0, 0.4) : 1, { tam: 24, color: CIAN }));
    if (paso === 3) P.push(formula(550, 350, R`a_n - a_{n-1} = 3a_{n-1} - a_{n-2}`, 'resta', ev(q(3), 0.5, 0.9), { tam: 26 }));
    if (paso === 4) {
      P.push(formula(550, 350, R`a_n = 4a_{n-1} - a_{n-2}`, 'fin', ev(q(4), 0, 0.4), { tam: 32, color: ORO }));
      [1, 3, 11, 41, 153, 571].forEach((v, i) => P.push(orbe(filaX(6, 550, 120)[i], 450, String(v), { r: 28, color: i < 2 ? CIAN : ORO, alfa: cascada(q(4), i, 6, 0.3, 1), tamLetra: 15 })));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 4. 10 puntos en un cuadrado de 3 × 3
const PUNTOS = [[0.3, 0.4], [1.6, 0.25], [2.5, 0.7], [0.7, 1.3], [1.2, 1.8], [2.2, 1.5], [0.4, 2.6], [1.5, 2.3], [2.7, 2.8], [1.45, 2.75]];
const cuadro = (P, x0, y0, L, a, { rejilla = 0, puntos = 1, resalta = false } = {}) => {
  P.push(caja(x0, y0, 3 * L, 3 * L, { color: BLANCO, radio: 2, alfa: a * 0.8, alfaRelleno: 0.02 }));
  for (let k = 1; k < 3; k++) {
    P.push(linea([x0 + k * L, y0], [x0 + k * L, y0 + 3 * L], { color: CIAN, ancho: 1.5, alfa: rejilla * 0.8 }));
    P.push(linea([x0, y0 + k * L], [x0 + 3 * L, y0 + k * L], { color: CIAN, ancho: 1.5, alfa: rejilla * 0.8 }));
  }
  PUNTOS.forEach(([px, py], i) => {
    const par = i === 7 || i === 9;
    P.push(luz(x0 + px * L, y0 + py * L, { r: resalta && par ? 9 : 6, color: resalta && par ? ORO : VIOLETA, alfa: Math.min(1, puntos * 10 - i), brillo: resalta && par ? 16 : 6 }));
  });
};
export const vis4 = {
  id: 'e24-vis4', W: 1100, H: 440,
  pasos: [
    { dur: 3000, texto: 'Un cuadrado de $3 \\times 3$ y 10 puntos dentro, colocados como se quiera.' },
    { dur: 2800, texto: 'Hay que demostrar que siempre hay dos a distancia $\\le \\sqrt 2 \\approx 1{,}41$, la diagonal de un cuadrado de lado 1.' },
  ],
  primitivas({ q, paso }) {
    const P = [], L = 110;
    cuadro(P, 385, 40, L, ev(q(0), 0, 0.3), { puntos: paso === 0 ? ev(q(0), 0.2, 1) : 1 });
    if (paso === 1) { P.push(caja(830, 260, 80, 80, { color: GRIS, radio: 2, alfa: ev(q(1), 0.2, 0.5) })); P.push(linea([830, 340], [910, 260], { color: ORO, ancho: 2.5, alfa: ev(q(1), 0.4, 0.8), brillo: 10 })); P.push(texto(870, 370, 'lado 1: diagonal √2', { tam: 15, color: ORO, alfa: ev(q(1), 0.5, 0.9) })); }
    return P;
  },
};
export const anim4 = {
  id: 'e24-anim4', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'Se parte el cuadrado en 9 cuadraditos de lado 1: son las casillas.' },
    { dur: 3200, texto: 'Los 10 puntos son las palomas: $10 > 9$, así que alguna casilla tiene al menos 2.' },
    { dur: 3400, texto: 'Dos puntos de un mismo cuadradito de lado 1 distan como mucho su diagonal, <span class="o">$\\sqrt{1^2 + 1^2} = \\sqrt 2$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], L = 110, x0 = 385, y0 = 40;
    cuadro(P, x0, y0, L, 1, { rejilla: paso === 0 ? ev(q(0), 0.1, 0.7) : 1, resalta: paso >= 1 });
    if (paso >= 1) P.push(caja(x0 + L + 4, y0 + 2 * L + 4, L - 8, L - 8, { color: ORO, radio: 4, alfa: paso === 1 ? ev(q(1), 0.4, 0.8) : 1, alfaRelleno: 0.08, brillo: 10 }));
    if (paso === 2) {
      P.push(linea([x0 + L, y0 + 3 * L], [x0 + 2 * L, y0 + 2 * L], { color: ORO, ancho: 2.5, alfa: ev(q(2), 0.2, 0.6), brillo: 12 }));
      P.push(formula(900, 220, R`d \le \sqrt{1^2 + 1^2} = \sqrt 2`, 'diag', ev(q(2), 0.5, 0.9), { tam: 24 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 5. permutaciones especiales
const fila = (P, p, y, a, { marcas = null, x0 = 550, d = 80 } = {}) => p.forEach((v, i) => {
  const x = filaX(p.length, x0, d)[i], m = marcas?.[i];
  P.push(orbe(x, y, String(v), { r: 26, color: m === false ? ROJO : m === true ? CIAN : VIOLETA, alfa: a, tamLetra: 17 }));
});
export const vis5 = {
  id: 'e24-vis5', W: 1100, H: 440,
  pasos: [
    { dur: 3600, texto: 'Con $n = 4$, la permutación 4 1 3 2 es especial: cada número, salvo el último, tiene más a la derecha un número que se lleva 1 con él (4 → 3, 1 → 2, 3 → 2).' },
    { dur: 3400, texto: 'La permutación 1 3 2 4 <span class="rj">no</span> lo es: a la derecha del 2 solo está el 4.' },
    { dur: 2400, texto: 'Se pide cuántas permutaciones especiales tiene $\\{1, 2, \\ldots, n\\}$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    fila(P, [4, 1, 3, 2], 120, ev(q(0), 0, 0.4), { marcas: [true, true, true, null] });
    if (paso >= 1) fila(P, [1, 3, 2, 4], 260, paso === 1 ? ev(q(1), 0, 0.4) : 1, { marcas: [true, true, false, null] });
    if (paso === 2) P.push(texto(550, 380, '¿cuántas especiales con n números?', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};
export const anim5 = {
  id: 'e24-anim5', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: 'Lee la permutación <b>de derecha a izquierda</b>: 4 1 3 2 se lee 2, 3, 1, 4.' },
    { dur: 3800, texto: 'La condición, leída así: cada número nuevo se lleva 1 con alguno <em>ya visto</em>.' },
    { dur: 4200, texto: 'Entonces los valores vistos forman siempre un tramo sin huecos, que crece por la izquierda (I) o por la derecha (D): {2} → {2, 3} → {1, 2, 3} → {1, …, 4}.' },
    { dur: 4000, texto: 'Basta saber la palabra de los $n - 1$ crecimientos (aquí D I D): el primer número es 1 más la cantidad de I, y lo demás queda fijado.' },
    { dur: 3400, texto: 'Cada palabra de I y D da una permutación especial, y al revés. Hay <span class="o">$2^{n-1}$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], lec = [2, 3, 1, 4], X = (v) => 340 + (v - 1) * 140;
    fila(P, paso === 0 ? [4, 1, 3, 2] : lec, 80, 1);
    if (paso === 0) P.push(texto(550, 150, '← leer al revés', { tam: 17, color: CIAN, alfa: ev(q(0), 0.3, 0.7) }));
    if (paso >= 2) {
      for (let v = 1; v <= 4; v++) P.push(texto(X(v), 200, String(v), { tam: 16, color: GRIS }));
      P.push(linea([X(1) - 40, 220], [X(4) + 40, 220], { color: GRIS, ancho: 1.2 }));
      const tramos = [[2, 2], [2, 3], [1, 3], [1, 4]], k = paso === 2 ? Math.min(3, Math.floor(ev(q(2), 0, 1) * 4)) : 3;
      for (let i = 0; i <= k; i++) {
        const [a, b] = tramos[i], y = 250 + i * 34;
        P.push(caja(X(a) - 22, y, X(b) - X(a) + 44, 22, { color: ORO, radio: 11, alfa: 0.7, alfaRelleno: 0.15 }));
        if (paso >= 3 && i > 0) P.push(texto(X(4) + 90, y + 11, ['', 'D', 'I', 'D'][i], { tam: 18, color: ['', CIAN, ROSA, CIAN][i], mono: true }));
      }
    }
    if (paso === 1) P.push(texto(550, 220, '3 es vecino de 2 · 1 es vecino de 2 · 4 es vecino de 3', { tam: 17, color: CIAN, alfa: ev(q(1), 0.3, 0.8) }));
    if (paso === 3) P.push(texto(550, 430, 'empieza en 1 + (número de I) = 1 + 1 = 2', { tam: 17, color: GRIS, alfa: ev(q(3), 0.4, 0.8) }));
    if (paso === 4) P.push(formula(550, 440, R`\#\{\text{especiales}\} = \#\{\text{palabras de } n - 1 \text{ letras I, D}\} = 2^{n-1}`, 'pot', ev(q(4), 0.2, 0.6), { tam: 22 }));
    return P;
  },
};

// ---------------------------------------------------------------- 6. tablero con fichas rojas y azules
const tablero = (P, n, fichas, x0, y0, u, a, { tachadas = [] } = {}) => {
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const fuera = tachadas.includes(i) || tachadas.includes(j);
    P.push(caja(x0 + j * u, y0 + i * u, u - 4, u - 4, { color: GRIS, radio: 5, alfa: a * (fuera ? 0.15 : 0.5), alfaRelleno: 0.02 }));
  }
  for (const [i, j, c, al = 1] of fichas) P.push(luz(x0 + j * u + u / 2 - 2, y0 + i * u + u / 2 - 2, { r: u * 0.28, color: c === 'R' ? ROJO : CIAN, alfa: a * al, brillo: 12 }));
};
export const vis6 = {
  id: 'e24-vis6', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'Con $n = 3$: se pone una ficha <span class="rj">roja</span> en $(1, 2)$; como se puede, va una <span class="c">azul</span> en la casilla simétrica $(2, 1)$.' },
    { dur: 3000, texto: 'Después, una roja en $(3, 3)$: su simétrica es ella misma, así que no lleva azul. El tablero queda lleno: una ficha por fila y por columna.' },
    { dur: 2600, texto: 'Se pide una recurrencia para el número de tableros llenos que se pueden conseguir así.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const f = [[0, 1, 'R', paso === 0 ? ev(q(0), 0.1, 0.4) : 1], [1, 0, 'A', paso === 0 ? ev(q(0), 0.5, 0.8) : 1]];
    if (paso >= 1) f.push([2, 2, 'R', paso === 1 ? ev(q(1), 0.2, 0.6) : 1]);
    tablero(P, 3, f, 430, 70, 84, 1);
    return P;
  },
};
export const anim6 = {
  id: 'e24-anim6', W: 1100, H: 500,
  pasos: [
    { dur: 4400, texto: 'Las fichas puestas siempre son <b>simétricas</b>: si hay una en $(i, j)$, hay otra en $(j, i)$. Por eso la fila $i$ está libre justo cuando lo está la columna $i$, y la azul siempre se puede poner.' },
    { dur: 3600, texto: 'Mira la fila 1. Si su ficha está en $(1, 1)$, es roja y sola; quitando la fila y la columna 1 queda un tablero de $(n-1) \\times (n-1)$: $a_{n-1}$ formas.' },
    { dur: 4000, texto: 'Si está en $(1, j)$ con $j \\ne 1$, también hay una en $(j, 1)$, y una de las dos es roja: $n - 1$ columnas y 2 colores. Quitando las filas y columnas 1 y $j$ quedan $a_{n-2}$ formas.' },
    { dur: 3400, texto: '$a_n = a_{n-1} + 2(n-1)\\,a_{n-2}$, con $a_0 = a_1 = 1$: 3, 7, 25, 81, 331, …' },
  ],
  primitivas({ q, paso }) {
    const P = [], u = 64;
    if (paso === 0) {
      tablero(P, 4, [[0, 2, 'R'], [2, 0, 'A'], [3, 3, 'R']], 200, 80, u, 1);
      P.push(linea([200 - 10, 70], [200 + 4 * u, 80 + 4 * u + 6], { color: ORO, ancho: 1.5, alfa: ev(q(0), 0.2, 0.6) }));
      P.push(texto(800, 200, 'simétricas respecto de la diagonal', { tam: 18, color: ORO, alfa: ev(q(0), 0.4, 0.8) }));
      return P;
    }
    if (paso === 1) {
      tablero(P, 4, [[0, 0, 'R']], 200, 80, u, 1, { tachadas: [0] });
      P.push(caja(200 + u - 2, 80 + u - 2, 3 * u, 3 * u, { color: CIAN, radio: 8, alfa: ev(q(1), 0.3, 0.7), alfaRelleno: 0.04 }));
      P.push(formula(780, 230, R`a_{n-1}`, 'n1', ev(q(1), 0.5, 0.9), { tam: 34, color: CIAN }));
      return P;
    }
    if (paso === 2) {
      tablero(P, 4, [[0, 2, 'R'], [2, 0, 'A']], 120, 80, u, 1, { tachadas: [0, 2] });
      tablero(P, 4, [[0, 2, 'A'], [2, 0, 'R']], 480, 80, u, ev(q(2), 0.2, 0.6), { tachadas: [0, 2] });
      P.push(formula(940, 230, R`2(n-1)\,a_{n-2}`, 'n2', ev(q(2), 0.5, 0.9), { tam: 28, color: ORO }));
      return P;
    }
    P.push(formula(550, 160, R`a_n = a_{n-1} + 2(n-1)\,a_{n-2}`, 'rec', ev(q(3), 0, 0.4), { tam: 32 }));
    [1, 1, 3, 7, 25, 81, 331].forEach((v, i) => P.push(orbe(filaX(7, 550, 115)[i], 320, String(v), { r: 28, color: i < 2 ? CIAN : ORO, alfa: cascada(q(3), i, 7, 0.3, 1), tamLetra: 15 })));
    return P;
  },
};

