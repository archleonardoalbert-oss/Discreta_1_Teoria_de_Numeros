import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { orbe, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { bezout, esPrimo, factorizar, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-1-lema-euclides.pelicula.js';

const R = String.raw;
const D = deParada('3-1-lema-euclides');
const piezas = (n) => factorizar(n).flatMap(([p, e]) => Array(e).fill(p));
/** ¿Divide p a ab sin dividir ni a a ni a b? Solo puede pasar si p no es primo. */
export const seReparte = (p, a, b) => (a * b) % p === 0 && a % p !== 0 && b % p !== 0;

export default {
  id: '3-1-lema-euclides',
  titulo: 'Un primo no se puede repartir',
  origen: 'El lema de Euclides de la Conferencia 3 (si p | ab, entonces p | a o p | b), el lema previo (p ∤ a ⇒ (p, a) = 1) y sus corolarios para varios factores y potencias.',
  pregunta: '6 divide a 4 · 9 = 36, pero no divide ni a 4 ni a 9. ¿Puede pasar lo mismo con un primo? ¿Puede 7 dividir a un producto sin dividir a ninguno de los dos factores?',
  puente: 'Con este lema se demuestra que la descomposición en primos es única: el Teorema Fundamental.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si un primo divide a un producto, divide a alguno de los factores. Los compuestos sí pueden «repartirse» entre los dos factores; un primo no tiene partes que repartir. La prueba de verdad usa Bézout: si $p$ no divide a $a$, son primos relativos, y eso obliga a que $p$ divida a $b$.' },
    { tipo: 'ejemplo', texto: 'Compuesto contra primo:', tabla: [['6 | 4 · 9', '6 ∤ 4 y 6 ∤ 9: el 6 se reparte'], ['7 | 4 · 21', '7 ∤ 4, así que 7 | 21'], ['Bézout', '4 · 2 + 7 · (−1) = 1'], ['Por b = 21', '21 = 84 · 2 + 7 · (−21)']], cierre: 'Los dos sumandos son múltiplos de 7, así que 21 también.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-1-lema-euclides'],
};
