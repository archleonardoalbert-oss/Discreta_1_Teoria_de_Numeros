import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, luz, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-3-equivalencia.pelicula.js';

const D = deParada('1-3-equivalencia');
const Y = 360;
export const FALLOS = [[9, 13, 17], [5, 6, 12], [14, 15, 19]];

export default {
  id: '1-3-equivalencia',
  titulo: 'El contraejemplo mínimo',
  origen: 'El teorema de la Conferencia 1: el Principio del Buen Ordenamiento es equivalente al de Inducción.',
  pregunta: 'Si una afirmación fallara en algún número, habría un primer número donde falla. ¿Qué pasaría justo antes de él?',
  puente: 'Con los principios listos, la conferencia pasa a la divisibilidad: qué significa que un número divida a otro.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: '«Si fallara, habría un primer fallo; justo antes de él todo va bien; y la plantilla arrastra ese «bien» hasta el primer fallo». Ese es el patrón del contraejemplo mínimo, y es lo mismo que la inducción contada al revés.' },
    { tipo: 'ejemplo', texto: 'Con fallos supuestos en 9, 13 y 17:', tabla: [['Primer fallo', 'm = 9'], ['Justo antes', 'P(8) se cumple'], ['Plantilla en 8', 'P(8) ⇒ P(9)'], ['Conclusión', '9 no puede fallar']], cierre: 'El argumento no depende de dónde estén los fallos: solo del primero.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-3-equivalencia'],
};
