import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { linea, orbe, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './9-8-seis.pelicula.js';

const R = String.raw;
const L = 'ABCDEF';
const CX = 430, CY = 315, RAD = 210;
const pos = (n, i) => [CX + RAD * Math.sin((2 * Math.PI * i) / n), CY - RAD * Math.cos((2 * Math.PI * i) / n)];
export const pares = (n) => { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; };
const idx = (n, a, b) => pares(n).findIndex(([i, j]) => i === Math.min(a, b) && j === Math.max(a, b));
/** 1 = se conocen (cian), 0 = no se conocen (rosa). */
const EJEMPLO6 = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1];
const PENTAGONO = pares(5).map(([i, j]) => ((j - i) % 5 === 1 || (j - i) % 5 === 4 ? 1 : 0));
export const coloresDe = (e, n) => { const c = n === 6 ? e.estado?.c6 : e.estado?.c5; return Array.isArray(c) && c.length === pares(n).length ? c : n === 6 ? EJEMPLO6 : pares(5).map(() => 1); };
/** El primer triángulo de un solo color, o null. */
export function triangulo(n, c) {
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) {
    const x = c[idx(n, a, b)], y = c[idx(n, a, d)], z = c[idx(n, b, d)];
    if (x === y && y === z) return { v: [a, b, d], color: x };
  }
  return null;
}
const distSeg = ([x, y], [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
const COL = (v) => (v ? CIAN : ROSA);

export default {
  id: '9-8-seis',
  titulo: 'Seis personas',
  origen: 'Ejemplo 3 del principio del palomar en la Conferencia 9: en todo grupo de 6 personas hay 3 que se conocen entre sí o 3 que no se conocen entre sí.',
  pregunta: 'En cualquier grupo de 6 personas, ¿siempre hay 3 que se conocen todas entre sí, o 3 que no se conocen ninguna con ninguna? ¿Y con 5 personas?',
  puente: 'Has terminado el Libro IX y la combinatoria de las conferencias. La Clase práctica 9 mezcla inclusión-exclusión y palomar.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Elige a una persona, A. De sus 5 relaciones, al menos 3 son iguales (palomar con 2 colores). Mira a esas 3 personas entre sí: o hay una relación igual a las de A, y se forma un triángulo con A, o las tres son de la otra clase, y ellas mismas forman el triángulo.' },
    { tipo: 'ejemplo', texto: 'Si A conoce a B, C y D:', tabla: [['Si B y C se conocen', 'A, B, C se conocen entre sí'], ['Si C y D se conocen', 'A, C, D se conocen entre sí'], ['Si B y D se conocen', 'A, B, D se conocen entre sí'], ['Si ninguno de esos pares se conoce', 'B, C, D no se conocen entre sí']], cierre: 'En los cuatro casos aparece un trío. Si A no conociera a 3 de ellos, el argumento es el mismo cambiando los papeles.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 3', tex: 'Sea la relación de conocerse una relación mutua; entonces en un grupo de 6 personas hay al menos 3 personas que se conocen entre ellos o al menos 3 que no se conocen entre ellos.' },
    { tipo: 'demo', titulo: 'Seis personas', plan: 'El palomar dos veces: primero en las relaciones de una persona, luego en los pares de sus tres compañeros.<span class="anadido">La conferencia enuncia el ejemplo sin demostración; esta es la prueba clásica.</span>', pasos: [
      { texto: 'Elige a una persona A. Tiene relación con las otras 5, y cada relación es «se conocen» o «no se conocen».', porque: 'La relación es mutua: cada par tiene un solo tipo.' },
      { texto: 'Hay al menos 3 relaciones del mismo tipo; digamos que A conoce a B, C y D (el otro caso es igual intercambiando los tipos).', porque: 'Palomar: 5 relaciones en 2 tipos dan al menos $\\lceil 5/2 \\rceil = 3$ del mismo tipo.' },
      { texto: 'Si dos de B, C, D se conocen, esos dos y A se conocen entre sí.', porque: 'A conoce a los dos.' },
      { texto: 'Si ningún par de B, C, D se conoce, entonces B, C, D son tres personas que no se conocen entre sí.', porque: 'Son los únicos dos casos.' },
    ] },
    { tipo: 'nota', titulo: 'El número de Ramsey', texto: 'Con 5 personas el resultado es falso: el pentágono de la escena es un contraejemplo. Así que 6 es el menor número que funciona. Se escribe $R(3, 3) = 6$, y es el primer caso de la teoría de Ramsey: en cualquier estructura suficientemente grande aparece orden.' },
  ],
  tecnicas: [
    { titulo: 'Palomar en cascada', texto: 'Usa el palomar para encontrar un grupo grande con una propiedad común, y luego razona dentro de ese grupo.' },
    { titulo: 'Busca el contraejemplo del caso anterior', texto: 'Para ver que un número es el menor posible, construye un ejemplo con uno menos que no cumpla la propiedad.' },
  ],
  retos: RETOS['9-8-seis'],
};
