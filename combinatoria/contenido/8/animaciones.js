// Clase práctica 8: una animación por ejercicio, con un paso de animación por cada paso de la solución.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../motor/colores.js';
import { arco, caja, circulo, linea, luz, orbe, poligono, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix, vent } from '../../motor/tiempo.js';
import { cascada, casilla, filaX, formula, nf, rotulo } from '../../motor/kit.js';
import { combinaciones, factorial, permutaciones, subconjuntos } from '../../nucleo/cuentas.js';
import { escenaHuecos } from '../7/animaciones.js';

const R = String.raw;
const L = 'abcdefgh';

// ---------------------------------------------------------------- 1. caramelos: el triángulo de los repartos
const caramelos = {
  id: 'caramelos', W: 1100, H: 520,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 1, max: 5, valor: 3 }],
  pasos: [
    { dur: 3600, texto: 'Un reparto es $(x_1, x_2, x_3)$ con suma $2n + 1$. Que el niño 1 no tenga más que los otros dos juntos, $x_1 \\le x_2 + x_3$, es lo mismo que <span class="o">$x_1 \\le n$</span>: no pasar de la mitad.' },
    { dur: 3400, texto: 'Cada punto del triángulo es un reparto: cuanto más cerca de un vértice, más caramelos tiene ese niño. Son todos los de estrellas y barras: <span class="o">$\\binom{2n+3}{2}$</span>.' },
    { dur: 3600, texto: 'Los repartos malos son las <span class="r">tres esquinas</span>: el niño de esa esquina tiene $n + 1$ o más. Las esquinas no se tocan: dos niños no pueden pasar de $n$ a la vez.' },
    { dur: 3400, texto: 'Cada esquina es otro triángulo igual: se le dan $n + 1$ a ese niño y se reparten libremente los $n$ que quedan, <span class="r">$\\binom{n+2}{2}$</span>.' },
    { dur: 3000, texto: 'Lo que queda en medio son los buenos: <span class="o">$\\binom{2n+3}{2} - 3\\binom{n+2}{2} = \\frac{n(n+1)}{2}$</span>.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, T = 2 * n + 1, P = [];
    const A = [330, 60], B = [90, 470], C = [570, 470]; // vértices: niño 1 arriba, 2 abajo izquierda, 3 abajo derecha
    const punto = (x1, x2, x3) => [(x1 * A[0] + x2 * B[0] + x3 * C[0]) / T, (x1 * A[1] + x2 * B[1] + x3 * C[1]) / T];
    const malo = (x1, x2, x3) => (x1 > n ? 1 : x2 > n ? 2 : x3 > n ? 3 : 0);
    if (paso === 0) {
      // tres barras de un reparto de ejemplo y la línea de la mitad
      const ej = [n + 1, Math.ceil(n / 2), T - n - 1 - Math.ceil(n / 2)], h = 300 / T, base = 420;
      ej.forEach((v, i) => {
        const x = 200 + i * 140, a = cascada(q(0), i, 3, 0, 0.5);
        P.push(caja(x - 40, base - v * h, 80, v * h, { color: [ORO, CIAN, VIOLETA][i], radio: 6, alfa: a, alfaRelleno: 0.35, brillo: 10 }));
        P.push(texto(x, base + 22, `niño ${i + 1}: ${v}`, { tam: 15, color: BLANCO, alfa: a }));
      });
      P.push(linea([140, base - (n + 0.5) * h], [480, base - (n + 0.5) * h], { color: ROSA, ancho: 2, discontinua: [6, 5], alfa: ev(q(0), 0.5, 0.8) }));
      P.push(texto(490, base - (n + 0.5) * h, 'mitad: (2n + 1)/2', { tam: 14, color: ROSA, ancla: 'l', alfa: ev(q(0), 0.5, 0.8) }));
      P.push(formula(820, 180, R`x_1 \le x_2 + x_3 = 2n + 1 - x_1`, 'c1', ev(q(0), 0.4, 0.7), { tam: 22 }));
      P.push(formula(820, 250, R`\iff 2x_1 \le 2n + 1 \iff x_1 \le n`, 'c2', ev(q(0), 0.6, 0.9), { tam: 22 }));
      P.push(texto(820, 320, `aquí el niño 1 tiene ${n + 1} > ${n}: reparto malo`, { tam: 16, color: ROSA, alfa: ev(q(0), 0.8, 1) }));
      return P;
    }
    P.push(trazo([A, B, C, A], { color: GRIS, ancho: 1.2, alfa: 0.5 }));
    P.push(texto(A[0], A[1] - 26, 'niño 1 se lo lleva todo', { tam: 13, color: GRIS }));
    P.push(texto(B[0] + 10, B[1] + 26, 'niño 2', { tam: 13, color: GRIS }));
    P.push(texto(C[0] - 10, C[1] + 26, 'niño 3', { tam: 13, color: GRIS }));
    let k = 0, total = 0, buenos = 0;
    const malos = [0, 0, 0, 0];
    for (let x1 = 0; x1 <= T; x1++) for (let x2 = 0; x1 + x2 <= T; x2++) {
      const x3 = T - x1 - x2, [x, y] = punto(x1, x2, x3), m = malo(x1, x2, x3), a = paso === 1 ? cascada(q(1), k, 80, 0, 0.8) : 1;
      k++; total++; malos[m]++; if (!m) buenos++;
      const rosa = m && paso >= 2 ? ev(q(2), 0.2, 0.6) : 0, apaga = m && paso === 4 ? ev(q(4), 0, 0.4) : 0;
      const col = m && paso >= 2 ? ROSA : paso === 4 ? ORO : VIOLETA;
      P.push(luz(x, y, { r: paso === 4 && !m ? 7 : 5, color: rosa || !m ? col : VIOLETA, alfa: a * (1 - apaga * 0.75), brillo: paso === 4 && !m ? 16 : 6 }));
    }
    if (paso >= 2) {
      // contorno de cada esquina
      const esq = [[punto(T, 0, 0), punto(n + 1, n, 0), punto(n + 1, 0, n)], [punto(0, T, 0), punto(n, n + 1, 0), punto(0, n + 1, n)], [punto(0, 0, T), punto(n, 0, n + 1), punto(0, n, n + 1)]];
      esq.forEach((tri, i) => {
        const t = paso === 2 ? ev(q(2), 0.2 + i * 0.15, 0.5 + i * 0.15) : 1;
        const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, ex = 0.6 / Math.max(1, n);
        const inf = tri.map(([x, y]) => [cx + (x - cx) * (1 + ex), cy + (y - cy) * (1 + ex)]);
        P.push(trazo([...inf, inf[0]], { color: ROSA, ancho: 2, alfa: t, brillo: 8 }));
        P.push({ tipo: 'poligono', puntos: inf, color: ROSA, alfaRelleno: 0.07, alfa: t });
        if (paso >= 3) P.push(texto(cx, cy + (i === 0 ? -6 : 10), String(combinaciones(n + 2, 2)), { tam: 18, color: BLANCO, brillo: 6, alfa: paso === 3 ? ev(q(3), 0.2 + i * 0.15, 0.5 + i * 0.15) : 0.8 }));
      });
    }
    const derecha = 840;
    if (paso >= 1) P.push(formula(derecha, 110, R`\text{todos: } \binom{${T + 2}}{2} = ${total}`, `t${n}`, paso === 1 ? ev(q(1), 0.6, 1) : 0.6, { tam: 22, color: paso === 1 ? ORO : GRIS }));
    if (paso >= 3) P.push(formula(derecha, 190, R`\text{cada esquina: } \binom{${n + 2}}{2} = ${combinaciones(n + 2, 2)}`, `e${n}`, paso === 3 ? ev(q(3), 0.6, 1) : 0.6, { tam: 22, color: paso === 3 ? ROSA : GRIS }));
    if (paso === 4) {
      P.push(formula(derecha, 280, R`${total} - 3 \cdot ${combinaciones(n + 2, 2)} = ${buenos}`, `b${n}`, ev(q(4), 0.3, 0.7), { tam: 26 }));
      P.push(formula(derecha, 350, R`\frac{n(n+1)}{2}`, 'gen', ev(q(4), 0.6, 1), { tam: 26 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 2. todos impares
const impares = {
  id: 'impares', W: 1100, H: 520,
  pasos: [
    { dur: 3800, texto: 'Una solución con todos impares: $13 + 9 + 21 + 7 = 50$. Cada impar es <span class="r">un caramelo suelto</span> más <span class="o">parejas</span>: $x_i = 2y_i + 1$.' },
    { dur: 3800, texto: 'Se quita el suelto de cada uno (4 en total) y cada pareja pasa a contar como una sola ficha: queda $y_1 + y_2 + y_3 + y_4 = 23$, con $y_i \\ge 0$ libres.' },
    { dur: 3200, texto: 'Ahora es estrellas y barras: 23 estrellas y 3 barras. <span class="o">$\\binom{26}{3} = 2600$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], x = [13, 9, 21, 7], y = x.map((v) => (v - 1) / 2), cols = [ORO, CIAN, VIOLETA, ROSA];
    if (paso <= 1) {
      const quita = paso === 1 ? ev(q(1), 0.1, 0.5) : 0, junta = paso === 1 ? ev(q(1), 0.45, 0.9) : 0;
      x.forEach((v, i) => {
        const cx = 200 + i * 230, base = 440;
        P.push(texto(cx, 470, paso === 0 ? `x${'₁₂₃₄'[i]} = ${v}` : `y${'₁₂₃₄'[i]} = ${y[i]}`, { tam: 17, color: BLANCO }));
        // el suelto
        P.push(luz(cx, base - 6 - quita * 60, { r: 7, color: ROSA, alfa: (1 - quita) * cascada(q(0), i, 4, 0, 0.4), brillo: 10 }));
        // las parejas: dos luces juntas que se funden en una
        for (let p = 0; p < y[i]; p++) {
          const yy = base - 30 - p * 30, a = cascada(q(0), i * 10 + p, 50, 0.1, 0.8);
          P.push(luz(cx - 9 * (1 - junta), yy, { r: 7 + junta * 3, color: ORO, alfa: a, brillo: 10 }));
          if (junta < 1) P.push(luz(cx + 9 * (1 - junta), yy, { r: 7, color: ORO, alfa: a * (1 - junta), brillo: 10 }));
        }
      });
      P.push(formula(550, 50, paso === 0 ? R`x_i = 2y_i + 1` : R`2(y_1 + y_2 + y_3 + y_4) + 4 = 50 \ \Rightarrow\ y_1 + y_2 + y_3 + y_4 = 23`, `f${paso}`, ev(q(paso), 0.5, 0.9), { tam: 24 }));
      return P;
    }
    // estrellas y barras
    const fila = [];
    y.forEach((v, i) => { for (let s = 0; s < v; s++) fila.push(['e', i]); if (i < 3) fila.push(['b', i]); });
    const xs = filaX(fila.length, 550, 36);
    fila.forEach(([t, i], j) => {
      const a = cascada(q(2), j, fila.length, 0, 0.6);
      if (t === 'e') P.push(luz(xs[j], 220, { r: 9, color: ORO, alfa: a, brillo: 12 }));
      else P.push(linea([xs[j], 190], [xs[j], 250], { color: VIOLETA, ancho: 3, alfa: a, brillo: 10 }));
    });
    P.push(texto(550, 290, '23 estrellas + 3 barras = 26 huecos: se eligen dónde van las barras', { tam: 17, color: GRIS, alfa: ev(q(2), 0.4, 0.7) }));
    P.push(formula(550, 380, R`\binom{23 + 3}{3} = \binom{26}{3} = 2600`, 'res', ev(q(2), 0.6, 1), { tam: 30 }));
    return P;
  },
};

// ---------------------------------------------------------------- 3. diez cifras con dos treses
const diezCifras = {
  id: 'diez-cifras', W: 1100, H: 500,
  pasos: [
    { dur: 5200, texto: 'Dos cifras son 3; las otras 8 son 2 o 1. Con $t$ doses, la suma de las cifras es $6 + 2t + (8 - t) = 14 + t$. Mira cómo cambia al subir $t$.' },
    { dur: 3200, texto: 'Divisible por 9 ⟺ la suma de cifras es múltiplo de 9. Entre 14 y 22 el único es <span class="o">18</span>: $t = 4$.' },
    { dur: 4400, texto: 'Así que son las palabras con dos 3, cuatro 2 y cuatro 1, en cualquier orden: <span class="o">$\\frac{10!}{2!\\,4!\\,4!} = 3150$</span>. (Ninguna empieza por 0: todas tienen 10 cifras.)' },
  ],
  primitivas({ q, paso }) {
    const P = [], xs = filaX(10, 550, 72);
    const t = paso === 0 ? Math.min(8, Math.floor(ev(q(0), 0.05, 0.95) * 9)) : 4;
    let cifras = [3, 3, ...Array(t).fill(2), ...Array(8 - t).fill(1)];
    if (paso === 2) {
      const todas = [[3, 2, 1, 2, 1, 3, 1, 2, 2, 1], [1, 2, 3, 1, 2, 1, 2, 3, 1, 2], [2, 2, 1, 1, 3, 2, 3, 1, 1, 2], [1, 3, 2, 2, 1, 2, 1, 1, 3, 2], [2, 1, 1, 3, 2, 1, 2, 2, 1, 3]];
      cifras = todas[Math.min(4, Math.floor(ev(q(2), 0, 1) * 5))];
    }
    cifras.forEach((c, i) => P.push(...casilla(xs[i], 130, 58, 66, c, c === 3 ? ORO : c === 2 ? CIAN : VIOLETA, { tam: 28, alfa: 0.9, brillo: 6 })));
    // la regla de 14 a 22
    if (paso <= 1) {
      const rx = (v) => 200 + (v - 14) * 87.5;
      P.push(linea([rx(14) - 20, 300], [rx(22) + 20, 300], { color: GRIS, ancho: 1.5 }));
      for (let v = 14; v <= 22; v++) {
        const nueve = v === 18, a = paso === 1 && nueve ? ev(q(1), 0.2, 0.6) : 0;
        P.push(linea([rx(v), 292], [rx(v), 308], { color: nueve && paso === 1 ? ORO : GRIS, ancho: 2 }));
        P.push(texto(rx(v), 330, String(v), { tam: 16, color: nueve && paso === 1 ? ORO : GRIS, brillo: a * 10 }));
        if (a) P.push(circulo(rx(v), 330, 22, { color: ORO, ancho: 2, alfa: a, brillo: 12 }));
      }
      P.push(orbe(rx(14 + t), 270, '', { r: 9, color: ORO, brillo: 16 }));
      P.push(texto(550, 220, `t = ${t} doses:  suma = 14 + ${t} = ${14 + t}`, { tam: 20, color: BLANCO }));
      if (paso === 1) P.push(texto(550, 400, 'múltiplo de 9 solo en 18  →  t = 4', { tam: 20, color: ORO, alfa: ev(q(1), 0.5, 0.9) }));
    }
    if (paso === 2) {
      P.push(texto(550, 230, 'dos 3 · cuatro 2 · cuatro 1, en cualquier orden', { tam: 18, color: GRIS }));
      P.push(formula(550, 340, R`\frac{10!}{2!\,4!\,4!} = 3150`, 'res', ev(q(2), 0.3, 0.7), { tam: 32 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 4. tres identidades contadas
const identidades = {
  id: 'identidades', W: 1100, H: 520,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 4, valor: 3 }],
  pasos: [
    { dur: 4200, texto: '(a) Los subconjuntos de $\\{1, \\ldots, n\\}$: de tamaño <span class="o">par</span> a la izquierda (suman en la fórmula) y de tamaño <span class="r">impar</span> a la derecha (restan). Cada uno se une al que sale de <em>poner o quitar el 1</em>.' },
    { dur: 2600, texto: 'Las líneas emparejan a todos, sin que nadie sobre: hay tantos pares como impares, y la suma alternada vale <span class="o">0</span>.' },
    { dur: 4600, texto: '(b) $n$ chicas y $n$ chicos; se eligen $n$ personas: eso cuenta $\\binom{2n}{n}$. Se clasifica cada elección por el número $k$ de chicas: $\\binom{n}{k}$ formas de elegirlas y $\\binom{n}{n-k}$ de elegir a los chicos.' },
    { dur: 3800, texto: 'Como $\\binom{n}{n-k} = \\binom{n}{k}$, cada clase es un <span class="o">cuadrado</span> de lado $\\binom{n}{k}$. Los cuadrados juntos son todas las elecciones: $\\sum_k \\binom{n}{k}^2 = \\binom{2n}{n}$.' },
    { dur: 5200, texto: '(c) Comités de cualquier tamaño con un <span class="o">líder ★</span>. Por tamaños: $k\\binom{n}{k}$. Con el líder primero: $n$ opciones, y cada uno de los otros $n - 1$ entra o no: $n\\,2^{n-1}$.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, P = [];
    const nombre = (s) => (s.length ? `{${s.join(',')}}` : '∅');
    if (paso <= 1) {
      const pares = [], imp = [];
      for (let m = 0; m < 2 ** n; m++) { const s = [...Array(n).keys()].filter((i) => (m >> i) & 1).map((i) => i + 1); (s.length % 2 ? imp : pares).push(s); }
      const M = pares.length, dy = Math.min(46, 380 / M);
      pares.forEach((s, r) => {
        const y = 80 + r * dy, a = cascada(q(0), r, M, 0, 0.5);
        P.push(texto(380, y, nombre(s), { tam: 19, color: ORO, alfa: a, ancla: 'r' }));
        const par = s.includes(1) ? s.filter((x) => x !== 1) : [1, ...s], j = imp.findIndex((t) => t.join() === par.join());
        P.push(linea([400, y], [700, 80 + j * dy], { color: GRIS, ancho: 1.4, alfa: 0.8, hasta: paso === 0 ? cascada(q(0), r, M, 0.45, 1) : 1 }));
      });
      imp.forEach((s, r) => P.push(texto(720, 80 + r * dy, nombre(s), { tam: 19, color: ROSA, alfa: cascada(q(0), r, M, 0, 0.5), ancla: 'l' })));
      P.push(rotulo(300, 44, `tamaño par: ${M}`, ORO));
      P.push(rotulo(800, 44, `tamaño impar: ${imp.length}`, ROSA));
      if (paso === 1) P.push(formula(550, 480, R`${Array.from({ length: n + 1 }, (_, k) => `${k % 2 ? '-' : k ? '+' : ''}\\binom{${n}}{${k}}`).join(' ')} = ${M} - ${imp.length} = 0`, `a${n}`, ev(q(1), 0.2, 0.7), { tam: 22 }));
      return P;
    }
    if (paso <= 3) {
      // chicas (rosa) y chicos (cian)
      const xs = filaX(2 * n, 280, 52), ej = [[0], [0, 2], [1, 2], [0, 1, 2]];
      const elec = paso === 2 ? Math.floor(ev(q(2), 0.1, 0.9) * (n + 0.99)) : -1;
      for (let i = 0; i < 2 * n; i++) {
        const chica = i < n, k = Math.max(0, elec), sel = paso === 2 && elec >= 0 && (chica ? i < k : i - n < n - k);
        P.push(orbe(xs[i], 110, chica ? 'M' : 'H', { r: 18, color: chica ? ROSA : CIAN, alfa: sel ? 1 : 0.4, brillo: sel ? 18 : 4, tamLetra: 15 }));
      }
      P.push(texto(xs[0] - 30, 110, 'chicas', { tam: 13, color: ROSA, ancla: 'r' }));
      P.push(texto(xs[2 * n - 1] + 30, 110, 'chicos', { tam: 13, color: CIAN, ancla: 'l' }));
      if (paso === 2 && elec >= 0) P.push(texto(280, 165, `${elec} chica${elec === 1 ? '' : 's'} y ${n - elec} chico${n - elec === 1 ? '' : 's'}:  ${combinaciones(n, elec)} · ${combinaciones(n, n - elec)}`, { tam: 18, color: ORO }));
      // los cuadrados de lado C(n, k)
      let x = 540;
      const u = Math.min(26, 220 / combinaciones(n, Math.floor(n / 2)));
      for (let k = 0; k <= n; k++) {
        const c = combinaciones(n, k), a = paso === 3 ? cascada(q(3), k, n + 1, 0, 0.7) : paso === 2 && elec === k ? 1 : paso === 2 ? 0.25 : 0;
        for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) P.push(caja(x + j * u, 230 + i * u, u - 3, u - 3, { color: ORO, radio: 3, alfa: a, alfaRelleno: 0.35, brillo: 4 }));
        P.push(texto(x + (c * u) / 2, 215, `k = ${k}`, { tam: 13, color: GRIS, alfa: Math.max(a, 0.3) }));
        P.push(texto(x + (c * u) / 2, 245 + c * u, `${c}²`, { tam: 15, color: ORO, alfa: a }));
        x += c * u + 16;
      }
      if (paso === 3) P.push(formula(550, 480, R`${Array.from({ length: n + 1 }, (_, k) => `${combinaciones(n, k)}^2`).join(' + ')} = ${combinaciones(2 * n, n)} = \binom{${2 * n}}{${n}}`, `b${n}`, ev(q(3), 0.6, 1), { tam: 24 }));
      return P;
    }
    // (c) comités con líder: a la izquierda por tamaños, a la derecha por líder
    const todos = [];
    for (let k = 1; k <= n; k++) for (const s of subconjuntos(n, k)) for (const l of s) todos.push([s, l]);
    const cuadro = (s, l, x, y, a) => s.forEach((i, j) => P.push(orbe(x + j * 22, y, l === i ? '★' : L[i], { r: 10, color: l === i ? ORO : VIOLETA, alfa: a, tamLetra: 11, brillo: l === i ? 14 : 4 })));
    const t1 = ev(q(4), 0, 0.45), t2 = ev(q(4), 0.5, 0.95);
    let y = 70;
    for (let k = 1; k <= n; k++) {
      const grupo = todos.filter(([s]) => s.length === k);
      P.push(texto(80, y + 10, `k = ${k}: ${k}·C(${n},${k}) = ${grupo.length}`, { tam: 14, color: CIAN, ancla: 'l', alfa: t1 }));
      grupo.forEach(([s, l], i) => cuadro(s, l, 90 + (i % 5) * 100, y + 36 + Math.floor(i / 5) * 26, t1));
      y += 40 + Math.ceil(grupo.length / 5) * 26;
    }
    for (let l = 0; l < n; l++) {
      const grupo = todos.filter(([, ll]) => ll === l), x = 640 + l * (420 / n);
      P.push(texto(x + 30, 70, `líder ${L[l]}: ${grupo.length}`, { tam: 14, color: ORO, alfa: t2 }));
      grupo.forEach(([s, ll], i) => cuadro(s, ll, x, 104 + i * 26, t2));
    }
    P.push(formula(550, 490, R`\sum_k k\binom{${n}}{k} = ${todos.length} = ${n} \cdot 2^{${n - 1}}`, `c${n}`, ev(q(4), 0.8, 1), { tam: 22 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. formas cerradas con el palo de hockey
const hockey = {
  id: 'hockey', W: 1100, H: 520,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 6, valor: 4 }],
  pasos: [
    { dur: 3600, texto: '(a) La suma de dentro, $1 + 2 + \\cdots + k$, es una diagonal del triángulo: $\\binom{1}{1} + \\cdots + \\binom{k}{1}$. El palo de hockey la cierra en <span class="o">$\\binom{k+1}{2}$</span>.' },
    { dur: 3600, texto: 'Ahora se suman esos $\\binom{k+1}{2}$ para $k = 1, \\ldots, n$: otra diagonal, un paso más abajo. Otra vez hockey: <span class="o">$\\binom{n+2}{3}$</span>.' },
    { dur: 4200, texto: '(b) Un cuadrado de $k \\times k$ tiene $k^2$ casillas: la <span class="c">diagonal</span> ($k$) y dos triángulos iguales, <span class="o">encima</span> y <span class="v">debajo</span>, de $\\binom{k}{2}$ cada uno. $k^2 = 2\\binom{k}{2} + \\binom{k}{1}$.' },
    { dur: 3600, texto: 'Se suma cada parte con su palo de hockey: $2\\binom{n+1}{3} + \\binom{n+1}{2} = \\frac{n(n+1)(2n+1)}{6}$.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, P = [];
    // triángulo de Pascal a la izquierda (pasos 0, 1 y 3)
    const filas = n + 3, cx = 300, dy = 46, dx = 50;
    const pos = (r, c) => [cx + (c - r / 2) * dx, 50 + r * dy];
    const marcas = new Map();
    const marcar = (lista, color, a) => lista.forEach(([r, c]) => marcas.set(`${r},${c}`, [color, a]));
    if (paso === 0) { const k = n; marcar(Array.from({ length: k }, (_, i) => [i + 1, 1]), VIOLETA, ev(q(0), 0, 0.5)); marcar([[k + 1, 2]], ORO, ev(q(0), 0.5, 0.9)); }
    if (paso === 1) { marcar(Array.from({ length: n }, (_, i) => [i + 2, 2]), VIOLETA, ev(q(1), 0, 0.5)); marcar([[n + 2, 3]], ORO, ev(q(1), 0.5, 0.9)); }
    if (paso === 3) { marcar(Array.from({ length: n - 1 }, (_, i) => [i + 2, 2]), ORO, ev(q(3), 0, 0.4)); marcar([[n + 1, 3]], ORO, ev(q(3), 0.3, 0.6)); marcar(Array.from({ length: n }, (_, i) => [i + 1, 1]), CIAN, ev(q(3), 0.1, 0.5)); marcar([[n + 1, 2]], CIAN, ev(q(3), 0.4, 0.7)); }
    if (paso !== 2) {
      for (let r = 0; r < filas; r++) for (let c = 0; c <= r; c++) {
        const [x, y] = pos(r, c), m = marcas.get(`${r},${c}`);
        if (m) P.push(circulo(x, y, 19, { color: m[0], ancho: 2.5, alfa: m[1], brillo: 12, relleno: m[0], alfaRelleno: 0.12 }));
        P.push(texto(x, y, String(combinaciones(r, c)), { tam: combinaciones(r, c) > 99 ? 12 : 15, color: m && m[1] > 0.5 ? m[0] : GRIS }));
      }
    }
    if (paso === 0) P.push(formula(820, 220, R`1 + 2 + \cdots + ${n} = \binom{${n + 1}}{2} = ${combinaciones(n + 1, 2)}`, `a${n}`, ev(q(0), 0.6, 1), { tam: 24 }));
    if (paso === 1) P.push(formula(820, 220, R`\sum_{k=1}^{${n}} \binom{k+1}{2} = \binom{${n + 2}}{3} = ${combinaciones(n + 2, 3)}`, `a2${n}`, ev(q(1), 0.6, 1), { tam: 24 }));
    if (paso === 2) {
      const k = n + 1, c = Math.min(56, 340 / k), x0 = 140, y0 = 80;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
        const parte = i === j ? 0 : j > i ? 1 : 2, a = ev(q(2), 0.1 + parte * 0.2, 0.4 + parte * 0.2);
        const col = [CIAN, ORO, VIOLETA][parte];
        P.push(caja(x0 + j * c, y0 + i * c, c - 4, c - 4, { color: col, radio: 5, alfa: 0.4 + a * 0.6, alfaRelleno: a * 0.4, brillo: a * 6 }));
      }
      P.push(texto(x0 + (k * c) / 2, y0 + k * c + 26, `k = ${k}: ${k * k} casillas`, { tam: 16, color: BLANCO }));
      P.push(formula(800, 200, R`${k}^2 = \underbrace{${combinaciones(k, 2)}}_{\text{encima}} + \underbrace{${combinaciones(k, 2)}}_{\text{debajo}} + \underbrace{${k}}_{\text{diagonal}}`, `sq${k}`, ev(q(2), 0.65, 1), { tam: 24 }));
      P.push(formula(800, 300, R`k^2 = 2\binom{k}{2} + \binom{k}{1}`, 'sqgen', ev(q(2), 0.8, 1), { tam: 24 }));
    }
    if (paso === 3) {
      P.push(formula(820, 180, R`\sum_{k=1}^{${n}} k^2 = 2\binom{${n + 1}}{3} + \binom{${n + 1}}{2}`, `s${n}`, ev(q(3), 0.4, 0.7), { tam: 23 }));
      P.push(formula(820, 270, R`= 2 \cdot ${combinaciones(n + 1, 3)} + ${combinaciones(n + 1, 2)} = ${(n * (n + 1) * (2 * n + 1)) / 6}`, `s2${n}`, ev(q(3), 0.6, 0.85), { tam: 23 }));
      P.push(formula(820, 350, R`= \frac{n(n+1)(2n+1)}{6}`, 'gen', ev(q(3), 0.8, 1), { tam: 23 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 6. separados al menos 3 (la escena de los huecos, con huecos de 2)
const separados = escenaHuecos({
  id: 'separados', hueco: 2, n0: 12, k0: 4, nMax: 14,
  pasos: [
    { dur: 3200, texto: 'Un subconjunto válido, en <span class="o">oro</span>: entre dos elegidos hay al menos <span class="r">dos</span> números sin elegir, porque $a_{i+1} - a_i \\ge 3$.' },
    { dur: 3800, texto: 'A cada elegido se le restan 2 por cada elegido que tiene delante: 0, 2, 4… Los huecos obligatorios desaparecen.' },
    { dur: 3000, texto: 'Abajo quedan $k$ números distintos de $\\{1, \\ldots, n - 2k + 2\\}$: un subconjunto <span class="c">cualquiera</span>.' },
    { dur: 3600, texto: 'Y al revés, sumando 0, 2, 4… cualquier subconjunto de abajo (en <span class="v">violeta</span>) sube a uno con separaciones $\\ge 3$. Biyección.' },
    { dur: 2600, texto: 'Se cuentan los de abajo: $\\binom{n-2k+2}{k}$. Mueve $n$ y $k$.' },
  ],
});

// ---------------------------------------------------------------- 7. arreglos ordenados
const arreglos = {
  id: 'arreglos', W: 1100, H: 530,
  pasos: [
    { dur: 3600, texto: 'Un arreglo ordenado con repeticiones, como <span class="v">1 1 3 4</span>, queda dicho por <span class="o">cuántas veces aparece cada número</span>: $m = (2, 0, 1, 1)$. El orden ya está forzado.' },
    { dur: 3000, texto: 'Los $m_j$ son enteros $\\ge 0$ y suman el tamaño del arreglo: $m_1 + m_2 + m_3 + m_4 = 4$.' },
    { dur: 4200, texto: 'Es repartir 4 fichas iguales en 4 categorías: estrellas y barras. <span class="o">$\\binom{2n-1}{n} = \\binom{7}{4} = 35$</span>. Mira otros arreglos y su fila.' },
  ],
  primitivas({ q, paso }) {
    const P = [], ejemplos = [[1, 1, 3, 4], [2, 2, 2, 4], [1, 2, 3, 4], [3, 3, 4, 4], [1, 1, 1, 1]];
    const ej = paso === 2 ? ejemplos[Math.min(4, Math.floor(ev(q(2), 0.1, 1) * 5))] : ejemplos[0];
    const m = [1, 2, 3, 4].map((v) => ej.filter((x) => x === v).length);
    filaX(4, 550, 80).forEach((x, i) => P.push(...casilla(x, 90, 64, 64, ej[i], VIOLETA, { tam: 28, alfa: 0.9 })));
    // los cuatro cajones con sus fichas
    const xs = filaX(4, 550, 160);
    xs.forEach((x, j) => {
      const a = ev(q(0), 0.2 + j * 0.1, 0.5 + j * 0.1);
      P.push(caja(x - 60, 170, 120, 120, { color: CIAN, radio: 12, alfa: a * 0.7, alfaRelleno: 0.03 }));
      P.push(texto(x, 160 - 6, `número ${j + 1}`, { tam: 13, color: CIAN, alfa: a }));
      for (let s = 0; s < m[j]; s++) P.push(luz(x - ((m[j] - 1) / 2) * 26 + s * 26, 230, { r: 9, color: ORO, brillo: 12, alfa: a }));
      P.push(texto(x, 312, `m${'₁₂₃₄'[j]} = ${m[j]}`, { tam: 16, color: ORO, alfa: a }));
    });
    if (paso >= 1) P.push(formula(550, 360, R`m_1 + m_2 + m_3 + m_4 = 4`, 'suma', paso === 1 ? ev(q(1), 0.2, 0.7) : 0.5, { tam: 22 }));
    if (paso === 2) {
      const fila = [];
      m.forEach((v, j) => { for (let s = 0; s < v; s++) fila.push('★'); if (j < 3) fila.push('|'); });
      P.push(texto(550, 410, fila.join(' '), { tam: 26, color: ORO, mono: true, brillo: 8 }));
      P.push(formula(550, 478, R`\binom{4 + 3}{3} = \binom{7}{4} = 35`, 'res', ev(q(2), 0.2, 0.5), { tam: 22 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 8. los bombillos
const ORDEN = [8, 2, 4, 1, 10, 12, 5, 9, 6];
const tramo = (b) => (b <= 2 ? 'I' : b <= 6 ? 'A' : b <= 10 ? 'B' : 'D');
const bombillos = {
  id: 'bombillos', W: 1100, H: 480,
  pasos: [
    { dur: 3400, texto: 'Encendidos el 3, el 7 y el 11. Los apagados forman cuatro <b>tramos</b>: I = {1, 2}, A = {4, 5, 6}, B = {8, 9, 10} y D = {12}. Un bombillo solo depende de su tramo.' },
    { dur: 4600, texto: 'Dentro de cada tramo: I solo puede ir 2 y luego 1; D, de una forma. A y B están <span class="c">entre dos encendidos</span>: en cada paso se come por la izquierda o por la derecha, y el último está forzado: $2^2 = 4$ formas cada uno.' },
    { dur: 5600, texto: 'El orden global es una <b>palabra</b> de 9 letras que dice qué tramo avanza en cada paso: 2 I, 3 A, 3 B y 1 D. Aquí se enciende uno siguiendo la palabra. Hay $\\frac{9!}{2!\\,3!\\,3!\\,1!} = 5040$ palabras.' },
    { dur: 2800, texto: 'La palabra y el orden de cada tramo son independientes: <span class="o">$5040 \\cdot 1 \\cdot 4 \\cdot 4 \\cdot 1 = 80\\,640$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], x = (b) => 550 + (b - 6.5) * 78;
    const hechos = paso === 2 ? Math.floor(ev(q(2), 0.05, 0.95) * 9.999) : paso === 3 ? 9 : 0;
    const on = new Set([3, 7, 11, ...ORDEN.slice(0, hechos)]);
    for (let b = 1; b <= 12; b++) {
      const lit = on.has(b), base = [3, 7, 11].includes(b);
      P.push(luz(x(b), 120, { r: lit ? 16 : 9, color: lit ? ORO : GRIS, alfa: lit ? 1 : 0.6, brillo: lit ? 24 : 0 }));
      P.push(texto(x(b), 160, String(b), { tam: 14, color: GRIS }));
      if (!base) P.push(texto(x(b), 190, tramo(b), { tam: 17, color: 'AB'.includes(tramo(b)) ? CIAN : VIOLETA, alfa: ev(q(0), 0.2, 0.6) }));
    }
    if (paso === 0) for (const [a, b, col] of [[1, 2, VIOLETA], [4, 6, CIAN], [8, 10, CIAN], [12, 12, VIOLETA]]) P.push(caja(x(a) - 30, 94, x(b) - x(a) + 60, 110, { color: col, radio: 14, alfa: ev(q(0), 0.3, 0.7), alfaRelleno: 0.04 }));
    if (paso === 1) {
      const a = ev(q(1), 0.1, 0.5);
      P.push(texto(x(1.5), 260, '2 → 1', { tam: 18, color: VIOLETA, alfa: a, mono: true }));
      P.push(texto(x(12), 260, '12', { tam: 18, color: VIOLETA, alfa: a, mono: true }));
      ['4 5 6', '4 6 5', '6 4 5', '6 5 4'].forEach((t, i) => {
        P.push(texto(x(5), 250 + i * 34, t, { tam: 18, color: CIAN, alfa: ev(q(1), 0.3 + i * 0.12, 0.45 + i * 0.12), mono: true }));
        P.push(texto(x(9), 250 + i * 34, t.replace(/4/g, '8').replace(/5/g, '9').replace(/6/g, '10'), { tam: 18, color: CIAN, alfa: ev(q(1), 0.3 + i * 0.12, 0.45 + i * 0.12), mono: true }));
      });
      P.push(texto(550, 420, 'I: 1 forma · A: 4 · B: 4 · D: 1', { tam: 18, color: ORO, alfa: ev(q(1), 0.8, 1) }));
    }
    if (paso >= 2) {
      const xs = filaX(9, 550, 58);
      ORDEN.forEach((b, i) => {
        const vis = i < hechos, letra = tramo(b);
        P.push(...casilla(xs[i], 280, 46, 50, vis ? letra : '', 'AB'.includes(letra) ? CIAN : VIOLETA, { tam: 22, alfa: vis ? 1 : 0.35, brillo: vis ? 6 : 0 }));
        if (vis) P.push(texto(xs[i], 322, String(b), { tam: 12, color: GRIS }));
      });
      if (paso === 2) P.push(formula(550, 400, R`\frac{9!}{2!\,3!\,3!\,1!} = 5040`, 'pal', ev(q(2), 0.7, 1), { tam: 26 }));
      if (paso === 3) P.push(formula(550, 410, R`5040 \cdot 1 \cdot 4 \cdot 4 \cdot 1 = 80\,640`, 'res', ev(q(3), 0.2, 0.7), { tam: 30 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 9. bloques de tamaños dados
const bloques = {
  id: 'bloques', W: 1100, H: 500,
  pasos: [
    { dur: 4200, texto: 'Con $n = 6$, dos bloques de 1 y dos de 2. Si los bloques tuvieran <span class="c">nombre</span> (colores), sería repartir en categorías con tamaños fijos: $\\frac{6!}{1!\\,1!\\,2!\\,2!} = 180$.' },
    { dur: 4600, texto: 'Pero los bloques de una partición no tienen nombre. Intercambiar los nombres de dos bloques <em>del mismo tamaño</em> da la misma partición: aquí, las $2! \\cdot 2! = 4$ formas de nombrar la misma.' },
    { dur: 3000, texto: 'Cada partición se contó $j_1!\\,j_2! \\cdots j_k!$ veces: <span class="o">$\\frac{180}{4} = 45$</span>. En general, $\\frac{n!}{\\prod (i!)^{j_i}\\, j_i!}$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], cols = [ORO, CIAN, VIOLETA, ROSA];
    // partición de ejemplo: {a} {d} {b, e} {c, f}
    const bloquesEj = [[0], [3], [1, 4], [2, 5]];
    const caja4 = (x, y, nombres, a, w = 210) => {
      nombres.forEach((b, i) => {
        const tam = bloquesEj[b].length, bx = x + (i < 2 ? i * 70 : 140 + (i - 2) * 100) - w / 2;
        P.push(caja(bx, y - 26, tam === 1 ? 56 : 86, 52, { color: cols[i], radio: 10, alfa: a, alfaRelleno: 0.1, brillo: 8 }));
        bloquesEj[b].forEach((el, j) => P.push(orbe(bx + 26 + j * 34, y, L[el], { r: 13, color: cols[i], alfa: a, tamLetra: 13 })));
      });
    };
    if (paso === 0) {
      caja4(550, 160, [0, 1, 2, 3], ev(q(0), 0, 0.5), 360);
      P.push(texto(550, 240, 'cada color es un nombre: dos bloques de tamaño 1 y dos de tamaño 2', { tam: 16, color: GRIS, alfa: ev(q(0), 0.3, 0.6) }));
      P.push(formula(550, 340, R`\frac{6!}{1!\,1!\,2!\,2!} = 180 \ \text{repartos con nombre}`, 'nom', ev(q(0), 0.6, 1), { tam: 26 }));
    }
    if (paso >= 1) {
      const nombrados = [[0, 1, 2, 3], [1, 0, 2, 3], [0, 1, 3, 2], [1, 0, 3, 2]];
      nombrados.forEach((nm, i) => caja4(300 + (i % 2) * 480, 110 + Math.floor(i / 2) * 120, nm, paso === 1 ? cascada(q(1), i, 4, 0, 0.7) : 0.45, 360));
      P.push(texto(550, 340, 'las cuatro son la partición {a} {d} {b, e} {c, f}', { tam: 18, color: ORO, alfa: paso === 1 ? ev(q(1), 0.7, 1) : 0.5 }));
    }
    if (paso === 2) P.push(formula(550, 420, R`\frac{180}{2!\cdot 2!} = 45`, 'res', ev(q(2), 0.2, 0.7), { tam: 30 }));
    return P;
  },
};

// ---------------------------------------------------------------- 10. el multinomio
const multinomio = {
  id: 'multinomio', W: 1100, H: 500,
  pasos: [
    { dur: 4200, texto: '$(x + y + z)^4$ son cuatro paréntesis. Cada sumando sale de escoger <span class="o">una letra de cada paréntesis</span>: una palabra de 4 letras.' },
    { dur: 3800, texto: 'Una palabra con dos $x$, una $y$ y una $z$ vale $x^2yz$, en cualquier orden. Se agrupan las palabras por cuántas letras tienen de cada tipo.' },
    { dur: 4200, texto: 'El coeficiente de $x^2yz$ cuenta esas palabras: permutaciones con repetición, <span class="o">$\\frac{4!}{2!\\,1!\\,1!} = 12$</span>. En general, $\\frac{n!}{n_1! \\cdots n_k!}$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], xs = filaX(4, 550, 190), palabra = ['x', 'z', 'x', 'y'];
    const colorDe = { x: ORO, y: CIAN, z: VIOLETA };
    if (paso === 0) {
      xs.forEach((x, i) => {
        P.push(texto(x - 70, 140, '(', { tam: 60, color: GRIS }));
        P.push(texto(x + 70, 140, ')', { tam: 60, color: GRIS }));
        ['x', 'y', 'z'].forEach((l, j) => {
          const elegida = palabra[i] === l, a = ev(q(0), 0.3 + i * 0.12, 0.5 + i * 0.12);
          P.push(orbe(x - 44 + j * 44, 140, l, { r: 18, color: colorDe[l], alfa: elegida ? 0.5 + a * 0.5 : 0.45 - a * 0.25, brillo: elegida ? a * 22 : 0 }));
          if (elegida) P.push(linea([x - 44 + j * 44, 162], [550 - 90 + i * 60, 300], { color: colorDe[l], alfa: a, hasta: a }));
        });
      });
      palabra.forEach((l, i) => P.push(orbe(550 - 90 + i * 60, 320, l, { r: 20, color: colorDe[l], alfa: ev(q(0), 0.75, 1), brillo: 14 })));
    }
    // todas las palabras con dos x, una y, una z
    const palabras = [...new Set(permutaciones(['x', 'x', 'y', 'z']).map((p) => p.join('')))];
    if (paso >= 1) {
      palabras.forEach((w, i) => {
        const x = 200 + (i % 6) * 140, y = 120 + Math.floor(i / 6) * 90, a = paso === 1 ? cascada(q(1), i, 12, 0, 0.7) : 1;
        [...w].forEach((l, j) => P.push(orbe(x - 36 + j * 24, y, l, { r: 11, color: colorDe[l], alfa: a, tamLetra: 12, brillo: 8 })));
        if (paso === 1) P.push(texto(x, y + 30, '= x²yz', { tam: 13, color: GRIS, alfa: a }));
      });
      if (paso === 2) {
        const t = ev(q(2), 0.1, 0.6);
        palabras.forEach((w, i) => { const x = 200 + (i % 6) * 140, y = 120 + Math.floor(i / 6) * 90; P.push(linea([x, y + 16], [550, 330], { color: ORO, alfa: t * 0.5, hasta: t })); });
        P.push(orbe(550, 345, '12', { r: 30, color: ORO, alfa: t, brillo: 30, tamLetra: 22 }));
        P.push(formula(550, 440, R`\frac{4!}{2!\,1!\,1!} = 12 \quad\Rightarrow\quad 12\,x^2yz`, 'res', ev(q(2), 0.6, 1), { tam: 26 }));
      }
    }
    return P;
  },
};

export default {
  'cp8-1': caramelos, 'cp8-2': impares, 'cp8-3': diezCifras, 'cp8-4': identidades, 'cp8-5': hockey,
  'cp8-6': separados, 'cp8-7': arreglos, 'cp8-8': bombillos, 'cp8-9': bloques, 'cp8-10': multinomio,
};
