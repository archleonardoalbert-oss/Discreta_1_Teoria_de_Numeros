import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { arco, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './4-3-operar.pelicula.js';

const R = String.raw;
const D = deParada('4-3-operar');
const C = { x: 330, y: 320, r: 230 };
const powMod = (b, k, n) => { let r = 1; b = mod(b, n); for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '4-3-operar',
  titulo: 'Operar en el reloj',
  origen: 'Las propiedades 1 a 10 de la Conferencia 4: la congruencia se conserva al sumar, restar, multiplicar y elevar a potencias, y al pasar a un divisor del módulo.',
  pregunta: '¿Qué resto deja $7^{100}$ al dividir entre 6? Calcular $7^{100}$ es imposible a mano. Pero 7 y 1 caen en la misma hora del reloj de 6…',
  puente: 'Sumar y multiplicar funcionan. ¿Y dividir? Ahí hay una sorpresa: no siempre se puede cancelar.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'En el reloj, solo importa la hora en que cae cada número. Si dos números están en la misma hora, al sumarles o multiplicarlos por lo mismo siguen en la misma hora. Por eso se puede cambiar cualquier número por otro de su clase antes de operar.' },
    { tipo: 'ejemplo', texto: 'Módulo 6:', tabla: [['4 y 16', 'misma hora (16 = 4 + 2 · 6)'], ['4 + 5 = 9 y 16 + 5 = 21', 'las dos en la hora 3'], ['4 · 5 = 20 y 16 · 5 = 80', 'las dos en la hora 2'], ['7¹⁰⁰', '≡ 1¹⁰⁰ = 1']], cierre: 'Y si $c \\mid n$, la congruencia también vale módulo $c$ (propiedad 10).' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-3-operar'],
};
