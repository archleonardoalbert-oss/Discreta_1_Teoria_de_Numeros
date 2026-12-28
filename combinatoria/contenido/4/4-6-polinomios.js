import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './4-6-polinomios.pelicula.js';

const R = String.raw;
const D = deParada('4-6-polinomios');
export const POLIS = [
  { tex: 'x^2 + 1', texto: 'x² + 1', f: (x) => x * x + 1 },
  { tex: 'x^2 - 2', texto: 'x² − 2', f: (x) => x * x - 2 },
  { tex: 'x^3 - x', texto: 'x³ − x', f: (x) => x ** 3 - x },
  { tex: 'x^2 + x + 1', texto: 'x² + x + 1', f: (x) => x * x + x + 1 },
  { tex: '2x + 3', texto: '2x + 3', f: (x) => 2 * x + 3 },
];
export const raices = (i, n) => [...Array(n).keys()].filter((x) => mod(POLIS[i].f(x), n) === 0);

export default {
  id: '4-6-polinomios',
  titulo: 'Polinomios en el reloj',
  origen: 'La congruencia polinomial de la Conferencia 4: si a ≡ b (n) entonces f(a) ≡ f(b) (n), qué es una solución de f(x) ≡ 0 (n) y que toda la clase de una solución es solución.',
  pregunta: '¿Para qué enteros $x$ es $x^2 + 1$ múltiplo de 5? Hay infinitos candidatos… ¿hace falta probarlos todos?',
  puente: 'Para terminar el libro, el resultado estrella: el pequeño teorema de Fermat.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un polinomio con coeficientes enteros solo suma y multiplica, y eso respeta las clases. Por eso $f(x) \\bmod n$ se repite cada $n$, y para resolver $f(x) \\equiv 0 \\pmod n$ basta probar $x = 0, 1, \\ldots, n - 1$.' },
    { tipo: 'ejemplo', texto: '$x^2 + 1 \\equiv 0 \\pmod 5$:', tabla: [['x = 0, 1, 2, 3, 4', 'f(x) = 1, 2, 5, 10, 17'], ['mod 5', '1, 2, 0, 0, 2'], ['Soluciones', 'x ≡ 2 y x ≡ 3 (mod 5)']], cierre: 'Así que $x = 7, 8, 12, 13, \\ldots$ también son soluciones.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-6-polinomios'],
};
