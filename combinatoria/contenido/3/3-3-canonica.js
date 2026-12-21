import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { esPrimo, factorizar } from '../../nucleo/aritmetica.js';
import { hojas, arbol } from './arbol.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-3-canonica.pelicula.js';

const R = String.raw;
const D = deParada('3-3-canonica');
const canon = (n) => factorizar(n).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(R` \cdot `);

export default {
  id: '3-3-canonica',
  titulo: 'Forma canónica y primos 6q ± 1',
  origen: 'La descomposición canónica de la Conferencia 3 (primos ordenados con sus exponentes) y el lema de que todo primo mayor que 3 es de la forma 6q ± 1.',
  pregunta: '360 = 2 · 2 · 2 · 3 · 3 · 5. ¿Hay una forma más corta de escribirlo? Y otra pregunta: mira los primos 5, 7, 11, 13, 17, 19, 23… ¿todos están al lado de un múltiplo de 6?',
  puente: 'El siguiente teorema reconoce a los primos con un factorial: Wilson.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'La forma canónica junta los primos repetidos en potencias y los ordena: así cada número tiene una única «etiqueta». Aparte, todo primo mayor que 3 deja resto 1 o 5 al dividir entre 6, porque los otros restos dan múltiplos de 2 o de 3.' },
    { tipo: 'ejemplo', texto: 'Algunos números:', tabla: [['360', '2³ · 3² · 5'], ['1001', '7 · 11 · 13'], ['97', '97 = 6 · 16 + 1'], ['89', '89 = 6 · 15 − 1']], cierre: 'El recíproco es falso: $25 = 6 \\cdot 4 + 1$ y no es primo.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-3-canonica'],
};
