import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './4-2-clases.pelicula.js';

const R = String.raw;
const D = deParada('4-2-clases');
const PALETA = [CIAN, VIOLETA, ORO, ROSA, [120, 230, 160], [255, 170, 90], [140, 180, 255], [230, 140, 230], [200, 220, 120]];

export default {
  id: '4-2-clases',
  titulo: 'Las clases de restos',
  origen: 'El teorema de la Conferencia 4: la congruencia módulo n es una relación de equivalencia; y las clases de restos que forma.',
  pregunta: 'En el reloj de 4, ¿cuántos «tipos» de enteros hay? ¿Puede un entero ser de dos tipos a la vez?',
  puente: 'Si dos números están en la misma clase, ¿se pueden intercambiar al sumar y multiplicar? Sí, y eso es lo que hace útil a la congruencia.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Ser congruentes módulo $n$ es «caer en la misma hora». Eso agrupa a los enteros en $n$ clases (las columnas), sin que ningún entero quede en dos a la vez ni fuera de todas.' },
    { tipo: 'ejemplo', texto: 'Con $n = 4$:', tabla: [['[0]', '…, −8, −4, 0, 4, 8, …'], ['[1]', '…, −7, −3, 1, 5, 9, …'], ['[2]', '…, −6, −2, 2, 6, 10, …'], ['[3]', '…, −5, −1, 3, 7, 11, …']], cierre: '$\\mathbb{Z}_4 = \\{[0], [1], [2], [3]\\}$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-2-clases'],
};
