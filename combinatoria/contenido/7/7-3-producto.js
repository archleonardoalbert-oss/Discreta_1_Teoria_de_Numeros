import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './7-3-producto.pelicula.js';

const R = String.raw;
const LET = 'abcde';

/** El árbol de «¿está o no está?»: cada nivel es un elemento, rama de arriba = sí, de abajo = no. */
export function arbolBits(n) {
  const hojas = [], nodos = [];
  const raiz = { nivel: 0, bits: '', hijos: [] };
  nodos.push(raiz);
  (function rec(nd) {
    if (nd.nivel === n) { hojas.push(nd); return; }
    for (const b of ['1', '0']) { const h = { nivel: nd.nivel + 1, bits: nd.bits + b, hijos: [], padre: nd }; nd.hijos.push(h); nodos.push(h); rec(h); }
  })(raiz);
  const y0 = 92, y1 = 560;
  hojas.forEach((h, i) => { h.y = hojas.length === 1 ? 326 : y0 + ((y1 - y0) * i) / (hojas.length - 1); });
  (function sube(nd) { if (nd.hijos.length) { nd.hijos.forEach(sube); nd.y = (nd.hijos[0].y + nd.hijos[1].y) / 2; } })(raiz);
  for (const x of nodos) x.x = 90 + (x.nivel * 600) / Math.max(1, n);
  return { hojas, nodos };
}
const subconjunto = (bits) => `{${[...bits].map((b, i) => (b === '1' ? LET[i] : '')).filter(Boolean).join(', ')}}`.replace('{}', '∅');

function hojaBajo(A, raton) {
  if (!raton || raton[0] < 700) return null;
  let m = null, d = 12;
  for (const h of A.hojas) { const dd = Math.abs(h.y - raton[1]); if (dd < d) { d = dd; m = h; } }
  return m;
}

export default {
  id: '7-3-producto',
  titulo: 'Principio del producto',
  origen: 'Ejemplo de la Conferencia 7: ¿cuántos elementos tiene el conjunto potencia?',
  pregunta: 'Un conjunto $A$ tiene 4 elementos. ¿Cuántos subconjuntos tiene, contando el vacío y el propio $A$?',
  puente: 'Con suma y producto ya puedes contar casi todo. Ahora, el caso más famoso del producto: poner a todos en fila.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Cuando una elección se hace <b>en etapas</b>, y cada etapa tiene el mismo número de opciones pase lo que pase antes, el total es el <b>producto</b> de las opciones de cada etapa.' },
    { tipo: 'ejemplo', texto: 'Los subconjuntos de $\\{a, b, c, d\\}$:', tabla: [['Elemento', 'a', 'b', 'c', 'd'], ['¿Está?', 'sí / no', 'sí / no', 'sí / no', 'sí / no'], ['Opciones', '2', '2', '2', '2']], cierre: '$2 \\cdot 2 \\cdot 2 \\cdot 2 = 16$, desde $\\emptyset$ (0000) hasta $\\{a, b, c, d\\}$ (1111).' },
    { tipo: 'simbolos', piezas: [
      { tex: R`A \times B`, dice: 'El producto cartesiano: todos los pares $(x, y)$ con $x \\in A$, $y \\in B$.' },
      { tex: R`\prod_{i=1}^n |A_i|`, dice: 'El producto $|A_1| \\cdot |A_2| \\cdots |A_n|$.' },
      { tex: R`2^A`, dice: 'El conjunto potencia: el conjunto de todos los subconjuntos de $A$.' },
    ], todo: R`|2^A| = 2^{|A|}`, lee: '«Un conjunto de $n$ elementos tiene $2^n$ subconjuntos».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Principio del Producto', tex: 'Si $A$ y $B$ son conjuntos finitos entonces la cardinalidad del conjunto producto es $|A \\times B| = |A| \\cdot |B|$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si $A_1, A_2, \\ldots, A_n$ son conjuntos finitos entonces la cardinalidad del conjunto producto de todos ellos es $\\left|\\prod_{i=1}^n A_i\\right| = |A_1 \\times A_2 \\times \\cdots \\times A_n| = \\prod_{i=1}^n |A_i|$.' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$|2^A| = 2^{|A|}$', plan: 'Cada subconjunto es una respuesta a $|A|$ preguntas de sí o no.', pasos: [
      { texto: '<span class="corregido" title="En el PDF: «Cómo hay»">Como</span> hay $|A|$ elementos, cada uno de estos puede aparecer o no en cada subconjunto de $A$, que son los elementos de $2^A$.', porque: 'Un subconjunto queda determinado por qué elementos contiene.' },
      { texto: 'Luego la cantidad de subconjuntos sería $2 \\cdot 2 \\cdots 2$, donde se <span class="corregido" title="En el PDF: «múltiplican»">multiplican</span> $|A|$ veces; por tanto $|2^A| = 2^{|A|}$.', porque: 'Principio del producto: son $|A|$ decisiones de 2 opciones cada una, y las opciones de una no dependen de las otras.' },
      { texto: 'También nótese la biyección con las cadenas binarias de longitud $|A|$, donde cada bit indica si el elemento correspondiente está o no en el subconjunto.', porque: 'Y las cadenas binarias de longitud $n$ son $\\{0, 1\\}^n$, un producto cartesiano de $n$ copias de $\\{0, 1\\}$.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Codifica como una cadena', texto: 'Si cada objeto se describe con una cadena de longitud fija, con un número fijo de opciones por posición, contar objetos es multiplicar.' },
    { titulo: '¿Suma o producto?', texto: '«Uno <em>u</em> otro caso» → suma. «Una decisión <em>y luego</em> otra» → producto.' },
  ],
  retos: RETOS['7-3-producto'],
};
