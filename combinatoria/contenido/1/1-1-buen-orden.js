import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { linea, luz, orbe, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-1-buen-orden.pelicula.js';

const D = deParada('1-1-buen-orden');
export const CONJUNTOS = [[7, 12, 15, 18], [3, 9, 10, 16], [14, 17, 20], [1, 5, 11]];
const Y = 380;

export default {
  id: '1-1-buen-orden',
  titulo: 'Buen orden',
  origen: 'El Principio del Buen Ordenamiento de la Conferencia 1.',
  pregunta: 'Escoge cualquier montón de enteros positivos: los que quieras, incluso infinitos. ¿Tiene siempre un más pequeño? ¿Y si se permiten negativos?',
  puente: 'El buen orden dice «hay un primero». La inducción dice «si el primero vale y cada uno empuja al siguiente, valen todos». La próxima parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Entre los enteros positivos hay un primero, el 1. Si recorres desde él, uno a uno, cualquier conjunto no vacío te sale al paso en algún momento, y lo primero que pisas es su mínimo. Esa es toda la idea, y es la base de muchas demostraciones: «toma el más pequeño que falla».' },
    { tipo: 'ejemplo', texto: 'Algunos conjuntos y su mínimo:', tabla: [['{7, 12, 15, 18}', '7'], ['los pares positivos', '2'], ['los primos mayores que 100', '101'], ['{…, −3, −2, −1}', 'no tiene: no son positivos']], cierre: 'Incluso un conjunto infinito de positivos tiene mínimo: lo que hace falta es un suelo.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-1-buen-orden'],
};
