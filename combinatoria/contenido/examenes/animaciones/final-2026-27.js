// Final 2026-27: visualizaciones y animaciones de las soluciones que se ganan viéndolas.
import { CIAN, GRIS, ORO, VIOLETA, ROJO, ROSA, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, orbe, texto, trazo, arco } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 2. divisores de tres cifras de 3960
const N2 = 3960;
const DIV = Array.from({ length: N2 }, (_, i) => i + 1).filter((d) => N2 % d === 0);
const X2 = (d) => 70 + (Math.log(d) / Math.log(N2)) * 960;
const EJE = 200;
const PEQ = DIV.filter((e) => e >= 4 && e <= 39), TRES = PEQ.map((e) => N2 / e);
const banda = (P, a, b, color, alfa, rot) => {
  P.push(caja(X2(a), EJE - 56, X2(b) - X2(a), 112, { color, radio: 10, alfa, alfaRelleno: 0.1, brillo: 0 }));
  if (rot) P.push(texto((X2(a) + X2(b)) / 2, EJE - 74, rot, { tam: 14, color, alfa }));
};
const puntos = (P, a, { luz = [] } = {}) => DIV.forEach((d, i) => {
  const on = luz.includes(d), color = PEQ.includes(d) ? CIAN : ORO;
  P.push(circulo(X2(d), EJE, on ? 6 : 4, { color: on ? color : GRIS, relleno: on ? color : GRIS, alfaRelleno: on ? 0.9 : 0.5, alfa: a * cascada(1, i, DIV.length) }));
});
/** La tabla de parejas: cada divisor e entre 4 y 39 encima de su pareja 3960/e, que tiene tres cifras. */
const tablaParejas = (P, t) => {
  const xs = filaX(PEQ.length, 580, 56);
  P.push(texto(90, 340, 'e', { tam: 15, color: CIAN, alfa: ev(t, 0, 0.3) }));
  P.push(texto(90, 384, '3960 / e', { tam: 15, color: ORO, alfa: ev(t, 0, 0.3) }));
  PEQ.forEach((e, i) => {
    const a = cascada(t, i, PEQ.length, 0.1, 0.9);
    P.push(texto(xs[i], 340, String(e), { tam: 16, color: CIAN, alfa: a, mono: true }));
    P.push(texto(xs[i], 362, '↕', { tam: 12, color: GRIS, alfa: a * 0.7 }));
    P.push(texto(xs[i], 384, String(N2 / e), { tam: 16, color: ORO, alfa: a, mono: true }));
  });
};
export const animP2 = {
  id: 'f2627-anim2', W: 1100, H: 460,
  pasos: [
    { dur: 3600, texto: '$3960 = 2^3 \\cdot 3^2 \\cdot 5 \\cdot 11$ tiene $4 \\cdot 3 \\cdot 2 \\cdot 2 = 48$ divisores. Aquí están todos, en escala logarítmica.' },
    { dur: 4400, texto: 'Cada divisor $d$ tiene su pareja $3960/d$. En esta escala son simétricos respecto de $\\sqrt{3960} \\approx 63$, así que la franja de los de tres cifras <span class="o">[100, 999]</span> se refleja en la franja <span class="c">[3,96; 39,6]</span>.' },
    { dur: 4400, texto: 'Basta contar los divisores entre 4 y 39: 4, 5, 6, 8, 9, 10, 11, 12, 15, 18, 20, 22, 24, 30, 33 y 36. Son <span class="o">16</span>, y sus parejas son los 16 divisores de tres cifras.' },
    { dur: 3200, texto: 'Hay 900 enteros de tres cifras y 16 dividen a 3960: los que no lo dividen son $900 - 16 = 884$.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(linea([60, EJE], [1040, EJE], { color: GRIS, ancho: 1.4, alfa: 0.6 }));
    [1, 10, 100, 1000].forEach((v) => { P.push(linea([X2(v), EJE - 6], [X2(v), EJE + 6], { color: GRIS, alfa: 0.7 })); P.push(texto(X2(v), EJE + 72, String(v), { tam: 13, color: GRIS, alfa: 0.8, mono: true })); });
    if (paso === 0) {
      P.push(formula(550, 70, R`3960 = 2^3 \cdot 3^2 \cdot 5 \cdot 11`, 'f', ev(q(0), 0, 0.4), { tam: 28 }));
      puntos(P, ev(q(0), 0.3, 1));
      P.push(texto(550, 350, '48 divisores', { tam: 17, color: ORO, alfa: ev(q(0), 0.7, 1) }));
      return P;
    }
    const raiz = X2(Math.sqrt(N2));
    {
      const a1 = paso === 1 ? ev(q(1), 0, 0.4) : paso === 3 ? 0.45 : 1;
      banda(P, 100, 999, ORO, a1, 'tres cifras');
      banda(P, N2 / 999, N2 / 100, CIAN, paso === 1 ? ev(q(1), 0.5, 0.9) : a1, 'sus parejas');
      P.push(linea([raiz, EJE - 120], [raiz, EJE + 120], { color: VIOLETA, discontinua: true, alfa: a1 }));
      P.push(texto(raiz, EJE - 132, '√3960', { tam: 13, color: VIOLETA, alfa: a1 }));
    }
    puntos(P, 1, { luz: paso >= 2 ? [...PEQ, ...TRES] : [] });
    if (paso === 1) {
      [[5, 792], [11, 360], [36, 110]].forEach(([e, d], i) => P.push(trazo(arco([X2(e), EJE - 8], [X2(d), EJE - 8], 0.45), { color: VIOLETA, ancho: 1.6, alfa: ev(q(1), 0.4 + i * 0.15, 0.7 + i * 0.15) })));
    }
    if (paso === 2) {
      PEQ.forEach((e, i) => P.push(trazo(arco([X2(e), EJE + 8], [X2(N2 / e), EJE + 8], -0.3), { color: ORO, ancho: 1.1, alfa: 0.55 * cascada(q(2), i, PEQ.length) })));
      tablaParejas(P, q(2));
    }
    if (paso === 3) P.push(formula(550, 370, R`900 - 16 = 884`, 'r', ev(q(3), 0, 0.4), { tam: 36 }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. sumas parciales en el reloj módulo n
const reloj = (P, cx, cy, r, n, a, { color = GRIS } = {}) => {
  P.push(circulo(cx, cy, r, { color, ancho: 1.2, alfa: a * 0.6 }));
  const pos = [];
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    pos.push([cx + Math.sin(t) * r, cy - Math.cos(t) * r]);
  }
  return pos;
};
/** Dibuja la secuencia de residuos sobre el reloj, en orden; `rojo` marca el índice en que se repite uno. */
const recorrido = (P, pos, res, t, { rojo = -1, sumas = null } = {}) => {
  const vistos = new Map();
  res.forEach((r, i) => {
    const a = cascada(t, i, res.length, 0.05, 0.85);
    if (i > 0) P.push(linea(pos[res[i - 1]], pos[r], { color: i === rojo ? ROJO : ORO, ancho: 2.2, alfa: a * 0.8, hasta: a }));
    vistos.set(r, (vistos.get(r) ?? 0) + (a > 0.5 ? 1 : 0));
    if (sumas) P.push(texto(pos[r][0] + (pos[r][0] >= pos[0][0] ? 34 : -34), pos[r][1] - 2, `S${i + 1}`, { tam: 12, color: i === rojo ? ROJO : ORO, alfa: a * 0.9 }));
  });
  return vistos;
};
const numeros = (P, pos, n, vistos, { rojo = null } = {}) => pos.forEach(([x, y], r) => {
  const v = vistos.get(r) ?? 0;
  P.push(orbe(x, y, String(r), { r: 20, color: r === rojo ? ROJO : v ? ORO : GRIS, alfa: v ? 1 : 0.5, brillo: v ? 12 : 0, tamLetra: 15 }));
});
const fila = (P, s, y, a, { x0 = 550, color = VIOLETA, d = 46 } = {}) => s.forEach((c, i) => {
  const x = filaX(s.length, x0, d)[i];
  P.push(caja(x - 19, y - 19, 38, 38, { color, radio: 8, alfa: a, alfaRelleno: 0.12 }));
  P.push(texto(x, y, String(c), { tam: 17, color: BLANCO, alfa: a, mono: true }));
});
export const visP3 = {
  id: 'f2627-vis3', W: 1100, H: 440,
  pasos: [
    { dur: 3800, texto: 'Con $n = 4$ y la permutación (4, 1, 2, 3): las sumas parciales 4, 5, 7, 10 dejan restos 0, 1, 3, 2 entre 4. Pasan por todos: <span class="o">sirve</span>.' },
    { dur: 3600, texto: 'Con $n = 3$ y (1, 2, 3): las sumas 1, 3, 6 dejan restos 1, 0, 0. El 0 se repite y el 2 no aparece: <span class="rj">no sirve</span>. Hay que decidir para qué $n$ existe alguna que sirva.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      fila(P, [4, 1, 2, 3], 80, ev(q(0), 0, 0.3), { x0: 300 });
      const pos = reloj(P, 720, 250, 130, 4, 1);
      numeros(P, pos, 4, recorrido(P, pos, [0, 1, 3, 2], q(0), { sumas: true }));
      return P;
    }
    fila(P, [1, 2, 3], 80, ev(q(1), 0, 0.3), { x0: 300 });
    const pos = reloj(P, 720, 250, 130, 3, 1);
    numeros(P, pos, 3, recorrido(P, pos, [1, 0, 0], q(1), { rojo: 2 }), { rojo: ev(q(1), 0.8, 1) > 0.5 ? 0 : null });
    return P;
  },
};
const ZIG8 = [8, 1, 6, 3, 4, 5, 2, 7];
const restos = (perm, n) => { let s = 0; return perm.map((a) => (s = (s + a) % n)); };
export const animP3 = {
  id: 'f2627-anim3', W: 1100, H: 480,
  pasos: [
    { dur: 4200, texto: 'Si $n$ no va primero, $n = a_k$ con $k \\ge 2$ y $S_k = S_{k-1} + n \\equiv S_{k-1}$: dos sumas en la misma casilla. Con $n = 6$ y $(1, 6, \\ldots)$: $S_1 = 1$, $S_2 = 7 \\equiv 1$. Así que $a_1 = n$ y $S_1 \\equiv 0$.' },
    { dur: 4200, texto: 'Si $n$ es impar, $S_n = \\frac{n(n+1)}{2} = n \\cdot \\frac{n+1}{2} \\equiv 0$: la última suma <span class="rj">vuelve al 0</span>, donde ya cayó $S_1$. Con $n = 5$: $S_1 = 5$ y $S_5 = 15$. Solo $n = 1$ se salva.' },
    { dur: 5200, texto: 'Si $n$ es par, $(n, 1, n-2, 3, n-4, 5, \\ldots, 2, n-1)$ sirve: las sumas caen en $0, 1, -1, 2, -2, \\ldots$, un zigzag que pasa por todas las casillas. Con $n = 8$: (8, 1, 6, 3, 4, 5, 2, 7).' },
    { dur: 3000, texto: 'Existe exactamente para $n = 1$ y para todo $n$ par.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      fila(P, [1, 6, '…'], 70, ev(q(0), 0, 0.3), { x0: 300, color: CIAN });
      const pos = reloj(P, 720, 260, 140, 6, 1);
      numeros(P, pos, 6, recorrido(P, pos, [1, 1], q(0), { rojo: 1 }), { rojo: ev(q(0), 0.6, 0.9) > 0.5 ? 1 : null });
      P.push(texto(pos[1][0] + 52, pos[1][1], 'S₁ y S₂', { tam: 14, color: ROJO, alfa: ev(q(0), 0.6, 0.9) }));
      P.push(texto(300, 300, 'S₂ = S₁ + 6 ≡ S₁', { tam: 20, color: ROJO, alfa: ev(q(0), 0.5, 0.9) }));
      return P;
    }
    if (paso === 1) {
      fila(P, [5, '·', '·', '·', '·'], 70, ev(q(1), 0, 0.3), { x0: 300, color: CIAN });
      const pos = reloj(P, 720, 260, 140, 5, 1);
      const v = new Map([[0, 1]]);
      numeros(P, pos, 5, v, { rojo: ev(q(1), 0.5, 0.8) > 0.5 ? 0 : null });
      P.push(texto(300, 260, 'S₁ = 5 ≡ 0', { tam: 20, color: ORO, alfa: ev(q(1), 0.1, 0.4) }));
      P.push(texto(300, 320, 'S₅ = 15 ≡ 0', { tam: 20, color: ROJO, alfa: ev(q(1), 0.5, 0.8) }));
      return P;
    }
    if (paso === 2) {
      fila(P, ZIG8, 60, ev(q(2), 0, 0.25), { x0: 550, color: CIAN, d: 52 });
      const pos = reloj(P, 550, 275, 150, 8, 1);
      numeros(P, pos, 8, recorrido(P, pos, restos(ZIG8, 8), q(2), { sumas: true }));
      return P;
    }
    P.push(formula(550, 240, R`n = 1 \quad\text{o}\quad n \text{ par}`, 'fin', ev(q(3), 0, 0.4), { tam: 40 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. diecisiete personas, tres temas
const enCirculo = (n, cx, cy, r, giro = 0) => Array.from({ length: n }, (_, i) => { const t = giro + (2 * Math.PI * i) / n; return [cx + Math.sin(t) * r, cy - Math.cos(t) * r]; });
const TEMA = [CIAN, ROSA, VIOLETA];
export const visP4 = {
  id: 'f2627-vis4', W: 1100, H: 440,
  pasos: [
    { dur: 3600, texto: 'Cada persona es un punto y cada carta una línea, del color de su tema. Tres personas que se escriben sobre el mismo tema son un <span class="o">triángulo de un solo color</span>.' },
    { dur: 4000, texto: 'Con pocas personas se puede evitar: 5 personas y 2 temas, el pentágono en un tema y la estrella en el otro, no tienen ningún triángulo de un color. La pregunta dice que con 17 personas y 3 temas ya no se puede.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      const v = enCirculo(4, 550, 230, 130, Math.PI / 4);
      const col = { '0-1': 0, '1-2': 0, '0-2': 0, '2-3': 1, '0-3': 2, '1-3': 1 };
      Object.entries(col).forEach(([k, c], i) => { const [a, b] = k.split('-').map(Number); const tri = c === 0; P.push(linea(v[a], v[b], { color: TEMA[c], ancho: tri ? 3.4 : 2, alfa: cascada(q(0), i, 6), brillo: tri ? 10 : 0 })); });
      v.forEach(([x, y], i) => P.push(orbe(x, y, '', { r: 14, color: [0, 1, 2].includes(i) ? ORO : VIOLETA, alfa: ev(q(0), 0, 0.3) })));
      return P;
    }
    const v = enCirculo(5, 550, 235, 150);
    for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
      const lado = b - a === 1 || b - a === 4;
      P.push(linea(v[a], v[b], { color: lado ? CIAN : ROSA, ancho: 2.2, alfa: ev(q(1), lado ? 0 : 0.35, lado ? 0.35 : 0.7) }));
    }
    v.forEach(([x, y]) => P.push(orbe(x, y, '', { r: 14, color: VIOLETA })));
    P.push(texto(550, 420, 'ningún triángulo de un solo color', { tam: 16, color: GRIS, alfa: ev(q(1), 0.7, 1) }));
    return P;
  },
};
// Una coloración fija de las 15 cartas entre las 6 (temas 2 y 3) y su triángulo de un color, buscado al cargar.
const SEIS = enCirculo(6, 760, 250, 135);
const color6 = (i, j) => ([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 5], [0, 2], [3, 5]].some(([a, b]) => (a === i && b === j) || (a === j && b === i)) ? 1 : 2);
const TRI6 = (() => { for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) if (color6(a, b) === color6(a, c) && color6(a, b) === color6(b, c)) return [a, b, c]; return null; })();
export const animP4 = {
  id: 'f2627-anim4', W: 1100, H: 500,
  pasos: [
    { dur: 4400, texto: 'Fija a una persona $A$. Escribe a 16 personas sobre 3 temas: por el palomar, con al menos $\\lceil 16/3 \\rceil = 6$ de ellas trata <span class="c">el mismo tema</span>.' },
    { dur: 4000, texto: 'Mira a esas 6. Si dos de ellas se escriben sobre ese mismo tema, con $A$ forman un triángulo de un color: ya está.' },
    { dur: 4600, texto: 'Si no, entre las 6 solo hay <span class="rs">otros dos temas</span>. Por «Seis personas», seis puntos con líneas de dos colores siempre tienen un triángulo de un color: <span class="o">tres que hablan del mismo tema</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const A = [180, 250];
    // las 16 en abanico a la derecha de A, agrupadas por tema
    const otros = Array.from({ length: 16 }, (_, i) => { const t = (-72 + (i + (i >= 6) * 0.8 + (i >= 11) * 0.8) * (144 / 16.6)) * (Math.PI / 180); return [180 + 560 * Math.cos(t), 250 + 215 * Math.sin(t)]; });
    if (paso === 0) {
      const tema = (i) => (i < 6 ? 0 : i < 11 ? 1 : 2);
      otros.forEach((p, i) => P.push(linea(A, p, { color: TEMA[tema(i)], ancho: tema(i) === 0 ? 2.6 : 1.4, alfa: cascada(q(0), i, 16, 0, 0.6) * (tema(i) === 0 ? 1 : 0.55), brillo: tema(i) === 0 ? 8 : 0 })));
      otros.forEach(([x, y], i) => P.push(orbe(x, y, '', { r: 11, color: TEMA[tema(i)], alfa: 0.4 + 0.6 * ev(q(0), 0, 0.3) })));
      P.push(orbe(A[0], A[1], 'A', { r: 20, color: ORO, tamLetra: 17 }));
      [[2.5, '6 · mismo tema', CIAN], [8, '5', ROSA], [13, '5', VIOLETA]].forEach(([i, t, c]) => { const [x, y] = otros[Math.floor(i)]; P.push(texto(x + 70, y, t, { tam: 16, color: c, alfa: ev(q(0), 0.6, 0.9), ancla: 'l' })); });
      return P;
    }
    // las 6 del mismo tema, en hexágono a la derecha
    SEIS.forEach((p) => P.push(linea(A, p, { color: CIAN, ancho: 2, alfa: 0.5 })));
    if (paso === 1) {
      P.push(linea(SEIS[0], SEIS[2], { color: CIAN, ancho: 3.4, alfa: ev(q(1), 0.3, 0.6), brillo: 10 }));
      P.push(linea(A, SEIS[0], { color: ORO, ancho: 3.4, alfa: ev(q(1), 0.5, 0.8), brillo: 10 }));
      P.push(linea(A, SEIS[2], { color: ORO, ancho: 3.4, alfa: ev(q(1), 0.5, 0.8), brillo: 10 }));
      P.push(linea(SEIS[0], SEIS[2], { color: ORO, ancho: 3.4, alfa: ev(q(1), 0.6, 0.9), brillo: 12 }));
    } else {
      for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
        const enTri = TRI6.includes(a) && TRI6.includes(b);
        P.push(linea(SEIS[a], SEIS[b], { color: TEMA[color6(a, b)], ancho: enTri ? 3.4 : 1.8, alfa: (enTri ? 1 : 0.6) * ev(q(2), 0, 0.5), brillo: enTri ? 12 : 0 }));
      }
    }
    SEIS.forEach(([x, y], i) => P.push(orbe(x, y, '', { r: 14, color: paso === 2 && TRI6.includes(i) ? ORO : CIAN })));
    P.push(orbe(A[0], A[1], 'A', { r: 20, color: ORO, tamLetra: 17 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. qué es cotejar
const celdas = (P, s, y, a, { x0 = 550, color = CIAN, d = 58, marca = [] } = {}) => [...s].map((c, i) => {
  const x = filaX(s.length, x0, d)[i];
  P.push(caja(x - 24, y - 24, 48, 48, { color: marca.includes(i) ? ORO : color, radio: 9, alfa: a, alfaRelleno: 0.12 }));
  P.push(texto(x, y, c, { tam: 22, color: BLANCO, alfa: a, mono: true }));
  return x;
});
export const visP5 = {
  id: 'f2627-vis5', W: 1100, H: 420,
  pasos: [
    { dur: 4400, texto: '<code>1?*0|10110</code> se acepta: <code>1</code> casa con 1, <code>?</code> con 0, <code>*</code> se queda con <span class="o">11</span> y el <code>0</code> final con el 0 final.' },
    { dur: 3800, texto: '<code>1?0|1000</code> se rechaza: sin <code>*</code>, la expresión casa con cadenas de su mismo largo, 3, y <code>1000</code> tiene 4. La máquina tiene que decidir esto para cualquier entrada.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      const xe = celdas(P, '1?*0', 110, ev(q(0), 0, 0.3), { x0: 550, d: 120 });
      const xw = celdas(P, '10110', 300, ev(q(0), 0.1, 0.4), { x0: 550, color: VIOLETA, marca: [2, 3] });
      [[0, 0], [1, 1], [3, 4]].forEach(([i, j], k) => P.push(linea([xe[i], 136], [xw[j], 274], { color: ORO, ancho: 2, alfa: ev(q(0), 0.3 + k * 0.15, 0.55 + k * 0.15) })));
      P.push(linea([xe[2], 136], [xw[2], 274], { color: ORO, ancho: 2, alfa: ev(q(0), 0.6, 0.85), discontinua: true }));
      P.push(linea([xe[2], 136], [xw[3], 274], { color: ORO, ancho: 2, alfa: ev(q(0), 0.6, 0.85), discontinua: true }));
      P.push(texto(130, 110, 'E', { tam: 18, color: CIAN }));
      P.push(texto(130, 300, 'w', { tam: 18, color: VIOLETA }));
      return P;
    }
    celdas(P, '1?0', 110, ev(q(1), 0, 0.3), { x0: 550 });
    celdas(P, '1000', 300, ev(q(1), 0.1, 0.4), { x0: 550, color: VIOLETA, marca: [] });
    P.push(texto(550, 205, 'largo 3 ≠ largo 4', { tam: 20, color: ROJO, alfa: ev(q(1), 0.4, 0.8) }));
    P.push(texto(130, 110, 'E', { tam: 18, color: CIAN }));
    P.push(texto(130, 300, 'w', { tam: 18, color: VIOLETA }));
    return P;
  },
};
