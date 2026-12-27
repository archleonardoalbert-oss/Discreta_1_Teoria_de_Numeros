import { CIAN, GRIS, ORO, ROSA, VIOLETA, BLANCO, TENUE } from '../../motor/colores.js';
import { circulo, linea, luz, tex, texto, caja } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { anillo } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './7-2-suma.pelicula.js';

const R = String.raw;
const O = [330, 320], U = 52;
const aP = ([x, y]) => [O[0] + x * U, O[1] - y * U];
// un color por anillo: así se ve que los trozos no se mezclan
const TONO = [[244, 211, 69], [180, 140, 255], [95, 212, 232], [255, 126, 182], [140, 230, 160], [255, 170, 90], [200, 200, 255], [255, 220, 150], [150, 200, 255], [255, 140, 200], [180, 255, 220], [230, 180, 255], [255, 200, 120], [160, 220, 255], [220, 255, 160], [255, 160, 160], [190, 190, 255], [255, 230, 190], [170, 255, 255], [255, 190, 230], [210, 230, 150], [200, 170, 255], [255, 210, 140], [150, 240, 210], [255, 180, 180], [190, 210, 255]];

/** Pasos en los que se encienden los anillos 0..5 del ejemplo. */
const ANILLOS = [[0, 1], [2, 3], [4, 5]];
function encendido(q, paso, i, lim) {
  if (paso >= 4 || i > 5) return i <= lim ? 1 : 0;
  for (let s = 0; s < 3; s++) if (ANILLOS[s].includes(i)) { const j = ANILLOS[s].indexOf(i); return ev(q(s + 1), j * 0.45, j * 0.45 + 0.5); }
  return 0;
}

export default {
  id: '7-2-suma',
  titulo: 'Principio de la suma',
  origen: 'Ejemplo de la Conferencia 7: los pares de enteros con $x^2 + y^2 \\le 5$.',
  pregunta: '¿Cuántos pares ordenados de enteros $(x, y)$ cumplen $x^2 + y^2 \\le 5$?',
  puente: 'Sumar sirve cuando los casos son <em>uno u otro</em>. Cuando son <em>uno y después otro</em>, se multiplica: el principio del producto.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si un conjunto se parte en <b>trozos que no se solapan</b>, su tamaño es la suma de los tamaños de los trozos. El truco está en elegir bien cómo partir: aquí, por el valor exacto de $x^2 + y^2$.' },
    { tipo: 'ejemplo', texto: 'Los trozos del ejemplo:', tabla: [['$i$', '0', '1', '2', '3', '4', '5', 'Total'], ['$|S_i|$', '1', '4', '4', '0', '4', '8', '21']], cierre: 'Cada par tiene un único valor de $x^2 + y^2$, así que está en un único $S_i$: los trozos son disjuntos dos a dos.' },
    { tipo: 'simbolos', piezas: [
      { tex: R`A \cap B = \emptyset`, dice: '$A$ y $B$ no tienen elementos en común: son disjuntos.' },
      { tex: R`|A \cup B|`, dice: 'El tamaño de la unión: los elementos que están en uno u otro.' },
      { tex: R`\sum_{i=1}^{n} |A_i|`, dice: 'La suma de los tamaños de $A_1, A_2, \\ldots, A_n$.' },
    ], todo: R`A_i \cap A_j = \emptyset \ (i \ne j) \ \Rightarrow\ \Big|\bigcup_{i=1}^n A_i\Big| = \sum_{i=1}^n |A_i|`, lee: '«Si los trozos son disjuntos dos a dos, el todo mide la suma de los trozos».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Principio de la Suma', tex: 'Sean $A$ y $B$ conjuntos finitos, si $A \\cap B = \\emptyset$ entonces $|A \\cup B| = |A| + |B|$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si $A_1, A_2, \\ldots, A_n$ son conjuntos finitos disjuntos por pares entonces $\\left|\\bigcup_{i=1}^n A_i\\right| = |A_1 \\cup A_2 \\cup \\cdots \\cup A_n| = \\sum_{i=1}^n |A_i|$.' },
    { tipo: 'demo', titulo: 'Del principio al teorema', plan: 'La conferencia no lo demuestra. Se hace por inducción en $n$, usando el principio con dos conjuntos.<span class="anadido">Demostración añadida: la conferencia enuncia el teorema sin probarlo.</span>', pasos: [
      { texto: 'Para $n = 1$ no hay nada que probar.', porque: 'La unión de un solo conjunto es él mismo.' },
      { texto: 'Supuesto cierto para $n - 1$, sea $B = A_1 \\cup \\cdots \\cup A_{n-1}$. Entonces $B \\cap A_n = \\bigcup_{i \\lt n} (A_i \\cap A_n) = \\emptyset$.', porque: 'La intersección se distribuye sobre la unión, y cada $A_i \\cap A_n$ es vacío por ser disjuntos por pares.' },
      { texto: '$|B \\cup A_n| = |B| + |A_n| = \\sum_{i \\lt n} |A_i| + |A_n|$.', porque: 'El principio de la suma con dos conjuntos, y la hipótesis de inducción para $|B|$.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Parte por una cantidad que tenga cada elemento', texto: 'Si cada elemento tiene un único valor de algo (aquí, $x^2 + y^2$), agrupar por ese valor da trozos disjuntos automáticamente.' },
    { titulo: 'Los casos vacíos también cuentan', texto: 'Escríbelos: un trozo vacío suma 0, pero olvidarse de comprobarlo es como se cuelan errores.' },
  ],
  retos: RETOS['7-2-suma'],
};
