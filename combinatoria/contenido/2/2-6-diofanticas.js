import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-6-diofanticas.pelicula.js';

const R = String.raw;
const D = deParada('2-6-diofanticas');
const L = 9, U = 30, CX = 400, CY = 320;
const px = (x, y) => [CX + x * U, CY - y * U];
/** Los puntos enteros de ax + by = c dentro de la cuadrícula. */
export const enteros = (a, b, c) => { const out = []; for (let x = -L; x <= L; x++) { const n = c - a * x; if (n % b === 0 && Math.abs(n / b) <= L) out.push([x, n / b]); } return out; };

export default {
  id: '2-6-diofanticas',
  titulo: 'Ecuaciones diofánticas',
  origen: 'Las ecuaciones lineales diofánticas de la Conferencia 2: cuándo tienen solución, ((a, b) | c), y su solución general.',
  pregunta: 'Tienes sellos de 4 y de 6 céntimos. ¿Puedes franquear exactamente 10 céntimos? ¿Y 11? ¿De cuántas formas?',
  puente: 'Las soluciones van de $\\frac{b}{(a,b)}$ en $\\frac{b}{(a,b)}$: los múltiplos comunes aparecen solos. La última parada del libro: el mínimo común múltiplo.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Resolver $ax + by = c$ en enteros es buscar puntos de la cuadrícula sobre una recta. Existen exactamente cuando $c$ es múltiplo del mcd, y entonces aparecen a intervalos regulares: de uno se pasa al siguiente sumando $\\frac{b}{(a,b)}$ a $x$ y restando $\\frac{a}{(a,b)}$ a $y$.' },
    { tipo: 'ejemplo', texto: 'Sellos de 4 y 6:', tabla: [['4x + 6y = 10', 'x = 1, y = 1 (y muchas más)'], ['4x + 6y = 11', 'imposible: 11 es impar y (4, 6) = 2'], ['General para 10', 'x = 1 + 3k, y = 1 − 2k']], cierre: 'Con $k = 1$: $x = 4$, $y = -1$: $16 - 6 = 10$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-6-diofanticas'],
};
