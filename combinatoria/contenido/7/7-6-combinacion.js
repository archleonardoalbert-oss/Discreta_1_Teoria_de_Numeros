import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, factorial, permutaciones, subconjuntos, variaciones } from '../../nucleo/cuentas.js';
import { candidato, elegidos, silla } from './7-5-variacion.js';
import RETOS from './retos.js';
import pelicula from './7-6-combinacion.pelicula.js';

const R = String.raw;
const L = 'abcdefghij';
const CARGOS = ['Presidente', 'Tesorero', 'Secretario'];
const FORMA = { 1: [1, 1], 2: [2, 1], 3: [2, 3] };

/** La rejilla de las variaciones: un grupito por subconjunto, con sus k! órdenes juntos. */
export function rejilla(n, k) {
  const grupos = subconjuntos(n, k).map((s) => permutaciones(s)), C = grupos.length;
  const [cw, ch] = FORMA[k], AW = 540, AH = 300;
  let mejor = null;
  for (let cols = 1; cols <= C; cols++) {
    const filas = Math.ceil(C / cols);
    const d = Math.min(18, AW / (cols * cw + 0.9 * (cols - 1)), AH / (filas * ch + 0.9 * (filas - 1)));
    if (!mejor || d > mejor.d) mejor = { cols, filas, d };
  }
  return { grupos, C, cw, ch, ...mejor };
}
/** Posición del orden j del grupo g, con los grupos separados por `hueco` (0 = rejilla uniforme). */
export function posicion(G, g, j, hueco) {
  const { cols, filas, cw, ch, d } = G, gap = hueco * 0.9 * d;
  const W = cols * cw * d + (cols - 1) * gap, H = filas * ch * d + (filas - 1) * gap;
  const x0 = 790 - W / 2 + d / 2, y0 = 425 - H / 2 + d / 2;
  const col = g % cols, fil = Math.floor(g / cols);
  return [x0 + col * (cw * d + gap) + (j % cw) * d, y0 + fil * (ch * d + gap) + Math.floor(j / cw) * d];
}
export function centro(G, g, hueco) {
  const [x, y] = posicion(G, g, 0, hueco);
  return [x + ((G.cw - 1) * G.d) / 2, y + ((G.ch - 1) * G.d) / 2];
}

function grupoBajoRaton(G, raton, hueco) {
  if (!raton) return -1;
  let mejor = -1, md = (G.d * 2.2) ** 2;
  for (let g = 0; g < G.C; g++) { const [x, y] = centro(G, g, hueco), dd = (x - raton[0]) ** 2 + (y - raton[1]) ** 2; if (dd < md) { md = dd; mejor = g; } }
  return mejor;
}

export default {
  id: '7-6-combinacion',
  titulo: 'Combinación',
  origen: 'La demostración de la Conferencia 7, hecha visible: contar las variaciones y quitar los órdenes repetidos.',
  pregunta: 'De los 10 candidatos hay que elegir un comité de 3, pero <em>sin cargos</em>: solo importa quién entra. ¿Cuántos comités distintos hay?',
  puente: 'Ya tienes las tres. En la próxima parada las usarás en un problema donde no se ve a primera vista que el orden no importa: los rectángulos de un tablero.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una combinación es <b>elegir k de n, sin orden</b>: un grupo, un comité, un subconjunto. Se cuenta con un truco: primero se cuentan las variaciones, que sí tienen orden, y después se divide entre las veces que cada grupo aparece repetido, que son sus k! órdenes.' },
    { tipo: 'ejemplo', texto: 'Elegir un comité de 3 entre los 10 candidatos:', tabla: [['Con cargos (variaciones)', '720'], ['Órdenes de cada trío', '3! = 6'], ['Sin cargos (combinaciones)', '720 ÷ 6 = 120']], cierre: 'Cada comité {a, d, h} aparecía 6 veces entre las 720: dah, dha, adh, ahd, hda y had.' },
    { tipo: 'simbolos', intro: 'La conferencia da tres nombres para el mismo número.', piezas: [
      { tex: R`\binom{n}{k}`, dice: '«$n$ sobre $k$», o «combinaciones de $n$ en $k$». También $C(n, k)$ o $C^n_k$.' },
      { tex: R`k!\,\binom{n}{k}`, dice: 'Cada comité, multiplicado por sus $k!$ órdenes: da todas las variaciones.' },
      { tex: R`V^n_k = \frac{n!}{(n-k)!}`, dice: 'Las variaciones, que ya sabes contar.' },
    ], todo: R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, lee: '«Las variaciones, divididas entre los órdenes de cada grupo».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Sean $n$ objetos, una combinación de $n$ en $k$ es un subconjunto de $k$ objetos tomados de los $n$. Se denota por $C(n, k)$ o $C^n_k$ o $\\binom{n}{k}$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: '$\\dbinom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}$' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$', plan: 'Es la fusión de la escena: contar de más, a propósito, y dividir.', pasos: [
      { texto: 'Con las variaciones de $n$ en $k$ se tendrían todas las formas ordenadas de elegir $k$ objetos, lo que sería $\\frac{n!}{(n-k)!}$.', porque: 'Teorema de las variaciones.' },
      { texto: 'Pero aquí se están contando varias veces las variaciones donde aparecen los mismos objetos pero que están ordenados de distinta forma. Cada subconjunto se está repitiendo la cantidad de ordenaciones diferentes.', porque: 'En la escena: los 6 puntos de un grupito son el mismo comité.' },
      { texto: 'Pero todos los posibles ordenamientos de $k$ objetos no es más que sus posibles permutaciones, que es $k!$.', porque: 'Teorema de las permutaciones, aplicado a los $k$ elegidos. Y es el mismo número para todos los subconjuntos: todos los grupitos tienen el mismo tamaño.' },
      { texto: 'Entonces se tiene $k! \\cdot \\binom{n}{k} = \\frac{n!}{(n-k)!}$. Por tanto $\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}$.', porque: 'Las variaciones se reparten en $\\binom{n}{k}$ grupos de $k!$ cada uno (principio del producto, o de la suma con sumandos iguales). Despejando, se divide entre $k!$.' },
    ] },
    { tipo: 'nota', titulo: 'La regla que hay debajo', texto: 'Si cada objeto que quieres contar aparece exactamente $m$ veces en una lista que sabes contar, entonces hay (tamaño de la lista) ÷ $m$ objetos. Es el principio que hay detrás de la combinación, y lo volverás a usar en la Conferencia 8, con las permutaciones con repetición.<span class="anadido">El nombre «regla de la división» no aparece en la conferencia; la idea sí.</span>' },
  ],
  tecnicas: [
    { titulo: 'Cuenta de más y divide', texto: 'Si no sabes contar algo sin orden, cuéntalo con orden y divide entre los órdenes de cada caso. Funciona solo si todos los casos se repiten el mismo número de veces.' },
    { titulo: 'La prueba del intercambio', texto: 'Para saber si el orden importa, intercambia dos elementos de una solución. Si sale una solución <em>distinta</em>, el orden importa (variación); si sale la misma, no importa (combinación).' },
  ],
  retos: RETOS['7-6-combinacion'],
};
