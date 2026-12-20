import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './1-6-primos.pelicula.js';

const R = String.raw;
const D = deParada('1-6-primos');
/** Los lados a ≤ b de todos los rectángulos posibles con n puntos (a > 1). */
export const rectangulos = (n) => { const out = []; for (let a = 2; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; };
const menorDivisor = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };

/** n puntos: en fila (t = 0) o en un rectángulo filas × columnas (t = 1). */
function puntos(P, n, filas, cols, t, { cx = 550, cy = 300, col = VIOLETA, alfa = 1 } = {}) {
  const dFila = Math.min(30, 980 / n), d = Math.min(40, 440 / Math.max(filas, cols));
  for (let i = 0; i < n; i++) {
    const [x0, y0] = [cx + (i - (n - 1) / 2) * dFila, cy], f = Math.floor(i / cols), c = i % cols;
    const [x1, y1] = [cx + (c - (cols - 1) / 2) * d, cy + (f - (filas - 1) / 2) * d];
    P.push(luz(mix(x0, x1, t), mix(y0, y1, t), { r: Math.min(8, d * 0.25), color: col, alfa, brillo: 8 }));
  }
}

export default {
  id: '1-6-primos',
  titulo: 'Primos: los que no forman rectángulo',
  origen: 'La definición de número primo y compuesto de la Conferencia 1, su caracterización n = a·b, y el lema de que todo entero mayor que 1 tiene un divisor primo.',
  pregunta: 'Con 12 piedras puedes hacer un rectángulo de 3 × 4, o de 2 × 6. Con 7 piedras solo puedes hacer una fila. ¿Qué tienen de especial los números como el 7?',
  puente: '¿Cuántos primos hay? La conferencia termina con una de las demostraciones más famosas de la historia: son infinitos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Un número compuesto se puede partir en dos factores más pequeños, como un rectángulo de piedras con los dos lados mayores que 1. Un primo no: solo se deja escribir como $1 \\times p$. Y el factor más pequeño de cualquier número es siempre primo.' },
    { tipo: 'ejemplo', texto: 'Algunos números:', tabla: [['12', '2 × 6, 3 × 4: compuesto'], ['13', 'solo 1 × 13: primo'], ['25', '5 × 5: compuesto'], ['1', 'ni primo ni compuesto: la definición pide n > 1']], cierre: 'El menor divisor de 12 mayor que 1 es 2; el de 25, 5. Los dos son primos.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['1-6-primos'],
};
