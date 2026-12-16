// Final 2006-07: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, linea, orbe, texto, trazo, arco } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 2. las listas (x₁, x₂) con valores de 0 a 3
const XG = (j) => 420 + j * 86, YG = (i) => 80 + i * 76;
const PARTES = [
  { f: (a, b) => a === b, c: ROSA, t: '<b>a)</b> al menos dos iguales: con $k = 2$, la diagonal.' },
  { f: (a, b) => a >= b, c: CIAN, t: '<b>b)</b> ordenadas de mayor a menor (se permiten empates): $x_1 \\ge x_2$.' },
  { f: (a, b) => a > b, c: VIOLETA, t: '<b>c)</b> estrictamente decrecientes: $x_1 > x_2$.' },
  { f: (a, b) => a + b < 3, c: ORO, t: '<b>d)</b> suma menor que $n$: $x_1 + x_2 < 3$.' },
];
export const visP2 = {
  id: 'f0607-vis2', W: 1100, H: 400,
  pasos: PARTES.map((p) => ({ dur: 3600, texto: `Con $n = 3$ y $k = 2$ hay $4^2 = 16$ listas $(x_1, x_2)$. ${p.t}` })),
  primitivas({ q, paso }) {
    const P = [];
    const { f, c } = PARTES[paso];
    for (let a = 0; a <= 3; a++) {
      P.push(texto(XG(a), 40, String(a), { tam: 14, color: GRIS }));
      P.push(texto(XG(-1) + 30, YG(a), String(a), { tam: 14, color: GRIS }));
      for (let b = 0; b <= 3; b++) {
        const on = f(a, b), al = on ? ev(q(paso), 0.15, 0.5) : 1;
        P.push(caja(XG(b) - 38, YG(a) - 30, 76, 60, { color: on ? c : GRIS, radio: 8, alfa: on ? 0.4 + 0.6 * al : 0.55, alfaRelleno: on ? 0.18 * al : 0.03, brillo: on ? 10 * al : 0 }));
        P.push(texto(XG(b), YG(a), `(${a}, ${b})`, { tam: 15, color: on ? BLANCO : GRIS, mono: true }));
      }
    }
    P.push(texto(XG(-1) + 30, 40, 'x₁ \\ x₂', { tam: 12, color: GRIS }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. el producto de las diferencias
const NUM = [4, 9, 13, 23];
const CLX = (r, k) => filaX(k, 550, 230)[r];
const enClases = (P, nums, k, a, y = 200, { luz = true } = {}) => {
  const porClase = Array.from({ length: k }, () => []);
  nums.forEach((v) => porClase[((v % k) + k) % k].push(v));
  porClase.forEach((g, r) => {
    const x = CLX(r, k);
    P.push(caja(x - 95, y - 70, 190, 160, { color: GRIS, radio: 12, alfa: a * 0.8, alfaRelleno: 0.03, brillo: 0 }));
    P.push(texto(x, y + 110, `resto ${r}`, { tam: 14, color: GRIS, alfa: a }));
    g.forEach((v, i) => P.push(orbe(x - (g.length - 1) * 30 + i * 60, y, String(v), { r: 24, color: g.length > 1 && luz ? ORO : VIOLETA, alfa: a, tamLetra: 15 })));
    if (g.length > 1 && luz) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++)
      P.push(trazo(arco([x - (g.length - 1) * 30 + i * 60, y - 26], [x - (g.length - 1) * 30 + j * 60, y - 26], -0.5), { color: ORO, ancho: 2, alfa: a }));
  });
};
export const animP5 = {
  id: 'f0607-anim5', W: 1100, H: 460,
  pasos: [
    { dur: 4200, texto: 'Con 4, 9, 13 y 23: cuatro enteros y solo tres restos entre 3, así que dos caen en la misma clase (aquí 4 y 13). Su diferencia es múltiplo de 3: <span class="o">3 divide al producto</span>.' },
    { dur: 4400, texto: 'Entre 2: con cuatro enteros y dos clases, hay al menos <span class="o">dos parejas</span> en la misma clase (reparto 2 + 2, 3 + 1 o 4 + 0). Dos diferencias pares: 4 divide al producto.' },
    { dur: 3000, texto: '3 y 4 son coprimos y los dos dividen al producto: lo divide $3 \\cdot 4 = 12$.' },
    { dur: 4600, texto: 'En general, reparte los $n$ números en las $k$ clases de restos. Una clase con $m$ números aporta $\\binom m2 \\ge m - 1$ parejas, cada una con diferencia múltiplo de $k$. Sumando: al menos $n - k$ parejas.' },
    { dur: 3600, texto: 'Esas $n - k$ diferencias son factores distintos del producto, y cada una aporta un factor $k$: $k^{n-k}$ divide al producto. Con $n = 4$, $k = 2$ y $k = 3$ dan $2^2$ y $3^1$: otra vez el 12.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { enClases(P, NUM, 3, ev(q(0), 0, 0.5)); return P; }
    if (paso === 1) { enClases(P, NUM, 2, ev(q(1), 0, 0.5)); return P; }
    if (paso === 2) { P.push(formula(550, 200, R`3 \mid \Pi,\quad 4 \mid \Pi,\quad (3, 4) = 1\ \Rightarrow\ 12 \mid \Pi`, 'doce', ev(q(2), 0, 0.4), { tam: 32 })); return P; }
    if (paso === 3) {
      [4, 3, 1].forEach((m, i) => {
        const x = filaX(3, 550, 300)[i], a = cascada(q(3), i, 3, 0, 0.7);
        P.push(caja(x - 120, 90, 240, 150, { color: GRIS, radio: 12, alfa: a * 0.8, alfaRelleno: 0.03, brillo: 0 }));
        for (let j = 0; j < m; j++) P.push(orbe(x - (m - 1) * 26 + j * 52, 165, '', { r: 16, color: ORO, alfa: a }));
        P.push(texto(x, 270, `C(${m}, 2) = ${(m * (m - 1)) / 2} ≥ ${m - 1}`, { tam: 17, color: BLANCO, alfa: a }));
      });
      P.push(formula(550, 360, R`\sum \binom{m_i}{2} \ \ge\ \sum (m_i - 1) \ \ge\ n - k`, 's', ev(q(3), 0.6, 1), { tam: 28 }));
      return P;
    }
    P.push(formula(550, 170, R`k^{\,n-k} \ \Big|\ \prod_{i<j} (a_j - a_i)`, 'g', ev(q(4), 0, 0.4), { tam: 36 }));
    P.push(formula(550, 300, R`n = 4:\quad 2^2 \cdot 3^1 = 12`, 'e', ev(q(4), 0.5, 0.9), { tam: 28, color: CIAN }));
    return P;
  },
};
