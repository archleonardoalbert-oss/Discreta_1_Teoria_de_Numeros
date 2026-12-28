import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { factorizar } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-7-infinitos.pelicula.js';

const R = String.raw;
const D = deParada('1-7-infinitos');
const PRIMOS = [2, 3, 5, 7, 11, 13];
export const euclidesN = (k) => PRIMOS.slice(0, k).reduce((s, p) => s * p, 1) + 1;

export default {
  id: '1-7-infinitos',
  titulo: 'Hay infinitos primos',
  origen: 'El teorema de la Conferencia 1: hay una cantidad infinita de números primos, con la demostración de Euclides.',
  pregunta: 'Los primos se van haciendo más escasos: entre 1 y 100 hay 25, entre 1000 y 1100 solo 16. ¿Se acaban en algún momento? ¿Hay un primo que sea el último?',
  puente: 'Has terminado el Libro I. La Clase práctica 1 usa todo esto, sobre todo la inducción y la división.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si alguien te diera la lista completa de los primos, podrías fabricar un número $N$ que deja resto 1 al dividirlo por cada uno de ellos. Ese número tiene algún factor primo, y no puede estar en la lista. Así que ninguna lista finita los contiene a todos.' },
    { tipo: 'ejemplo', texto: 'Con las listas más cortas:', tabla: [['{2}', 'N = 3, primo nuevo: 3'], ['{2, 3}', 'N = 7, primo nuevo: 7'], ['{2, 3, 5}', 'N = 31, primo nuevo: 31'], ['{2, 3, 5, 7, 11, 13}', 'N = 30031 = 59 · 509']], cierre: 'En todos los casos aparece algún primo que no estaba.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-7-infinitos'],
};
