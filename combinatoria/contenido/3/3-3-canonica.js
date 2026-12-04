import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { esPrimo, factorizar } from '../../nucleo/aritmetica.js';
import { hojas, arbol } from './arbol.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-3-canonica');
const canon = (n) => factorizar(n).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(R` \cdot `);

export default {
  id: '3-3-canonica',
  titulo: 'Forma canónica y primos 6q ± 1',
  origen: 'La descomposición canónica de la Conferencia 3 (primos ordenados con sus exponentes) y el lema de que todo primo mayor que 3 es de la forma 6q ± 1.',
  pregunta: '360 = 2 · 2 · 2 · 3 · 3 · 5. ¿Hay una forma más corta de escribirlo? Y otra pregunta: mira los primos 5, 7, 11, 13, 17, 19, 23… ¿todos están al lado de un múltiplo de 6?',
  puente: 'El siguiente teorema reconoce a los primos con un factorial: Wilson.',
  escena: {
    id: 'canonica', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 720, valor: 360 }],
    pasos: [
      { dur: 3200, texto: 'Las hojas del árbol de $n$, en fila y ordenadas.' },
      { dur: 4200, texto: 'Las iguales se apilan en torres. La altura de cada torre es el <b>exponente</b>: $n = p_1^{\\alpha_1} p_2^{\\alpha_2} \\cdots$ con $p_1 < p_2 < \\cdots$. Es la <span class="o">forma canónica</span>, y es única.' },
      { dur: 4200, texto: 'Ahora los números del 1 al 72 en <b>6 columnas</b>, según su resto al dividir entre 6. Los primos, en oro.' },
      { dur: 5200, texto: 'Las columnas 0, 2 y 4 son pares; la 3, múltiplos de 3: <span class="r">se tachan</span>. Solo quedan las columnas 1 y 5: $6q + 1$ y $6q - 1$. Todo primo mayor que 3 vive ahí.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n;
      if (paso <= 1) {
        const hs = hojas(arbol(n)).sort((x, y) => x - y), fs = factorizar(n), k = hs.length, u = paso === 0 ? 0 : ev(q(1), 0.1, 0.7);
        const xFila = (i) => 550 + (i - (k - 1) / 2) * Math.min(56, 900 / k);
        hs.forEach((v, i) => {
          const j = fs.findIndex(([p]) => p === v), alto = hs.slice(0, i).filter((w) => w === v).length;
          const xT = 550 + (j - (fs.length - 1) / 2) * 150, yT = 420 - alto * 46;
          P.push(orbe(mix(xFila(i), xT, u), mix(200, yT, u), String(v), { r: 20, color: ORO, alfa: ev(q(0), i * 0.04, i * 0.04 + 0.3), brillo: 12 }));
        });
        if (paso === 1) fs.forEach(([p, ex], j) => P.push(texto(550 + (j - (fs.length - 1) / 2) * 150, 470, ex > 1 ? `${p}${[...String(ex)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}` : String(p), { tam: 20, color: CIAN, alfa: ev(q(1), 0.6, 0.8) })));
        P.push(tex(550, 560, R`${n} = ${paso === 0 ? hs.join(R` \cdot `) : canon(n)}`, { clave: `c${n}-${paso}`, tam: 28, color: ORO, brillo: 8, alfa: Math.max(0.001, paso === 0 ? ev(q(0), 0.5, 0.8) : ev(q(1), 0.7, 1)) }));
        return P;
      }
      const ancho = 130, x0 = 550 - 2.5 * ancho;
      for (let c = 0; c < 6; c++) {
        const tach = paso === 3 && c !== 1 && c !== 5, a = tach ? ev(q(3), c * 0.1, c * 0.1 + 0.3) : 0;
        P.push(texto(x0 + c * ancho, 70, c === 1 ? '6q + 1' : c === 5 ? '6q − 1' : `resto ${c}`, { tam: 15, color: c === 1 || c === 5 ? ORO : GRIS }));
        if (tach) P.push(caja(x0 + c * ancho - 50, 88, 100, 12 * 40 + 6, { color: ROSA, radio: 10, alfa: a, alfaRelleno: 0.12 * a }));
        for (let r = 0; r < 12; r++) {
          const v = r * 6 + c; if (v === 0 || v > 72) continue;
          const pr = esPrimo(v), ap = ev(q(2), (v / 72) * 0.6, (v / 72) * 0.6 + 0.2) || (paso > 2 ? 1 : 0);
          P.push(texto(x0 + c * ancho, 108 + r * 40, String(v), { tam: 18, color: pr ? ORO : tach ? ROSA : TEXTO, alfa: ap * (tach && !pr ? 1 - 0.6 * a : 1), brillo: pr ? 10 : 0 }));
        }
      }
      if (paso === 3) P.push(texto(550, 600, 'los únicos primos en columnas tachadas son el 2 y el 3', { tam: 15, color: GRIS, alfa: ev(q(3), 0.7, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$: las torres siempre salen con los primos ordenados de menor a mayor.</li><li>En la rejilla, busca primos gemelos (como 29 y 31): están a los dos lados de un múltiplo de 6.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'La forma canónica junta los primos repetidos en potencias y los ordena: así cada número tiene una única «etiqueta». Aparte, todo primo mayor que 3 deja resto 1 o 5 al dividir entre 6, porque los otros restos dan múltiplos de 2 o de 3.' },
    { tipo: 'ejemplo', texto: 'Algunos números:', tabla: [['360', '2³ · 3² · 5'], ['1001', '7 · 11 · 13'], ['97', '97 = 6 · 16 + 1'], ['89', '89 = 6 · 15 − 1']], cierre: 'El recíproco es falso: $25 = 6 \\cdot 4 + 1$ y no es primo.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'exp', tipo: 'calcular', enunciado: '¿Cuál es el exponente del 2 en la forma canónica de 720?', respuesta: 4, pistas: ['$720 = 16 \\cdot 45$.'], explicacion: '$720 = 2^4 \\cdot 3^2 \\cdot 5$.' },
    { id: 'q', tipo: 'calcular', enunciado: 'El primo 101 se escribe como $6q \\pm 1$. ¿Cuánto vale $q$?', respuesta: 17, pistas: ['$6 \\cdot 17 = 102$.'], explicacion: '$101 = 6 \\cdot 17 - 1$.' },
    { id: 'tres-torres', tipo: 'manipular', enunciado: 'En la escena, elige un $n$ cuya forma canónica tenga 4 primos distintos.', cumple: (e) => factorizar(e.n).length === 4, pendiente: (e) => `Tiene ${factorizar(e.n).length}.`, pistas: ['El menor es $2 \\cdot 3 \\cdot 5 \\cdot 7$.'], explicacion: '210, 420, 630…' },
    { id: 'reciproco', tipo: 'elegir', enunciado: '¿Es primo todo número de la forma $6q + 1$?', opciones: ['No: 25 = 6 · 4 + 1 es compuesto', 'Sí, siempre', 'Solo si q es par', 'Solo si q es primo'], correcta: 0, explicacion: 'El lema va en un solo sentido: los primos están en esas columnas, pero no todo lo que hay en ellas es primo.' },
    { id: 'lema', tipo: 'demostrar', enunciado: 'Demuestra que todo primo $p > 3$ es de la forma $6q \\pm 1$.', pistas: ['Divide $p$ entre 6.'], solucion: [
      { texto: '$p = 6q + r$ con $r \\in \\{0, 1, 2, 3, 4, 5\\}$.', porque: 'Algoritmo de la división.' },
      { texto: 'Si $r = 0, 2, 4$, $p$ es par; si $r = 3$, $3 \\mid p$. Como $p > 3$ es primo, nada de eso puede pasar.', porque: 'Un primo mayor que 3 no es múltiplo de 2 ni de 3.' },
      { texto: 'Queda $r = 1$ o $r = 5$, es decir $p = 6q + 1$ o $p = 6(q + 1) - 1$.', porque: 'Las columnas que no se tachan.' },
    ] },
  ],
};
