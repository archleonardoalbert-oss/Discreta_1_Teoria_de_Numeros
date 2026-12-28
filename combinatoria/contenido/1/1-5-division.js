import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-5-division.pelicula.js';

const R = String.raw;
const D = deParada('1-5-division');
const Y = 380;
/** El cociente y el resto de la conferencia: a = b·q + r con 0 ≤ r < b (también para a negativo). */
export const division = (a, b) => { const q = Math.floor(a / b); return { q, r: a - b * q }; };

export default {
  id: '1-5-division',
  titulo: 'Algoritmo de la división',
  origen: 'El Algoritmo de la División de la Conferencia 1: a = b·q + r con 0 ≤ r < b, y q y r únicos.',
  pregunta: 'Divide 23 entre 5: «cabe 4 veces y sobran 3». ¿Por qué el resto siempre es más pequeño que 5? ¿Y qué pasa si el número es negativo, como −23?',
  puente: 'Con la división ya se puede hablar de primos: números que solo se dejan medir por 1 y por sí mismos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Dividir $a$ entre $b$ es medir $a$ con varillas de tamaño $b$: caben $q$ enteras y sobra un trozo $r$ más corto que una varilla. Si el trozo fuera de tamaño $b$ o más, cabría otra.' },
    { tipo: 'ejemplo', texto: 'Con $b = 5$:', tabla: [['a = 23', '23 = 5 · 4 + 3'], ['a = 25', '25 = 5 · 5 + 0'], ['a = −23', '−23 = 5 · (−5) + 2'], ['a = 3', '3 = 5 · 0 + 3']], cierre: 'Con $a$ negativo, el cociente se pasa hacia la izquierda para que el resto siga siendo $\\ge 0$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-5-division'],
};
