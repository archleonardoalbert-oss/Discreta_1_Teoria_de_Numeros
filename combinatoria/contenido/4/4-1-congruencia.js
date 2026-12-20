import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './4-1-congruencia.pelicula.js';

const R = String.raw;
const D = deParada('4-1-congruencia');
const DESDE = -12, HASTA = 36, C = { x: 360, y: 320 };
/** Posición de v en la espiral: el ángulo es su hora, el radio crece una vuelta cada n. */
const espiral = (v, n) => hora(C.x, C.y, 50 + ((v - DESDE) / (HASTA - DESDE)) * 160, n, mod(v, n) + (v - Math.floor(v)));
const enRecta = (v) => [70 + ((v - DESDE) / (HASTA - DESDE)) * 960, 560];

export default {
  id: '4-1-congruencia',
  titulo: 'Congruencia: enrollar la recta',
  origen: 'La definición de congruencia de la Conferencia 4 (mismo resto al dividir entre n) y el teorema a ≡ b (mod n) si y solo si n | a − b.',
  pregunta: 'Si hoy es lunes, ¿qué día será dentro de 100 días? Para contestar no hace falta contar los 100: basta saber qué resto deja 100 al dividir entre 7.',
  puente: 'Todos los números que caen en la misma hora forman un grupo: una clase. La próxima parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Enrollar la recta en un reloj de $n$ horas hace que cada entero caiga en la hora de su resto. Dos números son congruentes si caen en la misma hora. Ir de uno a otro es dar vueltas completas, así que su diferencia es múltiplo de $n$.' },
    { tipo: 'ejemplo', texto: 'En el reloj de 7:', tabla: [['3, 10, 17, 24', 'todos caen en la hora 3'], ['−4', 'también: −4 = 7 · (−1) + 3'], ['24 − 3 = 21', '= 3 · 7: tres vueltas'], ['100', '100 = 14 · 7 + 2: hora 2']], cierre: 'Dentro de 100 días, dos días después del de hoy en la semana.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-1-congruencia'],
};
