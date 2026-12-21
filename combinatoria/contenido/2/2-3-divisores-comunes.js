import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { ovalo } from '../11/dibujos.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-3-divisores-comunes.pelicula.js';

const R = String.raw;
const D = deParada('2-3-divisores-comunes');
export const divisores = (n) => [...Array(n).keys()].map((i) => i + 1).filter((d) => n % d === 0);

export default {
  id: '2-3-divisores-comunes',
  titulo: 'Los divisores del mcd',
  origen: 'El teorema de la Conferencia 2: los divisores comunes de a y b son exactamente los divisores de (a, b); y sus corolarios: el mcd de varios números, los cocientes coprimos y a | bc con (a, b) = 1.',
  pregunta: 'Los divisores comunes de 24 y 36 son 1, 2, 3, 4, 6 y 12. ¿No te recuerdan a algo? ¿Por qué son justo los divisores de 12?',
  puente: '¿Cómo se calcula el mcd sin buscar todos los divisores? Euclides lo hizo con rectángulos y cuadrados. La próxima parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'El mcd no es solo el mayor divisor común: los contiene a todos. Cualquier divisor común lo divide. Por eso, para conocer los divisores comunes de dos números, basta mirar los divisores de su mcd.' },
    { tipo: 'ejemplo', texto: 'Con 24 y 36:', tabla: [['Divisores comunes', '1, 2, 3, 4, 6, 12'], ['(24, 36)', '12'], ['Divisores de 12', '1, 2, 3, 4, 6, 12'], ['Cocientes', '24 ÷ 12 = 2 y 36 ÷ 12 = 3, primos relativos']], cierre: 'Después de sacar el 12, al 2 y al 3 ya no les queda nada en común.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-3-divisores-comunes'],
};
