import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-2-ecuacion.pelicula.js';

const R = String.raw;
const D = deParada('5-2-ecuacion');
export const soluciones = (a, b, n) => [...Array(n).keys()].filter((x) => mod(a * x - b, n) === 0);

export default {
  id: '5-2-ecuacion',
  titulo: 'La ecuación ax ≡ b (mod n)',
  origen: 'Las ecuaciones lineales congruenciales de la Conferencia 5: son solubles si y solo si (a, n) | b, y entonces tienen exactamente d = (a, n) soluciones; con los ejemplos 3x ≡ 9 (7) y 18x ≡ 30 (42).',
  pregunta: '¿Qué número multiplicado por 4 deja resto 2 al dividir entre 6? ¿Y resto 3? ¿Cuántos hay de cada uno?',
  puente: 'Una ecuación tiene solución única cuando $(a, n) = 1$. ¿Y un sistema de varias ecuaciones con módulos distintos? El Teorema Chino del Resto.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Multiplicar por $a$ en el reloj de $n$ solo alcanza los múltiplos de $d = (a, n)$, y a cada uno le llegan exactamente $d$ horas. Por eso $ax \\equiv b$ tiene solución solo si $d \\mid b$, y entonces tiene $d$ soluciones.' },
    { tipo: 'ejemplo', texto: '$4x \\equiv b \\pmod 6$, con $d = 2$:', tabla: [['x = 0, 1, 2, 3, 4, 5', '4x ≡ 0, 4, 2, 0, 4, 2'], ['b = 2', 'x ≡ 2 y x ≡ 5'], ['b = 3', 'ninguna: 2 ∤ 3']], cierre: 'Las dos soluciones están separadas por $\\frac{6}{2} = 3$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-2-ecuacion'],
};
