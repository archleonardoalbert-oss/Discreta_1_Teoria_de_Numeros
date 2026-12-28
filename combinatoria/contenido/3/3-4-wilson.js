import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, circulo, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { esPrimo, inverso } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './3-4-wilson.pelicula.js';

const R = String.raw;
const D = deParada('3-4-wilson');
const C = { x: 330, y: 320, r: 220 };
/** (p − 1)! mod p, sin desbordar. */
export const factorialMod = (p) => { let f = 1; for (let k = 2; k < p; k++) f = (f * k) % p; return f; };
/** Las parejas {x, x⁻¹} con x < x⁻¹, los que son su propio inverso, y los que no tienen inverso. */
export function parejas(p) {
  const pares = [], solos = [], sin = [];
  for (let x = 1; x < p; x++) { const y = inverso(x, p); if (y === null) sin.push(x); else if (y === x) solos.push(x); else if (x < y) pares.push([x, y]); }
  return { pares, solos, sin };
}

export default {
  id: '3-4-wilson',
  titulo: 'Teorema de Wilson',
  origen: 'El Teorema de Wilson de la Conferencia 3: p > 1 es primo si y solo si p | (p − 1)! + 1. La conferencia lo enuncia; la prueba con parejas de inversos está añadida.',
  pregunta: '$6! = 720$, y $720 + 1 = 721 = 7 \\cdot 103$. $4! + 1 = 25 = 5 \\cdot 5$. Pero $5! + 1 = 121$ no es múltiplo de 6. ¿Casualidad?',
  puente: 'Otro teorema que separa primos de compuestos mirando restos: el pequeño teorema de Fermat.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'En un reloj primo, los números $1, \\ldots, p - 1$ se emparejan con su inverso. Las parejas se anulan (dan 1) y solo quedan el 1 y el $p - 1$, que son su propio inverso. Por eso $(p - 1)!$ deja resto $p - 1$, o sea $-1$.' },
    { tipo: 'ejemplo', texto: 'Con $p = 7$:', tabla: [['Parejas', '2 · 4 = 8 ≡ 1, 3 · 5 = 15 ≡ 1'], ['Solos', '1 y 6'], ['6!', '1 · (2 · 4) · (3 · 5) · 6 ≡ 6'], ['6! + 1', '721 = 7 · 103']], cierre: 'Con $p = 6$: $5! = 120 \\equiv 0$, y $121$ no es múltiplo de 6.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['3-4-wilson'],
};
