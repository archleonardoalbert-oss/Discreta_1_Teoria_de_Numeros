import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './8-1-palabras.pelicula.js';

const R = String.raw;
const L = 'abcd';
const CAT = 'ABCD';

/** Todas las palabras de tamaño k con n letras, en orden alfabético (como números en base n). */
export function palabras(n, k) {
  const out = [];
  for (let m = 0; m < n ** k; m++) { let w = '', x = m; for (let i = 0; i < k; i++) { w = L[x % n] + w; x = Math.floor(x / n); } out.push(w); }
  return out;
}
/** La palabra de ejemplo: «bab…» recortada a k letras y a las n letras del alfabeto. */
const ejemplo = (n, k) => Array.from({ length: k }, (_, i) => L[[1, 0, 1, 2][i] % n]).join('');
const casilla = (k, i) => ({ x: 550 + (i - (k - 1) / 2) * 110, y: 170 });

export default {
  id: '8-1-palabras',
  titulo: 'Palabras y repartos',
  origen: 'Los dos primeros teoremas de la Conferencia 8: palabras de tamaño k y repartos de objetos en categorías.',
  pregunta: 'Con las letras <span class="v">a, b, c</span>, ¿cuántas «palabras» de 3 letras hay, aunque no signifiquen nada (aab, cba, ccc…)? ¿Y de cuántas formas se meten 3 objetos distintos en 3 cajas?',
  puente: 'Una palabra de a y b es justo lo que sale al multiplicar $(a + b)$ por sí mismo. La próxima parada abre el binomio de Newton con esta idea.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una <b>palabra</b> es una fila de posiciones donde en cada una puede ir cualquier letra, repetida o no. Es lo contrario de una variación: allí, una persona sentada ya no se podía volver a sentar; aquí, una letra usada se puede volver a usar.' },
    { tipo: 'ejemplo', texto: 'Con las letras a, b, c y palabras de 3 letras:', tabla: [['Primera posición', '3 opciones'], ['Segunda posición', '3 opciones (aunque repita)'], ['Tercera posición', '3 opciones'], ['Total', '3 · 3 · 3 = 27']], cierre: 'Y meter 3 objetos distintos en 3 cajas también da 27: el objeto 1 elige caja, el 2 elige caja, el 3 elige caja.' },
    { tipo: 'simbolos', intro: 'Dos fórmulas que son la misma, con los papeles cambiados.', piezas: [
      { tex: R`n^k`, dice: '$k$ posiciones, y cada una elige entre $n$ letras.' },
      { tex: R`k^n`, dice: '$n$ objetos, y cada uno elige entre $k$ categorías. El que <em>elige</em> va en el exponente.' },
    ], todo: R`\#\{\text{palabras}\} = (\text{opciones})^{(\text{quienes eligen})}`, lee: '«Las opciones, multiplicadas tantas veces como elecciones hay».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de palabras de tamaño $k$ en un alfabeto de $n$ letras es $n^k$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Palabras: $n^k$', plan: 'Una palabra se construye posición a posición, y las opciones de cada posición no dependen de las anteriores.', pasos: [
      { texto: 'Por principio de la multiplicación tenemos $n$ opciones para cada posición de la palabra,', porque: 'Las letras se pueden repetir: lo que se puso antes no quita opciones.' },
      { texto: 'y son $k$ posiciones, por tanto $n^k$.', porque: 'Se multiplican $k$ factores iguales a $n$.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'Repartir $n$ objetos distintos en $k$ categorías diferentes es $k^n$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Repartos: $k^n$', plan: 'El mismo argumento, pero ahora quien elige es cada objeto.', pasos: [
      { texto: 'Para cada uno de los objetos se decide en cuál de las <span class="corregido" title="En el PDF: «en cual de las n categorías». Son k categorías.">$k$ categorías</span> va a estar.', porque: 'Un reparto queda descrito al decir la caja de cada objeto.' },
      { texto: 'Como para cada uno hay $k$ opciones, por principio de multiplicación es $k^n$.', porque: 'Hay $n$ objetos, y cada caja admite cualquier cantidad: las elecciones no se estorban.' },
    ] },
    { tipo: 'nota', titulo: 'Pensamiento combinatorio: es el mismo problema', texto: 'Numera los objetos 1, 2, …, $n$ y llama a las categorías con letras. Escribe en la posición $i$ la letra de la caja del objeto $i$. Cada reparto da una palabra de tamaño $n$ con $k$ letras, y cada palabra da un reparto. Es una biyección, y por eso las dos fórmulas son la misma.<span class="anadido">La conferencia no menciona esta biyección, pero la usa en la demostración del teorema de las particiones.</span>' },
  ],
  tecnicas: [
    { titulo: '¿Quién elige y entre qué?', texto: 'En estos problemas siempre hay alguien que elige (posiciones, objetos, personas) y un menú (letras, cajas, opciones). La respuesta es $(\\text{menú})^{(\\text{quienes eligen})}$. Si te sale al revés, pregúntate quién decide.' },
    { titulo: 'Con o sin repetición', texto: 'Si una opción se puede usar varias veces, es una palabra: $n^k$. Si no, es una variación: $n(n-1)\\cdots(n-k+1)$.' },
  ],
  retos: RETOS['8-1-palabras'],
};
