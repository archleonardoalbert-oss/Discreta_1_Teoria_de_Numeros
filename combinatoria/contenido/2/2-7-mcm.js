import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-7-mcm.pelicula.js';

const R = String.raw;
const D = deParada('2-7-mcm');
export const mcm = (a, b) => (a * b) / mcd(a, b);
const Y1 = 260, Y2 = 360;

export default {
  id: '2-7-mcm',
  titulo: 'Mínimo común múltiplo',
  origen: 'La definición de mínimo común múltiplo de la Conferencia 2, la forma de los múltiplos comunes, la relación [a, b] = |ab| / (a, b) y que todo múltiplo común es múltiplo del mcm.',
  pregunta: 'Un faro parpadea cada 4 segundos y otro cada 6. Ahora mismo parpadean juntos. ¿Cuándo vuelven a coincidir? ¿Y después?',
  puente: 'Has terminado el Libro II. La Clase práctica 2 combina mcd, Euclides y diofánticas.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Los múltiplos comunes son los puntos donde coinciden los saltos de $a$ y los de $b$. El primero es el mcm, y a partir de ahí los encuentros se repiten con ese mismo periodo.' },
    { tipo: 'ejemplo', texto: 'Faros de 4 y 6 segundos:', tabla: [['Múltiplos de 4', '4, 8, 12, 16, 20, 24, …'], ['Múltiplos de 6', '6, 12, 18, 24, …'], ['Comunes', '12, 24, 36, …'], ['Fórmula', '4 · 6 ÷ (4, 6) = 24 ÷ 2 = 12']], cierre: 'Coinciden cada 12 segundos.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-7-mcm'],
};
