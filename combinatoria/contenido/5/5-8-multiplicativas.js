import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorizar, mcd, phi, recorridoChino } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-8-multiplicativas.pelicula.js';

const R = String.raw;
const D = deParada('5-8-multiplicativas');

export default {
  id: '5-8-multiplicativas',
  titulo: 'φ es multiplicativa',
  origen: 'Las funciones multiplicativas de la Conferencia 6, el teorema φ(mn) = φ(m)φ(n) si (m, n) = 1, la fórmula φ(n) = n ∏(1 − 1/p) y que φ(n) es par para n > 2.',
  pregunta: '$\\varphi(4) = 2$ y $\\varphi(9) = 6$. ¿Cuánto vale $\\varphi(36)$? ¿Hay que tachar los 36 números?',
  puente: 'Has terminado el Libro V y toda la Teoría de Números. La Clase práctica 5 junta congruencias, el Teorema Chino y Euler.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Con el Teorema Chino, cada número módulo $mn$ es una pareja (resto módulo $m$, resto módulo $n$). Ser primo relativo con $mn$ es serlo con los dos, así que se cuentan las parejas buenas: $\\varphi(m) \\cdot \\varphi(n)$.' },
    { tipo: 'ejemplo', texto: 'Con 36 = 4 · 9:', tabla: [['φ(4)', '2 (el 1 y el 3)'], ['φ(9)', '6'], ['φ(36)', '2 · 6 = 12'], ['Fórmula', '36 · (1 − 1/2)(1 − 1/3) = 12']], cierre: 'Sin tachar ni un número.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-8-multiplicativas'],
};
