import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mcd, mod, phi } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-7-euler.pelicula.js';

const R = String.raw;
const D = deParada('5-7-euler');
const C = { x: 320, y: 320, r: 220 };
export const reducidas = (n) => [...Array(n).keys()].filter((k) => k > 0 && mcd(k, n) === 1);
const powMod = (b, k, n) => { let r = 1; for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '5-7-euler',
  titulo: 'Teorema de Euler',
  origen: 'El Teorema de Euler de la Conferencia 6: si (a, n) = 1, entonces a^φ(n) ≡ 1 (mod n). Generaliza el pequeño teorema de Fermat.',
  pregunta: 'Fermat dice que $a^{p-1} \\equiv 1$ módulo un primo. ¿Hay algo parecido módulo 12, que no es primo? ¿Qué potencia de 5 da 1 en el reloj de 12?',
  puente: 'Para calcular $\\varphi(n)$ sin tachar a mano, se usa que es multiplicativa. La última parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Es la prueba de Fermat con el sistema reducido en vez de todas las horas. Multiplicar por $a$ (con inverso) baraja las horas con inverso; como el producto no cambia al barajar, $a^{\\varphi(n)}$ tiene que ser 1.' },
    { tipo: 'ejemplo', texto: 'Módulo 12, con $a = 5$:', tabla: [['Reducidas', '1, 5, 7, 11'], ['× 5', '5, 1, 11, 7: las mismas'], ['φ(12)', '4'], ['5⁴', '625 = 52 · 12 + 1 ≡ 1']], cierre: 'Con $n = p$ primo, el sistema reducido son todas las horas menos el 0: es Fermat.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-7-euler'],
};
