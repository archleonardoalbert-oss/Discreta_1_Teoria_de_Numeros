import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './9-4-caminos.pelicula.js';

const R = String.raw;
const W = 10, H = 5, S = 58, X0 = 110, Y0 = 470;
const px = ([c, f]) => [X0 + c * S, Y0 - f * S];
/** Los cuatro segmentos sombreados de la figura de la conferencia. */
export const SEGMENTOS = { AB: [[2, 2], [3, 2]], CD: [[4, 2], [5, 2]], EF: [[6, 2], [6, 3]], GH: [[7, 2], [7, 3]] };
const PUNTOS = { A: [2, 2], B: [3, 2], C: [4, 2], D: [5, 2], E: [6, 2], F: [6, 3], G: [7, 2], H: [7, 3] };
const caminos = (a, b) => (b[0] < a[0] || b[1] < a[1] ? 0 : combinaciones(b[0] - a[0] + b[1] - a[1], b[0] - a[0]));

/** Caminos de O a P que pasan por todos los segmentos de la lista (en orden de la cuadrícula). */
export function porSegmentos(nombres) {
  const segs = nombres.map((n) => SEGMENTOS[n]).sort((u, v) => u[0][0] - v[0][0] || u[0][1] - v[0][1]);
  let r = 1, desde = [0, 0];
  for (const [a, b] of segs) { r *= caminos(desde, a); desde = b; }
  return r * caminos(desde, [W, H]);
}
const subs = (arr, k) => (k === 0 ? [[]] : arr.flatMap((x, i) => subs(arr.slice(i + 1), k - 1).map((s) => [x, ...s])));
export const Sk = (k) => (k === 0 ? caminos([0, 0], [W, H]) : subs(Object.keys(SEGMENTOS), k).reduce((s, t) => s + porSegmentos(t), 0));

/** Puntos de un camino dado por movimientos 'R' (derecha) y 'U' (arriba). */
export function puntos(movs) {
  const out = [[0, 0]];
  for (const m of movs) { const [c, f] = out[out.length - 1]; out.push(m === 'R' ? [c + 1, f] : [c, f + 1]); }
  return out;
}
/** Qué segmentos sombreados usa un camino. */
export function usados(movs) {
  const p = puntos(movs), out = [];
  for (let i = 1; i < p.length; i++) for (const [n, [a, b]] of Object.entries(SEGMENTOS)) if (a.join() === p[i - 1].join() && b.join() === p[i].join()) out.push(n);
  return out;
}
const EJEMPLOS = ['RRUURRRRRRRRUUU', 'RRUURUUURRRRRRR', 'RRRRUURRURRRRUU', 'RRUURRRRURRRRUU'];

export default {
  id: '9-4-caminos',
  titulo: 'Caminos sombreados',
  origen: 'El ejemplo 1 de la Conferencia 9: caminos mínimos en una cuadrícula que pasan por exactamente dos segmentos sombreados.',
  pregunta: 'En una cuadrícula de 10 × 5, ¿cuántos caminos mínimos van de O a P pasando por <em>exactamente dos</em> de los cuatro segmentos sombreados?',
  puente: 'Inclusión-exclusión cuenta con precisión. El palomar, la segunda mitad de la conferencia, no cuenta nada: solo garantiza que algo existe.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Cada segmento sombreado es una propiedad de los caminos. Contar caminos por un conjunto de segmentos es fácil: se multiplican los tramos entre ellos. Con eso se calculan los $S_k$, y la fórmula de «exactamente $R$» hace el resto.' },
    { tipo: 'ejemplo', texto: 'Los caminos por AB: hay que llegar a A, cruzar AB y seguir de B a P.', tabla: [['De O a A (2 derecha, 2 arriba)', 'C(4, 2) = 6'], ['Cruzar AB', '1'], ['De B a P (7 derecha, 3 arriba)', 'C(10, 3) = 120'], ['Total', '6 · 1 · 120 = 720']], cierre: 'Es el principio del producto aplicado a tramos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 1', tex: '¿Cuántos caminos hay desde O hasta P que sean mínimos y que pasen por exactamente dos segmentos sombreados? <br><span class="anadido">La conferencia deja el ejemplo sin resolver, solo con la figura. La resolución de abajo es nuestra y está comprobada contando los 3003 caminos uno a uno.</span>' },
    { tipo: 'demo', titulo: 'Exactamente dos segmentos', plan: 'Propiedades: $P_1$ = pasa por AB, $P_2$ = por CD, $P_3$ = por EF, $P_4$ = por GH. Se calcula cada $S_k$ y se aplica $N(2)$.', pasos: [
      { texto: 'Un camino mínimo de O a P es una palabra con 10 letras R (derecha) y 5 U (arriba): $S_0 = \\binom{15}{5} = 3003$.', porque: 'Permutaciones con repetición, o elegir las 5 posiciones de las U.' },
      { texto: '$S_1$: por AB, $6 \\cdot 120 = 720$; por CD, $\\binom{6}{2}\\binom{8}{3} = 15 \\cdot 56 = 840$; por EF, $\\binom{8}{2}\\binom{6}{2} = 28 \\cdot 15 = 420$; por GH, $\\binom{9}{2}\\binom{5}{2} = 36 \\cdot 10 = 360$. $S_1 = 2340$.', porque: 'Tramo de O al principio del segmento, por el tramo del final del segmento a P.' },
      { texto: '$S_2$: AB y CD, $6 \\cdot 1 \\cdot 56 = 336$; AB y EF, $6 \\cdot 1 \\cdot 15 = 90$; AB y GH, $6 \\cdot 1 \\cdot 10 = 60$; CD y EF, $15 \\cdot 15 = 225$; CD y GH, $15 \\cdot 1 \\cdot 10 = 150$; EF y GH, 0. $S_2 = 861$.', porque: 'Se encadenan los tramos: O → primer segmento → segundo segmento → P. EF y GH son incompatibles: tras subir por EF el camino está en la fila 3, y GH empieza en la fila 2.' },
      { texto: '$S_3$: AB, CD, EF da $6 \\cdot 1 \\cdot 1 \\cdot 15 = 90$; AB, CD, GH da $6 \\cdot 1 \\cdot 1 \\cdot 10 = 60$; los que incluyen EF y GH, 0. $S_3 = 150$, y $S_4 = 0$.', porque: 'De B a C y de D a E hay un solo camino: seguir recto.' },
      { texto: '$N(2) = S_2 - \\binom{3}{1}S_3 + \\binom{4}{2}S_4 = 861 - 450 + 0 = 411$.', porque: 'Teorema de «exactamente $R$» con $R = 2$, $m = 4$.' },
    ] },
    { tipo: 'nota', titulo: 'Comprobación', texto: 'Repartiendo los 3003 caminos según cuántos segmentos sombreados usan: 1374 no usan ninguno, 1068 usan uno, 411 usan dos, 150 usan tres y ninguno usa los cuatro. La suma da 3003, y $S_1 = 1068 + 2 \\cdot 411 + 3 \\cdot 150 = 2340$, como debe ser.' },
  ],
  tecnicas: [
    { titulo: 'Caminos por puntos obligados', texto: 'Los caminos mínimos que pasan por un punto o un segmento se cuentan multiplicando los caminos de cada tramo.' },
    { titulo: 'Propiedades incompatibles', texto: 'Si dos propiedades no pueden darse a la vez, sus intersecciones valen 0 y la fórmula se simplifica mucho.' },
  ],
  retos: RETOS['9-4-caminos'],
};
