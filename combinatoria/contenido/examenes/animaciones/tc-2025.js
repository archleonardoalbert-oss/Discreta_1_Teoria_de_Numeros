// Trabajos de control de 2025: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- TC1 · 1. 10083 no es suma de dos cuadrados
const reloj4 = (P, cx, cy, r, marcados, a, { rojo = -1 } = {}) => {
  P.push(circulo(cx, cy, r, { color: GRIS, ancho: 1.4, alfa: a }));
  for (let i = 0; i < 4; i++) {
    const t = (Math.PI / 2) * i, x = cx + Math.sin(t) * r, y = cy - Math.cos(t) * r, on = marcados.includes(i);
    P.push(orbe(x, y, String(i), { r: 22, color: i === rojo ? ROJO : on ? ORO : GRIS, alfa: a * (on || i === rojo ? 1 : 0.45), brillo: on ? 12 : 0, tamLetra: 15 }));
  }
};
export const animTC1p1 = {
  id: 'tc125-anim1', W: 1100, H: 440,
  pasos: [
    { dur: 3400, texto: 'Por Pitágoras, la hipotenusa cumple $h^2 = a^2 + b^2$: hay que ver que 10083 no es suma de dos cuadrados.' },
    { dur: 3600, texto: 'Todo entero es $4q$, $4q + 1$, $4q + 2$ o $4q + 3$. Sus cuadrados dejan resto 0, 1, 0, 1 entre 4: <span class="o">un cuadrado deja 0 o 1</span>.' },
    { dur: 3400, texto: 'La suma de dos cuadrados deja resto $0 + 0$, $0 + 1$ o $1 + 1$: es decir, 0, 1 o 2. Nunca 3.' },
    { dur: 3200, texto: '$10083 = 4 \\cdot 2520 + 3$ deja resto <span class="rj">3</span>: no es suma de dos cuadrados.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 200, R`h^2 = a^2 + b^2 = 10083\ ?`, 'pit', ev(q(0), 0, 0.5), { tam: 32 })); return P; }
    if (paso === 1) {
      [0, 1, 2, 3].forEach((x, i) => { const xx = filaX(4, 550, 200)[i]; P.push(texto(xx, 100, `(4q + ${x})²`, { tam: 18, color: BLANCO, alfa: cascada(q(1), i, 4, 0, 0.6) })); P.push(orbe(xx, 180, String((x * x) % 4), { r: 24, color: ORO, alfa: cascada(q(1), i, 4, 0.2, 0.8), tamLetra: 17 })); });
      P.push(texto(550, 260, 'resto entre 4', { tam: 15, color: GRIS, alfa: ev(q(1), 0.6, 1) }));
      return P;
    }
    reloj4(P, 550, 220, 120, [0, 1, 2], 1, { rojo: paso === 3 ? 3 : -1 });
    if (paso === 3) P.push(formula(850, 220, R`10083 \equiv 3`, 'r3', ev(q(3), 0.2, 0.6), { tam: 28, color: ROJO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC1 · 3. permutar cifras de un múltiplo
const cifras = (P, s, y, a, { x0 = 550, color = VIOLETA, resalta = [] } = {}) => [...s].forEach((c, i) => {
  const x = filaX(s.length, x0, 52)[i];
  P.push(caja(x - 22, y - 26, 44, 52, { color: resalta.includes(i) ? ORO : color, radio: 8, alfa: a, alfaRelleno: 0.12 }));
  P.push(texto(x, y, c, { tam: 24, color: BLANCO, alfa: a, mono: true }));
});
export const visTC1p3 = {
  id: 'tc125-vis3', W: 1100, H: 380,
  pasos: [
    { dur: 3200, texto: 'Con $n = 9$: 27 es múltiplo de 9, y 72 también. Cualquier reordenación de las cifras de un múltiplo de 9 sigue siéndolo.' },
    { dur: 3200, texto: 'Con $n = 4$ no: 12 es múltiplo de 4, pero 21 <span class="rj">no</span>. Se piden todos los $n$ que se portan como el 9.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    cifras(P, '27', 120, ev(q(0), 0, 0.4), { x0: 400 }); cifras(P, '72', 120, ev(q(0), 0.3, 0.7), { x0: 700 });
    P.push(texto(550, 120, '→', { tam: 26, color: CIAN, alfa: ev(q(0), 0.2, 0.5) }));
    if (paso === 1) { cifras(P, '12', 250, ev(q(1), 0, 0.4), { x0: 400 }); cifras(P, '21', 250, ev(q(1), 0.3, 0.7), { x0: 700, color: ROJO }); P.push(texto(550, 250, '→', { tam: 26, color: ROJO, alfa: ev(q(1), 0.2, 0.5) })); }
    return P;
  },
};
export const animTC1p3 = {
  id: 'tc125-anim3', W: 1100, H: 460,
  pasos: [
    { dur: 3600, texto: '1, 3 y 9 sirven: $n \\mid x$ si y solo si $n$ divide a la suma de las cifras de $x$, y esa suma no cambia al reordenar.' },
    { dur: 4000, texto: 'Para otro $n$, toma un múltiplo que empiece por «10»: entre $10 \\cdot 10^k$ y $11 \\cdot 10^k$ (con $10^k \\ge n$) cabe uno. Con $n = 7$: $1001 = 7 \\cdot 143$.' },
    { dur: 4200, texto: 'Lleva ese 1 y ese 0 al final, en los dos órdenes: 01<span class="o">10</span> y 01<span class="o">01</span>. Si $n$ sirviera, los dos serían múltiplos de $n$, y también su diferencia: $110 - 101 = 9$.' },
    { dur: 3400, texto: 'Así $n \\mid 9$: solo quedan 1, 3 y 9. (Con $n = 7$: $110$ no es múltiplo de 7.)' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 150, R`3 \mid x \iff 3 \mid \text{suma de cifras},\qquad 9 \mid x \iff 9 \mid \text{suma de cifras}`, 'crit', ev(q(0), 0, 0.5), { tam: 24 })); cifras(P, '738', 290, ev(q(0), 0.4, 0.8), { x0: 400 }); cifras(P, '387', 290, ev(q(0), 0.6, 1), { x0: 700 }); P.push(texto(550, 360, 'suma de cifras: 18 en los dos', { tam: 16, color: GRIS, alfa: ev(q(0), 0.7, 1) })); return P; }
    if (paso === 1) { cifras(P, '1001', 160, ev(q(1), 0.2, 0.6), { resalta: [0, 1] }); P.push(formula(550, 300, R`1001 = 7 \cdot 143`, 'm', ev(q(1), 0.5, 0.9), { tam: 26 })); return P; }
    cifras(P, '0110', 130, 1, { x0: 360, resalta: [2, 3] });
    cifras(P, '0101', 130, 1, { x0: 740, resalta: [2, 3] });
    if (paso === 2) P.push(formula(550, 280, R`110 - 101 = 9`, 'dif', ev(q(2), 0.4, 0.8), { tam: 30, color: ORO }));
    if (paso === 3) { P.push(formula(550, 280, R`n \mid 9 \ \Rightarrow\ n \in \{1, 3, 9\}`, 'fin', ev(q(3), 0, 0.4), { tam: 30, color: ORO })); P.push(texto(550, 370, '110 = 7 · 15 + 5: con n = 7 falla', { tam: 16, color: ROJO, alfa: ev(q(3), 0.4, 0.8) })); }
    return P;
  },
};

// ---------------------------------------------------------------- TC2 · 1. pares con mcm(a, b) = n
const rejillaL = (P, e, x0, y0, u, a, { L = 0 } = {}) => {
  for (let i = 0; i <= e; i++) for (let j = 0; j <= e; j++) {
    const enL = Math.max(i, j) === e;
    P.push(caja(x0 + j * u, y0 + (e - i) * u, u - 6, u - 6, { color: enL && L ? ORO : GRIS, radio: 6, alfa: a * (enL && L ? 1 : 0.4), alfaRelleno: enL && L ? 0.2 : 0.02, brillo: enL && L ? 8 : 0 }));
    if (enL && L) P.push(texto(x0 + j * u + (u - 6) / 2, y0 + (e - i) * u + (u - 6) / 2, `${j},${i}`, { tam: 13, color: BLANCO, alfa: a * L }));
  }
};
export const visTC2p1 = {
  id: 'tc225-vis1', W: 1100, H: 380,
  pasos: [
    { dur: 3400, texto: 'Con $n = 12$: los pares ordenados $(a, b)$ con $\\text{mcm}(a, b) = 12$ son, por ejemplo, $(4, 3)$, $(3, 4)$, $(12, 1)$, $(4, 6)$, $(12, 12)$…' },
    { dur: 2800, texto: 'Se pide cuántos hay en general, conociendo la factorización de $n$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    ['(4, 3)', '(3, 4)', '(12, 1)', '(4, 6)', '(12, 12)', '(2, 12)'].forEach((t, i) => P.push(texto(filaX(6, 550, 150)[i], 150, t, { tam: 20, color: ORO, alfa: cascada(q(0), i, 6, 0, 0.8), mono: true })));
    if (paso === 1) P.push(formula(550, 270, R`\text{¿cuántos pares para } n = p_1^{e_1} \cdots p_k^{e_k}\,?`, 'preg', ev(q(1), 0.2, 0.6), { tam: 24, color: CIAN }));
    return P;
  },
};
export const animTC2p1 = {
  id: 'tc225-anim1', W: 1100, H: 460,
  pasos: [
    { dur: 3400, texto: '$a$ y $b$ dividen a $n$, así que $a = \\prod p_i^{a_i}$ y $b = \\prod p_i^{b_i}$ con $0 \\le a_i, b_i \\le e_i$.' },
    { dur: 3400, texto: 'El mcm toma, en cada primo, el exponente mayor: $\\text{mcm}(a, b) = n$ si y solo si $\\max(a_i, b_i) = e_i$ para todo $i$.' },
    { dur: 4000, texto: 'Para un primo con exponente $e$: las parejas $(a_i, b_i)$ con máximo $e$ forman una <span class="o">L</span> en la rejilla de $(e + 1) \\times (e + 1)$: $(e+1) + (e+1) - 1 = 2e + 1$.' },
    { dur: 3600, texto: 'Los primos se eligen por separado: $\\prod (2e_i + 1)$. Con $12 = 2^2 \\cdot 3$: $5 \\cdot 3 = 15$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso <= 1) {
      P.push(formula(550, 120, R`a = p_1^{a_1} \cdots p_k^{a_k},\quad b = p_1^{b_1} \cdots p_k^{b_k}`, 'ab', paso === 0 ? ev(q(0), 0, 0.5) : 1, { tam: 26 }));
      if (paso === 1) P.push(formula(550, 250, R`\text{mcm}(a, b) = \prod p_i^{\max(a_i, b_i)} = n \iff \max(a_i, b_i) = e_i`, 'max', ev(q(1), 0.2, 0.6), { tam: 24, color: CIAN }));
      return P;
    }
    rejillaL(P, 2, 380, 90, 90, 1, { L: paso === 2 ? ev(q(2), 0.2, 0.7) : 1 });
    P.push(texto(380 + 135, 380, 'exponente de a →', { tam: 14, color: GRIS }));
    P.push(texto(340, 210, 'de b', { tam: 14, color: GRIS, ancla: 'r' }));
    if (paso === 2) P.push(formula(850, 220, R`e = 2:\ 2e + 1 = 5`, 'L', ev(q(2), 0.6, 1), { tam: 26, color: ORO }));
    if (paso === 3) P.push(formula(850, 220, R`\prod_{i=1}^{k} (2e_i + 1)`, 'prod', ev(q(3), 0.2, 0.6), { tam: 30, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC2 · 2. (3!)ⁿ | (3n)!
export const animTC2p2 = {
  id: 'tc225-anim2', W: 1100, H: 420,
  pasos: [
    { dur: 3000, texto: '$2^n \\cdot 3^n = 6^n = (3!)^n$.' },
    { dur: 4000, texto: 'Palabras con $3n$ letras: 3 copias de cada una de $n$ letras distintas. Con $n = 2$, AAABBB, AABABB, …: hay $\\frac{(3n)!}{3! \\cdots 3!} = \\frac{(3n)!}{(3!)^n}$.' },
    { dur: 3400, texto: 'Ese número cuenta algo, luego es entero: $(3!)^n = 2^n 3^n$ divide a $(3n)!$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 200, R`2^n \cdot 3^n = 6^n = (3!)^n`, 'seis', ev(q(0), 0, 0.5), { tam: 34 })); return P; }
    if (paso === 1) {
      ['AAABBB', 'AABABB', 'ABABAB', 'BBAAAB'].forEach((w, r) => [...w].forEach((c, i) => P.push(orbe(330 + i * 60 + (r % 2) * 420, 90 + Math.floor(r / 2) * 80, c, { r: 22, color: c === 'A' ? VIOLETA : CIAN, alfa: cascada(q(1), r, 4, 0, 0.6), tamLetra: 15 }))));
      P.push(formula(550, 330, R`\frac{(3n)!}{\underbrace{3! \cdots 3!}_{n}},\qquad n = 2:\ \frac{6!}{3!\,3!} = 20`, 'pal', ev(q(1), 0.5, 0.9), { tam: 24 }));
      return P;
    }
    P.push(formula(550, 200, R`\frac{(3n)!}{(3!)^n} \in \mathbb{Z} \ \Rightarrow\ 2^n 3^n \mid (3n)!`, 'fin', ev(q(2), 0, 0.5), { tam: 30, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC2 · 3. Erdős–Szekeres
const LISTA = [3, 1, 4, 5, 2];
const etiquetas = (l) => l.map((_, i) => {
  let a = 1, b = 1;
  for (let j = 0; j < i; j++) { if (l[j] < l[i]) a = Math.max(a, etiquetas(l.slice(0, j + 1)).at(-1)[0] + 1); if (l[j] > l[i]) b = Math.max(b, etiquetas(l.slice(0, j + 1)).at(-1)[1] + 1); }
  return [a, b];
});
export const animTC2p3 = {
  id: 'tc225-anim3', W: 1100, H: 460,
  pasos: [
    { dur: 4000, texto: 'A cada posición $i$ se le pega $(a_i, b_i)$: la creciente y la decreciente más largas que <b>terminan</b> en ella. Con $A = B = 2$ y 5 números: 3, 1, 4, 5, 2.' },
    { dur: 4000, texto: 'Dos posiciones $i < j$ nunca tienen la misma etiqueta: si $L_i < L_j$, la creciente de $i$ se alarga con $L_j$ y $a_j > a_i$; si $L_i > L_j$, $b_j > b_i$ (los números son distintos).' },
    { dur: 4000, texto: 'Si todas cumplieran $a_i \\le A$ y $b_i \\le B$, habría solo $A \\cdot B$ etiquetas para $A \\cdot B + 1$ posiciones: dos se repetirían. Así, alguna tiene $a_i > A$ o $b_i > B$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], et = etiquetas(LISTA), xs = filaX(5, 550, 140);
    LISTA.forEach((v, i) => {
      P.push(caja(xs[i] - 26, 260 - v * 34, 52, v * 34, { color: paso === 1 && (i === 2 || i === 3) ? ORO : VIOLETA, radio: 5, alfa: 1, alfaRelleno: 0.2 }));
      P.push(texto(xs[i], 280, String(v), { tam: 16, color: BLANCO }));
      P.push(texto(xs[i], 320, `(${et[i].join(', ')})`, { tam: 16, color: CIAN, alfa: paso === 0 ? cascada(q(0), i, 5, 0.2, 1) : 1, mono: true }));
    });
    if (paso === 1) P.push(formula(550, 400, R`L_3 = 4 < L_4 = 5:\quad a_4 = 3 > a_3 = 2`, 'c', ev(q(1), 0.3, 0.7), { tam: 24 }));
    if (paso === 2) {
      P.push(texto(550, 380, 'con A = B = 2 solo hay 4 etiquetas «pequeñas» para 5 posiciones', { tam: 17, color: BLANCO, alfa: ev(q(2), 0, 0.4) }));
      et.forEach(([a, b], i) => { if (a > 2 || b > 2) P.push(caja(xs[i] - 40, 304, 80, 32, { color: ROJO, radio: 8, alfa: ev(q(2), 0.5, 0.9), alfaRelleno: 0.1, brillo: 10 })); });
    }
    return P;
  },
};

