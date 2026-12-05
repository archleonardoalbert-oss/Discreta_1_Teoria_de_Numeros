// Prueba Final 2025: las visualizaciones (para entender qué se pide) y las animaciones de las soluciones.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, texto, trazo } from '../../../motor/primitivas.js';
import { ev, mix } from '../../../motor/tiempo.js';
import { cascada, filaX, formula, rotulo } from '../../../motor/kit.js';
import { combinaciones } from '../../../nucleo/cuentas.js';

const R = String.raw;

// ---------------------------------------------------------------- 1. 834 = múltiplo par de 15 + múltiplo par de 21
/** Una barra de longitud 834 partida en bloques de 30 (oro) y de 42 (cian); lo que no encaja, en rojo. */
function barra(P, a, y, alfa, { etiqueta = true } = {}) {
  const x0 = 110, w = 880, u = w / 834, b = 834 - a, n30 = a / 30, n42 = Math.floor(b / 42), sobra = b - n42 * 42;
  for (let i = 0; i < n30; i++) P.push(caja(x0 + i * 30 * u, y, 30 * u - 2, 40, { color: ORO, radio: 3, alfa, alfaRelleno: 0.35, brillo: 4 }));
  for (let i = 0; i < n42; i++) P.push(caja(x0 + a * u + i * 42 * u, y, 42 * u - 2, 40, { color: CIAN, radio: 3, alfa, alfaRelleno: 0.3, brillo: 4 }));
  if (sobra) P.push(caja(x0 + (a + n42 * 42) * u, y, sobra * u, 40, { color: ROJO, radio: 3, alfa, alfaRelleno: 0.5, brillo: 10 }));
  if (etiqueta) P.push(texto(x0 + (a * u) / 2, y + 58, `${a} = 30 · ${n30}`, { tam: 15, color: ORO, alfa }));
  if (etiqueta) P.push(texto(x0 + a * u + (b * u) / 2, y + 58, sobra ? `${b} = 42 · ${n42} + ${sobra}` : `${b} = 42 · ${n42}`, { tam: 15, color: sobra ? ROJO : CIAN, alfa }));
}
export const vis1 = {
  id: 'f25-vis1', W: 1100, H: 420,
  pasos: [
    { dur: 3000, texto: 'Hay que partir 834 en dos sumandos <b>pares y positivos</b>: uno múltiplo de 15 (en <span class="o">oro</span>) y otro múltiplo de 21 (en <span class="c">cian</span>).' },
    { dur: 3200, texto: 'Un intento que sirve: $120 + 714$. $120$ es par y múltiplo de 15, y $714 = 42 \\cdot 17$ es par y múltiplo de 21.' },
    { dur: 3200, texto: 'Un intento que <span class="rj">no</span> sirve: $150 + 684$. El 150 está bien, pero 684 no es múltiplo de 42: sobra un trozo.' },
    { dur: 2600, texto: 'La pregunta: ¿cuántas formas como la primera hay?' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(texto(550, 60, '834', { tam: 30, color: BLANCO, alfa: ev(q(0), 0, 0.4) }));
    P.push(caja(110, 100, 880, 40, { color: GRIS, radio: 4, alfa: paso === 0 ? ev(q(0), 0.2, 0.6) : 0.25, alfaRelleno: 0.05 }));
    if (paso >= 1) barra(P, 120, 180, paso === 1 ? ev(q(1), 0, 0.5) : 0.5);
    if (paso >= 2) barra(P, 150, 290, paso === 2 ? ev(q(2), 0, 0.5) : 0.5);
    if (paso === 3) P.push(texto(550, 390, '¿cuántas particiones como la de arriba?', { tam: 19, color: ORO, alfa: ev(q(3), 0.2, 0.7) }));
    return P;
  },
};

export const anim1 = {
  id: 'f25-anim1', W: 1100, H: 520,
  pasos: [
    { dur: 3200, texto: 'Par y múltiplo de 15 es lo mismo que múltiplo de 30; par y múltiplo de 21, múltiplo de 42. Se busca $30a + 42b = 834$ con $a, b \\ge 1$.' },
    { dur: 3000, texto: '$(30, 42) = 6$ divide a 834: hay soluciones. Dividiendo entre 6 queda una ecuación más limpia: $5a + 7b = 139$.' },
    { dur: 3400, texto: 'Las soluciones enteras son puntos de la cuadrícula sobre una recta. Una, por tanteo con el resto módulo 7: <span class="o">$(4, 17)$</span>.' },
    { dur: 3600, texto: 'De un punto al siguiente se avanza siempre igual: 7 en $a$ y −5 en $b$. Esa es la solución general.' },
    { dur: 3400, texto: 'Solo valen los de la zona $a, b \\ge 1$: <span class="o">4 puntos</span>, es decir, 4 formas.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso <= 1) {
      barra(P, 120, 150, ev(q(0), 0, 0.5));
      P.push(formula(550, 300, R`30a + 42b = 834`, 'ec', paso === 0 ? ev(q(0), 0.4, 0.8) : 1 - ev(q(1), 0, 0.3), { tam: 30 }));
      if (paso === 1) P.push(formula(550, 380, R`\div 6:\quad 5a + 7b = 139`, 'ec6', ev(q(1), 0.3, 0.7), { tam: 30 }));
      return P;
    }
    // el plano (a, b)
    const X = (a) => 150 + (a + 12) * 15, Y = (b) => 470 - (b + 6) * 12;
    P.push(linea([X(-12), Y(0)], [X(36), Y(0)], { color: GRIS, ancho: 1.2 }));
    P.push(linea([X(0), Y(-6)], [X(0), Y(30)], { color: GRIS, ancho: 1.2 }));
    P.push(texto(X(36) + 14, Y(0), 'a', { tam: 16, color: GRIS }));
    P.push(texto(X(0), Y(30) - 14, 'b', { tam: 16, color: GRIS }));
    if (paso === 4) P.push(caja(X(1), Y(30), X(36) - X(1), Y(1) - Y(30), { color: ORO, radio: 6, alfa: ev(q(4), 0, 0.4) * 0.6, alfaRelleno: 0.06 }));
    P.push(linea([X(-12), Y((139 + 60) / 7)], [X(36), Y((139 - 180) / 7)], { color: VIOLETA, ancho: 1.5, alfa: 0.7 }));
    P.push(formula(860, 70, R`5a + 7b = 139`, 'rec', 1, { tam: 22, color: VIOLETA }));
    const puntos = [-2, -1, 0, 1, 2, 3, 4].map((t) => [4 + 7 * t, 17 - 5 * t]);
    puntos.forEach(([a, b], i) => {
      const dentro = a >= 1 && b >= 1, visto = paso === 2 ? a === 4 : true;
      const al = paso === 2 ? ev(q(2), 0.4, 0.8) : paso === 3 ? (a === 4 ? 1 : cascada(q(3), i, 7, 0.1, 0.9)) : 1;
      if (!visto) return;
      P.push(luz(X(a), Y(b), { r: paso === 4 && dentro ? 9 : 6, color: paso === 4 ? (dentro ? ORO : GRIS) : ORO, alfa: al, brillo: paso === 4 && dentro ? 18 : 6 }));
      if (paso >= 3 && (paso === 4 ? dentro : true)) P.push(texto(X(a) + 12, Y(b) - 14, `(${a}, ${b})`, { tam: 13, color: paso === 4 ? ORO : GRIS, ancla: 'l', alfa: al }));
    });
    if (paso === 3) P.push(trazo([[X(4), Y(17)], [X(11), Y(17)], [X(11), Y(12)]], { color: CIAN, ancho: 2, alfa: ev(q(3), 0.2, 0.5) }));
    if (paso === 3) P.push(texto(X(7.5), Y(17) + 18, '+7', { tam: 14, color: CIAN, alfa: ev(q(3), 0.2, 0.5) }));
    if (paso === 3) P.push(texto(X(11) + 18, Y(14.5), '−5', { tam: 14, color: CIAN, alfa: ev(q(3), 0.2, 0.5) }));
    if (paso === 4) ['120 + 714', '330 + 504', '540 + 294', '750 + 84'].forEach((t, i) => P.push(texto(980, 200 + i * 40, t, { tam: 18, color: ORO, ancla: 'r', alfa: ev(q(4), 0.3 + i * 0.1, 0.6 + i * 0.1), mono: true })));
    return P;
  },
};

// ---------------------------------------------------------------- 2. productos crecientes de un libre de cuadrados
export const vis2 = {
  id: 'f25-vis2', W: 1100, H: 420,
  pasos: [
    { dur: 3200, texto: 'Un ejemplo pequeño: $n = 30 = 2 \\cdot 3 \\cdot 5$, con $m = 3$ primos. Con $k = 2$ factores mayores que 1, en orden creciente, hay estas escrituras.' },
    { dur: 2800, texto: 'Con $k = 3$, solo una. ($30 = 1 \\cdot 30$ no cuenta: los factores son mayores que 1; y $15 \\cdot 2$ es la misma que $2 \\cdot 15$, porque se escriben en orden.)' },
    { dur: 2400, texto: 'La pregunta: ¿cuántas hay para un $n$ con $m$ primos distintos y $k$ factores?' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    P.push(texto(550, 50, 'n = 30 = 2 · 3 · 5', { tam: 26, color: BLANCO, alfa: ev(q(0), 0, 0.3) }));
    P.push(rotulo(300, 110, 'k = 2', CIAN, { alfa: ev(q(0), 0.1, 0.4) }));
    ['2 · 15', '3 · 10', '5 · 6'].forEach((t, i) => P.push(texto(300, 160 + i * 50, `30 = ${t}`, { tam: 22, color: CIAN, alfa: cascada(q(0), i, 3, 0.3, 1), mono: true })));
    if (paso >= 1) {
      P.push(rotulo(800, 110, 'k = 3', ORO, { alfa: paso === 1 ? ev(q(1), 0, 0.3) : 1 }));
      P.push(texto(800, 160, '30 = 2 · 3 · 5', { tam: 22, color: ORO, alfa: paso === 1 ? ev(q(1), 0.2, 0.6) : 1, mono: true }));
      P.push(texto(800, 220, '30 = 15 · 2', { tam: 18, color: ROJO, alfa: paso === 1 ? ev(q(1), 0.5, 0.8) * 0.7 : 0.4, mono: true }));
      P.push(linea([700, 220], [900, 220], { color: ROJO, ancho: 2, alfa: paso === 1 ? ev(q(1), 0.6, 0.9) : 0.4 }));
    }
    if (paso === 2) P.push(texto(550, 370, '¿y con m primos y k factores?', { tam: 20, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

const PRIMOS = [2, 3, 5, 7], CP = [ORO, CIAN, VIOLETA, ROSA];
const PARTICIONES_4_2 = [[[0], [1, 2, 3]], [[1], [0, 2, 3]], [[2], [0, 1, 3]], [[3], [0, 1, 2]], [[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const prod = (bloque) => bloque.reduce((a, i) => a * PRIMOS[i], 1);
export const anim2 = {
  id: 'f25-anim2', W: 1100, H: 540,
  pasos: [
    { dur: 3600, texto: 'Con $n = 210 = 2 \\cdot 3 \\cdot 5 \\cdot 7$ y $k = 2$: en $210 = 6 \\cdot 35$, cada factor es el producto de <em>algunos</em> de los primos. Por el Teorema Fundamental no hay otra opción.' },
    { dur: 3600, texto: 'Ningún primo se repite (ningún cuadrado divide a $n$) y ningún factor se queda sin primos (es mayor que 1). Los grupos de primos son una <b>partición</b> de $\\{2, 3, 5, 7\\}$ en $k$ bloques.' },
    { dur: 4400, texto: 'Y al revés: cada partición en $k$ bloques da $k$ productos distintos, que en orden creciente son exactamente una escritura. Con $k = 2$ hay 7 particiones y 7 escrituras.' },
    { dur: 3000, texto: 'Contar escrituras es contar particiones: <span class="o">$S(m, k)$</span>, el número de Stirling de segundo tipo, que se calcula con inclusión-exclusión.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    const grupo = (bloques, x, y, a, esc = 1) => {
      const ord = [...bloques].sort((u, v) => prod(u) - prod(v));
      ord.forEach((b, j) => {
        const w = (b.length * 34 + 22) * esc, bx = x + j * (150 * esc);
        P.push(caja(bx, y - 22 * esc, w, 44 * esc, { color: GRIS, radio: 10, alfa: a * 0.8, alfaRelleno: 0.04 }));
        b.forEach((i, s) => P.push(orbe(bx + (22 + s * 34) * esc, y, String(PRIMOS[i]), { r: 13 * esc, color: CP[i], alfa: a, tamLetra: 13 * esc })));
        P.push(texto(bx + w / 2, y + 38 * esc, String(prod(b)), { tam: 16 * esc, color: ORO, alfa: a }));
      });
      P.push(texto(x - 20, y, `${prod(ord[0])} · ${prod(ord[1])}`, { tam: 16 * esc, color: BLANCO, alfa: a, ancla: 'r' }));
    };
    if (paso <= 1) {
      P.push(texto(550, 60, '210 = 6 · 35', { tam: 28, color: BLANCO, alfa: ev(q(0), 0, 0.3) }));
      grupo([[0, 1], [2, 3]], 420, 200, ev(q(0), 0.3, 0.8), 1.2);
      if (paso === 1) {
        P.push(texto(550, 330, 'cada primo en un solo bloque · ningún bloque vacío', { tam: 18, color: CIAN, alfa: ev(q(1), 0.2, 0.6) }));
        P.push(formula(550, 400, R`\{2, 3\} \cup \{5, 7\} = \{2, 3, 5, 7\}`, 'part', ev(q(1), 0.5, 0.9), { tam: 24 }));
      }
      return P;
    }
    if (paso === 2) {
      PARTICIONES_4_2.forEach((b, r) => grupo(b, 230 + (r % 2) * 470, 70 + Math.floor(r / 2) * 110, cascada(q(2), r, 7, 0, 0.9), 0.8));
      return P;
    }
    P.push(formula(550, 160, R`\#\{\text{escrituras}\} = \#\{\text{particiones en } k \text{ bloques}\} = S(m, k)`, 's1', ev(q(3), 0, 0.4), { tam: 24 }));
    P.push(formula(550, 280, R`S(m, k) = \frac{1}{k!}\sum_{j=0}^{k} (-1)^j \binom{k}{j} (k - j)^m`, 's2', ev(q(3), 0.3, 0.7), { tam: 26 }));
    P.push(formula(550, 400, R`S(4, 2) = \tfrac{1}{2}\,(16 - 2 + 0) = 7`, 's3', ev(q(3), 0.6, 1), { tam: 22, color: CIAN }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. 2^k·n − 1 primo para todo k
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const filaN = (P, n, y, a, x0 = 230) => {
  P.push(texto(x0 - 30, y, `n = ${n}`, { tam: 18, color: BLANCO, ancla: 'r', alfa: a }));
  for (let k = 2; k <= n; k++) {
    const v = 2 ** k * n - 1, ok = esPrimo(v), x = x0 + (k - 2) * 130;
    P.push(caja(x, y - 22, 118, 44, { color: ok ? CIAN : ROJO, radio: 8, alfa: a * 0.8, alfaRelleno: ok ? 0.05 : 0.15 }));
    P.push(texto(x + 59, y - 6, `k=${k}: ${v}`, { tam: 14, color: BLANCO, alfa: a }));
    P.push(texto(x + 59, y + 12, ok ? 'primo' : 'compuesto', { tam: 12, color: ok ? CIAN : ROJO, alfa: a }));
  }
};
export const vis3 = {
  id: 'f25-vis3', W: 1100, H: 420,
  pasos: [
    { dur: 2800, texto: 'Para cada $n$ par se prueban todos los $k$ de 2 a $n$ y se mira si $2^k n - 1$ es primo. Con $n = 2$ solo hay un $k$.' },
    { dur: 3000, texto: 'Con $n = 4$ y con $n = 6$: basta <span class="rj">un compuesto</span> en la fila para que ese $n$ no sirva.' },
    { dur: 2400, texto: 'La pregunta: ¿qué $n$ pares tienen la fila entera de primos?' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    filaN(P, 2, 90, ev(q(0), 0.1, 0.6));
    if (paso >= 1) { filaN(P, 4, 190, paso === 1 ? ev(q(1), 0, 0.4) : 1); filaN(P, 6, 290, paso === 1 ? ev(q(1), 0.4, 0.8) : 1); }
    if (paso === 2) P.push(texto(550, 380, '¿qué n pares tienen la fila entera de primos?', { tam: 19, color: ORO, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

/** Un reloj de p horas con una manecilla en la hora h. */
const reloj = (P, cx, cy, r, p, h, a, color = ORO, etiqueta = '') => {
  P.push(circulo(cx, cy, r, { color: GRIS, ancho: 1.5, alfa: a }));
  for (let i = 0; i < p; i++) { const t = (2 * Math.PI * i) / p; P.push(texto(cx + Math.sin(t) * (r + 18), cy - Math.cos(t) * (r + 18), String(i), { tam: 14, color: i === h ? color : GRIS, alfa: a })); }
  const t = (2 * Math.PI * h) / p;
  P.push(linea([cx, cy], [cx + Math.sin(t) * r * 0.85, cy - Math.cos(t) * r * 0.85], { color, ancho: 3, alfa: a, brillo: 10 }));
  if (etiqueta) P.push(texto(cx, cy + r + 46, etiqueta, { tam: 16, color, alfa: a }));
};
export const anim3 = {
  id: 'f25-anim3', W: 1100, H: 480,
  pasos: [
    { dur: 2800, texto: 'Con $n = 2$ solo está $k = 2$, y $2^2 \\cdot 2 - 1 = 7$ es primo: <span class="o">$n = 2$ sirve</span>.' },
    { dur: 3400, texto: 'Ahora un $n \\ge 4$ par, por ejemplo $n = 22$. Entonces $n - 1 = 21$ es impar y tiene un primo impar $p \\le n - 1$: aquí <span class="c">$p = 7$</span>.' },
    { dur: 3200, texto: 'En el reloj de $p$ horas, $n$ cae en la hora 1, porque $p \\mid n - 1$: $22 \\equiv 1 \\pmod 7$.' },
    { dur: 3400, texto: 'Se elige $k = p - 1 = 6$, que está entre 2 y $n$. Por Fermat ($p \\nmid 2$), $2^{6} = 64$ también cae en la hora 1.' },
    { dur: 3600, texto: 'Entonces $2^6 \\cdot 22 \\equiv 1 \\cdot 1$, y al restar 1 cae en la hora 0: $1407 = 7 \\cdot 201$, <span class="rj">compuesto</span>. Todo $n \\ge 4$ falla así.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) { filaN(P, 2, 150, ev(q(0), 0, 0.5), 480); P.push(texto(550, 280, 'n = 2 sirve', { tam: 26, color: ORO, brillo: 8, alfa: ev(q(0), 0.5, 0.9) })); return P; }
    P.push(texto(180, 60, 'n = 22', { tam: 26, color: BLANCO, ancla: 'l' }));
    P.push(texto(180, 100, 'n − 1 = 21 = 3 · 7', { tam: 20, color: CIAN, ancla: 'l', alfa: paso === 1 ? ev(q(1), 0.3, 0.7) : 1 }));
    if (paso === 1) P.push(texto(420, 100, '→  p = 7', { tam: 20, color: ORO, ancla: 'l', alfa: ev(q(1), 0.6, 0.9), brillo: 8 }));
    if (paso >= 2) reloj(P, 330, 300, 90, 7, 1, paso === 2 ? ev(q(2), 0, 0.5) : 1, ORO, '22 ≡ 1 (mod 7)');
    if (paso >= 3) reloj(P, 620, 300, 90, 7, 1, paso === 3 ? ev(q(3), 0, 0.5) : 1, CIAN, '2⁶ = 64 ≡ 1 (mod 7)');
    if (paso === 4) {
      reloj(P, 900, 300, 90, 7, 0, ev(q(4), 0, 0.5), ROJO, '2⁶ · 22 − 1 ≡ 0 (mod 7)');
      P.push(formula(620, 90, R`2^6 \cdot 22 - 1 = 1407 = 7 \cdot 201`, 'comp', ev(q(4), 0.5, 0.9), { tam: 24, color: ROSA }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 4. 201 personas
const PAIS = [ORO, CIAN, VIOLETA, ROSA, [120, 220, 140]];
const persona = (i) => ({ pais: (i * 7) % 5, edad: 18 + ((i * 13) % 5), sexo: (i * 3) % 2 });
export const vis4 = {
  id: 'f25-vis4', W: 1100, H: 460,
  pasos: [
    { dur: 3000, texto: 'Cada persona tiene un país (el color), una edad (el número) y un sexo (círculo o cuadrado). Hay 201 personas de 5 países.' },
    { dur: 3400, texto: 'El dato: en <em>cualquier</em> grupo de 6 que elijas, dos tienen la misma edad. Aquí, un grupo de 6 al azar: dos coinciden.' },
    { dur: 2400, texto: 'Hay que demostrar que siempre hay 5 personas iguales en las tres cosas: país, edad y sexo.' },
  ],
  primitivas({ q, paso }) {
    const P = [], elegidos = [3, 27, 58, 101, 144, 190];
    for (let i = 0; i < 201; i++) {
      const { pais, edad, sexo } = persona(i), x = 90 + (i % 20) * 46, y = 50 + Math.floor(i / 20) * 34;
      const el = paso >= 1 && elegidos.includes(i), apaga = paso >= 1 && !el ? 0.25 : 1, a = cascada(q(0), i, 201, 0, 0.8) * apaga;
      if (sexo) P.push(caja(x - 13, y - 13, 26, 26, { color: PAIS[pais], radio: 4, alfa: a, alfaRelleno: 0.25 }));
      else P.push(circulo(x, y, 13, { color: PAIS[pais], ancho: 1.6, alfa: a, relleno: PAIS[pais], alfaRelleno: 0.25 }));
      P.push(texto(x, y, String(edad), { tam: 11, color: BLANCO, alfa: a }));
    }
    if (paso >= 1) {
      const igual = elegidos.filter((i) => persona(i).edad === persona(elegidos[0]).edad || false);
      const edades = elegidos.map((i) => persona(i).edad), rep = edades.find((e, j) => edades.indexOf(e) !== j);
      elegidos.forEach((i) => { if (persona(i).edad === rep) { const x = 90 + (i % 20) * 46, y = 50 + Math.floor(i / 20) * 34; P.push(circulo(x, y, 20, { color: ORO, ancho: 2.5, alfa: ev(q(1), 0.4, 0.8), brillo: 14 })); } });
      P.push(texto(550, 420, `edades del grupo: ${edades.join(', ')}  →  se repite ${rep}`, { tam: 17, color: ORO, alfa: ev(q(1), 0.5, 0.9) }));
      void igual;
    }
    if (paso === 2) P.push(texto(550, 445, 'objetivo: 5 personas con el mismo país, la misma edad y el mismo sexo', { tam: 16, color: CIAN, alfa: ev(q(2), 0.2, 0.6) }));
    return P;
  },
};

export const anim4 = {
  id: 'f25-anim4', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: 'Si hubiera <span class="rj">6 edades distintas</span>, una persona de cada edad formaría un grupo de 6 sin edades repetidas. Imposible: hay como mucho <b>5 edades</b>.' },
    { dur: 3400, texto: 'Las casillas: país × edad × sexo. Como mucho $5 \\cdot 5 \\cdot 2 = 50$ casillas.' },
    { dur: 3600, texto: 'Las 201 personas son las palomas. Repartidas lo más parejo posible, 4 en cada casilla son 200: <span class="o">la persona 201</span> tiene que ir a una casilla con 4.' },
    { dur: 2800, texto: 'Palomar: alguna casilla tiene al menos $\\lceil \\frac{201}{50} \\rceil = 5$ personas, iguales en país, edad y sexo.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      [18, 19, 20, 21, 22, 23].forEach((e, i) => P.push(orbe(250 + i * 120, 200, String(e), { r: 28, color: i === 5 ? ROJO : VIOLETA, alfa: cascada(q(0), i, 6, 0, 0.6), brillo: 12 })));
      P.push(texto(550, 300, '6 personas, 6 edades distintas: contradice el dato', { tam: 19, color: ROJO, alfa: ev(q(0), 0.6, 1) }));
      return P;
    }
    // la rejilla de 50 casillas: 5 países (filas) × 5 edades (columnas), cada casilla partida en dos sexos
    const X = (e, s) => 230 + e * 140 + s * 62, Y = (p) => 70 + p * 72;
    for (let p = 0; p < 5; p++) {
      P.push(texto(200, Y(p) + 28, `país ${p + 1}`, { tam: 13, color: PAIS[p], ancla: 'r' }));
      for (let e = 0; e < 5; e++) for (let s = 0; s < 2; s++) P.push(caja(X(e, s), Y(p), 56, 56, { color: PAIS[p], radio: s ? 4 : 28, alfa: paso === 1 ? cascada(q(1), p * 10 + e * 2 + s, 50, 0, 0.8) * 0.7 : 0.6, alfaRelleno: 0.04 }));
    }
    for (let e = 0; e < 5; e++) P.push(texto(X(e, 0) + 59, 52, `edad ${e + 1}`, { tam: 13, color: GRIS }));
    if (paso >= 2) {
      const lleno = paso === 2 ? ev(q(2), 0, 0.7) : 1;
      for (let p = 0; p < 5; p++) for (let e = 0; e < 5; e++) for (let s = 0; s < 2; s++) {
        const k = Math.round(lleno * 4);
        for (let j = 0; j < k; j++) P.push(luz(X(e, s) + 14 + (j % 2) * 28, Y(p) + 14 + Math.floor(j / 2) * 28, { r: 5, color: PAIS[p], alfa: 0.9, brillo: 4 }));
      }
      const ultimo = paso === 2 ? ev(q(2), 0.75, 1) : 1;
      P.push(luz(mix(1040, X(2, 1) + 28, ultimo), mix(470, Y(1) + 28, ultimo), { r: 9, color: ORO, brillo: 22 }));
      P.push(texto(1040, 440, '201', { tam: 14, color: ORO, alfa: 1 - ultimo }));
    }
    if (paso === 3) P.push(formula(560, 470, R`\left\lceil \tfrac{201}{50} \right\rceil = 5`, 'pal', ev(q(3), 0.2, 0.6), { tam: 24 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. cubrir 2 × n con 2 × 1 y 2 × 2
/** Todas las sucesiones de bloques V (ancho 1), H (dos horizontales) y C (cuadrado) que suman n. */
export function sucesiones(n) {
  if (n === 0) return [[]];
  if (n < 0) return [];
  return [...sucesiones(n - 1).map((s) => ['V', ...s]), ...sucesiones(n - 2).flatMap((s) => [['H', ...s], ['C', ...s]])];
}
const COLB = { V: VIOLETA, H: CIAN, C: ORO };
function tablero(P, seq, x0, y0, c, a, n = null) {
  const largo = n ?? seq.reduce((s, b) => s + (b === 'V' ? 1 : 2), 0);
  P.push(caja(x0, y0, largo * c, 2 * c, { color: GRIS, radio: 3, alfa: a * 0.5, alfaRelleno: 0.02 }));
  let x = x0;
  for (const b of seq) {
    const g = 2.5;
    if (b === 'V') { P.push(caja(x + g, y0 + g, c - 2 * g, 2 * c - 2 * g, { color: COLB.V, radio: 3, alfa: a, alfaRelleno: 0.35 })); x += c; }
    else if (b === 'H') { P.push(caja(x + g, y0 + g, 2 * c - 2 * g, c - 2 * g, { color: COLB.H, radio: 3, alfa: a, alfaRelleno: 0.35 })); P.push(caja(x + g, y0 + c + g, 2 * c - 2 * g, c - 2 * g, { color: COLB.H, radio: 3, alfa: a, alfaRelleno: 0.35 })); x += 2 * c; }
    else { P.push(caja(x + g, y0 + g, 2 * c - 2 * g, 2 * c - 2 * g, { color: COLB.C, radio: 3, alfa: a, alfaRelleno: 0.35 })); x += 2 * c; }
  }
}
export const vis5 = {
  id: 'f25-vis5', W: 1100, H: 420,
  pasos: [
    { dur: 2800, texto: 'Una superficie de $2 \\times n$ (aquí $n = 6$) y dos tipos de azulejo: el de $2 \\times 1$, que se puede poner de pie o tumbado, y el de $2 \\times 2$.' },
    { dur: 3000, texto: 'Cubrir es llenarla entera, sin huecos ni solapes. Una forma posible…' },
    { dur: 3000, texto: '…y otra distinta. La pregunta es cuántas hay cuando el largo es 1000.' },
  ],
  primitivas({ q, paso }) {
    const P = [], c = 56;
    tablero(P, [], 380, 80, c, ev(q(0), 0, 0.4), 6);
    P.push(caja(380, 250, c, 2 * c, { color: VIOLETA, radio: 3, alfa: ev(q(0), 0.3, 0.6), alfaRelleno: 0.35 }));
    P.push(caja(470, 250, 2 * c, c, { color: CIAN, radio: 3, alfa: ev(q(0), 0.4, 0.7), alfaRelleno: 0.35 }));
    P.push(caja(616, 250, 2 * c, 2 * c, { color: ORO, radio: 3, alfa: ev(q(0), 0.5, 0.8), alfaRelleno: 0.35 }));
    if (paso === 1) tablero(P, ['V', 'C', 'H', 'V'], 380, 80, c, ev(q(1), 0.2, 0.8));
    if (paso === 2) tablero(P, ['H', 'V', 'V', 'C'], 380, 80, c, ev(q(2), 0.2, 0.8));
    return P;
  },
};

export const anim5 = {
  id: 'f25-anim5', W: 1100, H: 560,
  pasos: [
    { dur: 3800, texto: 'Mira la columna de la izquierda. O la cubre un azulejo <span class="v">de pie</span>; o uno tumbado arriba, y entonces abajo <em>tiene</em> que ir otro tumbado (<span class="c">pareja</span>); o un <span class="o">cuadrado</span>.' },
    { dur: 3600, texto: 'Así, todo cubrimiento es una fila de <b>bloques</b>: de ancho 1 (V) o de ancho 2 (pareja H o cuadrado C), que suman el largo. Y cada fila de bloques es un cubrimiento.' },
    { dur: 3600, texto: 'Con $j$ bloques de ancho 2 y $n - 2j$ de ancho 1 hay $n - j$ bloques: se eligen las posiciones de los de ancho 2, $\\binom{n-j}{j}$.' },
    { dur: 3200, texto: 'Cada bloque de ancho 2 puede ser H o C: $2^j$. Por el principio del producto, $\\binom{n-j}{j}\\,2^j$ cubrimientos con $j$ bloques anchos.' },
    { dur: 4200, texto: 'Sumando todos los $j$. Con $n = 4$: $1 + 6 + 4 = 11$, y aquí están los 11. Para $n = 1000$, $\\sum_{j=0}^{500} \\binom{1000-j}{j}\\,2^j$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], c = 48;
    if (paso === 0) {
      [['V'], ['H'], ['C']].forEach((s, i) => {
        const x = 170 + i * 300, a = cascada(q(0), i, 3, 0, 0.8);
        P.push(caja(x, 160, 4 * c, 2 * c, { color: GRIS, radio: 3, alfa: a * 0.4, alfaRelleno: 0.02 }));
        tablero(P, s, x, 160, c, a, s[0] === 'V' ? 1 : 2);
        P.push(texto(x + 2 * c, 290, ['de pie', 'dos tumbados', 'cuadrado'][i], { tam: 17, color: COLB[s[0]], alfa: a }));
      });
      P.push(texto(550, 380, 'la casilla de abajo a la izquierda solo admite otro tumbado', { tam: 16, color: CIAN, alfa: ev(q(0), 0.6, 1) }));
      return P;
    }
    if (paso === 1) {
      tablero(P, ['V', 'C', 'H', 'V', 'C'], 330, 120, c, ev(q(1), 0, 0.4));
      ['V', 'C', 'H', 'V', 'C'].reduce((x, b) => { const w = b === 'V' ? c : 2 * c; P.push(texto(x + w / 2, 240, b, { tam: 20, color: COLB[b], alfa: ev(q(1), 0.4, 0.8) })); return x + w; }, 330);
      P.push(texto(550, 320, 'V · C · H · V · C   (largo 1 + 2 + 2 + 1 + 2 = 8)', { tam: 18, color: BLANCO, alfa: ev(q(1), 0.6, 1), mono: true }));
      return P;
    }
    if (paso === 2 || paso === 3) {
      // n = 6, j = 2: las posiciones de los 2 bloques anchos entre 4 bloques
      const pos = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      pos.forEach((pp, r) => {
        const seq = [0, 1, 2, 3].map((i) => (pp.includes(i) ? (paso === 3 && r === 0 ? 'C' : 'H') : 'V'));
        const a = paso === 2 ? cascada(q(2), r, 6, 0, 0.8) : r === 0 ? 1 : 0.35;
        tablero(P, seq, 160 + (r % 3) * 290, 70 + Math.floor(r / 3) * 140, 36, a);
      });
      P.push(formula(550, 400, R`n = 6,\ j = 2:\quad \binom{6-2}{2} = 6`, 'posic', paso === 2 ? ev(q(2), 0.6, 1) : 0.5, { tam: 24 }));
      if (paso === 3) {
        ['HH', 'HC', 'CH', 'CC'].forEach((t, i) => tablero(P, [t[0], t[1], 'V', 'V'], 230 + i * 170, 450, 22, ev(q(3), 0.2 + i * 0.1, 0.5 + i * 0.1)));
        P.push(formula(550, 530, R`\binom{4}{2} \cdot 2^2 = 24`, 'dos', ev(q(3), 0.6, 1), { tam: 22 }));
      }
      return P;
    }
    const todas = sucesiones(4);
    todas.forEach((s, i) => tablero(P, s, 150 + (i % 4) * 210, 50 + Math.floor(i / 4) * 120, 40, cascada(q(4), i, 11, 0, 0.7)));
    P.push(formula(550, 430, R`n = 4:\quad \binom{4}{0} + \binom{3}{1} \cdot 2 + \binom{2}{2} \cdot 4 = 1 + 6 + 4 = 11`, 'once', ev(q(4), 0.5, 0.8), { tam: 22 }));
    P.push(formula(550, 510, R`n = 1000:\quad \sum_{j=0}^{500} \binom{1000-j}{j}\, 2^j`, 'mil', ev(q(4), 0.7, 1), { tam: 24 }));
    return P;
  },
};
