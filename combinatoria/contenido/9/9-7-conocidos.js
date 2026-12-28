import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './9-7-conocidos.pelicula.js';

const R = String.raw;
const L = 'ABCDEFGH';
const CX = 550, CY = 195, RAD = 130;
const persona = (n, i) => [CX + RAD * Math.sin((2 * Math.PI * i) / n), CY - RAD * Math.cos((2 * Math.PI * i) / n)];

/** Un grupo de ejemplo: cada uno conoce a sus vecinos y algunos más. */
export function grupoInicial(n) {
  const out = [];
  for (let i = 0; i < n; i++) { out.push([i, (i + 1) % n]); if (i % 3 === 0 && i + 2 < n) out.push([i, i + 2]); }
  return out.map(([a, b]) => [Math.min(a, b), Math.max(a, b)]).filter(([a, b], k, arr) => a !== b && arr.findIndex(([c, d]) => c === a && d === b) === k);
}
export const aristasDe = (e, n) => (e.estado?.aristas ?? grupoInicial(n)).filter(([a, b]) => a < n && b < n);
export const grados = (n, A) => Array.from({ length: n }, (_, i) => A.filter(([a, b]) => a === i || b === i).length);

export default {
  id: '9-7-conocidos',
  titulo: 'El mismo número de conocidos',
  origen: 'Ejemplo 2 del principio del palomar en la Conferencia 9: en todo grupo de n personas hay dos con el mismo número de conocidos dentro del grupo.',
  pregunta: 'En una fiesta de 6 personas, cada uno cuenta a cuántos de los otros conoce. ¿Seguro que dos dan el mismo número? Parece que podrían ser 0, 1, 2, 3, 4 y 5, todos distintos…',
  puente: 'Último ejemplo: con 6 personas, siempre hay 3 que se conocen todas entre sí, o 3 que no se conocen entre sí. Se demuestra usando el palomar dos veces.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Los números de conocidos van de $0$ a $n - 1$: son $n$ valores para $n$ personas, y en principio podrían ser todos distintos. Pero el 0 y el $n - 1$ se excluyen: quien conoce a todos impide que haya alguien que no conozca a nadie. Quedan $n - 1$ valores posibles para $n$ personas.' },
    { tipo: 'ejemplo', texto: 'Con 6 personas, para que los números fueran todos distintos tendrían que ser 0, 1, 2, 3, 4 y 5.', tabla: [['El que tiene 5', 'conoce a los otros 5'], ['El que tiene 0', 'no conoce a nadie'], ['Pero', 'el de 5 lo conoce a él: contradicción']], cierre: 'Así que nunca son todos distintos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 2', tex: 'Si tenemos $n$ personas en una habitación, entonces al menos dos de ellas tienen el mismo número de conocidos dentro del grupo. (Se asume que nadie se conoce a sí mismo y que si A conoce a B entonces B conoce a A).' },
    { tipo: 'demo', titulo: 'El mismo número de conocidos', plan: 'Palomas: las $n$ personas. Casillas: los números de conocidos posibles.<span class="anadido">La conferencia enuncia el ejemplo sin demostración; esta es la prueba clásica.</span>', pasos: [
      { texto: 'Cada persona conoce a entre $0$ y $n - 1$ de las demás.', porque: 'Hay $n - 1$ personas además de ella, y no se conoce a sí misma.' },
      { texto: 'No puede haber a la vez alguien con $0$ conocidos y alguien con $n - 1$.', porque: 'El de $n - 1$ conoce a todos los demás, incluido el de 0; y como conocerse es mutuo, el de 0 conocería a alguien.' },
      { texto: 'Por tanto los números de conocidos toman valores en $\\{0, \\ldots, n - 2\\}$ o en $\\{1, \\ldots, n - 1\\}$: como mucho $n - 1$ valores.', porque: 'Falta al menos uno de los dos extremos.' },
      { texto: '$n$ personas y como mucho $n - 1$ valores: dos personas tienen el mismo número de conocidos.', porque: 'Principio del palomar.' },
    ] },
    { tipo: 'nota', titulo: 'En lenguaje de grafos', texto: 'Si cada persona es un punto y cada par que se conoce una línea, el número de conocidos es el <b>grado</b> del punto. El ejemplo dice: en todo grafo simple con al menos dos vértices hay dos vértices del mismo grado.' },
  ],
  tecnicas: [
    { titulo: 'Casillas incompatibles', texto: 'Si dos casillas no pueden estar ocupadas a la vez, cuentan como una sola. Es el truco para pasar de $n$ casillas a $n - 1$.' },
    { titulo: 'Mira los extremos', texto: 'En argumentos de palomar, los valores extremos (el mínimo y el máximo posibles) suelen ser los que se excluyen mutuamente.' },
  ],
  retos: RETOS['9-7-conocidos'],
};
