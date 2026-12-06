// Trabajos de control del curso 2025-26: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;
const mcd = (a, b) => (b ? mcd(b, a % b) : a);

// ---------------------------------------------------------------- TC-1 · 1. φ(np)
export const animTC1p1 = {
  id: 'tc126-anim1', W: 1100, H: 460,
  pasos: [
    { dur: 3400, texto: 'Si $p \\nmid n$, $(n, p) = 1$ y $\\varphi$ es multiplicativa: $\\varphi(np) = \\varphi(n)\\varphi(p) = (p - 1)\\varphi(n)$.' },
    { dur: 3800, texto: 'Si $p \\mid n$, los primos de $np$ son los de $n$: $(a, np) = 1$ si y solo si $(a, n) = 1$. Con $n = 6$, $p = 3$: los coprimos con 18 son los coprimos con 6.' },
    { dur: 3800, texto: '$\\{1, \\ldots, np\\}$ se parte en $p$ tramos de $n$ números seguidos; cada tramo es un sistema completo de residuos módulo $n$ y tiene $\\varphi(n)$ coprimos con $n$.' },
    { dur: 3200, texto: 'En total, $\\varphi(np) = p\\,\\varphi(n)$. Aquí, $\\varphi(18) = 3 \\cdot 2 = 6$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { P.push(formula(550, 200, R`p \nmid n:\quad \varphi(np) = \varphi(n)\,\varphi(p) = (p-1)\,\varphi(n)`, 'mul', ev(q(0), 0, 0.5), { tam: 28 })); return P; }
    for (let k = 1; k <= 18; k++) {
      const fila = Math.floor((k - 1) / 6), col = (k - 1) % 6, c = mcd(k, 6) === 1;
      const x = paso === 1 ? filaX(18, 550, 56)[k - 1] : 330 + col * 90, y = paso === 1 ? 180 : 110 + fila * 90;
      P.push(orbe(x, y, String(k), { r: paso === 1 ? 20 : 26, color: c ? ORO : GRIS, alfa: c ? 1 : 0.35, tamLetra: 14 }));
    }
    if (paso === 1) P.push(formula(550, 320, R`(a, 18) = 1 \iff (a, 6) = 1`, 'cop', ev(q(1), 0.3, 0.7), { tam: 26 }));
    if (paso >= 2) for (let f = 0; f < 3; f++) { P.push(caja(290, 80 + f * 90, 530, 60, { color: VIOLETA, radio: 12, alfa: paso === 2 ? cascada(q(2), f, 3, 0.1, 0.9) : 0.7, alfaRelleno: 0.03 })); P.push(texto(860, 110 + f * 90, 'φ(6) = 2', { tam: 16, color: VIOLETA, ancla: 'l', alfa: paso === 2 ? cascada(q(2), f, 3, 0.2, 1) : 1 })); }
    if (paso === 3) P.push(formula(550, 400, R`\varphi(np) = p\,\varphi(n):\quad \varphi(18) = 3 \cdot 2 = 6`, 'fin', ev(q(3), 0.2, 0.6), { tam: 26, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC-2 · 1. más de 2ⁿ⁻¹ subconjuntos
export const animTC2p1 = {
  id: 'tc226-anim1', W: 1100, H: 440,
  pasos: [
    { dur: 3600, texto: 'Cada subconjunto $C$ de $A$ va en pareja con su complemento $C^c$: son disjuntos. Con $n = 3$ hay $2^3 = 8$ subconjuntos y 4 parejas.' },
    { dur: 3600, texto: 'Las $2^n$ partes de $A$ forman $2^{n-1}$ parejas $\\{C, C^c\\}$ (nunca $C = C^c$). Son las casillas.' },
    { dur: 3800, texto: 'Si $B$ tiene más de $2^{n-1}$ elementos, por el palomar dos están en la misma pareja: son $C$ y $C^c$, disjuntos.' },
  ],
  primitivas({ q, paso }) {
    const P = [], pares = [['∅', '123'], ['1', '23'], ['2', '13'], ['3', '12']];
    pares.forEach(([a, b], i) => {
      const x = filaX(4, 550, 230)[i], al = paso === 0 ? cascada(q(0), i, 4, 0, 0.8) : 1;
      P.push(caja(x - 90, 120, 180, 80, { color: CIAN, radio: 20, alfa: al * 0.7, alfaRelleno: 0.03 }));
      const elegidos = paso === 2 ? ['1', '23', '2', '3', '12'] : [];
      [a, b].forEach((s, k) => P.push(orbe(x - 42 + k * 84, 160, s, { r: 30, color: elegidos.includes(s) ? ORO : VIOLETA, alfa: al * (paso === 2 && !elegidos.includes(s) ? 0.35 : 1), tamLetra: 15 })));
    });
    if (paso === 1) P.push(formula(550, 310, R`2^n \text{ subconjuntos} = 2^{n-1} \text{ parejas}`, 'cas', ev(q(1), 0.2, 0.6), { tam: 26 }));
    if (paso === 2) {
      P.push(texto(550, 290, 'B = {1}, {2,3}, {2}, {3}, {1,2}: 5 > 4', { tam: 18, color: ORO, alfa: ev(q(2), 0.1, 0.5) }));
      P.push(texto(550, 340, '{1} y {2,3} caen en la misma pareja: disjuntos', { tam: 18, color: CIAN, alfa: ev(q(2), 0.5, 0.9) }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- TC-2 · 2. suma de las sumas alternantes
const alterna = (S) => [...S].sort((a, b) => b - a).reduce((s, x, i) => s + (i % 2 ? -x : x), 0);
const fmt = (S) => (S.length ? `{${S.join(', ')}}` : '∅');
export const visTC2p2 = {
  id: 'tc226-vis2', W: 1100, H: 380,
  pasos: [
    { dur: 3600, texto: 'La suma alternante: se ordena de mayor a menor y se alternan los signos. $f(\\{1, 2, 3, 6, 9\\}) = 9 - 6 + 3 - 2 + 1 = 5$.' },
    { dur: 3400, texto: 'Con $n = 3$ hay 8 subconjuntos; se pide la suma de sus $f$, para cualquier $n$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { [9, 6, 3, 2, 1].forEach((v, i) => P.push(orbe(filaX(5, 550, 110)[i], 140, (i % 2 ? '−' : '+') + v, { r: 30, color: i % 2 ? ROSA : CIAN, alfa: cascada(q(0), i, 5, 0, 0.8), tamLetra: 16 }))); P.push(texto(550, 260, '= 5', { tam: 26, color: ORO, alfa: ev(q(0), 0.7, 1) })); return P; }
    const subs = [[], [1], [2], [3], [2, 1], [3, 1], [3, 2], [3, 2, 1]];
    subs.forEach((S, i) => P.push(texto(filaX(8, 550, 128)[i], 150, `${fmt(S)}: ${alterna(S)}`, { tam: 16, color: BLANCO, alfa: cascada(q(1), i, 8, 0, 0.8), mono: true })));
    P.push(texto(550, 260, 'suma = ?', { tam: 22, color: ORO, alfa: ev(q(1), 0.7, 1) }));
    return P;
  },
};
export const animTC2p2 = {
  id: 'tc226-anim2', W: 1100, H: 460,
  pasos: [
    { dur: 3600, texto: 'Se emparejan los subconjuntos sin $n$ con los que tienen $n$: $C \\leftrightarrow C \\cup \\{n\\}$. Es una biyección; hay $2^{n-1}$ parejas.' },
    { dur: 4200, texto: 'Al añadir $n$, queda el primero (es el mayor) y todos los demás cambian de signo: $f(C \\cup \\{n\\}) = n - f(C)$.' },
    { dur: 3400, texto: 'Cada pareja suma $f(C) + n - f(C) = n$. En total, <span class="o">$n \\cdot 2^{n-1}$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], sin = [[], [1], [2], [2, 1]];
    sin.forEach((S, i) => {
      const y = 70 + i * 80, con = [3, ...S], al = paso === 0 ? cascada(q(0), i, 4, 0, 0.8) : 1;
      P.push(texto(380, y, `${fmt(S)}  f = ${alterna(S)}`, { tam: 18, color: VIOLETA, alfa: al, ancla: 'r', mono: true }));
      P.push(texto(550, y, '↔', { tam: 20, color: GRIS, alfa: al }));
      P.push(texto(720, y, `${fmt(con)}  f = ${alterna(con)}`, { tam: 18, color: CIAN, alfa: al, ancla: 'l', mono: true }));
      if (paso === 2) P.push(texto(1010, y, `suma ${alterna(S) + alterna(con)}`, { tam: 16, color: ORO, alfa: ev(q(2), 0.1 + i * 0.1, 0.4 + i * 0.1) }));
    });
    if (paso === 1) P.push(formula(550, 410, R`f(C \cup \{n\}) = n - f(C)`, 'f', ev(q(1), 0.3, 0.7), { tam: 26 }));
    if (paso === 2) P.push(formula(550, 410, R`\sum_{S \subseteq N_n} f(S) = n \cdot 2^{n-1}`, 'tot', ev(q(2), 0.5, 0.9), { tam: 26, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- TC-2 · 3. a lo sumo uno en cada tres consecutivos
const tira = (P, n, sel, y, a, { mal = false, d = 60 } = {}) => filaX(n, 550, d).forEach((x, i) => P.push(orbe(x, y, String(i + 1), { r: 20, color: sel.includes(i + 1) ? (mal ? ROJO : ORO) : GRIS, alfa: a * (sel.includes(i + 1) ? 1 : 0.45), tamLetra: 13 })));
export const visTC2p3 = {
  id: 'tc226-vis3', W: 1100, H: 380,
  pasos: [
    { dur: 3400, texto: 'Con $n = 12$: {1, 4, 9, 12} vale, porque en cada tres consecutivos hay a lo sumo un elegido.' },
    { dur: 3200, texto: '{2, 4, 8} <span class="rj">no</span> vale: 2, 3, 4 contiene dos elegidos. Se pide cuántos valen.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    tira(P, 12, [1, 4, 9, 12], 120, ev(q(0), 0, 0.5));
    if (paso === 1) tira(P, 12, [2, 4, 8], 240, ev(q(1), 0, 0.5), { mal: true });
    return P;
  },
};
export const animTC2p3 = {
  id: 'tc226-anim3', W: 1100, H: 460,
  pasos: [
    { dur: 3600, texto: 'La condición dice que entre dos elegidos hay al menos dos números sin elegir. En particular, como mucho caben 4 elegidos en $N_{12}$.' },
    { dur: 4200, texto: 'Con $k$ elegidos, se quitan dos números de cada uno de los $k - 1$ huecos obligatorios: queda una elección <b>libre</b> de $k$ números entre $12 - 2(k - 1)$, y al revés se vuelven a poner.' },
    { dur: 3800, texto: 'Así hay $\\binom{12 - 2(k-1)}{k}$ con $k$ elegidos: $1 + 12 + 45 + 56 + 15 = $ <span class="o">129</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    tira(P, 12, [1, 4, 9, 12], 90, 1);
    if (paso === 0) [[1, 4], [4, 9], [9, 12]].forEach(([a, b], i) => P.push(caja(filaX(12, 550, 60)[a] - 22, 68, (b - a - 1) * 60 - 16, 44, { color: CIAN, radio: 10, alfa: cascada(q(0), i, 3, 0.2, 0.8), alfaRelleno: 0.05 })));
    if (paso === 1) {
      P.push(texto(550, 170, 'quitar 2 de cada hueco: 12 − 2·3 = 6 números', { tam: 17, color: CIAN, alfa: ev(q(1), 0, 0.4) }));
      filaX(6, 550, 60).forEach((x, i) => P.push(orbe(x, 250, String(i + 1), { r: 20, color: [1, 2, 5, 6].includes(i + 1) ? ORO : GRIS, alfa: ev(q(1), 0.3, 0.7) * ([1, 2, 5, 6].includes(i + 1) ? 1 : 0.45), tamLetra: 13 })));
      P.push(texto(550, 310, '{1, 4, 9, 12} ↔ {1, 2, 5, 6}: una elección libre de 4 entre 6', { tam: 16, color: ORO, alfa: ev(q(1), 0.6, 1) }));
    }
    if (paso === 2) {
      P.push(formula(550, 220, R`\sum_{k=0}^{4} \binom{14 - 2k}{k} = \binom{14}{0} + \binom{12}{1} + \binom{10}{2} + \binom{8}{3} + \binom{6}{4}`, 'suma', ev(q(2), 0, 0.4), { tam: 24 }));
      P.push(formula(550, 330, R`= 1 + 12 + 45 + 56 + 15 = 129`, 'res', ev(q(2), 0.4, 0.8), { tam: 28, color: ORO }));
    }
    return P;
  },
};
