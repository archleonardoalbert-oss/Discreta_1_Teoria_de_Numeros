import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-6-compuestos.pelicula.js';

const R = String.raw;
const D = deParada('3-6-compuestos');
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
/** El primer tramo de n compuestos seguidos (empieza en el número devuelto). */
export const primerTramo = (n) => { let racha = 0; for (let v = 2; ; v++) { racha = esPrimo(v) ? 0 : racha + 1; if (racha === n) return v - n + 1; } };

export default {
  id: '3-6-compuestos',
  titulo: 'Desiertos sin primos',
  origen: 'El lema de la Conferencia 3: para todo n existen n enteros consecutivos compuestos, con la construcción (n + 1)! + 2, …, (n + 1)! + n + 1.',
  pregunta: 'Hay infinitos primos. Pero ¿puede haber, por ejemplo, un millón de números seguidos sin ningún primo?',
  puente: 'Has terminado el Libro III. La Clase práctica 3 trabaja con primos, factorizaciones y estos teoremas.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un factorial es múltiplo de todos los números pequeños. Sumándole 2, 3, …, $n + 1$ se obtienen $n$ números seguidos, cada uno con un divisor fabricado a propósito. Ninguno es primo.' },
    { tipo: 'ejemplo', texto: 'Con $n = 4$:', tabla: [['5!', '120'], ['122', 'divisible por 2'], ['123', 'divisible por 3'], ['124', 'divisible por 4'], ['125', 'divisible por 5']], cierre: 'Pero el primer tramo de 4 compuestos es 24, 25, 26, 27, mucho antes.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-6-compuestos'],
};
