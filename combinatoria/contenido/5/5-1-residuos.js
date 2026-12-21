import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { circulo, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-1-residuos.pelicula.js';

const R = String.raw;
const D = deParada('5-1-residuos');
const C = { x: 330, y: 330, r: 220 };
/** Un sistema completo «desordenado»: el representante de la hora i se aleja unas vueltas según la semilla. */
export const sistema = (n, s) => [...Array(n).keys()].map((i) => i + n * (((i * 7 + s * 3) % 5) - 2));
export const ocupacion = (lista, n) => { const k = Array(n).fill(0); lista.forEach((v) => k[mod(v, n)]++); return k; };

export default {
  id: '5-1-residuos',
  titulo: 'Sistemas residuales completos',
  origen: 'La definición de sistema residual completo de la Conferencia 5 y el teorema: si (k, n) = 1, multiplicar un SRC por k da otro SRC.',
  pregunta: '¿Qué tienen en común {0, 1, 2, 3, 4} y {10, −4, 7, 23, 1} módulo 5? Ninguno se parece al otro…',
  puente: 'Si multiplicar por $a$ baraja las horas, la ecuación $ax \\equiv b$ tiene exactamente una solución. Y si no, depende de $(a, n)$.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un sistema residual completo es una elección de un representante por cada hora del reloj. Multiplicar todos por un $k$ primo relativo con $n$ no provoca choques, así que se obtiene otra elección de un representante por hora.' },
    { tipo: 'ejemplo', texto: 'Módulo 5:', tabla: [['{0, 1, 2, 3, 4}', 'el sistema más simple'], ['{10, −4, 7, 23, 1}', 'horas 0, 1, 2, 3, 1: no, el 1 se repite'], ['{10, −4, 7, 23, 9}', 'horas 0, 1, 2, 3, 4: sí'], ['× 3', '{30, −12, 21, 69, 27}: horas 0, 3, 1, 4, 2']], cierre: 'Multiplicar por 3 ha barajado las horas.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-1-residuos'],
};
