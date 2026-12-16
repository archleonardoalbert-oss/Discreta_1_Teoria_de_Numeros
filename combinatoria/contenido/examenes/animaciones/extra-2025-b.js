// Extraordinario 2025 · modelo B: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, linea, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 3. cadenas sin «ab»
const BASE2 = ['aa', 'ac', 'ba', 'bb', 'bc', 'ca', 'cb', 'cc'];
export const animP3 = {
  id: 'e25b-anim3', W: 1100, H: 460,
  pasos: [
    { dur: 4400, texto: 'Sea $s_n$ el número de cadenas de largo $n$ sin «ab». Cada una se obtiene de una válida de largo $n - 1$ añadiendo una letra: hay $3 s_{n-1}$ candidatas. Con $n = 3$: las 8 de largo 2, por 3 letras, dan 24.' },
    { dur: 4800, texto: 'Solo fallan las que crean «ab» al final: una válida que acaba en <span class="o">a</span> más una <span class="rj">b</span>. Una válida que acaba en a es una válida de largo $n - 2$ más una a (añadir a nunca crea «ab»): hay $s_{n-2}$. Aquí, 3.' },
    { dur: 3800, texto: 'Así $s_n = 3 s_{n-1} - s_{n-2}$ para $n \\ge 2$, con $s_0 = 1$ y $s_1 = 3$: 1, 3, 8, 21, 55, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso <= 1) {
      const xs = filaX(8, 550, 122);
      BASE2.forEach((b, i) => {
        P.push(texto(xs[i], 60, b, { tam: 18, color: VIOLETA, mono: true, alfa: cascada(paso === 0 ? q(0) : 1, i, 8, 0, 0.4) }));
        ['a', 'b', 'c'].forEach((l, j) => {
          const s = b + l, malo = s.endsWith('ab'), a = paso === 0 ? cascada(q(0), i * 3 + j, 24, 0.3, 1) : 1;
          const rojo = paso === 1 && malo;
          P.push(caja(xs[i] - 40, 108 + j * 70 - 22, 80, 44, { color: rojo ? ROJO : GRIS, radio: 7, alfa: a * (rojo ? ev(q(1), 0.2, 0.6) * 0.6 + 0.4 : 0.7), alfaRelleno: rojo ? 0.15 : 0.04, brillo: rojo ? 10 : 0 }));
          P.push(texto(xs[i] - 12, 108 + j * 70, b, { tam: 18, color: BLANCO, mono: true, alfa: a }));
          P.push(texto(xs[i] + 18, 108 + j * 70, l, { tam: 18, color: rojo ? ROJO : CIAN, mono: true, alfa: a, peso: 700 }));
        });
      });
      if (paso === 0) P.push(formula(550, 390, R`3 \cdot s_2 = 3 \cdot 8 = 24`, 'c', ev(q(0), 0.7, 1), { tam: 28 }));
      else P.push(formula(550, 390, R`s_3 = 24 - 3 = 21`, 'r', ev(q(1), 0.6, 1), { tam: 28 }));
      return P;
    }
    P.push(formula(550, 170, R`s_n = 3\,s_{n-1} - s_{n-2}`, 'rec', ev(q(2), 0, 0.4), { tam: 38 }));
    [1, 3, 8, 21, 55, 144].forEach((v, i) => P.push(orbe(filaX(6, 550, 110)[i], 320, String(v), { r: 28, color: ORO, alfa: cascada(q(2), i, 6, 0.3, 1), tamLetra: 18 })));
    return P;
  },
};

// ---------------------------------------------------------------- 4. comités con líder y dos opciones por miembro
const GENTE = filaX(6, 550, 150);
const persona = (P, i, estado, a) => {
  // estado: 'fuera' | 1 | 2, y líder si se marca
  const [col, rot] = estado === 'fuera' ? [GRIS, ''] : estado === 1 ? [CIAN, '1'] : [ROSA, '2'];
  P.push(orbe(GENTE[i], 200, rot, { r: 30, color: col, alfa: a * (estado === 'fuera' ? 0.45 : 1), tamLetra: 18 }));
};
const corona = (P, i, a) => P.push(texto(GENTE[i], 150, '♛', { tam: 28, color: ORO, alfa: a }));
export const animP4 = {
  id: 'e25b-anim4', W: 1100, H: 440,
  pasos: [
    { dur: 5000, texto: 'Un sumando: de $n$ personas se elige un comité de $k$ ($\\binom nk$), un <span class="o">líder</span> dentro del comité ($k$) y para cada miembro una de 2 opciones, por ejemplo el color de su camiseta ($2^k$). Sumando en $k$ se cuentan todos los comités con líder y camisetas.' },
    { dur: 5000, texto: 'Otra forma: primero el líder ($n$ formas) y su camiseta (2). Cada una de las otras $n - 1$ personas tiene <span class="c">3 opciones</span>: fuera del comité, dentro con la camiseta 1 o dentro con la 2.' },
    { dur: 3400, texto: 'Las dos formas cuentan lo mismo: $\\sum_{k=1}^{n} 2^k \\binom nk k = 2n \\cdot 3^{n-1}$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const ejemplo = [1, 'fuera', 2, 1, 'fuera', 2];
    if (paso === 0) {
      ejemplo.forEach((e, i) => persona(P, i, e, cascada(q(0), i, 6, 0, 0.6)));
      corona(P, 2, ev(q(0), 0.6, 0.9));
      P.push(formula(550, 340, R`\binom{6}{4} \cdot 4 \cdot 2^4`, 't', ev(q(0), 0.6, 1), { tam: 28 }));
      P.push(texto(550, 400, 'comité de 4 · su líder · una camiseta por miembro', { tam: 15, color: GRIS, alfa: ev(q(0), 0.7, 1) }));
      return P;
    }
    if (paso === 1) {
      ejemplo.forEach((e, i) => persona(P, i, e, 1));
      corona(P, 2, 1);
      GENTE.forEach((x, i) => { if (i !== 2) P.push(texto(x, 270, 'fuera · 1 · 2', { tam: 13, color: CIAN, alfa: ev(q(1), 0.4, 0.8) })); });
      P.push(texto(GENTE[2], 270, 'líder · 1 o 2', { tam: 13, color: ORO, alfa: ev(q(1), 0.1, 0.5) }));
      P.push(formula(550, 360, R`n \cdot 2 \cdot 3^{\,n-1}`, 'o', ev(q(1), 0.6, 1), { tam: 30 }));
      return P;
    }
    P.push(formula(550, 210, R`\sum_{k=1}^{n} 2^k \binom{n}{k} k = 2n \cdot 3^{\,n-1}`, 'fin', ev(q(2), 0, 0.4), { tam: 36 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. exactamente dos mayores que 5
const barras = (P, vals, x0, a, rot) => {
  const xs = filaX(4, x0, 90), y0 = 330, u = 22;
  P.push(linea([x0 - 190, y0 - 5 * u - u / 2], [x0 + 190, y0 - 5 * u - u / 2], { color: ORO, discontinua: true, alfa: a * 0.8 }));
  P.push(texto(x0 - 206, y0 - 5 * u - u / 2, '5', { tam: 15, color: ORO, alfa: a }));
  vals.forEach((v, i) => {
    const alto = v > 5;
    P.push(caja(xs[i] - 26, y0 - v * u, 52, v * u, { color: alto ? CIAN : VIOLETA, radio: 5, alfa: a, alfaRelleno: 0.25, brillo: 0 }));
    P.push(texto(xs[i], y0 + 20, `x${'₁₂₃₄'[i]} = ${v}`, { tam: 14, color: BLANCO, alfa: a }));
  });
  P.push(texto(x0, 50, rot, { tam: 17, color: GRIS, alfa: a }));
};
export const visP5 = {
  id: 'e25b-vis5', W: 1100, H: 400,
  pasos: [
    { dur: 3800, texto: '$10 + 8 + 3 + 5 = 26$ sirve: exactamente dos variables, $x_1$ y $x_2$, pasan de <span class="o">5</span> (la línea).' },
    { dur: 3600, texto: '$10 + 8 + 6 + 2 = 26$ no: pasan de 5 <span class="rj">tres</span> variables. Y $20 + 3 + 2 + 1$ tampoco: solo una.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    barras(P, [10, 8, 3, 5], 330, paso === 0 ? ev(q(0), 0, 0.5) : 1, 'sí: dos > 5');
    if (paso === 1) barras(P, [10, 8, 6, 2], 790, ev(q(1), 0, 0.5), 'no: tres > 5');
    return P;
  },
};
