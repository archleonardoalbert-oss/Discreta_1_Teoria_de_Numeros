import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-4-divisibilidad.pelicula.js';

const R = String.raw;
const D = deParada('1-4-divisibilidad');
const Y = 380;

/** Saltos de tamaño a desde 0 hacia b: cuántos caben y si se cae justo en b. */
export const saltosHasta = (a, b) => ({ q: Math.floor(b / a), exacto: b % a === 0 });

export default {
  id: '1-4-divisibilidad',
  titulo: 'Dividir es saltar',
  origen: 'La definición de divisibilidad de la Conferencia 1 y sus tres primeras propiedades: todo a ≠ 0 divide a 0, un divisor no supera al número, y la transitividad.',
  pregunta: '¿Qué significa de verdad que 3 divida a 12, pero no a 13? ¿Se puede ver sin hacer ninguna división?',
  puente: '¿Y cuando los saltos no caen justo? Siempre sobra un trozo más pequeño que el salto: el algoritmo de la división, en la próxima parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: '$a \\mid b$ quiere decir que $b$ se puede medir exactamente con varillas de longitud $a$: saltando de $a$ en $a$ se cae justo en $b$. Todas las propiedades de la conferencia se leen en esa imagen.' },
    { tipo: 'ejemplo', texto: 'Con saltos de 3:', tabla: [['3 | 12', '12 = 3 · 4: cuatro saltos justos'], ['3 ∤ 13', 'cuatro saltos llegan a 12 y el quinto se pasa'], ['3 | 0', 'cero saltos'], ['3 | −6', 'dos saltos hacia la izquierda']], cierre: 'El número de saltos es el cociente $q$ de la definición.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-4-divisibilidad'],
};
