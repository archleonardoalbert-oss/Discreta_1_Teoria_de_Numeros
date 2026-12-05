// Mundial 2024: las visualizaciones (para entender qué se pide) y las animaciones de las soluciones.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, linea, luz, orbe, texto } from '../../../motor/primitivas.js';
import { ev } from '../../../motor/tiempo.js';
import { cascada, filaX, formula } from '../../../motor/kit.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. a! b! | (a + b)!
export const anim1 = {
  id: 'm24-anim1', W: 1100, H: 480,
  pasos: [
    { dur: 3400, texto: 'Con $a = 2$ y $b = 3$: 5 personas distintas se ponen en fila de $5! = 120$ formas.' },
    { dur: 3600, texto: 'Hay $a$ de un equipo (<span class="v">violeta</span>) y $b$ del otro (<span class="c">cian</span>). Una fila se puede construir en tres decisiones.' },
    { dur: 4200, texto: 'Primero, qué posiciones son del equipo violeta: $\\binom{a+b}{a}$. Luego, en qué orden van los violetas: $a!$. Y los cian: $b!$.' },
    { dur: 3600, texto: 'Así $(a+b)! = \\binom{a+b}{a}\\,a!\\,b!$. El número combinatorio cuenta subconjuntos, luego es entero: <span class="o">$a!\\,b! \\mid (a+b)!$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], xs = filaX(5, 550, 110), equipo = [0, 1, 0, 1, 1];
    xs.forEach((x, i) => {
      const color = paso === 0 ? BLANCO : equipo[i] ? CIAN : VIOLETA;
      P.push(orbe(x, 130, ['A', 'B', 'C', 'D', 'E'][i], { r: 28, color, alfa: paso === 0 ? cascada(q(0), i, 5, 0, 0.6) : 1, tamLetra: 18 }));
    });
    if (paso === 0) P.push(formula(550, 270, R`5! = 120 \text{ filas}`, 'f', ev(q(0), 0.5, 0.9), { tam: 28 }));
    if (paso === 2) {
      xs.forEach((x, i) => P.push(caja(x - 34, 180, 68, 30, { color: equipo[i] ? CIAN : VIOLETA, radio: 6, alfa: ev(q(2), 0, 0.3), alfaRelleno: 0.12 })));
      P.push(formula(550, 300, R`\underbrace{\binom{5}{2}}_{\text{posiciones}} \cdot \underbrace{2!}_{\text{violetas}} \cdot \underbrace{3!}_{\text{cian}} = 10 \cdot 2 \cdot 6 = 120`, 'tres', ev(q(2), 0.3, 0.8), { tam: 26 }));
    }
    if (paso === 3) {
      P.push(formula(550, 270, R`(a+b)! = \binom{a+b}{a}\, a!\, b!`, 'id', ev(q(3), 0, 0.4), { tam: 30 }));
      P.push(formula(550, 370, R`\frac{(a+b)!}{a!\,b!} = \binom{a+b}{a} \in \mathbb{Z}`, 'ent', ev(q(3), 0.4, 0.8), { tam: 28, color: ORO }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 2. x⁵⁹ ≡ 604 (mod 2013)
const COLP = { 3: VIOLETA, 11: CIAN, 61: ROSA };
export const anim2 = {
  id: 'm24-anim2', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: '$2013 = 3 \\cdot 11 \\cdot 61$, tres primos. Se resuelve la congruencia en cada uno y luego se juntan las respuestas.' },
    { dur: 4000, texto: 'Módulo 3: $604 \\equiv 1$, así que $3 \\nmid x$ y $x^2 \\equiv 1$. Entonces $x^{59} = x \\cdot (x^2)^{29} \\equiv x$: <span class="v">$x \\equiv 1$</span>.' },
    { dur: 4200, texto: 'Módulo 11: por Fermat $x^{10} \\equiv 1$, luego $x^{60} \\equiv 1$ y $x^{59} \\equiv x^{-1}$. Como $604 \\equiv 10 \\equiv -1$: $x^{-1} \\equiv -1$, <span class="c">$x \\equiv 10$</span>.' },
    { dur: 4200, texto: 'Módulo 61: $x^{60} \\equiv 1$, así que $x^{-1} \\equiv 604 \\equiv 55$ y $x$ es el inverso de 55: <span class="r">$x \\equiv 10$</span>, porque $55 \\cdot 10 = 550 = 9 \\cdot 61 + 1$.' },
    { dur: 3600, texto: 'Por el Teorema Chino hay una única solución módulo 2013, y $x = 10$ cumple las tres: <span class="o">$x \\equiv 10 \\pmod{2013}$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(formula(550, 60, R`x^{59} \equiv 604 \pmod{2013}`, 'enun', 1, { tam: 26 }));
    [3, 11, 61].forEach((p, i) => {
      const x = 250 + i * 300, a = paso === 0 ? cascada(q(0), i, 3, 0.2, 0.9) : paso === i + 1 ? 1 : paso > i + 1 ? 0.85 : 0.35;
      P.push(orbe(x, 150, String(p), { r: 32, color: COLP[p], alfa: a, brillo: paso === i + 1 ? 18 : 6, tamLetra: 18 }));
      if (paso > i) P.push(formula(x, 240, R`x \equiv ${p === 3 ? 1 : 10} \pmod{${p}}`, `sol${p}`, paso === i + 1 ? ev(q(i + 1), 0.6, 1) : 1, { tam: 22, color: COLP[p] }));
    });
    if (paso === 1) P.push(formula(550, 360, R`x^{59} = x\,(x^2)^{29} \equiv x \equiv 604 \equiv 1 \pmod 3`, 'p3', ev(q(1), 0.1, 0.5), { tam: 22 }));
    if (paso === 2) P.push(formula(550, 360, R`x^{60} \equiv 1 \ \Rightarrow\ x^{59} \equiv x^{-1} \equiv 604 \equiv -1 \pmod{11}`, 'p11', ev(q(2), 0.1, 0.5), { tam: 22 }));
    if (paso === 3) P.push(formula(550, 360, R`x^{-1} \equiv 55 \pmod{61},\quad 55 \cdot 10 = 550 \equiv 1`, 'p61', ev(q(3), 0.1, 0.5), { tam: 22 }));
    if (paso === 4) P.push(formula(550, 380, R`x \equiv 10 \pmod{2013}`, 'fin', ev(q(4), 0.2, 0.6), { tam: 32, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. más de la mitad de {1, …, 2n}
const ELEGIDOS = [1, 4, 5, 7, 8, 11, 13, 14, 16, 19, 20];
const rejilla20 = (P, a, { cajas = 0, par = false } = {}) => {
  for (let k = 1; k <= 20; k++) {
    const i = k - 1, x = 145 + (i % 10) * 90, y = 120 + Math.floor(i / 10) * 110, el = ELEGIDOS.includes(k), resalta = par && (k === 7 || k === 8);
    P.push(orbe(x, y, String(k), { r: 24, color: resalta ? ORO : el ? VIOLETA : GRIS, alfa: a * (el ? 1 : 0.45), brillo: resalta ? 18 : el ? 8 : 0, tamLetra: 15 }));
  }
  if (cajas) for (let j = 0; j < 10; j++) { const i = 2 * j, x = 145 + (i % 10) * 90, y = 120 + Math.floor(i / 10) * 110; P.push(caja(x - 36, y - 34, 162, 68, { color: CIAN, radio: 34, alfa: cajas * 0.7, alfaRelleno: 0.03 })); }
};
export const vis3 = {
  id: 'm24-vis3', W: 1100, H: 400,
  pasos: [
    { dur: 3200, texto: 'Un caso pequeño del mismo problema: de $\\{1, \\ldots, 20\\}$ se eligen 11, más de la mitad.' },
    { dur: 2800, texto: 'Hay que asegurar que, se elijan como se elijan, siempre hay dos sin divisores comunes (salvo el 1). Con 2000 y más de 1001 es lo mismo, a lo grande.' },
  ],
  primitivas({ q }) { const P = []; rejilla20(P, ev(q(0), 0, 0.6)); return P; },
};
export const anim3 = {
  id: 'm24-anim3', W: 1100, H: 400,
  pasos: [
    { dur: 3600, texto: 'Se agrupan los números en parejas de consecutivos: $(1, 2), (3, 4), \\ldots, (1999, 2000)$. Son 1000 casillas.' },
    { dur: 3400, texto: 'Más de 1001 elegidos en 1000 casillas: por el palomar, alguna pareja tiene sus dos números elegidos. Aquí, el 7 y el 8.' },
    { dur: 3400, texto: 'Dos consecutivos son coprimos: un divisor común de $k$ y $k + 1$ divide a su diferencia, 1.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    rejilla20(P, 1, { cajas: paso === 0 ? ev(q(0), 0.2, 0.8) : 1, par: paso >= 1 });
    if (paso === 2) P.push(formula(550, 360, R`d \mid k \ \text{y}\ d \mid k + 1 \ \Rightarrow\ d \mid 1`, 'cop', ev(q(2), 0.2, 0.6), { tam: 24 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. pelotas en urnas
const COLB = { R: ROJO, A: CIAN, V: [120, 220, 140] };
const urnas = (P, contenido, y, a, { resalta = -1 } = {}) => contenido.forEach((bolas, i) => {
  const x = 150 + i * 115;
  P.push(caja(x - 40, y - 46, 80, 92, { color: i === resalta ? ORO : GRIS, radio: 12, alfa: a * 0.8, alfaRelleno: 0.03 }));
  [...bolas].forEach((b, k) => P.push(luz(x + (bolas.length === 2 ? (k ? 14 : -14) : 0), y + 10, { r: 13, color: COLB[b], alfa: a, brillo: 8 })));
  P.push(texto(x, y + 62, String(i + 1), { tam: 12, color: GRIS, alfa: a }));
});
export const vis4 = {
  id: 'm24-vis4', W: 1100, H: 440,
  pasos: [
    { dur: 3400, texto: 'Hay 3 pelotas <span class="rj">rojas</span>, 3 <span class="c">azules</span> y 3 verdes; las de un mismo color son iguales. Las 8 urnas son distintas.' },
    { dur: 3400, texto: 'Un reparto válido: ninguna urna vacía. Aquí sobra una pelota verde: no hace falta usarlas todas.' },
    { dur: 3000, texto: 'Otro reparto válido, con las 9 pelotas: una urna lleva dos.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      ['R', 'R', 'R', 'A', 'A', 'A', 'V', 'V', 'V'].forEach((b, i) => P.push(luz(filaX(9, 550, 60)[i], 120, { r: 16, color: COLB[b], alfa: cascada(q(0), i, 9, 0, 0.6), brillo: 8 })));
      urnas(P, Array(8).fill(''), 290, ev(q(0), 0.5, 0.9));
      return P;
    }
    if (paso === 1) { urnas(P, ['R', 'A', 'V', 'R', 'A', 'V', 'R', 'A'], 200, ev(q(1), 0, 0.6)); P.push(luz(1000, 360, { r: 13, color: COLB.V, alfa: ev(q(1), 0.5, 0.9) })); P.push(texto(1000, 395, 'sobra', { tam: 13, color: GRIS, alfa: ev(q(1), 0.5, 0.9) })); return P; }
    urnas(P, ['R', 'AV', 'V', 'R', 'A', 'V', 'R', 'A'], 200, ev(q(2), 0, 0.6), { resalta: 1 });
    return P;
  },
};
export const anim4 = {
  id: 'm24-anim4', W: 1100, H: 520,
  pasos: [
    { dur: 3400, texto: 'Para que no quede ninguna urna vacía hacen falta al menos 8 pelotas: se usan 8 o las 9. Dos casos.' },
    { dur: 4400, texto: 'Con 8, hay una por urna y sobra una pelota, de 3 colores posibles. Si sobra una roja, el reparto es una palabra con 2 R, 3 A y 3 V: $\\frac{8!}{2!\\,3!\\,3!} = 560$. Por 3 colores: 1680.' },
    { dur: 4400, texto: 'Con 9, una urna lleva 2. Si son del mismo color (3 colores): la urna (8) y las otras 7 pelotas en fila, $\\frac{7!}{1!\\,3!\\,3!} = 140$: $3 \\cdot 8 \\cdot 140 = 3360$.' },
    { dur: 4400, texto: 'Si son de colores distintos (3 parejas de colores): $8 \\cdot \\frac{7!}{2!\\,2!\\,3!} = 8 \\cdot 210$, por 3: 5040.' },
    { dur: 3400, texto: 'En total, $1680 + 3360 + 5040 = $ <span class="o">10080</span> repartos.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      urnas(P, ['R', 'A', 'V', 'R', 'A', 'V', 'R', 'A'], 140, ev(q(0), 0, 0.4));
      urnas(P, ['R', 'AV', 'V', 'R', 'A', 'V', 'R', 'A'], 330, ev(q(0), 0.4, 0.8), { resalta: 1 });
      P.push(texto(1040, 140, '8', { tam: 22, color: ORO, alfa: ev(q(0), 0.2, 0.5) }));
      P.push(texto(1040, 330, '9', { tam: 22, color: ORO, alfa: ev(q(0), 0.6, 0.9) }));
      return P;
    }
    if (paso === 1) {
      urnas(P, ['A', 'R', 'V', 'A', 'V', 'R', 'A', 'V'], 140, 1);
      P.push(texto(1040, 140, 'sobra R', { tam: 15, color: ROJO }));
      P.push(formula(550, 330, R`\frac{8!}{2!\,3!\,3!} = 560,\qquad 3 \cdot 560 = 1680`, 'c1', ev(q(1), 0.3, 0.7), { tam: 26 }));
      return P;
    }
    if (paso === 2) {
      urnas(P, ['A', 'RR', 'V', 'A', 'V', 'A', 'V', 'V'], 140, 1, { resalta: 1 });
      P.push(formula(550, 330, R`3 \cdot 8 \cdot \frac{7!}{1!\,3!\,3!} = 3 \cdot 8 \cdot 140 = 3360`, 'c2', ev(q(2), 0.3, 0.7), { tam: 26 }));
      return P;
    }
    if (paso === 3) {
      urnas(P, ['V', 'RA', 'V', 'A', 'R', 'V', 'A', 'R'], 140, 1, { resalta: 1 });
      P.push(formula(550, 330, R`3 \cdot 8 \cdot \frac{7!}{2!\,2!\,3!} = 3 \cdot 8 \cdot 210 = 5040`, 'c3', ev(q(3), 0.3, 0.7), { tam: 26 }));
      return P;
    }
    P.push(formula(550, 200, R`1680 + 3360 + 5040 = 10080`, 'tot', ev(q(4), 0, 0.5), { tam: 34, color: ORO }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. subconjuntos sin consecutivos ni 1 y n
const linea5 = (P, n, sel, y, a, { mal = false, x0 = 550 } = {}) => {
  const xs = filaX(n, x0, 70);
  xs.forEach((x, i) => P.push(orbe(x, y, String(i + 1), { r: 22, color: sel.includes(i + 1) ? (mal ? ROJO : ORO) : GRIS, alfa: a * (sel.includes(i + 1) ? 1 : 0.5), tamLetra: 14 })));
};
export const vis5 = {
  id: 'm24-vis5', W: 1100, H: 440,
  pasos: [
    { dur: 3200, texto: 'Con $n = 5$: {1, 3} y {2, 5} valen; no tienen dos números consecutivos.' },
    { dur: 3400, texto: '{3, 4} <span class="rj">no</span> vale (consecutivos), y {1, 5} tampoco: el 1 y el $n$ no pueden estar a la vez.' },
    { dur: 2600, texto: 'Se pide una recurrencia para cuántos subconjuntos válidos hay, usando una sucesión ya conocida.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    linea5(P, 5, [1, 3], 80, ev(q(0), 0, 0.4), { x0: 300 });
    linea5(P, 5, [2, 5], 80, ev(q(0), 0.3, 0.7), { x0: 800 });
    if (paso >= 1) { linea5(P, 5, [3, 4], 220, paso === 1 ? ev(q(1), 0, 0.4) : 1, { mal: true, x0: 300 }); linea5(P, 5, [1, 5], 220, paso === 1 ? ev(q(1), 0.3, 0.7) : 1, { mal: true, x0: 800 }); }
    if (paso === 2) P.push(texto(550, 360, '¿cuántos válidos para cada n?', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};
export const anim5 = {
  id: 'm24-anim5', W: 1100, H: 500,
  pasos: [
    { dur: 4400, texto: 'Primero, sin la condición de 1 y $n$: los subconjuntos de $\\{1, \\ldots, m\\}$ sin consecutivos, $C_m$. Con el $m$ o sin él: $C_m = C_{m-1} + C_{m-2}$, $C_1 = 2$, $C_2 = 3$. Es Fibonacci: $C_m = F_{m+2}$.' },
    { dur: 3800, texto: 'Ahora el problema. Si $n$ no está, queda cualquier subconjunto válido de $\\{1, \\ldots, n-1\\}$ sin consecutivos: $C_{n-1} = F_{n+1}$.' },
    { dur: 4000, texto: 'Si $n$ está, no pueden estar ni $n - 1$ ni 1: queda un subconjunto sin consecutivos de $\\{2, \\ldots, n-2\\}$, que tiene $n - 3$ números: $C_{n-3} = F_{n-1}$.' },
    { dur: 3800, texto: '$L_n = F_{n-1} + F_{n+1}$. Como las dos cumplen la regla de Fibonacci, $L_n = L_{n-1} + L_{n-2}$, con $L_3 = 4$, $L_4 = 7$: 11, 18, 29, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      P.push(formula(550, 110, R`C_m = \underbrace{C_{m-1}}_{\text{sin } m} + \underbrace{C_{m-2}}_{\text{con } m}`, 'cm', ev(q(0), 0, 0.4), { tam: 28 }));
      [2, 3, 5, 8, 13, 21].forEach((v, i) => P.push(orbe(filaX(6, 550, 110)[i], 280, String(v), { r: 26, color: CIAN, alfa: cascada(q(0), i, 6, 0.4, 1), tamLetra: 15 })));
      filaX(6, 550, 110).forEach((x, i) => P.push(formula(x, 335, R`C_{${i + 1}}`, `c${i}`, cascada(q(0), i, 6, 0.4, 1), { tam: 18, color: GRIS })));
      return P;
    }
    if (paso === 1) { linea5(P, 7, [1, 4], 120, 1); P.push(caja(550 - 3 * 70 - 40, 85, 6 * 70 + 10, 70, { color: CIAN, radio: 14, alfa: ev(q(1), 0.2, 0.6), alfaRelleno: 0.04 })); P.push(formula(550, 270, R`n \notin S:\quad C_{n-1} = F_{n+1}`, 'sin', ev(q(1), 0.4, 0.8), { tam: 26, color: CIAN })); return P; }
    if (paso === 2) {
      linea5(P, 7, [3, 7], 120, 1);
      [1, 6].forEach((k) => P.push(texto(filaX(7, 550, 70)[k - 1], 170, '✗', { tam: 20, color: ROJO, alfa: ev(q(2), 0.2, 0.5) })));
      P.push(caja(filaX(7, 550, 70)[1] - 30, 85, 4 * 70 - 10, 70, { color: ROSA, radio: 14, alfa: ev(q(2), 0.3, 0.7), alfaRelleno: 0.04 }));
      P.push(formula(550, 280, R`n \in S:\quad C_{n-3} = F_{n-1}`, 'con', ev(q(2), 0.5, 0.9), { tam: 26, color: ROSA }));
      return P;
    }
    P.push(formula(550, 130, R`L_n = F_{n-1} + F_{n+1},\qquad L_n = L_{n-1} + L_{n-2}`, 'ln', ev(q(3), 0, 0.4), { tam: 28 }));
    [4, 7, 11, 18, 29, 47].forEach((v, i) => P.push(orbe(filaX(6, 550, 110)[i], 290, String(v), { r: 26, color: i < 2 ? CIAN : ORO, alfa: cascada(q(3), i, 6, 0.3, 1), tamLetra: 15 })));
    return P;
  },
};

// ---------------------------------------------------------------- 6. Torres de Hanói
const COLD = [ROSA, ORO, CIAN, VIOLETA];
/** torres: tres listas de discos (de abajo arriba, el número es el tamaño 1…n). */
const torres = (P, t, y0, a, { resalta = [] } = {}) => t.forEach((pila, k) => {
  const x = 250 + k * 300;
  P.push(linea([x, y0 - 170], [x, y0], { color: GRIS, ancho: 4, alfa: a * 0.7 }));
  P.push(linea([x - 120, y0], [x + 120, y0], { color: GRIS, ancho: 3, alfa: a * 0.7 }));
  pila.forEach((d, h) => P.push(caja(x - 25 - d * 22, y0 - 30 - h * 32, 50 + d * 44, 26, { color: COLD[d - 1], radio: 8, alfa: a * (resalta.length && !resalta.includes(d) ? 0.35 : 1), alfaRelleno: 0.35 })));
});
export const vis6 = {
  id: 'm24-vis6', W: 1100, H: 420,
  pasos: [
    { dur: 3000, texto: 'Con $n = 3$: los discos empiezan en la primera torre, de mayor (abajo) a menor. Hay que llevarlos todos a la tercera.' },
    { dur: 3200, texto: 'Se mueve un disco cada vez. Un movimiento válido: el pequeño a la torre del medio…' },
    { dur: 3200, texto: '…pero <span class="rj">nunca</span> un disco sobre otro más pequeño. Se pide el mínimo de movimientos, en forma cerrada.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) torres(P, [[3, 2, 1], [], []], 330, ev(q(0), 0, 0.5));
    if (paso === 1) torres(P, [[3, 2], [1], []], 330, 1);
    if (paso === 2) {
      torres(P, [[3], [1], []], 330, 1);
      // el 2 encima del 1, prohibido: se dibuja en rojo sobre la torre del medio
      P.push(caja(550 - 25 - 44, 330 - 30 - 32, 138, 26, { color: ROJO, radio: 8, alfa: ev(q(2), 0.2, 0.5), alfaRelleno: 0.2, brillo: 12 }));
      P.push(texto(550, 220, '✗', { tam: 30, color: ROJO, alfa: ev(q(2), 0.4, 0.7) }));
      P.push(texto(550, 110, 'un disco nunca encima de otro más pequeño', { tam: 18, color: ROJO, alfa: ev(q(2), 0.3, 0.7) }));
    }
    return P;
  },
};
export const anim6 = {
  id: 'm24-anim6', W: 1100, H: 480,
  pasos: [
    { dur: 4000, texto: 'Para mover el disco más grande, los $n - 1$ de encima tienen que estar todos juntos en otra torre: eso cuesta al menos $a_{n-1}$ movimientos.' },
    { dur: 3600, texto: 'Se mueve el grande (1 movimiento) y luego hay que volver a subirle los $n - 1$ encima: otros $a_{n-1}$. Así $a_n = 2a_{n-1} + 1$, y se consigue.' },
    { dur: 3600, texto: 'Sumando 1 a los dos lados: $a_n + 1 = 2(a_{n-1} + 1)$. La cantidad $a_n + 1$ se duplica en cada paso, empezando en $a_1 + 1 = 2$.' },
    { dur: 3400, texto: '$a_n + 1 = 2^n$, es decir, <span class="o">$a_n = 2^n - 1$</span>: 1, 3, 7, 15, 31, …' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { torres(P, [[4], [3, 2, 1], []], 330, 1, { resalta: [4] }); P.push(formula(550, 410, R`\ge a_{n-1}`, 'pre', ev(q(0), 0.4, 0.8), { tam: 26, color: CIAN })); return P; }
    if (paso === 1) {
      torres(P, [[], [3, 2, 1], [4]], 330, 1, { resalta: [4] });
      P.push(formula(550, 410, R`a_n = a_{n-1} + 1 + a_{n-1} = 2a_{n-1} + 1`, 'rec', ev(q(1), 0.3, 0.7), { tam: 26 }));
      return P;
    }
    if (paso === 2) {
      P.push(formula(550, 130, R`a_n + 1 = 2\,(a_{n-1} + 1)`, 'mas1', ev(q(2), 0, 0.4), { tam: 30 }));
      [2, 4, 8, 16, 32].forEach((v, i) => P.push(orbe(filaX(5, 550, 130)[i], 280, String(v), { r: 28, color: CIAN, alfa: cascada(q(2), i, 5, 0.3, 1), tamLetra: 15 })));
      return P;
    }
    P.push(formula(550, 150, R`a_n = 2^n - 1`, 'fin', ev(q(3), 0, 0.4), { tam: 36, color: ORO }));
    [1, 3, 7, 15, 31].forEach((v, i) => P.push(orbe(filaX(5, 550, 130)[i], 300, String(v), { r: 28, color: ORO, alfa: cascada(q(3), i, 5, 0.3, 1), tamLetra: 15 })));
    return P;
  },
};

