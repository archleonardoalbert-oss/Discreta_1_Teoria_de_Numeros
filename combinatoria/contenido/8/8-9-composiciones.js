import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-9-composiciones.pelicula.js';

const R = String.raw;

/** La composición que dan los cortes `mascara` (bit i = cortar tras la luz i). */
export function composicion(n, mascara) {
  const out = []; let actual = 1;
  for (let i = 0; i < n - 1; i++) { if ((mascara >> i) & 1) { out.push(actual); actual = 1; } else actual++; }
  out.push(actual);
  return out;
}
export const todas = (n) => Array.from({ length: 2 ** (n - 1) }, (_, m) => composicion(n, m));
const tupla = (c) => `(${c.join(', ')})`;

/** Dibuja la composición como luces en fila, con un corte rosa entre partes. */
function dibujar(P, x, y, c, { d = 22, alfa = 1, cortes = 1, r = 6 } = {}) {
  const n = c.reduce((a, b) => a + b, 0), hueco = d * 0.6 * cortes, ancho = (n - 1) * d + (c.length - 1) * hueco;
  let px = x - ancho / 2;
  c.forEach((parte, g) => {
    for (let j = 0; j < parte; j++) { P.push(luz(px, y, { r, color: ORO, alfa, brillo: 10 })); if (j < parte - 1) px += d; }
    if (g < c.length - 1) { const cx = px + (d + hueco) / 2; P.push(linea([cx, y - r * 2.2], [cx, y + r * 2.2], { color: ROSA, ancho: 2, alfa: alfa * cortes, brillo: 6 })); px += d + hueco; }
  });
}

export default {
  id: '8-9-composiciones',
  titulo: 'Composiciones',
  origen: 'Definición de composición y composición débil de la Conferencia 8, y el teorema de las 2ⁿ⁻¹ composiciones, con sus dos ideas de demostración.',
  pregunta: '¿De cuántas formas se puede escribir 4 como suma ordenada de enteros positivos? $4$, $3 + 1$, $1 + 3$, $2 + 2$, $2 + 1 + 1$… ¿Cuántas hay en total?',
  puente: 'En una composición importa el orden de las partes. ¿Y si se reparte un conjunto en grupos sin nombre y sin orden? La última parada define los números de Stirling y de Bell.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una composición es una forma de partir $n$ en trozos ordenados. Pon $n$ luces en fila y corta en algunos de los $n - 1$ huecos: los trozos son las partes. Cada hueco se corta o no, así que hay $2^{n-1}$.' },
    { tipo: 'ejemplo', texto: 'Las composiciones de 4:', tabla: [['1 parte', '(4)'], ['2 partes', '(3,1) (1,3) (2,2)'], ['3 partes', '(2,1,1) (1,2,1) (1,1,2)'], ['4 partes', '(1,1,1,1)'], ['Total', '1 + 3 + 3 + 1 = 8 = 2³']], cierre: 'Con $k$ partes hay $\\binom{3}{k-1}$: la fila 3 del triángulo de Pascal.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'Estos dos últimos problemas también son conocidos como composición y composición débil de $n$. Formalmente: una secuencia $(a_1, a_2, \\ldots, a_k)$ de enteros tales que $a_i \\ge 0$ y $\\sum_{i=1}^{k} a_i = n$ es llamada una <b>composición débil</b> de $n$; además, si $a_i > 0$ entonces es llamada una <b>composición</b> de $n$.', lee: 'Con $k$ fijo: hay $\\binom{n+k-1}{k-1}$ composiciones débiles y $\\binom{n-1}{k-1}$ composiciones (la parada anterior).' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de composiciones de $n$ es $2^{n-1}$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Composiciones: $2^{n-1}$', plan: 'Notemos que se puede tomar la suma de las composiciones de $n$ para todas las $k$. Pero una demostración menos algebraica consiste en una inducción, haciendo ver que existe una forma de construir las composiciones de $n$ a partir de las de $n - 1$. La conferencia solo da las dos ideas; aquí están completas.', pasos: [
      { texto: '<b>Idea 1.</b> Con $k$ partes hay $\\binom{n-1}{k-1}$ composiciones, y $k$ va de 1 a $n$.', porque: 'Teorema de los repartos sin categorías vacías: $n$ objetos iguales en $k$ categorías.' },
      { texto: 'Sumando: $\\sum_{k=1}^{n} \\binom{n-1}{k-1} = \\sum_{j=0}^{n-1} \\binom{n-1}{j} = 2^{n-1}$.', porque: 'Binomio de Newton con $a = b = 1$, o los subconjuntos de un conjunto de $n - 1$ elementos contados por tamaño.' },
      { texto: '<b>Idea 2.</b> Para $n = 1$ solo está $(1)$, y $2^0 = 1$.', porque: 'Caso base.' },
      { texto: 'De cada composición $(a_1, \\ldots, a_k)$ de $n - 1$ salen dos de $n$: $(a_1, \\ldots, a_k + 1)$ y $(a_1, \\ldots, a_k, 1)$.', porque: 'Las dos suman $n$ y tienen partes positivas.' },
      { texto: 'Toda composición de $n$ sale exactamente una vez: si termina en 1, de quitar esa parte; si termina en $a > 1$, de restarle 1.', porque: 'Las dos operaciones se deshacen, y producen composiciones que terminan distinto, así que nunca coinciden.' },
      { texto: 'Por tanto hay el doble que para $n - 1$: $2 \\cdot 2^{n-2} = 2^{n-1}$.', porque: 'Hipótesis de inducción.' },
    ] },
    { tipo: 'nota', titulo: 'La tercera forma, la más corta', texto: 'Los cortes: $n$ luces, $n - 1$ huecos, cada hueco se corta o no. Composiciones y subconjuntos de huecos están en biyección, y hay $2^{n-1}$ subconjuntos.<span class="anadido">Esta demostración no está en la conferencia; es la de los pasos 2 y 3 de la escena.</span>' },
  ],
  tecnicas: [
    { titulo: 'Cortar una fila', texto: 'Muchas estructuras «ordenadas en trozos» (composiciones, palabras divididas en bloques, días partidos en turnos) se cuentan eligiendo dónde cortar.' },
    { titulo: 'Inducción constructiva', texto: 'Para probar que algo se duplica, describe cómo cada objeto de tamaño $n - 1$ produce dos de tamaño $n$, y comprueba que así sale cada objeto exactamente una vez.' },
  ],
  retos: RETOS['8-9-composiciones'],
};
