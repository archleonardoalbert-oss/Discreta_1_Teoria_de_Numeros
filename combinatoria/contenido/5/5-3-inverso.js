import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { arco, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { esPrimo, inverso, mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-3-inverso.pelicula.js';

const R = String.raw;
const D = deParada('5-3-inverso');
const C = { x: 330, y: 330, r: 230 };
/** Los saltos de a en a desde 0 hasta llegar a 1 (el inverso) o volver a 0 (no hay inverso). */
export function paseo(a, n) { const out = []; for (let k = 1; k <= n; k++) { const h = mod(k * a, n); out.push(h); if (h === 1 || h === 0) break; } return out; }
const powMod = (b, k, n) => { let r = 1; for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '5-3-inverso',
  titulo: 'El inverso módulo n',
  origen: 'El inverso módulo n de la Conferencia 6: la solución de ax ≡ 1 (n) cuando (a, n) = 1, su unicidad, la división a/b ≡ a·b̄, y el atajo de Fermat ā = aᵖ⁻² para p primo.',
  pregunta: 'En los enteros, «dividir entre 7» no siempre se puede. En el reloj de 31 sí: hay un número que hace el papel de $\\frac{1}{7}$. ¿Cuál?',
  puente: 'Con los inversos se empareja cada hora con su pareja. Eso vuelve a dar el Teorema de Wilson, ahora en forma de congruencia.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'El inverso de $a$ módulo $n$ es cuántos saltos de $a$ horas hacen falta para caer en la hora 1. Existe exactamente cuando $(a, n) = 1$, y es único. Sirve para «dividir» en el reloj.' },
    { tipo: 'ejemplo', texto: 'Módulo 31:', tabla: [['7 · 9 = 63', '= 2 · 31 + 1: 9 es el inverso de 7'], ['21 ÷ 7', '≡ 21 · 9 = 189 ≡ 3'], ['Fermat', '7²⁹ ≡ 9 (mod 31)']], cierre: 'Las tres cuentas dicen lo mismo de formas distintas.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-3-inverso'],
};
