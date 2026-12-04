// Clase práctica 7: una animación por ejercicio, con un paso de animación por cada paso de la solución.
import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TENUE } from '../../motor/colores.js';
import { arco, caja, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix, vent } from '../../motor/tiempo.js';
import { cascada, casilla, filaX, formula, nf, rotulo } from '../../motor/kit.js';
import { combinaciones, factorial, permutaciones, subconjuntos, variaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcdefgh';

// ---------------------------------------------------------------- 1. sin consecutivos: quitar los huecos obligatorios
/** Un subconjunto sin consecutivos, repartido a lo ancho: a_i = 1 + ⌊i(n−1)/(k−1)⌋. */
function repartido(n, k, hueco = 1) {
  const A = k === 1 ? [1] : Array.from({ length: k }, (_, i) => 1 + Math.floor((i * (n - 1)) / (k - 1)));
  return A.every((v, i) => i === 0 || v - A[i - 1] > hueco) ? A : Array.from({ length: k }, (_, i) => 1 + i * (hueco + 1));
}

/** Escena común a «sin consecutivos» (hueco 1) y «separados al menos 3» (hueco 2): comprimir y estirar. */
export function escenaHuecos({ id, hueco, n0, k0, nMax, pasos }) {
  return {
    id, W: 1100, H: 470,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 4, max: nMax, valor: n0 }, { id: 'k', etiqueta: '$k$', min: 1, max: 5, valor: k0, maxDe: (e) => Math.max(1, Math.floor((e.n + hueco) / (hueco + 1))) }],
    pasos,
    primitivas({ q, paso, e }) {
      const n = e.n, k = e.k, m = n - hueco * (k - 1), P = [];
      const A = repartido(n, k, hueco);
      const d = Math.min(66, 940 / n), xa = filaX(n, 550, d), xb = filaX(m, 550, d), ya = 120, yb = 300;
      // ida (paso 1) y vuelta (paso 3) con otro ejemplo: el primero de {1, …, m}
      const B = Array.from({ length: k }, (_, i) => i + 1);
      const ida = paso === 0 ? 0 : paso === 1 ? ev(q(1), 0.15, 0.75) : 1;
      const vuelta = paso >= 3 ? ev(q(3), 0.2, 0.8) : 0;
      // fila de arriba: {1, …, n}
      P.push(rotulo(70, ya - 52, `{1, …, ${n}}`, GRIS, { ancla: 'l', alfa: ev(q(0), 0, 0.3) }));
      for (let v = 1; v <= n; v++) P.push(...casilla(xa[v - 1], ya, d * 0.82, 44, v, GRIS, { alfa: 0.55 * ev(q(0), 0, 0.3), tam: 15 }));
      // fila de abajo: {1, …, m}
      const abajo = paso >= 1 ? ev(q(1), 0, 0.4) : 0;
      P.push(rotulo(70, yb - 52, `{1, …, ${m}}`, CIAN, { ancla: 'l', alfa: abajo }));
      for (let v = 1; v <= m; v++) P.push(...casilla(xb[v - 1], yb, d * 0.82, 44, v, CIAN, { alfa: 0.5 * abajo, tam: 15, brillo: paso === 2 ? 6 : 0 }));
      // los huecos obligatorios del paso 0: arcos rosa entre elegidos
      if (paso === 0 || paso === 1) {
        const a0 = paso === 0 ? ev(q(0), 0.35, 0.8) : 1 - ida;
        A.slice(1).forEach((v, i) => {
          for (let g = A[i] + 1; g < v && g <= A[i] + hueco; g++) P.push(caja(xa[g - 1] - d * 0.41, ya - 22, d * 0.82, 44, { color: ROSA, radio: 8, alfa: a0, alfaRelleno: 0.18, brillo: 10 }));
        });
        if (paso === 0) P.push(texto(550, ya + 56, hueco === 1 ? 'entre dos elegidos, al menos un hueco (rosa)' : 'entre dos elegidos, al menos dos huecos (rosa)', { tam: 16, color: ROSA, alfa: ev(q(0), 0.5, 0.9) }));
      }
      // los elegidos: bajan restando h·(i − 1) y, en el paso 3, otro ejemplo sube sumando
      A.forEach((v, i) => {
        const b = v - hueco * i, x0 = xa[v - 1], x1 = xb[b - 1];
        if (paso <= 2) {
          const x = mix(x0, x1, ida), y = mix(ya, yb, ida) - Math.sin(ida * Math.PI) * 30;
          P.push(luz(x, y, { r: 18, color: ORO, alfa: 0.28, brillo: 20 }));
          P.push(texto(x, y, String(Math.round(mix(v, b, ida))), { tam: 19, color: ORO, brillo: 8 }));
          if (paso === 1 && ida > 0.05 && ida < 0.97) P.push(texto(x0, ya + 40, `−${hueco * i}`, { tam: 15, color: ROSA, alfa: Math.sin(ida * Math.PI) }));
        }
      });
      if (paso === 1) P.push(texto(550, 400, `bᵢ = aᵢ − ${hueco === 1 ? '' : hueco}(i − 1): los huecos obligatorios desaparecen`, { tam: 17, color: GRIS, alfa: ev(q(1), 0.6, 1) }));
      if (paso === 2) {
        const a = ev(q(2), 0, 0.5);
        P.push(linea([xb[0] - d * 0.5, yb + 40], [xb[m - 1] + d * 0.5, yb + 40], { color: CIAN, ancho: 2, alfa: a }));
        P.push(texto(xb[0], yb + 62, 'b₁ ≥ 1', { tam: 15, color: CIAN, alfa: a }));
        P.push(texto(xb[m - 1], yb + 62, `bₖ ≤ ${m}`, { tam: 15, color: CIAN, alfa: a }));
        P.push(texto(550, 410, `${k} números distintos de {1, …, ${m}}: un subconjunto cualquiera`, { tam: 17, color: CIAN, alfa: ev(q(2), 0.4, 0.9) }));
        A.forEach((v, i) => { const x = xb[v - hueco * i - 1]; P.push(luz(x, yb, { r: 18, color: ORO, alfa: 0.28 })); P.push(texto(x, yb, String(v - hueco * i), { tam: 19, color: ORO })); });
      }
      if (paso >= 3) {
        // otro subconjunto de abajo, el más apretado, sube sumando h(i − 1)
        B.forEach((b, i) => {
          const a = b + hueco * i, x = mix(xb[b - 1], xa[a - 1], vuelta), y = mix(yb, ya, vuelta) + Math.sin(vuelta * Math.PI) * 30;
          P.push(luz(x, y, { r: 18, color: VIOLETA, alfa: 0.3, brillo: 20 }));
          P.push(texto(x, y, String(Math.round(mix(b, a, vuelta))), { tam: 19, color: VIOLETA, brillo: 8 }));
          if (vuelta > 0.05 && vuelta < 0.97) P.push(texto(xb[b - 1], yb + 40, `+${hueco * i}`, { tam: 15, color: VIOLETA, alfa: Math.sin(vuelta * Math.PI) }));
        });
        if (paso === 3) P.push(texto(550, 410, 'al revés: sumando lo que se quitó, cualquier subconjunto de abajo da uno válido de arriba', { tam: 16, color: VIOLETA, alfa: ev(q(3), 0.6, 1) }));
      }
      if (paso === 4) P.push(formula(550, 420, R`\binom{${n} - ${hueco === 1 ? '' : hueco}(${k}-1)}{${k}} = \binom{${m}}{${k}} = ${combinaciones(m, k)}`, `res${hueco}${n}${k}`, ev(q(4), 0.2, 0.7), { tam: 26 }));
      return P;
    },
  };
}

const consecutivos = escenaHuecos({
  id: 'consecutivos', hueco: 1, n0: 10, k0: 4, nMax: 14,
  pasos: [
    { dur: 3200, texto: 'Un subconjunto sin consecutivos, en <span class="o">oro</span>. Entre dos elegidos queda siempre al menos un número sin elegir, en <span class="r">rosa</span>: $a_{i+1} - a_i \\ge 2$.' },
    { dur: 3800, texto: 'A cada elegido se le resta cuántos elegidos tiene delante: 0, 1, 2… Bajan a la fila de abajo y <em>los huecos obligatorios desaparecen</em>.' },
    { dur: 3000, texto: 'Abajo quedan $k$ números distintos entre 1 y $n - k + 1$: un subconjunto <span class="c">cualquiera</span> de $\\{1, \\ldots, n - k + 1\\}$.' },
    { dur: 3600, texto: 'Y al revés: cualquier subconjunto de abajo, en <span class="v">violeta</span>, sube sumando 0, 1, 2… y queda sin consecutivos. Ida y vuelta: biyección.' },
    { dur: 2600, texto: 'Se cuentan los de abajo, que son combinaciones normales: $\\binom{n-k+1}{k}$. Mueve $n$ y $k$.' },
  ],
});

// ---------------------------------------------------------------- 2. divisibles por 3 con algún 9
const divisibles3 = {
  id: 'div3', W: 1100, H: 480,
  pasos: [
    { dur: 3200, texto: 'Los 90 000 enteros de 5 cifras, en bloques de tres consecutivos. En cada bloque hay <span class="o">exactamente uno</span> divisible por 3: 30 000.' },
    { dur: 3400, texto: 'Se cuenta lo contrario: los que <span class="r">no tienen ningún 9</span>. Las cifras 0–8 se reparten en tres columnas por su resto al dividir entre 3: tres de cada.' },
    { dur: 4600, texto: 'Primera cifra: 8 opciones (sin 0 ni 9). Las tres siguientes: 9 cada una. La última la decide el resto de lo anterior: siempre hay <span class="o">una columna entera</span> que lo completa, 3 cifras.' },
    { dur: 2600, texto: 'Sin ningún 9 y divisibles por 3: $8 \\cdot 9 \\cdot 9 \\cdot 9 \\cdot 3 = 17\\,496$.' },
    { dur: 3000, texto: 'Del total se quitan los que no tienen 9: <span class="o">$30\\,000 - 17\\,496 = 12\\,504$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [];
    if (paso === 0) {
      // 30 bloques de 3 en una tira: el tercero de cada uno, en oro
      for (let b = 0; b < 30; b++) for (let j = 0; j < 3; j++) {
        const x = 120 + b * 29 + j * 9, a = cascada(q(0), b, 30, 0, 0.6), oro = j === 2;
        P.push(caja(x, 160, 7, 60, { color: oro ? ORO : GRIS, radio: 2, alfa: a * (oro ? 1 : 0.4), alfaRelleno: oro ? 0.7 : 0.15, brillo: oro ? 6 : 0 }));
      }
      P.push(texto(120, 140, '10 000', { tam: 14, color: GRIS, ancla: 'l' }));
      P.push(texto(985, 140, '99 999', { tam: 14, color: GRIS, ancla: 'r' }));
      P.push(texto(550, 260, '…  90 000 números = 30 000 bloques de tres  …', { tam: 16, color: GRIS, alfa: ev(q(0), 0.4, 0.8) }));
      P.push(formula(550, 340, R`\tfrac{90\,000}{3} = 30\,000`, 'total', ev(q(0), 0.6, 1), { tam: 28 }));
      return P;
    }
    // columnas de restos (pasos 1 a 4)
    const col = (r) => 260 + r * 120, colA = paso === 1 ? ev(q(1), 0.2, 0.7) : 1;
    if (paso <= 2) {
      for (let r = 0; r < 3; r++) {
        P.push(caja(col(r) - 48, 90, 96, 210, { color: CIAN, radio: 14, alfa: colA * 0.7, alfaRelleno: 0.03 }));
        P.push(rotulo(col(r), 74, `resto ${r}`, CIAN, { alfa: colA }));
      }
      for (let d = 0; d <= 9; d++) {
        const x0 = 150 + d * 80, y0 = 360, r = d % 3, x1 = col(r), y1 = 130 + Math.floor(d / 3) * 70;
        const t = d === 9 ? 0 : paso === 1 ? ev(q(1), 0.1 + d * 0.04, 0.5 + d * 0.04) : 1;
        const elegida = paso === 2 && r === 2 && q(2) > 0.6;
        if (d === 9 && paso === 2) continue;
        P.push(orbe(mix(x0, x1, t), mix(y0, y1, t), String(d), { r: 22, color: d === 9 ? ROJO : elegida ? ORO : VIOLETA, alfa: d === 9 ? 0.5 : 1, brillo: elegida ? 26 : 12 }));
        if (d === 9) P.push(linea([x0 - 22, y0 - 22], [x0 + 22, y0 + 22], { color: ROJO, ancho: 3 }));
      }
    }
    if (paso === 2 || paso === 3) {
      // las cinco casillas del número
      const xs = filaX(5, 780, 74), ops = [8, 9, 9, 9, 3], ej = ['4', '7', '2', '0', '?'];
      const a = paso === 2 ? ev(q(2), 0, 0.3) : 1;
      const xBase = paso === 3 ? -230 : 0;
      xs.forEach((x, i) => {
        const xx = x + xBase * ev(q(3), 0, 0.6), ap = paso === 2 ? ev(q(2), i * 0.12, i * 0.12 + 0.2) : 1;
        P.push(...casilla(xx, 330, 60, 60, paso === 2 ? ej[i] : '', i === 4 ? ORO : CIAN, { alfa: a, tam: 24, colorTexto: i === 4 ? ORO : BLANCO }));
        P.push(texto(xx, 392, String(ops[i]), { tam: 26, color: ORO, alfa: ap, brillo: 8 }));
      });
      if (paso === 2) {
        P.push(texto(780, 440, '4 + 7 + 2 + 0 = 13, resto 1  →  falta resto 2: {2, 5, 8}', { tam: 16, color: ORO, alfa: ev(q(2), 0.55, 0.85) }));
        P.push(texto(xs[0], 285, 'sin 0', { tam: 13, color: GRIS, alfa: a }));
      }
      if (paso === 3) P.push(formula(550, 200, R`8 \cdot 9 \cdot 9 \cdot 9 \cdot 3 = 17\,496`, 'sin9', ev(q(3), 0.4, 0.9), { tam: 30 }));
    }
    if (paso === 4) {
      const t = ev(q(4), 0.1, 0.8), x0 = 150, w = 800, f = 17496 / 30000;
      P.push(caja(x0, 160, w, 70, { color: GRIS, radio: 10, alfa: 0.6, alfaRelleno: 0.05 }));
      P.push(caja(x0, 160, w * f * t, 70, { color: ROSA, radio: 10, alfa: 0.9, alfaRelleno: 0.25 }));
      P.push(caja(x0 + w * f, 160, w * (1 - f), 70, { color: ORO, radio: 10, alfa: ev(q(4), 0.6, 1), alfaRelleno: 0.3, brillo: 16 }));
      P.push(texto(x0 + (w * f) / 2, 195, 'sin ningún 9: 17 496', { tam: 17, color: BLANCO, alfa: t }));
      P.push(texto(x0 + w * f + (w * (1 - f)) / 2, 195, 'con algún 9', { tam: 17, color: BLANCO, alfa: ev(q(4), 0.6, 1) }));
      P.push(texto(x0 + w / 2, 140, 'los 30 000 divisibles por 3', { tam: 15, color: GRIS }));
      P.push(formula(550, 300, R`30\,000 - 17\,496 = 12\,504`, 'res', ev(q(4), 0.6, 1), { tam: 32 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 3. los tres bucles
const bucles = {
  id: 'bucles', W: 1100, H: 480,
  entradas: [{ id: 'N', etiqueta: '$N$', min: 3, max: 7, valor: 5 }],
  pasos: [
    { dur: 3000, texto: 'Cada casilla es un par $(i, j)$ con $i \\le j$: los que recorren los dos primeros bucles. La diagonal, en <span class="c">cian</span>, son los $i = j$; encima, en <span class="v">violeta</span>, los $i < j$.' },
    { dur: 3600, texto: 'En un par de la diagonal, el tercer bucle prueba los $N$ valores de $k$ y solo <span class="rj">uno</span> está prohibido: $k \\ne i$. Imprime $N - 1$ veces. Por las $N$ casillas: $N(N-1)$.' },
    { dur: 3600, texto: 'En un par con $i < j$ hay <span class="rj">dos</span> valores prohibidos, $i$ y $j$: imprime $N - 2$ veces. Esas casillas son $\\binom{N}{2}$.' },
    { dur: 2600, texto: 'Se suman los dos tipos de casilla: <span class="o">$N(N-1) + \\binom{N}{2}(N-2) = \\frac{N^2(N-1)}{2}$</span>.' },
  ],
  primitivas({ q, paso, e }) {
    const N = e.N, P = [], c = Math.min(56, 300 / N), x0 = 120, y0 = 70;
    const xy = (i, j) => [x0 + (j - 1) * c + c / 2, y0 + (i - 1) * c + c / 2];
    for (let i = 1; i <= N; i++) {
      P.push(texto(x0 - 16, y0 + (i - 1) * c + c / 2, `i=${i}`, { tam: 12, color: GRIS, ancla: 'r', alfa: ev(q(0), 0, 0.3) }));
      P.push(texto(x0 + (i - 1) * c + c / 2, y0 - 14, `j=${i}`, { tam: 12, color: GRIS, alfa: ev(q(0), 0, 0.3) }));
      for (let j = i; j <= N; j++) {
        const [x, y] = xy(i, j), diag = i === j, a = cascada(q(0), (i - 1) * N + j, N * N, 0, 0.7);
        const activo = (paso === 1 && diag) || (paso === 2 && !diag) || paso === 3;
        const col = diag ? CIAN : VIOLETA;
        P.push(caja(x - c * 0.44, y - c * 0.44, c * 0.88, c * 0.88, { color: col, radio: 6, alfa: a * (paso === 0 || activo ? 0.9 : 0.25), alfaRelleno: activo ? 0.14 : 0.04, brillo: activo ? 8 : 0 }));
        if (paso >= 1 && activo) P.push(texto(x, y, String(diag ? N - 1 : N - 2), { tam: Math.min(18, c * 0.4), color: ORO, alfa: paso === 3 ? 1 : ev(q(paso), 0.5, 0.9) }));
      }
    }
    // el tercer bucle, para un par de ejemplo
    if (paso === 1 || paso === 2) {
      const [i, j] = paso === 1 ? [2, 2] : [2, Math.min(4, N)], [cx, cy] = xy(i, j), t = q(paso);
      P.push(circulo(cx, cy, c * 0.55, { color: ORO, ancho: 2.5, alfa: ev(t, 0, 0.2), brillo: 12 }));
      P.push(texto(720, 90, `(i, j) = (${i}, ${j}):  k recorre 1 … ${N}`, { tam: 18, color: BLANCO, alfa: ev(t, 0.05, 0.25) }));
      const xs = filaX(N, 720, Math.min(62, 400 / N));
      xs.forEach((x, s) => {
        const k = s + 1, malo = k === i || k === j, a = ev(t, 0.15 + s * 0.06, 0.3 + s * 0.06);
        P.push(orbe(x, 170, String(k), { r: 22, color: malo ? ROJO : ORO, alfa: a * (malo ? 0.55 : 1), brillo: malo ? 4 : 18 }));
        if (malo) P.push(linea([x - 18, 152], [x + 18, 188], { color: ROJO, ancho: 3, alfa: a }));
        if (!malo) P.push(texto(x, 214, 'Hola', { tam: 13, color: ORO, alfa: a, cursiva: true }));
      });
      const n1 = paso === 1 ? N - 1 : N - 2, nc = paso === 1 ? N : combinaciones(N, 2);
      P.push(formula(720, 290, paso === 1 ? R`\underbrace{${N}}_{\text{casillas}} \cdot (${N} - 1) = ${N * (N - 1)}` : R`\underbrace{\tbinom{${N}}{2}}_{\text{casillas}} \cdot (${N} - 2) = ${nc * n1}`, `b${paso}${N}`, ev(t, 0.55, 0.9), { tam: 24 }));
    }
    if (paso === 3) P.push(formula(720, 220, R`${N * (N - 1)} + ${combinaciones(N, 2) * (N - 2)} = \frac{${N}^2(${N}-1)}{2} = ${(N * N * (N - 1)) / 2}`, `tot${N}`, ev(q(3), 0.2, 0.7), { tam: 26 }));
    return P;
  },
};

// ---------------------------------------------------------------- 4. cadenas A1 ⊆ … ⊆ Ak con intersección vacía
const cadenas = {
  id: 'cadenas', W: 1100, H: 500,
  entradas: [{ id: 'n', etiqueta: 'elementos $n$', min: 1, max: 4, valor: 3 }, { id: 'k', etiqueta: 'conjuntos $k$', min: 2, max: 4, valor: 3 }],
  pasos: [
    { dur: 3400, texto: 'Cada fila es un conjunto, de $A_1$ (arriba) a $A_k$; cada columna, un elemento. Como $A_1 \\subseteq A_2 \\subseteq \\cdots$, un elemento que entra ya no sale. La intersección de todos es $A_1$, y tiene que ser <span class="rj">vacía</span>.' },
    { dur: 3800, texto: 'Mira una columna: el elemento entra en algún $A_j$ y sigue hasta $A_k$, como una escalera. Toda su columna queda dicha por <span class="o">dónde entra</span> (o «nunca»).' },
    { dur: 3800, texto: 'Las opciones de un elemento: entrar en $A_2$, en $A_3$, …, en $A_k$, o nunca. Son <span class="o">$k$</span>. (En $A_1$ no puede: está prohibido.)' },
    { dur: 3000, texto: 'Cada elemento elige por su cuenta, y cualquier elección es válida. Principio del producto: <span class="o">$k^n$</span>.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, k = e.k, P = [], cw = 70, ch = 52, x0 = 220, y0 = 90;
    // una elección de ejemplo por elemento: índice de entrada (k + 1 = nunca), va cambiando en el paso 3
    const tiempo = paso === 3 ? Math.floor(ev(q(3), 0, 1) * 5.99) : 0;
    const entrada = (x) => 2 + ((x * 2 + tiempo) % k); // 2 … k + 1
    for (let j = 1; j <= k; j++) {
      P.push(texto(x0 - 30, y0 + (j - 1) * ch, `A${'₁₂₃₄'[j - 1]}`, { tam: 18, color: j === 1 ? ROJO : CIAN, ancla: 'r', alfa: ev(q(0), 0, 0.3) }));
      for (let x = 0; x < n; x++) {
        const cx = x0 + x * cw, cy = y0 + (j - 1) * ch, dentro = j >= entrada(x);
        const muestra = paso >= 1 || ev(q(0), 0.3, 0.7) > 0.5;
        P.push(caja(cx - cw * 0.4, cy - ch * 0.4, cw * 0.8, ch * 0.8, { color: j === 1 ? ROJO : GRIS, radio: 8, alfa: 0.5, alfaRelleno: 0.03, brillo: 0 }));
        if (muestra && dentro) P.push(orbe(cx, cy, L[x], { r: 17, color: ORO, brillo: 14, alfa: paso === 0 ? ev(q(0), 0.4, 0.8) : 1 }));
      }
    }
    for (let x = 0; x < n; x++) P.push(texto(x0 + x * cw, y0 - 44, L[x], { tam: 18, color: VIOLETA }));
    if (paso === 0) P.push(texto(x0 + (n - 1) * cw / 2, y0 + k * ch + 10, 'A₁ = intersección de todos = ∅', { tam: 16, color: ROJO, alfa: ev(q(0), 0.6, 1) }));
    // paso 1: la escalera de la primera columna
    if (paso === 1) {
      const cx = x0, j0 = entrada(0), t = ev(q(1), 0.2, 0.8);
      P.push(caja(cx - cw * 0.48, y0 + (j0 - 1) * ch - ch * 0.48, cw * 0.96, (k - j0 + 1) * ch * 0.96, { color: ORO, radio: 10, alfa: t, alfaRelleno: 0.08, brillo: 14 }));
      P.push(texto(x0 + (n - 0.4) * cw, y0 + (j0 - 1) * ch, `← a entra en A${'₁₂₃₄₅'[j0 - 1] ?? ''} y ya no sale`, { tam: 16, color: ORO, ancla: 'l', alfa: t }));
    }
    // paso 2: las k opciones de un elemento, en miniatura
    if (paso >= 2) {
      const xs = filaX(k, 800, 64), mini = 20;
      xs.forEach((x, s) => {
        const j0 = s + 2, a = paso === 2 ? cascada(q(2), s, k, 0.1, 0.7) : 1;
        for (let j = 1; j <= k; j++) {
          const dentro = j >= j0;
          P.push(caja(x - 12, 110 + (j - 1) * (mini + 6), 24, mini, { color: dentro ? ORO : GRIS, radio: 4, alfa: a * (dentro ? 1 : 0.4), alfaRelleno: dentro ? 0.5 : 0.03, brillo: dentro ? 8 : 0 }));
        }
        P.push(texto(x, 110 + k * (mini + 6) + 14, j0 <= k ? `A${'₁₂₃₄'[j0 - 1]}` : 'nunca', { tam: 13, color: ORO, alfa: a }));
      });
      P.push(rotulo(800, 80, `${k} opciones por elemento`, ORO, { alfa: paso === 2 ? ev(q(2), 0.5, 0.9) : 1 }));
    }
    if (paso === 3) P.push(formula(550, 440, R`\underbrace{${k} \cdot ${k} \cdots ${k}}_{${n}\ \text{elementos}} = ${k}^{${n}} = ${k ** n}`, `kn${n}${k}`, ev(q(3), 0.3, 0.8), { tam: 26 }));
    return P;
  },
};

// ---------------------------------------------------------------- 5. pares no ordenados de subconjuntos disjuntos
/** Las 3ⁿ formas de mandar cada elemento a A, a B o a ninguno: 0 = ninguno, 1 = A, 2 = B. */
const destinos = (n) => Array.from({ length: 3 ** n }, (_, m) => Array.from({ length: n }, (_, i) => Math.floor(m / 3 ** i) % 3));
const disjuntos = {
  id: 'disjuntos', W: 1100, H: 520,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 3, valor: 3 }],
  pasos: [
    { dur: 3400, texto: 'Un par ordenado $(A, B)$ disjunto es mandar cada elemento a <span class="o">A</span>, a <span class="c">B</span> o a <span class="v">ninguno</span>. Cada ficha es una forma: hay $3^n$.' },
    { dur: 3800, texto: 'Se apagan las que tienen <span class="r">$A$ vacío</span> ($2^n$) y las que tienen <span class="r">$B$ vacío</span> (otras $2^n$). La de los dos vacíos estaba en las dos listas: se resta dos veces y se vuelve a sumar una.' },
    { dur: 4400, texto: 'Las que quedan se ponen en parejas: $(A, B)$ junto a $(B, A)$, que intercambia los colores <span class="o">oro</span> y <span class="c">cian</span>. Son el mismo par <em>no ordenado</em>. Nunca $A = B$, porque serían vacíos.' },
    { dur: 2600, texto: 'Cada par no ordenado está dos veces: hay la mitad, <span class="o">$\\frac{3^n - 2^{n+1} + 1}{2}$</span>.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, P = [], todos = destinos(n), cols = n === 3 ? 9 : 3, w = n === 3 ? 108 : 150, hgt = 64;
    const pos = (m) => [550 + ((m % cols) - (cols - 1) / 2) * w, 90 + Math.floor(m / cols) * (hgt + 16)];
    const vacioA = (d) => !d.includes(1), vacioB = (d) => !d.includes(2);
    const vivo = (d) => !vacioA(d) && !vacioB(d);
    // parejas (A, B) ↔ (B, A), en el orden en que aparecen
    const parejas = [];
    todos.forEach((d, m) => { if (!vivo(d)) return; const sw = d.map((v) => (v === 1 ? 2 : v === 2 ? 1 : 0)), m2 = todos.findIndex((o) => o.join() === sw.join()); if (m2 > m) parejas.push([m, m2]); });
    const destino = new Map();
    parejas.forEach(([a, b], r) => { const y = 70 + r * Math.min(64, 330 / parejas.length); destino.set(a, [430, y]); destino.set(b, [670, y]); });
    const mover = paso >= 2 ? ev(q(2), 0.05, 0.6) : 0;
    const tA = paso >= 1 ? ev(q(1), 0.1, 0.5) : 0, tB = paso >= 1 ? ev(q(1), 0.45, 0.85) : 0;
    todos.forEach((d, m) => {
      let [x, y] = pos(m);
      const a = cascada(q(0), m, todos.length, 0, 0.7);
      const off = (vacioA(d) ? tA : 0) || (vacioB(d) ? tB : 0);
      if (!vivo(d) && paso >= 2) return; // ya se apagaron
      if (destino.has(m)) { const [x2, y2] = destino.get(m); x = mix(x, x2, mover); y = mix(y, y2, mover); }
      const esc = paso >= 2 ? mix(1, 0.85, mover) : 1;
      P.push(caja(x - w * 0.44 * esc, y - (hgt / 2) * esc, w * 0.88 * esc, hgt * esc, { color: off ? ROSA : GRIS, radio: 10, alfa: a * (1 - off * 0.6) * 0.7, alfaRelleno: 0.03 }));
      d.forEach((v, i) => {
        const cx = x - w * 0.3 * esc + i * (w * 0.3 * esc), col = [VIOLETA, ORO, CIAN][v];
        P.push(orbe(cx, y - 6 * esc, L[i], { r: 13 * esc, color: col, alfa: a * (1 - off * 0.75), brillo: v ? 10 : 0 }));
        P.push(texto(cx, y + 20 * esc, ['–', 'A', 'B'][v], { tam: 11, color: col, alfa: a * (1 - off * 0.75) }));
      });
    });
    if (paso >= 2) parejas.forEach(([a, b], r) => {
      const y = 70 + r * Math.min(64, 330 / parejas.length), t = paso === 2 ? cascada(q(2), r, parejas.length, 0.55, 1) : 1;
      P.push(linea([430 + w * 0.44, y], [670 - w * 0.44, y], { color: ORO, ancho: 2, alfa: t, hasta: t, brillo: 10 }));
      P.push(texto(550, y - 12, '⇄', { tam: 16, color: ORO, alfa: t }));
    });
    const quedan = 3 ** n - 2 * 2 ** n + 1;
    if (paso === 1) P.push(formula(550, 485, R`3^{${n}} - 2 \cdot 2^{${n}} + 1 = ${quedan}`, `q${n}`, ev(q(1), 0.7, 1), { tam: 24 }));
    if (paso >= 2) P.push(formula(550, 485, R`\frac{${quedan}}{2} = ${quedan / 2}\ \text{pares no ordenados}`, `m${n}`, paso === 2 ? ev(q(2), 0.8, 1) : 1, { tam: 24 }));
    if (paso === 3) P.push(formula(900, 485, R`\tfrac{3^n - 2^{n+1} + 1}{2}`, 'gen', ev(q(3), 0.2, 0.7), { tam: 24 }));
    return P;
  },
};

// ---------------------------------------------------------------- 6. relaciones binarias en un conjunto de 3
const pareja = (i, j) => (i < j ? `${i}${j}` : `${j}${i}`);
const relaciones = {
  id: 'relaciones', W: 1100, H: 500,
  pasos: [
    { dur: 3200, texto: 'Una relación en $A = \\{a, b, c\\}$ es un subconjunto de $A \\times A$: cada una de las $n^2 = 9$ casillas está <span class="o">encendida</span> o apagada, libremente. $2^{n^2}$.' },
    { dur: 3200, texto: '<b>Reflexivas</b>: la diagonal, las $n$ casillas $(a, a)$, está obligada a estar encendida (<span class="c">fija</span>). Solo deciden las otras $n^2 - n$: $2^{n^2 - n}$.' },
    { dur: 3800, texto: '<b>Simétricas</b>: $(a, b)$ y $(b, a)$ van juntas, unidas por un hilo; cada pareja se enciende entera o no. La diagonal, libre: $2^n \\cdot 2^{\\binom{n}{2}}$.' },
    { dur: 3800, texto: '<b>Asimétricas</b>: la diagonal, <span class="rj">prohibida</span>. Cada pareja tiene 3 estados: ninguna, solo $(a, b)$ o solo $(b, a)$; las dos a la vez, nunca. $3^{\\binom{n}{2}}$.' },
    { dur: 3400, texto: '<b>Antisimétricas</b>: las parejas tienen los mismos 3 estados, pero la diagonal vuelve a ser libre: $2^n \\cdot 3^{\\binom{n}{2}} = 8 \\cdot 27 = 216$.' },
  ],
  primitivas({ q, paso }) {
    const P = [], c = 74, x0 = 200, y0 = 120, t = q(paso);
    // un «reloj» que va cambiando las casillas libres para mostrar que son libres
    const tic = Math.floor(ev(t, 0, 1) * 7.99);
    const bit = (s) => ((s * 2654435761 + tic * 40503) >>> 7) & 1;
    const estadoPareja = (p) => ((p.charCodeAt(0) * 7 + p.charCodeAt(1) * 3 + tic) % 3); // 0 ninguna, 1 (i,j), 2 (j,i)
    for (let i = 0; i < 3; i++) {
      P.push(texto(x0 - 56, y0 + i * c, L[i], { tam: 18, color: VIOLETA }));
      P.push(texto(x0 + i * c, y0 - 46, L[i], { tam: 18, color: VIOLETA }));
      for (let j = 0; j < 3; j++) {
        const x = x0 + j * c, y = y0 + i * c, diag = i === j, s = i * 3 + j;
        let on, col = ORO, borde = GRIS;
        if (paso === 0) on = bit(s);
        else if (paso === 1) { on = diag ? 1 : bit(s); if (diag) { col = CIAN; borde = CIAN; } }
        else if (paso === 2) on = diag ? bit(s) : bit(pareja(i, j).charCodeAt(0) * 13 + pareja(i, j).charCodeAt(1));
        else { const p = pareja(i, j), st = estadoPareja(p); on = diag ? (paso === 3 ? 0 : bit(s)) : (st === 1 && i < j) || (st === 2 && i > j) ? 1 : 0; if (diag && paso === 3) { borde = ROJO; } }
        P.push(caja(x - c * 0.42, y - c * 0.42, c * 0.84, c * 0.84, { color: borde, radio: 10, alfa: 0.7, alfaRelleno: 0.03 }));
        if (on) P.push(caja(x - c * 0.34, y - c * 0.34, c * 0.68, c * 0.68, { color: col, radio: 8, alfa: 0.95, alfaRelleno: 0.45, brillo: 14 }));
        if (diag && paso === 3) P.push(linea([x - 20, y - 20], [x + 20, y + 20], { color: ROJO, ancho: 3, alfa: 0.8 }));
        if (diag && paso === 1) P.push(texto(x, y + c * 0.5 - 4, 'fija', { tam: 11, color: CIAN }));
      }
    }
    // hilos entre (i, j) y (j, i)
    if (paso >= 2) for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      P.push(trazo(arco([x0 + j * c, y0 + i * c], [x0 + i * c, y0 + j * c], 0.35), { color: paso === 2 ? ORO : ROSA, ancho: 1.6, alfa: 0.7, discontinua: paso === 2 ? false : [5, 5] }));
    }
    // a la derecha: la cuenta del tipo
    const cuentas = [
      [R`2^{n^2} = 2^9 = 512`, 'Binarias'],
      [R`2^{n^2 - n} = 2^6 = 64`, 'Reflexivas'],
      [R`2^{n} \cdot 2^{\binom{n}{2}} = 2^6 = 64`, 'Simétricas'],
      [R`3^{\binom{n}{2}} = 3^3 = 27`, 'Asimétricas'],
      [R`2^n \cdot 3^{\binom{n}{2}} = 8 \cdot 27 = 216`, 'Antisimétricas'],
    ];
    cuentas.forEach(([f, nom], i) => {
      const a = i < paso ? 0.45 : i === paso ? ev(t, 0.3, 0.7) : 0;
      if (a) { P.push(texto(640, 90 + i * 72, nom, { tam: 16, color: i === paso ? BLANCO : GRIS, ancla: 'l', alfa: a })); P.push(formula(900, 90 + i * 72, f, `rel${i}`, a, { tam: 21, color: i === paso ? ORO : GRIS, brillo: i === paso ? 8 : 0 })); }
    });
    if (paso >= 3) {
      // los 3 estados de una pareja, en miniatura
      const a = ev(t, 0.2, 0.6);
      ['ninguna', '(a, b)', '(b, a)', 'las dos'].forEach((nom, s) => {
        const x = 170 + s * 90, prohibida = s === 3;
        P.push(caja(x - 14, 400, 28, 28, { color: GRIS, radio: 5, alfa: a * 0.7, alfaRelleno: s === 1 || s === 3 ? 0.5 : 0.03 }));
        P.push(caja(x + 18, 400, 28, 28, { color: GRIS, radio: 5, alfa: a * 0.7, alfaRelleno: s === 2 || s === 3 ? 0.5 : 0.03 }));
        P.push(texto(x + 16, 448, nom, { tam: 13, color: prohibida ? ROJO : ORO, alfa: a }));
        if (prohibida) P.push(linea([x - 18, 396], [x + 50, 432], { color: ROJO, ancho: 3, alfa: a }));
      });
    }
    return P;
  },
};

// ---------------------------------------------------------------- 7. el collar
const COLS = [ORO, CIAN, VIOLETA, ROSA, [120, 220, 140]];
const collar = {
  id: 'collar', W: 1100, H: 500,
  pasos: [
    { dur: 3600, texto: 'Se corta el collar por un punto y se estira: sale una <b>fila</b> de las 5 perlas. Hay $5! = 120$ filas.' },
    { dur: 5200, texto: 'Pero el mismo collar da muchas filas: se puede cortar en cualquiera de los <span class="c">5 puntos</span> (girarlo) y leer en los <span class="c">2 sentidos</span> (darle la vuelta). Aquí están las 10 filas de este collar.' },
    { dur: 3000, texto: 'Las 10 son distintas, y todos los collares tienen 10. Así que las 120 filas se agrupan de 10 en 10: <span class="o">$\\frac{5!}{2 \\cdot 5} = \\frac{4!}{2} = 12$</span> collares.' },
    { dur: 3000, texto: 'Con 1 o 2 perlas, girar y dar la vuelta ya no dan filas distintas: hay <span class="o">un solo collar</span>, y la fórmula no sirve.' },
  ],
  primitivas({ q, paso }) {
    const P = [], n = 5, cx = 240, cy = 230, rr = 120, perla = [0, 1, 2, 3, 4];
    const enCirculo = (i, giro = 0) => [cx + rr * Math.sin((2 * Math.PI * (i + giro)) / n), cy - rr * Math.cos((2 * Math.PI * (i + giro)) / n)];
    if (paso <= 2) {
      // el collar
      P.push(circulo(cx, cy, rr, { color: GRIS, ancho: 1.2, alfa: 0.5 }));
      const giro = paso === 1 ? ev(q(1), 0, 0.5) * n : 0;
      perla.forEach((p, i) => { const [x, y] = enCirculo(i, giro); P.push(orbe(x, y, L[p], { r: 20, color: COLS[p], brillo: 14 })); });
    }
    if (paso === 0) {
      const t = ev(q(0), 0.25, 0.85), xs = filaX(n, 760, 70);
      perla.forEach((p, i) => { const [x, y] = enCirculo(i); P.push(orbe(mix(x, xs[i], t), mix(y, 230, t), L[p], { r: 20, color: COLS[p], alfa: t, brillo: 14 })); });
      P.push(linea([cx - 8, cy - rr - 22], [cx + 8, cy - rr + 22], { color: ROSA, ancho: 3, alfa: vent(q(0), 0.05, 0.4, 0.15) }));
      P.push(formula(760, 330, R`5! = 120\ \text{filas}`, 'filas', ev(q(0), 0.7, 1), { tam: 26 }));
    }
    if (paso === 1) {
      // las 10 lecturas: 5 cortes × 2 sentidos
      for (let s = 0; s < 2; s++) for (let r = 0; r < n; r++) {
        const fila = Array.from({ length: n }, (_, i) => perla[s === 0 ? (r + i) % n : (r - i + n) % n]);
        const idx = s * n + r, a = cascada(q(1), idx, 10, 0.1, 0.9), y = 70 + idx * 40;
        fila.forEach((p, i) => P.push(orbe(600 + i * 40, y, L[p], { r: 14, color: COLS[p], alfa: a, brillo: 8, tamLetra: 13 })));
        P.push(texto(570, y, s ? '↺' : '↻', { tam: 16, color: CIAN, alfa: a, ancla: 'r' }));
      }
      P.push(texto(880, 150, '5 cortes', { tam: 16, color: CIAN, alfa: ev(q(1), 0.4, 0.7), ancla: 'l' }));
      P.push(texto(880, 350, '× 2 sentidos', { tam: 16, color: CIAN, alfa: ev(q(1), 0.7, 1), ancla: 'l' }));
    }
    if (paso === 2) {
      // 120 puntos en 12 grupos de 10 que se funden
      const t = ev(q(2), 0.3, 0.9);
      for (let g = 0; g < 12; g++) {
        const gx = 560 + (g % 4) * 120, gy = 110 + Math.floor(g / 4) * 110;
        for (let i = 0; i < 10; i++) {
          const ang = (2 * Math.PI * i) / 10, x = gx + Math.cos(ang) * 30 * (1 - t), y = gy + Math.sin(ang) * 30 * (1 - t);
          P.push(luz(x, y, { r: 4 + t * 6, color: ORO, alfa: 0.9, brillo: 8 }));
        }
      }
      P.push(formula(780, 450, R`\frac{120}{10} = 12`, 'doce', ev(q(2), 0.6, 1), { tam: 28 }));
    }
    if (paso === 3) {
      const a = ev(q(3), 0, 0.4);
      P.push(circulo(330, 230, 70, { color: GRIS, alfa: a * 0.5 }));
      P.push(orbe(330, 160, 'a', { r: 20, color: ORO, alfa: a }));
      P.push(circulo(720, 230, 70, { color: GRIS, alfa: a * 0.5 }));
      P.push(orbe(720, 160, 'a', { r: 20, color: ORO, alfa: a }));
      P.push(orbe(720, 300, 'b', { r: 20, color: CIAN, alfa: a }));
      P.push(texto(330, 360, 'n = 1: un collar', { tam: 18, color: ORO, alfa: a }));
      P.push(texto(720, 360, 'n = 2: «ab» y «ba» son el mismo', { tam: 18, color: ORO, alfa: a }));
      P.push(texto(550, 440, 'la fórmula (n − 1)!/2 daría 1/2: aquí no vale', { tam: 16, color: ROSA, alfa: ev(q(3), 0.5, 0.9) }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- 8. casi crecientes
const casiCrecientes = {
  id: 'casi', W: 1100, H: 500,
  pasos: [
    { dur: 3000, texto: 'Una casi creciente sube, <span class="r">baja una vez</span> y vuelve a subir: <span class="v">1 3 4 | 2 5</span>. Los del primer tramo forman el conjunto <span class="o">S = {1, 3, 4}</span>.' },
    { dur: 4600, texto: 'Al revés: con <em>cualquier</em> conjunto $S$ se arma una fila: $S$ en orden y luego el resto en orden. Solo puede bajar en la costura. Mira cómo cambia $S$.' },
    { dur: 3600, texto: 'Pero si $S$ es <span class="r">$\\emptyset, \\{1\\}, \\{1,2\\}, \\ldots$</span> (los primeros $j$ números), la costura no baja: sale $1\\,2\\,3\\,4\\,5$. Son $n + 1$ conjuntos que no sirven.' },
    { dur: 3200, texto: 'Los $2^n$ subconjuntos, uno por ficha: los <span class="r">$n + 1$</span> malos se apagan y los demás son las casi crecientes, una cada uno. <span class="o">$2^n - n - 1$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], n = 5, U = [1, 2, 3, 4, 5];
    const filaDe = (S) => [...S, ...U.filter((v) => !S.includes(v))];
    const inicial = (S) => S.every((v, i) => v === i + 1);
    const dibujar = (S, y, a, r = 22, d = 66) => {
      const f = filaDe(S), costura = S.length && S.length < n, baja = costura && S[S.length - 1] > f[S.length];
      f.forEach((v, i) => P.push(orbe(400 + i * d + (i >= S.length && costura ? 26 : 0), y, String(v), { r, color: S.includes(v) ? ORO : VIOLETA, alfa: a, brillo: 12 })));
      if (costura) P.push(linea([400 + S.length * d - d / 2 + 13, y - 30], [400 + S.length * d - d / 2 + 13, y + 30], { color: baja ? ROSA : GRIS, ancho: 2, alfa: a, discontinua: baja ? false : [4, 5] }));
      P.push(texto(360, y, `S = {${S.join(', ')}}`.replace('{}', '∅'), { tam: 15, color: inicial(S) ? ROSA : ORO, ancla: 'r', alfa: a }));
    };
    if (paso === 0) {
      dibujar([1, 3, 4], 200, ev(q(0), 0, 0.5));
      // el perfil: sube, baja, sube
      const pts = filaDe([1, 3, 4]).map((v, i) => [400 + i * 66 + (i >= 3 ? 26 : 0), 330 - v * 18]);
      P.push(trazo(pts, { color: ROSA, ancho: 2.5, alfa: 0.9, hasta: ev(q(0), 0.4, 0.9), brillo: 8 }));
    }
    if (paso === 1) {
      const ej = [[2, 5], [1, 4], [3], [2, 3, 5], [1, 2, 4]], i = Math.min(ej.length - 1, Math.floor(ev(q(1), 0, 1) * ej.length));
      dibujar(ej[i], 200, 1);
      P.push(texto(550, 320, 'S decide la fila entera', { tam: 18, color: GRIS }));
    }
    if (paso === 2) {
      const malos = [[], [1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5]];
      malos.forEach((S, f) => dibujar(S, 60 + f * 64, cascada(q(2), f, 6, 0, 0.7), 18, 52));
      P.push(formula(930, 220, R`n + 1 = 6`, 'malos', ev(q(2), 0.6, 1), { tam: 26, color: ROSA }));
    }
    if (paso === 3) {
      const subs = Array.from({ length: 32 }, (_, m) => U.filter((v, i) => (m >> i) & 1));
      subs.forEach((S, m) => {
        const x = 170 + (m % 8) * 100, y = 90 + Math.floor(m / 8) * 80, malo = inicial(S), apaga = malo ? ev(q(3), 0.3, 0.6) : 0;
        P.push(caja(x - 44, y - 26, 88, 52, { color: malo ? ROSA : ORO, radio: 8, alfa: 0.8 * (1 - apaga * 0.6), alfaRelleno: malo ? 0.05 : 0.12, brillo: malo ? 0 : 6 }));
        P.push(texto(x, y, S.length ? S.join('') : '∅', { tam: 15, color: malo ? ROSA : ORO, alfa: 1 - apaga * 0.6, mono: true }));
      });
      P.push(formula(550, 440, R`2^5 - 5 - 1 = 26`, 'res', ev(q(3), 0.6, 1), { tam: 28 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- conferencia, ejemplo 1: cinco días de enero
const enero = {
  id: 'enero', W: 1100, H: 470,
  pasos: [
    { dur: 3600, texto: 'Enero tiene 31 días. Cinco días elegidos sin dos seguidos, en <span class="o">oro</span>: entre cada dos hay al menos un día libre.' },
    { dur: 3800, texto: 'Se quita un día libre entre cada pareja de elegidos (4 en total): quedan 5 días distintos de un mes de <span class="c">27</span> días. Ida y vuelta, biyección: <span class="o">$\\binom{27}{5} = 80\\,730$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], sel = [3, 9, 10 + 4, 22, 29], d = 33;
    const cal = (dia) => [175 + ((dia - 1) % 7) * 70, 80 + Math.floor((dia - 1) / 7) * 62];
    const comp = paso === 1 ? ev(q(1), 0.1, 0.7) : 0;
    for (let dia = 1; dia <= 31; dia++) {
      const [x, y] = cal(dia), elegido = sel.includes(dia);
      const libreObligado = sel.some((s) => s + 1 === dia) && !sel.includes(dia);
      P.push(...casilla(x, y, 56, 46, dia, libreObligado && paso === 1 ? ROSA : GRIS, { alfa: (1 - comp * 0.7) * cascada(q(0), dia, 31, 0, 0.5) * 0.7, tam: 15 }));
      if (elegido) P.push(luz(x, y, { r: 20, color: ORO, alfa: 0.35 * (1 - comp), brillo: 20 }));
    }
    // abajo, la fila de 27 en la que caen
    const xs = filaX(27, 550, d);
    if (paso === 1) {
      xs.forEach((x, i) => P.push(caja(x - 13, 400, 26, 26, { color: CIAN, radio: 5, alfa: ev(q(1), 0, 0.4) * 0.6, alfaRelleno: 0.03 })));
      sel.forEach((s, i) => {
        const [x, y] = cal(s), b = s - i, t = comp;
        P.push(orbe(mix(x, xs[b - 1], t), mix(y, 413, t), String(Math.round(mix(s, b, t))), { r: mix(20, 13, t), color: ORO, brillo: 16, tamLetra: mix(16, 12, t) }));
      });
      P.push(formula(940, 160, R`\binom{27}{5} = 80\,730`, 'enero', ev(q(1), 0.7, 1), { tam: 26 }));
    } else sel.forEach((s) => { const [x, y] = cal(s); P.push(orbe(x, y, String(s), { r: 20, color: ORO, brillo: 16, alfa: ev(q(0), 0.5, 0.9) })); });
    return P;
  },
};

// ---------------------------------------------------------------- conferencia, ejemplo 2: A ⊆ B
const contenido = {
  id: 'contenido', W: 1100, H: 470,
  entradas: [{ id: 'n', etiqueta: '$n$', min: 1, max: 4, valor: 3 }],
  pasos: [
    { dur: 4200, texto: 'Con $A \\subseteq B$, cada elemento tiene tres sitios: dentro de <span class="o">A</span> (y por tanto de B), <span class="c">en B pero no en A</span>, o <span class="v">fuera</span>. Dentro de A pero fuera de B, nunca.' },
    { dur: 3000, texto: 'Cada elemento elige uno de los 3 sitios por su cuenta, y eso decide el par: <span class="o">$3^n$</span>.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, P = [], cx = 340, cy = 240;
    P.push(circulo(cx, cy, 170, { color: CIAN, ancho: 2, alfa: 0.8, brillo: 10 }));
    P.push(circulo(cx - 40, cy, 80, { color: ORO, ancho: 2, alfa: 0.9, brillo: 10 }));
    P.push(texto(cx + 110, cy - 150, 'B', { tam: 22, color: CIAN }));
    P.push(texto(cx - 40, cy - 95, 'A', { tam: 22, color: ORO }));
    P.push(texto(cx + 270, cy - 160, 'fuera', { tam: 16, color: VIOLETA }));
    const sitio = [[cx - 40, cy], [cx + 95, cy + 40], [cx + 260, cy - 120]];
    const tic = paso === 0 ? Math.floor(ev(q(0), 0, 1) * 5.99) : 0;
    for (let i = 0; i < n; i++) {
      const s = (i + tic) % 3, [x, y] = sitio[s];
      P.push(orbe(x + (i - (n - 1) / 2) * 30, y + (s === 2 ? i * 14 : 0), L[i], { r: 15, color: [ORO, CIAN, VIOLETA][s], brillo: 12 }));
    }
    P.push(texto(cx - 40, cy + 120, '«solo en A»: imposible', { tam: 14, color: ROJO, alfa: ev(q(0), 0.6, 1) }));
    if (paso === 1) {
      const xs = filaX(n, 840, 70);
      xs.forEach((x, i) => { P.push(orbe(x, 200, L[i], { r: 20, color: VIOLETA, alfa: cascada(q(1), i, n, 0, 0.5) })); P.push(texto(x, 250, '3', { tam: 26, color: ORO, brillo: 8, alfa: cascada(q(1), i, n, 0.2, 0.7) })); });
      P.push(formula(840, 340, R`3^{${n}} = ${3 ** n}`, `c${n}`, ev(q(1), 0.6, 1), { tam: 28 }));
    }
    return P;
  },
};

// ---------------------------------------------------------------- conferencia, ejemplo 3: caminos en la matriz
const caminosMatriz = {
  id: 'caminos-matriz', W: 1100, H: 480,
  entradas: [{ id: 'n', etiqueta: 'filas $n$', min: 2, max: 5, valor: 4 }, { id: 'm', etiqueta: 'columnas $m$', min: 2, max: 6, valor: 5 }],
  pasos: [
    { dur: 3600, texto: 'De $(1, 1)$ a $(n, m)$ solo se baja o se va a la derecha. Hacen falta $n - 1$ pasos <span class="c">abajo</span> y $m - 1$ a la <span class="v">derecha</span>, en algún orden: $n + m - 2$ en total.' },
    { dur: 3600, texto: 'Escribe el camino como palabra: A (abajo) y D (derecha). La palabra queda decidida por <span class="o">en qué posiciones van las A</span>.' },
    { dur: 4400, texto: 'Elegir $n - 1$ posiciones de $n + m - 2$, sin orden: <span class="o">$\\binom{n+m-2}{n-1}$</span>. Cada elección es un camino distinto.' },
  ],
  primitivas({ q, paso, e }) {
    const n = e.n, m = e.m, P = [], c = 62, x0 = 140, y0 = 80, L2 = n + m - 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P.push(luz(x0 + j * c, y0 + i * c, { r: 4, color: GRIS, alfa: 0.8, brillo: 0 }));
    P.push(texto(x0, y0 - 26, '(1, 1)', { tam: 13, color: GRIS }));
    P.push(texto(x0 + (m - 1) * c, y0 + (n - 1) * c + 26, `(${n}, ${m})`, { tam: 13, color: GRIS }));
    // caminos: el de ejemplo y, en el paso 2, varios que se suceden
    const todos = subconjuntos(L2, n - 1);
    const idx = paso === 2 ? Math.floor(ev(q(2), 0, 1) * Math.min(6, todos.length - 0.01)) * Math.max(1, Math.floor(todos.length / 6)) : Math.floor(todos.length / 3);
    const abajo = todos[Math.min(todos.length - 1, idx)];
    const pts = [[x0, y0]];
    let x = x0, y = y0;
    for (let s = 0; s < L2; s++) { if (abajo.includes(s)) y += c; else x += c; pts.push([x, y]); }
    P.push(trazo(pts, { color: ORO, ancho: 4, brillo: 14, hasta: paso === 0 ? ev(q(0), 0.1, 0.9) : 1 }));
    const xs = filaX(L2, 760, Math.min(52, 560 / L2));
    if (paso >= 1) for (let s = 0; s < L2; s++) {
      const a = paso === 1 ? cascada(q(1), s, L2, 0, 0.6) : 1, A = abajo.includes(s);
      P.push(...casilla(xs[s], 200, 40, 44, A ? 'A' : 'D', A ? CIAN : VIOLETA, { alfa: a, tam: 18, brillo: A && paso >= 1 ? 8 : 0 }));
      P.push(texto(xs[s], 236, String(s + 1), { tam: 11, color: GRIS, alfa: a }));
    }
    if (paso === 1) P.push(texto(760, 290, `posiciones de las A: {${abajo.map((s) => s + 1).join(', ')}}`, { tam: 17, color: CIAN, alfa: ev(q(1), 0.6, 1) }));
    if (paso === 2) P.push(formula(760, 330, R`\binom{${L2}}{${n - 1}} = ${combinaciones(L2, n - 1)}`, `cm${n}${m}`, ev(q(2), 0.2, 0.6), { tam: 28 }));
    return P;
  },
};

// ---------------------------------------------------------------- conferencia, ejemplo 4: las ranas
const ranas = {
  id: 'ranas', W: 1100, H: 460,
  pasos: [
    { dur: 2800, texto: 'Una rana en cada escalón, del 1 al 10. La suma de los escalones donde hay ranas es $1 + 2 + \\cdots + 10 = 55$.' },
    { dur: 4000, texto: 'Una rana sube $d$ y otra baja $d$: la suma gana $d$ y pierde $d$. <span class="o">La suma no cambia nunca</span>: es un invariante. Mira varios saltos.' },
    { dur: 3000, texto: 'Si las diez acabaran en el mismo escalón $s$, la suma sería $10s$: un múltiplo de 10.' },
    { dur: 3000, texto: 'Pero la suma es siempre 55, que <span class="rj">no es múltiplo de 10</span>. Nunca podrán juntarse.' },
  ],
  primitivas({ q, paso }) {
    const P = [], esc = (k) => [170 + k * 76, 400 - k * 30];
    for (let i = 0; i < 10; i++) { const [x, y] = esc(i); P.push(linea([x - 34, y + 18], [x + 34, y + 18], { color: GRIS, ancho: 2 })); P.push(texto(x, y + 36, String(i + 1), { tam: 13, color: GRIS })); }
    // saltos sucesivos en el paso 1: (rana, d) con una que sube y otra que baja
    const saltos = [[2, 4, 7], [0, 3, 9], [5, 2, 6]]; // [rana que sube, d, rana que baja]
    const pos = Array.from({ length: 10 }, (_, i) => i);
    let activo = -1, t = 0;
    if (paso >= 1) {
      const u = paso === 1 ? ev(q(1), 0, 1) * saltos.length : saltos.length;
      for (let s = 0; s < saltos.length; s++) {
        const [a, d, b] = saltos[s], f = Math.max(0, Math.min(1, u - s));
        if (f > 0 && f < 1) { activo = s; t = ev(f, 0.1, 0.8); }
        const ff = f >= 1 ? 1 : f > 0 ? ev(f, 0.1, 0.8) : 0;
        pos[a] += d * ff; pos[b] -= d * ff;
      }
    }
    const suma = pos.reduce((s, k) => s + k + 1, 0);
    pos.forEach((k, i) => {
      const [x, y] = esc(k), mueve = activo >= 0 && (saltos[activo][0] === i || saltos[activo][2] === i);
      P.push(orbe(x + ((i % 3) - 1) * 6, y - 4 - (mueve ? Math.sin(t * Math.PI) * 50 : 0), '', { r: 11, color: mueve ? ORO : VIOLETA, alfa: ev(q(0), i * 0.04, i * 0.04 + 0.4) }));
    });
    P.push(texto(170, 70, `suma de los escalones = ${Math.round(suma)}`, { tam: 22, color: ORO, ancla: 'l', brillo: 8, alfa: ev(q(0), 0.4, 0.8) }));
    if (paso >= 2) P.push(formula(820, 340, R`\text{todas en } s \ \Rightarrow\ \text{suma} = 10s`, 'diez', paso === 2 ? ev(q(2), 0.2, 0.7) : 1, { tam: 24 }));
    if (paso === 3) P.push(formula(820, 410, R`10s = 55 \ \Rightarrow\ s = 5{,}5 \notin \mathbb{Z}`, 'nunca', ev(q(3), 0.2, 0.7), { tam: 24, color: ROSA }));
    return P;
  },
};

// ---------------------------------------------------------------- conferencia, ejemplo 5: dígitos 1, 3, 5, 7
const digitos = {
  id: 'digitos', W: 1100, H: 500,
  pasos: [
    { dur: 3400, texto: 'Por número de cifras: con $k$ cifras distintas de $\\{1, 3, 5, 7\\}$, importa el orden y no se repiten: <span class="o">$V^4_k$</span>. $4 + 12 + 24 + 24 = 64$.' },
    { dur: 3800, texto: 'Ahora la suma. Fija un dígito, el <span class="o">5</span>, en una posición: las otras $k - 1$ se llenan con los 3 dígitos que quedan, de $V^3_{k-1}$ formas. Cada dígito aparece $V^3_{k-1}$ veces en cada posición.' },
    { dur: 3800, texto: 'En cada columna, los dígitos suman $(1 + 3 + 5 + 7) \\cdot V^3_{k-1} = 16\\,V^3_{k-1}$. Y cada columna vale una potencia de 10: juntas, $\\underbrace{11\\ldots1}_{k}$.' },
    { dur: 3400, texto: 'Con $k = 1, 2, 3, 4$: $16$, $528$, $10\\,656$ y $106\\,656$.' },
    { dur: 2600, texto: 'Se suman las cuatro longitudes: <span class="o">$117\\,856$</span>.' },
  ],
  primitivas({ q, paso }) {
    const P = [], D = [1, 3, 5, 7], filas = [4, 12, 24, 24];
    if (paso === 0) {
      filas.forEach((v, k) => {
        const y = 100 + k * 80, a = cascada(q(0), k, 4, 0, 0.7);
        P.push(texto(140, y, `${k + 1} cifra${k ? 's' : ''}`, { tam: 18, color: BLANCO, ancla: 'l', alfa: a }));
        for (let i = 0; i < v; i++) P.push(luz(330 + i * 22, y, { r: 7, color: ORO, alfa: a, brillo: 8 }));
        P.push(formula(930, y, R`V^4_{${k + 1}} = ${v}`, `v${k}`, a, { tam: 22 }));
      });
      P.push(formula(550, 440, R`|S| = 4 + 12 + 24 + 24 = 64`, 'S', ev(q(0), 0.7, 1), { tam: 26 }));
    }
    if (paso === 1 || paso === 2) {
      // los 24 números de 3 cifras, en columnas: centenas, decenas, unidades
      const nums = [];
      for (const s of subconjuntos(4, 3)) for (const p of permutaciones(s)) nums.push(p.map((i) => D[i]));
      nums.forEach((num, r) => {
        const y = 60 + (r % 12) * 30, x = 160 + Math.floor(r / 12) * 220, a = cascada(q(paso), r, 24, 0, 0.5);
        num.forEach((dg, c) => {
          const marca = paso === 1 && c === 1 && dg === 5;
          P.push(texto(x + c * 34, y, String(dg), { tam: 20, color: marca ? ORO : paso === 2 ? [CIAN, VIOLETA, ROSA][c] : BLANCO, brillo: marca ? 10 : 0, alfa: paso === 1 ? (marca ? 1 : 0.5) : a, mono: true }));
        });
      });
      if (paso === 1) P.push(formula(840, 200, R`\text{el 5 en las decenas: } V^3_2 = 6\ \text{veces}`, 'cinco', ev(q(1), 0.4, 0.8), { tam: 22 }));
      if (paso === 2) {
        P.push(formula(840, 150, R`\text{cada columna suma } 16 \cdot 6 = 96`, 'col', ev(q(2), 0.3, 0.6), { tam: 22 }));
        P.push(formula(840, 240, R`96 \cdot (100 + 10 + 1) = 96 \cdot 111 = 10\,656`, 'col2', ev(q(2), 0.6, 0.9), { tam: 22 }));
      }
    }
    if (paso >= 3) {
      const filasS = [['1', '16 · 1 · 1', 16], ['2', '16 · 3 · 11', 528], ['3', '16 · 6 · 111', 10656], ['4', '16 · 6 · 1111', 106656]];
      filasS.forEach(([k, f, v], i) => {
        const y = 100 + i * 60, a = paso === 3 ? cascada(q(3), i, 4, 0, 0.8) : 1;
        P.push(texto(260, y, `k = ${k}`, { tam: 20, color: CIAN, ancla: 'l', alfa: a }));
        P.push(texto(400, y, f, { tam: 20, color: BLANCO, ancla: 'l', alfa: a, mono: true }));
        P.push(texto(820, y, nf(v), { tam: 22, color: ORO, ancla: 'r', alfa: a, brillo: 6, mono: true }));
      });
      if (paso === 4) {
        P.push(linea([600, 340], [830, 340], { color: ORO, ancho: 2, alfa: ev(q(4), 0, 0.3) }));
        P.push(texto(820, 380, '117 856', { tam: 30, color: ORO, ancla: 'r', alfa: ev(q(4), 0.3, 0.7), brillo: 14, mono: true }));
      }
    }
    return P;
  },
};

export default {
  'cp7-1': consecutivos, 'cp7-2': divisibles3, 'cp7-3': bucles, 'cp7-4': cadenas, 'cp7-5': disjuntos, 'cp7-6': relaciones,
  'cp7-7': collar, 'cp7-8': casiCrecientes, 'conf7-1': enero, 'conf7-2': contenido, 'conf7-3': caminosMatriz, 'conf7-4': ranas, 'conf7-5': digitos,
};
