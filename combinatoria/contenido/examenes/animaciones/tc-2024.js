// Trabajos de control de 2024: las visualizaciones y las animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, orbe, texto, trazo } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;
const mcd = (a, b) => (b ? mcd(b, a % b) : a);

// ---------------------------------------------------------------- TC1 · 3. Σ de los i ≤ 2n coprimos con n
const N3 = 9;
const tiraCoprimos = (P, y, a, { arcos = 0, sumas = false } = {}) => {
  const xs = filaX(2 * N3, 550, 54);
  for (let i = 1; i <= 2 * N3; i++) {
    const c = mcd(i, N3) === 1;
    P.push(orbe(xs[i - 1], y, String(i), { r: 19, color: c ? ORO : GRIS, alfa: a * (c ? 1 : 0.35), tamLetra: 13 }));
  }
  if (arcos) {
    const pares = []; for (let i = 1; i < N3; i++) if (mcd(i, N3) === 1) pares.push(i);
    pares.forEach((i, k) => {
      const x1 = xs[i - 1], x2 = xs[2 * N3 - i - 1], h = 30 + (x2 - x1) * 0.18, al = arcos * Math.min(1, (arcos * pares.length - k) * 1.2);
      P.push(trazo([[x1, y - 22], [x1, y - 22 - h * 0.6], [(x1 + x2) / 2, y - 22 - h], [x2, y - 22 - h * 0.6], [x2, y - 22]], { color: CIAN, ancho: 1.6, alfa: Math.max(0, al) * 0.8 }));
    });
    if (sumas) P.push(texto(550, y - 210, '1 + 17 = 2 + 16 = 4 + 14 = 5 + 13 = 7 + 11 = 8 + 10 = 18', { tam: 16, color: CIAN }));
  }
};
export const visTC1p3 = {
  id: 'tc124-vis3', W: 1100, H: 360,
  pasos: [
    { dur: 3200, texto: 'Con $n = 9$: de 1 a $2n = 18$, los coprimos con 9 (sin el factor 3) están en <span class="o">oro</span>.' },
    { dur: 2600, texto: 'Se pide la suma de los números en oro, para un $n$ cualquiera.' },
  ],
  primitivas({ q, paso }) { const P = []; tiraCoprimos(P, 200, ev(q(0), 0, 0.6)); if (paso === 1) P.push(texto(550, 300, '1 + 2 + 4 + 5 + 7 + 8 + 10 + 11 + 13 + 14 + 16 + 17 = ?', { tam: 18, color: ORO, alfa: ev(q(1), 0.2, 0.6) })); return P; },
};
export const animTC1p3 = {
  id: 'tc124-anim3', W: 1100, H: 420,
  pasos: [
    { dur: 3600, texto: 'Entre 1 y $2n$ hay dos tramos de $n$ números, y en cada uno hay $\\varphi(n)$ coprimos con $n$: en total $2\\varphi(n)$.' },
    { dur: 4000, texto: 'Si $(i, n) = 1$, también $(2n - i, n) = 1$: un divisor común de $2n - i$ y $n$ divide a $i$. Los coprimos se emparejan de forma simétrica.' },
    { dur: 3600, texto: 'Cada pareja suma $2n$, y hay $\\varphi(n)$ parejas ($n$ no entra porque $(n, n) = n > 1$): la suma es <span class="o">$2n\\,\\varphi(n)$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    tiraCoprimos(P, 300, 1, { arcos: paso === 0 ? 0 : paso === 1 ? ev(q(1), 0.1, 0.9) : 1, sumas: paso === 2 });
    if (paso === 0) {
      const xs = filaX(2 * N3, 550, 54);
      P.push(caja(xs[0] - 24, 270, xs[N3 - 1] - xs[0] + 48, 60, { color: VIOLETA, radio: 12, alfa: ev(q(0), 0.2, 0.5), alfaRelleno: 0.03 }));
      P.push(caja(xs[N3] - 24, 270, xs[2 * N3 - 1] - xs[N3] + 48, 60, { color: VIOLETA, radio: 12, alfa: ev(q(0), 0.4, 0.7), alfaRelleno: 0.03 }));
      P.push(formula(550, 160, R`\varphi(9) = 6 \text{ en cada tramo}`, 'fi', ev(q(0), 0.5, 0.9), { tam: 24 }));
    }
    if (paso === 2) P.push(formula(550, 390, R`6 \cdot 18 = 108 = 2 \cdot 9 \cdot \varphi(9)`, 'tot', ev(q(2), 0.5, 0.9), { tam: 24, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC2 · 1. Teorema Chino del Resto (m = 3, n = 4)
const M = 3, NN = 4;
const rejillaChino = (P, k, a) => {
  const X = (j) => 380 + j * 90, Y = (i) => 120 + i * 80;
  for (let i = 0; i < M; i++) { P.push(texto(X(0) - 50, Y(i) + 35, String(i), { tam: 15, color: CIAN, alfa: a })); for (let j = 0; j < NN; j++) P.push(caja(X(j), Y(i), 80, 70, { color: GRIS, radio: 8, alfa: a * 0.6, alfaRelleno: 0.02 })); }
  for (let j = 0; j < NN; j++) P.push(texto(X(j) + 40, Y(0) - 22, String(j), { tam: 15, color: ROSA, alfa: a }));
  P.push(texto(X(0) - 70, Y(1) + 35, 'resto entre 3', { tam: 13, color: CIAN, alfa: a, ancla: 'r' }));
  P.push(texto(X(2), Y(0) - 50, 'resto entre 4', { tam: 13, color: ROSA, alfa: a }));
  for (let x = 0; x < k; x++) {
    const i = x % M, j = x % NN;
    P.push(orbe(X(j) + 40, Y(i) + 35, String(x), { r: 20, color: ORO, alfa: Math.min(1, (k - x) * 1.5), brillo: 10, tamLetra: 14 }));
  }
};
export const animTC2p1 = {
  id: 'tc224-anim1', W: 1100, H: 420,
  pasos: [
    { dur: 3800, texto: 'Si $(m, n) = 1$, el sistema $x \\equiv a\\ (m)$, $x \\equiv b\\ (n)$ tiene solución única módulo $mn$. Ejemplo: $m = 3$, $n = 4$. Cada $x$ de 0 a 11 se coloca en la casilla (resto entre 3, resto entre 4).' },
    { dur: 4400, texto: 'Dos números distintos $x, y$ de $\\{0, \\ldots, mn - 1\\}$ no caen en la misma casilla: si $x \\equiv y$ módulo $m$ y módulo $n$, entonces $mn \\mid x - y$, porque $(m, n) = 1$, y $|x - y| < mn$.' },
    { dur: 3800, texto: 'Hay $mn$ números y $mn$ casillas, y no se repiten: se llena <b>cada</b> casilla, una vez. Existe la solución y es única módulo $mn$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    rejillaChino(P, paso === 0 ? Math.floor(ev(q(0), 0.2, 1) * 12) : 12, 1);
    if (paso === 1) P.push(formula(550, 390, R`m \mid x - y,\ n \mid x - y,\ (m, n) = 1 \ \Rightarrow\ mn \mid x - y`, 'uni', ev(q(1), 0.2, 0.6), { tam: 22 }));
    if (paso === 2) P.push(formula(550, 390, R`12 \text{ números} \to 12 \text{ casillas, sin repetir}`, 'biy', ev(q(2), 0.2, 0.6), { tam: 22, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC2 · 3. Σ k(n−k) = C(n+1, 3)
export const animTC2p3 = {
  id: 'tc224-anim3', W: 1100, H: 460,
  pasos: [
    { dur: 3800, texto: 'a) Se eligen 3 números de $\\{0, 1, \\ldots, n\\}$: $\\binom{n+1}{3}$ formas. Se cuentan según el del medio, $k$.' },
    { dur: 4000, texto: 'Si el del medio es $k$, el menor se elige entre los $k$ de abajo ($0, \\ldots, k-1$) y el mayor entre los $n - k$ de arriba: $k(n - k)$. Sumando: el lado izquierdo.' },
    { dur: 3600, texto: 'El lado derecho, $\\sum \\binom{k}{2}$, es el palo de hockey: también vale $\\binom{n+1}{3}$ (se cuenta por el mayor de los tres).' },
    { dur: 4000, texto: 'b) El enunciado tiene una errata: con $k$ no sale ($n = 2$ da 4 y no 6). Con $k^2$ sí: comités con presidente y secretario, que pueden ser la misma persona.' },
    { dur: 4000, texto: 'Mismo cargo: $n\\,2^{n-1}$; distinto: $n(n-1)\\,2^{n-2}$. Suma: $2^{n-2}\\,n\\,(2 + n - 1) = 2^{n-2}\\,n\\,(n+1)$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], n = 7, xs = filaX(n + 1, 550, 100);
    if (paso <= 2) {
      xs.forEach((x, i) => {
        const k = 3, rol = i === k ? 'medio' : i < k ? 'abajo' : 'arriba';
        const color = paso === 0 ? ([1, 3, 6].includes(i) ? ORO : GRIS) : rol === 'medio' ? ORO : rol === 'abajo' ? CIAN : VIOLETA;
        P.push(orbe(x, 140, String(i), { r: 24, color, alfa: paso === 0 ? cascada(q(0), i, n + 1, 0, 0.6) : 1, tamLetra: 15 }));
      });
      if (paso === 0) P.push(formula(550, 280, R`\binom{8}{3} = 56`, 'c', ev(q(0), 0.5, 0.9), { tam: 28 }));
      if (paso === 1) {
        P.push(texto((xs[0] + xs[2]) / 2, 200, 'k = 3 opciones', { tam: 15, color: CIAN, alfa: ev(q(1), 0.2, 0.5) }));
        P.push(texto((xs[4] + xs[7]) / 2, 200, 'n − k = 4 opciones', { tam: 15, color: VIOLETA, alfa: ev(q(1), 0.3, 0.6) }));
        P.push(formula(550, 300, R`\sum_{k=1}^{n} k(n-k) = \binom{n+1}{3}`, 'izq', ev(q(1), 0.5, 0.9), { tam: 26 }));
      }
      if (paso === 2) P.push(formula(550, 300, R`\sum_{k=1}^{n} \binom{k}{2} = \binom{n+1}{3}`, 'hockey', ev(q(2), 0.2, 0.6), { tam: 26, color: CIAN }));
      return P;
    }
    if (paso === 3) {
      P.push(formula(550, 120, R`n = 2:\quad \sum k\binom{2}{k} = 4 \ne 6 = 2^0 \cdot 2 \cdot 3`, 'err', ev(q(3), 0, 0.4), { tam: 24, color: ROJO }));
      P.push(formula(550, 230, R`\sum_{k=1}^{n} k^2 \binom{n}{k} = 2^{n-2}\, n\,(n+1)`, 'ok', ev(q(3), 0.4, 0.8), { tam: 28, color: ORO }));
      return P;
    }
    P.push(formula(550, 120, R`\underbrace{n\, 2^{n-1}}_{\text{misma persona}} + \underbrace{n(n-1)\, 2^{n-2}}_{\text{personas distintas}}`, 'dos', ev(q(4), 0, 0.4), { tam: 26 }));
    P.push(formula(550, 270, R`= 2^{n-2}\, n\,(n+1)`, 'fin', ev(q(4), 0.4, 0.8), { tam: 30, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC3 · 2. cadenas 0…0 sin 00 ni 111
const cadena = (P, s, x, y, a, { tam = 30 } = {}) => [...s].forEach((c, j) => {
  P.push(caja(x + j * (tam + 4), y, tam, tam, { color: c === '0' ? CIAN : ORO, radio: 5, alfa: a, alfaRelleno: 0.15 }));
  P.push(texto(x + j * (tam + 4) + tam / 2, y + tam / 2, c, { tam: tam * 0.5, color: BLANCO, alfa: a, mono: true }));
});
export const visTC3p2 = {
  id: 'tc324-vis2', W: 1100, H: 380,
  pasos: [
    { dur: 3200, texto: 'Valen las cadenas de 0 y 1 que empiezan y terminan en 0, sin dos 0 seguidos y sin tres 1 seguidos. Por ejemplo, 0110100 <span class="rj">no</span> (acaba en 00); 01101010 sí.' },
    { dur: 2800, texto: 'Se pide una recurrencia para cuántas hay de largo $n$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    cadena(P, '0110100', 300, 90, ev(q(0), 0, 0.4)); P.push(texto(570, 105, '✗', { tam: 22, color: ROJO, alfa: ev(q(0), 0.3, 0.6) }));
    cadena(P, '01101010', 300, 170, ev(q(0), 0.4, 0.8)); P.push(texto(605, 185, '✓', { tam: 22, color: CIAN, alfa: ev(q(0), 0.6, 0.9) }));
    if (paso === 1) P.push(texto(550, 300, '¿cuántas de largo n?', { tam: 19, color: ORO, alfa: ev(q(1), 0.2, 0.6) }));
    return P;
  },
};
export const animTC3p2 = {
  id: 'tc324-anim2', W: 1100, H: 440,
  pasos: [
    { dur: 4000, texto: 'Sin 00 y con 0 en los extremos, entre cada dos ceros hay un bloque de 1, de largo 1 o 2 (sin 111). La cadena es 0 B 0 B 0 … B 0, con cada B = «1» o «11».' },
    { dur: 3800, texto: 'Mira el final: la cadena termina en «10» o en «110». Quitándolos queda una cadena válida de largo $n - 2$ o $n - 3$, y al revés, a toda válida se le pueden pegar.' },
    { dur: 3400, texto: '$a_n = a_{n-2} + a_{n-3}$, con $a_1 = 1$ («0»), $a_2 = 0$, $a_3 = 1$ («010»): 1, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    cadena(P, '01101010110', 350, 80, 1);
    if (paso === 0) ['11', '1', '1', '11'].reduce((x, b) => { P.push(caja(x - 2, 72, b.length * 34 + 1, 46, { color: ORO, radio: 8, alfa: ev(q(0), 0.3, 0.7), alfaRelleno: 0.05 })); return x + (b.length + 1) * 34; }, 350 + 34);
    if (paso === 1) {
      P.push(caja(350 + 8 * 34 - 3, 72, 3 * 34 + 2, 46, { color: ROSA, radio: 8, alfa: ev(q(1), 0.1, 0.4), alfaRelleno: 0.08 }));
      P.push(texto(350 + 9.5 * 34, 140, '«110»', { tam: 15, color: ROSA, alfa: ev(q(1), 0.2, 0.5) }));
      cadena(P, '01101010', 350, 200, ev(q(1), 0.4, 0.8));
      P.push(texto(650, 215, 'largo n − 3, válida', { tam: 15, color: CIAN, ancla: 'l', alfa: ev(q(1), 0.5, 0.9) }));
    }
    if (paso === 2) {
      P.push(formula(550, 220, R`a_n = a_{n-2} + a_{n-3}`, 'rec', ev(q(2), 0, 0.4), { tam: 32, color: ORO }));
      [1, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7].forEach((v, i) => P.push(orbe(filaX(11, 550, 80)[i], 340, String(v), { r: 22, color: i < 3 ? CIAN : ORO, alfa: cascada(q(2), i, 11, 0.3, 1), tamLetra: 14 })));
    }
    return P;
  },
};

// ---------------------------------------------------------------- TC3 · 3. dos subconjuntos con la misma suma
const X10 = [2, 7, 15, 19, 23, 50, 56, 60, 66, 99];
const conjunto = (P, y, a, { verde = [], rosa = [] } = {}) => X10.forEach((v, i) => {
  const c = verde.includes(v) && rosa.includes(v) ? ORO : verde.includes(v) ? CIAN : rosa.includes(v) ? ROSA : VIOLETA;
  P.push(orbe(filaX(10, 550, 88)[i], y, String(v), { r: 26, color: c, alfa: a * (verde.length + rosa.length && !verde.includes(v) && !rosa.includes(v) ? 0.35 : 1), tamLetra: 15 }));
});
export const visTC3p3 = {
  id: 'tc324-vis3', W: 1100, H: 380,
  pasos: [
    { dur: 3400, texto: 'El ejemplo del enunciado: $X$ tiene 10 números de 1 a 99.' },
    { dur: 3400, texto: 'Dos trozos disjuntos con la misma suma: $19 + 50 = 69 = 2 + 7 + 60$. Hay que probar que siempre existen, sea cual sea $X$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    conjunto(P, 130, ev(q(0), 0, 0.5), paso === 1 ? { verde: [19, 50], rosa: [2, 7, 60] } : {});
    if (paso === 1) P.push(texto(550, 250, '19 + 50 = 69 = 2 + 7 + 60', { tam: 22, color: ORO, alfa: ev(q(1), 0.3, 0.7) }));
    return P;
  },
};
export const animTC3p3 = {
  id: 'tc324-anim3', W: 1100, H: 420,
  pasos: [
    { dur: 3600, texto: '$X$ tiene $2^{10} - 2 = 1022$ subconjuntos propios y no vacíos: son las palomas.' },
    { dur: 3800, texto: 'Sus sumas van de 1 a, como mucho, $91 + 92 + \\cdots + 99 = 855$ (los 9 mayores posibles): 855 casillas.' },
    { dur: 3600, texto: '$1022 > 855$: por el palomar, dos subconjuntos distintos $A \\ne B$ tienen la misma suma.' },
    { dur: 4200, texto: 'Quitando a los dos lo que tienen en común quedan $Y = A \\setminus B$ y $Z = B \\setminus A$: disjuntos y con la misma suma. Ninguno queda vacío: si uno lo fuera, el otro sumaría 0 y $A = B$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 160, R`2^{10} - 2 = 1022`, 'pal', ev(q(0), 0, 0.5), { tam: 34 })); P.push(texto(550, 260, 'subconjuntos propios no vacíos', { tam: 17, color: GRIS, alfa: ev(q(0), 0.4, 0.8) })); return P; }
    if (paso === 1) { P.push(formula(550, 160, R`1 \le \text{suma} \le 91 + \cdots + 99 = 855`, 'cas', ev(q(1), 0, 0.5), { tam: 28 })); return P; }
    if (paso === 2) { P.push(formula(550, 160, R`1022 > 855 \ \Rightarrow\ \exists\, A \ne B,\ \Sigma A = \Sigma B`, 'eq', ev(q(2), 0, 0.5), { tam: 28, color: ORO })); return P; }
    conjunto(P, 100, 1, { verde: [19, 50, 66], rosa: [2, 7, 60, 66] });
    P.push(texto(550, 180, 'A = {19, 50, 66}   B = {2, 7, 60, 66}: el 66 está en los dos', { tam: 17, color: BLANCO, alfa: ev(q(3), 0, 0.4) }));
    P.push(formula(550, 280, R`Y = A \setminus B = \{19, 50\},\quad Z = B \setminus A = \{2, 7, 60\}`, 'yz', ev(q(3), 0.4, 0.8), { tam: 24, color: CIAN }));
    return P;
  },
};

