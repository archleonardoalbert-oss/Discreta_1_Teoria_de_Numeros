// Prueba Final 2025 (Ordinaria). Enunciados transcritos del PDF original.
import { vis1, anim1, vis2, anim2, vis3, anim3, vis4, anim4, vis5, anim5 } from './animaciones/final-2025.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

/** S(m, k) por inclusión-exclusión: la «expresión computable» de la pregunta 2. */
export function stirlingIE(m, k) {
  let s = 0, f = 1;
  for (let j = 0; j <= k; j++) s += (j % 2 ? -1 : 1) * combinaciones(k, j) * (k - j) ** m;
  for (let i = 2; i <= k; i++) f *= i;
  return Math.round(s / f);
}

/** Cubrimientos de 2 × n con 2 × 1 y 2 × 2, como suma de la pregunta 5 (en números normales, para n pequeño). */
export const embaldosados = (n) => { let t = 0; for (let j = 0; 2 * j <= n; j++) t += combinaciones(n - j, j) * 2 ** j; return t; };

/** La misma suma con enteros grandes, para n = 1000. */
export function sumaEmbaldosados(n) {
  const C = (a, b) => { let r = 1n; for (let i = 0n; i < b; i++) r = (r * (a - i)) / (i + 1n); return r; };
  let t = 0n;
  for (let j = 0n; 2n * j <= BigInt(n); j++) t += C(BigInt(n) - j, j) * 2n ** j;
  return t;
}

export default {
  id: 'final-2025', titulo: 'Prueba Final 2025', cabecera: 'Prueba Final 2025',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: '¿De cuántas maneras puede descomponerse 834 como suma de dos números pares positivos, uno múltiplo de 15 y otro múltiplo de 21?',
      conceptos: ['2-6-diofanticas', '2-7-mcm'],
      visualizar: vis1,
      pistas: [
        `Es un problema de divisibilidad que termina en una ecuación con soluciones enteras: ${enlace('2-6-diofanticas', 'ecuaciones diofánticas')} (Libro II), con una pizca de ${enlace('2-7-mcm', 'mínimo común múltiplo')}.`,
        'Un número par y múltiplo de 15 es múltiplo de $[2, 15] = 30$. Plantea $30a + 42b = 834$: la ecuación tiene solución si y solo si $(30, 42) \\mid 834$, y entonces sus soluciones forman una familia con un paso fijo.',
        'Antes de buscar soluciones, simplifica la ecuación dividiendo entre $(30, 42)$.',
        'Con una solución particular de $5a + 7b = 139$, escribe la general y cuenta cuántas tienen $a \\ge 1$ y $b \\ge 1$.',
      ],
      solucion: [
        { texto: 'Par y múltiplo de 15 equivale a múltiplo de $[2, 15] = 30$; par y múltiplo de 21, a múltiplo de 42. Hay que contar las soluciones de $30a + 42b = 834$ con $a, b \\ge 1$ enteros.', porque: 'Todo múltiplo común de dos números es múltiplo de su mcm (Libro II).' },
        { texto: '$(30, 42) = 6$ y $6 \\mid 834$: la ecuación tiene soluciones. Dividiendo entre 6: $5a + 7b = 139$.', porque: 'Teorema de las diofánticas: $ax + by = c$ tiene solución si y solo si $(a, b) \\mid c$.' },
        { texto: 'Una solución particular: $5a \\equiv 139 \\equiv 6 \\pmod 7$, y como $\\bar 5 = 3$ módulo 7, $a \\equiv 18 \\equiv 4$. Con $a = 4$: $b = \\frac{139 - 20}{7} = 17$.', porque: 'También vale tantear; la congruencia solo lo hace directo.' },
        { texto: 'Solución general: $a = 4 + 7t$, $b = 17 - 5t$, con $t \\in \\mathbb{Z}$.', porque: 'Solución general de la diofántica, con $(5, 7) = 1$.' },
        { texto: '$a \\ge 1 \\iff t \\ge 0$ y $b \\ge 1 \\iff t \\le 3$. Son $t = 0, 1, 2, 3$: $120 + 714$, $330 + 504$, $540 + 294$ y $750 + 84$.', porque: '$4 + 7t \\ge 1$ da $t \\ge -\\frac{3}{7}$; $17 - 5t \\ge 1$ da $t \\le \\frac{16}{5}$.' },
      ],
      animacion: anim1,
      respuesta: '4 maneras',
      tecnica: 'Cuando un problema pide «números que son múltiplos de» y una suma fija, es una diofántica disfrazada: simplifica por el mcd, busca una solución y recorta la solución general con las condiciones.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Brinde una expresión computable para calcular de cuántas maneras podemos escribir $n$ como producto de $k$ enteros de la forma $n = n_1 \\times \\cdots \\times n_k$, cumpliendo que $1 < n_1 < \\cdots < n_k$. El número $n$ es un entero positivo producto de $m$ primos diferentes (ningún cuadrado de un primo lo divide).',
      conceptos: ['3-2-fundamental', '8-10-particiones', '9-2-una-vez'],
      visualizar: vis2,
      pistas: [
        `Mezcla dos libros: el ${enlace('3-2-fundamental', 'Teorema Fundamental de la Aritmética')} (Libro III) y la combinatoria de ${enlace('8-10-particiones', 'particiones de un conjunto')} (Libro VIII).`,
        'Por el Teorema Fundamental, cada factor $n_i$ es un producto de algunos de los $m$ primos de $n$. ¿Qué conjunto de primos «le toca» a cada factor?',
        'Mira cómo son esos conjuntos entre sí: ¿puede un primo estar en dos? ¿Puede un conjunto quedar vacío?',
        'El orden $n_1 < \\cdots < n_k$ hace que los factores no tengan «nombre»: solo importa qué primos van juntos.',
      ],
      solucion: [
        { texto: 'Sea $n = p_1 p_2 \\cdots p_m$ con los $p_i$ primos distintos. Por el Teorema Fundamental, cada $n_i$ es el producto de un conjunto $B_i$ de esos primos.', porque: 'Los primos de $n_i$ dividen a $n$, así que son de los $p_j$; y $n_i$ no tiene cuadrados porque $n$ no los tiene.' },
        { texto: 'Cada primo está en exactamente un $B_i$ (si estuviera en dos, $p^2 \\mid n$), y ningún $B_i$ es vacío porque $n_i > 1$. Así $\\{B_1, \\ldots, B_k\\}$ es una partición de $\\{p_1, \\ldots, p_m\\}$ en $k$ bloques.', porque: 'Definición de partición (Conferencia 8).' },
        { texto: 'Al revés, una partición en $k$ bloques da $k$ productos distintos (bloques distintos, factorizaciones distintas) y, ordenados de menor a mayor, una sola escritura $n_1 < \\cdots < n_k$. Es una biyección.', porque: 'Unicidad de la factorización.' },
        { texto: 'Por tanto la respuesta es $S(m, k)$, que se calcula con inclusión-exclusión: $S(m, k) = \\frac{1}{k!}\\sum_{j=0}^{k} (-1)^j \\binom{k}{j}(k - j)^m$. También con $S(m, k) = S(m-1, k-1) + k\\,S(m-1, k)$.', porque: 'Clase práctica 9, ejercicio 1: repartos de $m$ objetos distintos en $k$ cajas sin vacías, divididos entre $k!$.' },
      ],
      animacion: anim2,
      respuesta: '$S(m, k) = \\dfrac{1}{k!}\\displaystyle\\sum_{j=0}^{k} (-1)^j \\binom{k}{j}(k - j)^m$',
      tecnica: 'Si un número no tiene cuadrados, sus divisores son conjuntos de primos: preguntas sobre divisores se vuelven preguntas sobre subconjuntos y particiones.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Encuentre todos los $n$ pares tales que $n \\ge 2$ y <span class="corregido" title="En el PDF: 2^k ∗ n − 1">$2^k \\cdot n - 1$</span> es primo para todo $k \\in \\{2, \\ldots, n\\}$.',
      conceptos: ['4-4-fermat', '4-1-congruencia'],
      visualizar: vis3,
      pistas: [
        `Aritmética modular: ${enlace('4-1-congruencia', 'congruencias')} y el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} (Libro IV). Para probar que algo es compuesto, busca un primo que lo divida.`,
        'Prueba los $n$ pequeños a mano. Para el resto, intenta encontrar un primo $p$ y un $k$ concreto con $p \\mid 2^k n - 1$.',
        'Fíjate en $n - 1$: como $n$ es par, $n - 1$ es impar. ¿Qué vale $n$ módulo un primo $p$ que divida a $n - 1$?',
        'Si $n \\equiv 1 \\pmod p$, entonces $2^k n - 1 \\equiv 2^k - 1$. ¿Qué $k$ hace que $2^k \\equiv 1$? Fermat lo da, y además cabe en el rango.',
      ],
      solucion: [
        { texto: 'Con $n = 2$ solo está $k = 2$: $2^2 \\cdot 2 - 1 = 7$, primo. Así que $n = 2$ cumple.', porque: 'Comprobación directa.' },
        { texto: 'Sea $n \\ge 4$ par. Entonces $n - 1 \\ge 3$ es impar y tiene un divisor primo $p$, impar, con $p \\le n - 1$.', porque: 'Todo entero mayor que 1 tiene un divisor primo (Conferencia 1); es impar porque divide a un impar.' },
        { texto: 'Como $p \\mid n - 1$, $n \\equiv 1 \\pmod p$.', porque: 'Definición de congruencia.' },
        { texto: 'Tomamos $k = p - 1$. Como $3 \\le p \\le n - 1$, se tiene $2 \\le k \\le n - 2$: está en el rango. Y como $p$ es impar, $p \\nmid 2$, y por Fermat $2^{p-1} \\equiv 1 \\pmod p$.', porque: 'Pequeño Teorema de Fermat.' },
        { texto: 'Entonces $2^k n - 1 \\equiv 1 \\cdot 1 - 1 = 0 \\pmod p$, y $2^k n - 1 \\ge 4n - 1 > p$: es compuesto. Ningún $n \\ge 4$ cumple; la respuesta es solo $n = 2$.', porque: 'Un número mayor que $p$ con el divisor $p$ no es primo.' },
      ],
      animacion: anim3,
      respuesta: 'Solo $n = 2$',
      tecnica: 'Para que una expresión deje de ser prima basta un primo que la divida: elige el módulo de forma que las piezas valgan 1 (aquí, $n \\equiv 1$ y Fermat para $2^{p-1}$).',
    },
    {
      id: 'p4', numero: 4,
      enunciado: 'En una reunión hay 201 personas de 5 nacionalidades diferentes. Se sabe que en cada grupo de 6 personas, hay al menos dos que tienen la misma edad. Demuestre que siempre hay al menos 5 personas del mismo país, la misma edad y el mismo sexo.',
      conceptos: ['9-5-palomar'],
      visualizar: vis4,
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX), en su forma general con $\\lceil \\frac{m}{n} \\rceil$.`,
        'Las palomas son las 201 personas. Las casillas tienen que ser «iguales en país, edad y sexo». ¿Cuántas casillas hay?',
        'Para contar las casillas te falta saber cuántas edades distintas puede haber. Usa el dato de los grupos de 6.',
        'Si hubiera 6 edades distintas, ¿qué grupo de 6 contradiría el dato?',
      ],
      solucion: [
        { texto: 'Hay como mucho 5 edades distintas: si hubiera 6, una persona de cada una formaría un grupo de 6 sin dos de la misma edad, contra el dato.', porque: 'Reducción al absurdo.' },
        { texto: 'Casillas: (país, edad, sexo). Como mucho $5 \\cdot 5 \\cdot 2 = 50$.', porque: 'Principio del producto; se toman dos sexos, como en el enunciado original.' },
        { texto: 'Hay 201 personas, las palomas, y $201 = 4 \\cdot 50 + 1$.', porque: 'Con 4 por casilla solo caben 200.' },
        { texto: 'Por el palomar, alguna casilla tiene al menos $\\lceil \\frac{201}{50} \\rceil = 5$ personas: mismo país, misma edad y mismo sexo.', porque: 'Principio del palomar, forma general (Conferencia 9).' },
      ],
      animacion: anim4,
      tecnica: 'En el palomar, a veces hay que acotar primero cuántas casillas hay; el dato raro del enunciado suele servir justo para eso.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: '¿De cuántas formas se puede cubrir una superficie de $2 \\times 1000$ utilizando azulejos de tamaño $2 \\times 1$ y $2 \\times 2$?',
      conceptos: ['8-9-composiciones', '7-6-combinacion', '7-3-producto'],
      visualizar: vis5,
      pistas: [
        `Se puede resolver solo con conteo: ${enlace('8-9-composiciones', 'composiciones')} y ${enlace('7-6-combinacion', 'combinaciones')}, con el ${enlace('7-3-producto', 'principio del producto')}.`,
        'Divide en casos según cómo se cubre la columna de la izquierda. Hay pocos casos, y uno obliga a otra pieza.',
        'Con eso, un cubrimiento es una fila de bloques de ancho 1 o de ancho 2 que suman 1000. ¿Cuántos tipos hay de cada ancho?',
        'Cuenta por separado los cubrimientos que tienen exactamente $j$ bloques de ancho 2.',
      ],
      solucion: [
        { texto: 'La columna de la izquierda la cubre un $2 \\times 1$ de pie (V), o un $2 \\times 1$ tumbado arriba, y entonces la casilla de abajo solo admite otro tumbado (H), o un cuadrado $2 \\times 2$ (C).', porque: 'Abajo a la izquierda no cabe un azulejo de pie (arriba está ocupado) ni un cuadrado (se solaparía).' },
        { texto: 'Repitiendo con lo que queda, todo cubrimiento es una sucesión de bloques V (ancho 1), H o C (ancho 2) cuyos anchos suman 1000, y cada sucesión da un cubrimiento.', porque: 'Es una biyección entre cubrimientos y composiciones de 1000 en partes 1 y 2, con dos colores para las partes 2.' },
        { texto: 'Con $j$ bloques de ancho 2 hay $1000 - 2j$ de ancho 1, en total $1000 - j$ bloques. Las posiciones de los anchos se eligen de $\\binom{1000-j}{j}$ formas.', porque: 'Combinaciones: elegir $j$ posiciones de $1000 - j$.' },
        { texto: 'Cada bloque de ancho 2 es H o C: $2^j$ formas. Con $j$ anchos hay $\\binom{1000-j}{j}\\,2^j$ cubrimientos.', porque: 'Principio del producto.' },
        { texto: 'En total, $\\sum_{j=0}^{500} \\binom{1000-j}{j}\\,2^j$. (Comprobación con $2 \\times 4$: $1 + 6 + 4 = 11$.) Esa suma vale $\\frac{2^{1001} + 1}{3}$.', porque: 'Principio de la suma sobre $j$. La forma cerrada sale de la recurrencia $a_n = a_{n-1} + 2a_{n-2}$, que no es del curso: se da solo como comprobación.' },
      ],
      animacion: anim5,
      respuesta: '$\\displaystyle\\sum_{j=0}^{500} \\binom{1000-j}{j}\\, 2^j = \\frac{2^{1001} + 1}{3}$',
      tecnica: 'Para cubrir tiras, mira el borde: los casos del primer bloque convierten el cubrimiento en una palabra de bloques, y las palabras se cuentan con combinaciones.',
    },
    {
      id: 'p6', numero: 6, opcional: true,
      enunciado: '<b>Opcional*</b> Resuelva el ejercicio 3 sin la restricción de que $n$ sea par. <span class="aclara-hoja">(Solo aparece en una de las copias del examen.)</span>',
      conceptos: ['4-4-fermat', '4-1-congruencia', '4-3-operar'],
      pistas: [
        `Parte de la solución de la pregunta 3 (${enlace('4-4-fermat', 'Fermat')} con un primo que divida a $n - 1$) y mira qué casos deja sin cubrir.`,
        'El argumento de la pregunta 3 solo necesitaba un primo impar que dividiera a $n - 1$. ¿Para qué $n$ impares no existe?',
        'Quedan los $n = 2^m + 1$. Prueba con los módulos 3 y 5: ¿qué resto deja $n$, y qué $k$ hace $2^k n \\equiv 1$?',
      ],
      solucion: [
        { texto: '$n = 2$ cumple (7) y $n = 3$ también: $2^2 \\cdot 3 - 1 = 11$ y $2^3 \\cdot 3 - 1 = 23$ son primos.', porque: 'Comprobación directa.' },
        { texto: 'Si $n \\ge 4$ y $n - 1$ tiene un divisor primo impar $p$, el argumento de la pregunta 3 sirve igual: $n \\equiv 1 \\pmod p$, $k = p - 1$ está entre 2 y $n - 2$, y $p \\mid 2^k n - 1$. Esto cubre los pares y los impares con $n - 1$ no potencia de 2.', porque: 'No usaba la paridad de $n$, solo el primo $p$.' },
        { texto: 'Quedan los $n = 2^m + 1$ con $m \\ge 2$. Si $m$ es par, $2^m \\equiv 1$ y $n \\equiv 2 \\pmod 3$: con $k = 3$, $8n - 1 \\equiv 16 - 1 \\equiv 0 \\pmod 3$, compuesto.', porque: '$2^2 \\equiv 1 \\pmod 3$.' },
        { texto: 'Si $m$ es impar ($n \\ge 9$), $2^m \\equiv 2$ o $3 \\pmod 5$, así que $n \\equiv 3$ o $4$. Con $k = 5$ ($32 \\cdot 3 = 96 \\equiv 1$) o $k = 2$ ($4 \\cdot 4 = 16 \\equiv 1$), $5 \\mid 2^k n - 1$: compuesto.', porque: 'Las potencias impares de 2 módulo 5 son 2 y 3.' },
        { texto: 'Por tanto, sin exigir paridad, los únicos son $n = 2$ y $n = 3$.', porque: 'Se han cubierto todos los $n \\ge 4$.' },
      ],
      respuesta: '$n = 2$ y $n = 3$',
      tecnica: 'Cuando un argumento deja casos fuera, mira qué forma tienen ($2^m + 1$) y ataca cada uno con un primo pequeño distinto.',
    },
  ],
};
