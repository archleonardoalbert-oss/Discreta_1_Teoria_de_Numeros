import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;

/** La composición que dan los cortes `mascara` (bit i = cortar tras la luz i). */
export function composicion(n, mascara) {
  const out = []; let actual = 1;
  for (let i = 0; i < n - 1; i++) { if ((mascara >> i) & 1) { out.push(actual); actual = 1; } else actual++; }
  out.push(actual);
  return out;
}
export const todas = (n) => Array.from({ length: 2 ** (n - 1) }, (_, m) => composicion(n, m));
const tupla = (c) => `(${c.join(', ')})`;

/** Dibuja la composición como luces en fila, con un corte rosa entre partes. */
function dibujar(P, x, y, c, { d = 22, alfa = 1, cortes = 1, r = 6 } = {}) {
  const n = c.reduce((a, b) => a + b, 0), hueco = d * 0.6 * cortes, ancho = (n - 1) * d + (c.length - 1) * hueco;
  let px = x - ancho / 2;
  c.forEach((parte, g) => {
    for (let j = 0; j < parte; j++) { P.push(luz(px, y, { r, color: ORO, alfa, brillo: 10 })); if (j < parte - 1) px += d; }
    if (g < c.length - 1) { const cx = px + (d + hueco) / 2; P.push(linea([cx, y - r * 2.2], [cx, y + r * 2.2], { color: ROSA, ancho: 2, alfa: alfa * cortes, brillo: 6 })); px += d + hueco; }
  });
}

export default {
  id: '8-9-composiciones',
  titulo: 'Composiciones',
  origen: 'Definición de composición y composición débil de la Conferencia 8, y el teorema de las 2ⁿ⁻¹ composiciones, con sus dos ideas de demostración.',
  pregunta: '¿De cuántas formas se puede escribir 4 como suma ordenada de enteros positivos? $4$, $3 + 1$, $1 + 3$, $2 + 2$, $2 + 1 + 1$… ¿Cuántas hay en total?',
  puente: 'En una composición importa el orden de las partes. ¿Y si se reparte un conjunto en grupos sin nombre y sin orden? La última parada define los números de Stirling y de Bell.',
  escena: {
    id: 'composiciones', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 6, valor: 4 }],
    pasos: [
      { dur: 3000, texto: 'Una <b>composición</b> de $n$ es una lista ordenada de enteros <em>positivos</em> que suman $n$: <span class="o">(1, 2, 1)</span> es una composición de 4. Si se permiten ceros, como (2, 0, 2), es una composición <b>débil</b>.' },
      { dur: 5000, texto: 'Pon $n$ luces en fila. Entre ellas hay $n - 1$ huecos, y en cada hueco se <span class="r">corta</span> o no. Cada forma de cortar es una composición, y cada composición sale de una forma de cortar.' },
      { dur: 3600, texto: 'Cada hueco tiene 2 opciones y son $n - 1$ huecos: <span class="o">$2^{n-1}$</span> composiciones. Aquí están todas.' },
      { dur: 4200, texto: 'La idea de la conferencia: sumar las composiciones de cada tamaño $k$. Con $k$ partes hay $\\binom{n-1}{k-1}$ (estrellas y barras sin vacías), y $\\sum_k \\binom{n-1}{k-1} = 2^{n-1}$.' },
      { dur: 5200, texto: 'La otra idea, por inducción: cada composición de $n - 1$ da <em>dos</em> de $n$: <span class="v">sumar 1 a la última parte</span> o <span class="c">añadir una parte 1</span>. Así se obtienen todas, sin repetir: se duplican en cada paso.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, P = [], T = todas(n), N = T.length;
      if (paso <= 1) {
        const ap = ev(q(0), 0, 0.4);
        if (paso === 0) {
          dibujar(P, 550, 220, composicion(4, 0b101), { d: 48, r: 12, alfa: ap });
          P.push(texto(550, 290, '(1, 2, 1): composición de 4', { tam: 20, color: ORO, alfa: ap }));
          P.push(texto(550, 400, '(2, 0, 2): composición débil de 4 · se permiten ceros', { tam: 18, color: GRIS, alfa: ev(q(0), 0.4, 0.8) }));
          P.push(tex(550, 470, R`a_1 + a_2 + \cdots + a_k = n, \qquad a_i > 0\ \ (\text{débil: } a_i \ge 0)`, { clave: 'def', tam: 22, color: CIAN, alfa: Math.max(0.001, ev(q(0), 0.5, 0.9)) }));
        } else {
          // se recorren varias formas de cortar
          const mascaras = [0, 1, 2 ** (n - 2), 2 ** (n - 1) - 1, Math.floor((2 ** (n - 1)) / 3)], u = q(1) * (mascaras.length - 0.001), i = Math.min(mascaras.length - 1, Math.floor(u));
          const m = mascaras[i], c = composicion(n, m), d = 56;
          for (let g = 0; g < n - 1; g++) {
            const x = 550 + (g + 0.5 - (n - 1) / 2) * d * 1.3;
            P.push(linea([x, 250], [x, 290], { color: GRIS, ancho: 1, alfa: 0.4, discontinua: [3, 4] }));
            P.push(texto(x, 320, (m >> g) & 1 ? 'corta' : '·', { tam: 13, color: (m >> g) & 1 ? ROSA : GRIS }));
          }
          for (let j = 0; j < n; j++) P.push(luz(550 + (j - (n - 1) / 2) * d * 1.3, 270, { r: 12, color: ORO, brillo: 12 }));
          for (let g = 0; g < n - 1; g++) if ((m >> g) & 1) { const x = 550 + (g + 0.5 - (n - 1) / 2) * d * 1.3; P.push(linea([x, 240], [x, 300], { color: ROSA, ancho: 3, brillo: 10 })); }
          P.push(texto(550, 400, tupla(c), { tam: 30, color: ORO, brillo: 8 }));
          P.push(texto(550, 450, `${c.join(' + ')} = ${n}`, { tam: 18, color: GRIS }));
        }
      }
      if (paso === 2 || paso === 3) {
        const agrupa = paso === 3 ? ev(q(3), 0, 0.8) : 0, cols = N <= 8 ? 2 : 4, filas = Math.ceil(N / cols), dy = Math.min(56, 420 / filas);
        const porK = Array(n + 1).fill(0), colK = Math.min(200, 980 / n), maxC = combinaciones(n - 1, Math.floor((n - 1) / 2)), dyK = Math.min(46, 380 / maxC);
        T.forEach((c, i) => {
          const k = c.length, r = porK[k]++;
          const [ax, ay] = [510 + ((i % cols) - (cols - 1) / 2) * (cols === 4 ? 240 : 320), 110 + Math.floor(i / cols) * dy];
          const [bx, by] = [550 + (k - 1 - (n - 1) / 2) * colK, 140 + r * dyK];
          const x = mix(ax, bx, agrupa), y = mix(ay, by, agrupa), ap = paso === 2 ? ev(q(2), (i / N) * 0.6, (i / N) * 0.6 + 0.25) : 1;
          dibujar(P, x - mix(40, 0, agrupa), y, c, { d: mix(16, 12, agrupa), r: mix(5, 4, agrupa), alfa: ap });
          P.push(texto(x + mix(40, 0, agrupa), y + mix(0, 16, agrupa), tupla(c), { tam: mix(n > 5 ? 13 : 15, 11, agrupa), color: VIOLETA, alfa: ap, ancla: agrupa > 0.5 ? 'c' : 'l' }));
        });
        if (paso === 3) for (let k = 1; k <= n; k++) {
          const x = 550 + (k - 1 - (n - 1) / 2) * colK, a = Math.max(0.001, ev(q(3), 0.5, 0.9));
          P.push(texto(x, 108, `${k} parte${k > 1 ? 's' : ''}`, { tam: 13, color: CIAN, alfa: a }));
          P.push(tex(x, 140 + combinaciones(n - 1, k - 1) * dyK + 10, R`\binom{${n - 1}}{${k - 1}} = ${combinaciones(n - 1, k - 1)}`, { clave: `k${k}`, tam: 17, color: ORO, alfa: a }));
        }
        if (paso === 2) P.push(tex(550, 585, R`\underbrace{2 \cdot 2 \cdots 2}_{${n - 1}\ \text{huecos}} = 2^{${n - 1}} = ${N}`, { clave: 'pot', tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(2), 0.6, 1)) }));
        if (paso === 3) P.push(tex(550, 590, R`${Array.from({ length: n }, (_, k) => R`\binom{${n - 1}}{${k}}`).join(' + ')} = 2^{${n - 1}} = ${N}`, { clave: 'suma', tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.6, 1)) }));
      }
      if (paso === 4) {
        const prev = todas(n - 1), M = prev.length, dy = Math.min(60, 470 / M), tam = Math.min(16, dy * 0.55);
        prev.forEach((c, i) => {
          const y = 95 + i * dy + dy / 2, ap = ev(q(4), (i / M) * 0.5, (i / M) * 0.5 + 0.3);
          const a1 = [...c.slice(0, -1), c[c.length - 1] + 1], a2 = [...c, 1];
          P.push(texto(260, y, tupla(c), { tam, color: GRIS, alfa: ev(q(4), 0, 0.2), ancla: 'r' }));
          P.push(linea([280, y], [560, y - dy * 0.22], { color: VIOLETA, ancho: 1, alfa: ap * 0.6, hasta: ap }));
          P.push(linea([280, y], [560, y + dy * 0.22], { color: CIAN, ancho: 1, alfa: ap * 0.6, hasta: ap }));
          P.push(texto(580, y - dy * 0.22, tupla(a1), { tam, color: VIOLETA, alfa: ap, ancla: 'l' }));
          P.push(texto(580, y + dy * 0.22, tupla(a2), { tam, color: CIAN, alfa: ap, ancla: 'l' }));
        });
        P.push(texto(200, 70, `composiciones de ${n - 1}: ${M}`, { tam: 14, color: GRIS }));
        P.push(texto(680, 70, `composiciones de ${n}: ${2 * M}`, { tam: 14, color: ORO }));
        P.push(texto(920, 300, '+1 a la última', { tam: 15, color: VIOLETA, alfa: ev(q(4), 0.5, 0.8) }));
        P.push(texto(920, 330, 'nueva parte 1', { tam: 15, color: CIAN, alfa: ev(q(4), 0.5, 0.8) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$: en el paso 3 hay siempre $2^{n-1}$ composiciones.</li><li>En el paso 4, las columnas tienen la fila $n - 1$ del triángulo de Pascal.</li><li>En el paso 5, una composición que termina en 1 viene de «añadir una parte 1»; una que termina en algo mayor, de «sumar 1 a la última». Por eso no se repite ninguna.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una composición es una forma de partir $n$ en trozos ordenados. Pon $n$ luces en fila y corta en algunos de los $n - 1$ huecos: los trozos son las partes. Cada hueco se corta o no, así que hay $2^{n-1}$.' },
    { tipo: 'ejemplo', texto: 'Las composiciones de 4:', tabla: [['1 parte', '(4)'], ['2 partes', '(3,1) (1,3) (2,2)'], ['3 partes', '(2,1,1) (1,2,1) (1,1,2)'], ['4 partes', '(1,1,1,1)'], ['Total', '1 + 3 + 3 + 1 = 8 = 2³']], cierre: 'Con $k$ partes hay $\\binom{3}{k-1}$: la fila 3 del triángulo de Pascal.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'Estos dos últimos problemas también son conocidos como composición y composición débil de $n$. Formalmente: una secuencia $(a_1, a_2, \\ldots, a_k)$ de enteros tales que $a_i \\ge 0$ y $\\sum_{i=1}^{k} a_i = n$ es llamada una <b>composición débil</b> de $n$; además, si $a_i > 0$ entonces es llamada una <b>composición</b> de $n$.', lee: 'Con $k$ fijo: hay $\\binom{n+k-1}{k-1}$ composiciones débiles y $\\binom{n-1}{k-1}$ composiciones (la parada anterior).' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de composiciones de $n$ es $2^{n-1}$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Composiciones: $2^{n-1}$', plan: 'Notemos que se puede tomar la suma de las composiciones de $n$ para todas las $k$. Pero una demostración menos algebraica consiste en una inducción, haciendo ver que existe una forma de construir las composiciones de $n$ a partir de las de $n - 1$. La conferencia solo da las dos ideas; aquí están completas.', pasos: [
      { texto: '<b>Idea 1.</b> Con $k$ partes hay $\\binom{n-1}{k-1}$ composiciones, y $k$ va de 1 a $n$.', porque: 'Teorema de los repartos sin categorías vacías: $n$ objetos iguales en $k$ categorías.' },
      { texto: 'Sumando: $\\sum_{k=1}^{n} \\binom{n-1}{k-1} = \\sum_{j=0}^{n-1} \\binom{n-1}{j} = 2^{n-1}$.', porque: 'Binomio de Newton con $a = b = 1$, o los subconjuntos de un conjunto de $n - 1$ elementos contados por tamaño.' },
      { texto: '<b>Idea 2.</b> Para $n = 1$ solo está $(1)$, y $2^0 = 1$.', porque: 'Caso base.' },
      { texto: 'De cada composición $(a_1, \\ldots, a_k)$ de $n - 1$ salen dos de $n$: $(a_1, \\ldots, a_k + 1)$ y $(a_1, \\ldots, a_k, 1)$.', porque: 'Las dos suman $n$ y tienen partes positivas.' },
      { texto: 'Toda composición de $n$ sale exactamente una vez: si termina en 1, de quitar esa parte; si termina en $a > 1$, de restarle 1.', porque: 'Las dos operaciones se deshacen, y producen composiciones que terminan distinto, así que nunca coinciden.' },
      { texto: 'Por tanto hay el doble que para $n - 1$: $2 \\cdot 2^{n-2} = 2^{n-1}$.', porque: 'Hipótesis de inducción.' },
    ] },
    { tipo: 'nota', titulo: 'La tercera forma, la más corta', texto: 'Los cortes: $n$ luces, $n - 1$ huecos, cada hueco se corta o no. Composiciones y subconjuntos de huecos están en biyección, y hay $2^{n-1}$ subconjuntos.<span class="anadido">Esta demostración no está en la conferencia; es la de los pasos 2 y 3 de la escena.</span>' },
  ],
  tecnicas: [
    { titulo: 'Cortar una fila', texto: 'Muchas estructuras «ordenadas en trozos» (composiciones, palabras divididas en bloques, días partidos en turnos) se cuentan eligiendo dónde cortar.' },
    { titulo: 'Inducción constructiva', texto: 'Para probar que algo se duplica, describe cómo cada objeto de tamaño $n - 1$ produce dos de tamaño $n$, y comprueba que así sale cada objeto exactamente una vez.' },
  ],
  retos: [
    { id: 'comp-7', tipo: 'calcular', enunciado: '¿Cuántas composiciones tiene 7?', respuesta: 64, pistas: ['$2^{n-1}$.'], explicacion: '$2^6 = 64$.' },
    { id: 'comp-3-partes', tipo: 'calcular', enunciado: '¿Cuántas composiciones de 10 tienen exactamente 3 partes?', respuesta: 36, pistas: ['Cortar en 2 de los 9 huecos.'], explicacion: '$\\binom{9}{2} = 36$.' },
    { id: 'treinta-y-dos', tipo: 'manipular', enunciado: 'En la escena, pon el $n$ que tiene 32 composiciones.', cumple: (e) => 2 ** (e.n - 1) === 32, pendiente: (e) => `Con $n = ${e.n}$ hay ${2 ** (e.n - 1)}.`, pistas: ['$32 = 2^5$.'], explicacion: '$n = 6$: $2^5 = 32$.' },
    { id: 'debil', tipo: 'elegir', enunciado: '¿Cuántas composiciones <em>débiles</em> de 4 en 3 partes hay?', opciones: ['$\\binom{6}{2} = 15$', '$\\binom{3}{2} = 3$', '$2^3 = 8$', '$3^4 = 81$'], correcta: 0, explicacion: 'Débil: se permiten ceros. Estrellas y barras con $n = 4$, $k = 3$: $\\binom{6}{2} = 15$.' },
    { id: 'pares', tipo: 'demostrar', enunciado: 'Demuestra que el número de composiciones de $n$ con todas las partes iguales a 1 o 2 cumple $f(n) = f(n-1) + f(n-2)$.', pistas: ['Fíjate en la última parte.'], solucion: [
      { texto: 'Si la última parte es 1, quitarla da una composición de $n - 1$ con partes 1 o 2, y al revés.', porque: 'Biyección quitando y poniendo la última parte.' },
      { texto: 'Si la última parte es 2, quitarla da una de $n - 2$.', porque: 'Igual.' },
      { texto: 'Los dos casos son disjuntos y cubren todo: $f(n) = f(n-1) + f(n-2)$.', porque: 'Principio de la suma. Son los números de Fibonacci.' },
    ] },
  ],
};
