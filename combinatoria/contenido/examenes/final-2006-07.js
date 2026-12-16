// Examen Final de Matemática Discreta, curso 2006-2007: transcrito de las fotos del .zip («Exámen Final 06-07 con
// respuesta»). Las respuestas a mano son la base de las soluciones; sus dos errores (2d y 3) se corrigen y se dicen.
import { visP2, animP5 } from './animaciones/final-2006-07.js';
import { vis3 as vis3e24, anim3 as anim3e24 } from './animaciones/extra-2024.js';

// La pregunta 3 es la del Extraordinario 2024: se reutilizan sus escenas, con m (la mitad del largo) donde allí dice n.
const conM = (esc, id) => ({ ...esc, id, pasos: esc.pasos.map((x) => ({ ...x, texto: x.texto.replaceAll('a_{n', 'a_{m').replaceAll('a_n', 'a_m').replaceAll('2n', '2m').replaceAll('$n - 1$', '$m - 1$') })) });
const vis3 = { ...vis3e24, id: 'f0607-vis3', pasos: vis3e24.pasos.map((x) => ({ ...x, texto: x.texto.replace('$n = 2$', '$n = 4$').replace('$n = 1$', '$n = 2$').replaceAll('2n', 'n').replace('Un tablero', 'Una superficie').replace('fichas de dominó', 'losas') })) };
const anim3 = conM(anim3e24, 'f0607-anim3');

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el original: ${original}">${t}</span>`;

const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
const fact = (x) => (x <= 1 ? 1 : x * fact(x - 1));
/** Las respuestas de la pregunta 2: listas de k enteros entre 0 y n. */
export const listas0607 = (n, k) => ({
  total: (n + 1) ** k,
  repetidas: (n + 1) ** k - fact(n + 1) / fact(n + 1 - k),
  noCrecientes: C(n + k, k),
  decrecientes: C(n + 1, k),
  sumaMenor: C(n + k - 1, k),
});

export default {
  id: 'final-2006-07', titulo: 'Examen Final 2006-07', cabecera: 'Matemática Discreta · Examen Final 2006‑2007',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: `Clasifique los siguientes enunciados en verdadero (V) o falso (F) justificando adecuadamente en cada caso:
<ul><li>Si $p$ es un número primo mayor que 3 entonces 43 divide a $7^p - 6^p - 1$.</li>
<li>Si $a$ y $b$ son números enteros y $p$ es primo entonces: $(a + b)^p \\equiv a^p + b^p \\pmod p$.</li>
<li>Todo grupo finito cuyo orden es un número primo es abeliano.</li></ul>`,
      conceptos: ['3-3-canonica', '4-3-operar', '4-4-fermat'],
      pistas: [
        `La primera es de ${enlace('3-3-canonica', 'la forma 6q ± 1')} de los primos y de ${enlace('4-3-operar', 'potencias en el reloj')}; la segunda, del ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')}. La tercera es de grupos, que no se dieron en el curso.`,
        'Primera: calcula las potencias de 7 y de 6 módulo 43 hasta que vuelvan a 1. ¿Cada cuánto se repiten?',
        'Segunda: Fermat dice $x^p \\equiv x \\pmod p$ para todo entero $x$. Aplícalo tres veces.',
        'Tercera: toma un elemento distinto del neutro y mira las potencias que genera. ¿Cuántos elementos puede tener ese conjunto?',
      ],
      solucion: [
        { texto: '<b>Primera: V.</b> $7^3 = 343 = 8 \\cdot 43 - 1 \\equiv -1$ y $6^3 = 216 = 5 \\cdot 43 + 1 \\equiv 1 \\pmod{43}$, luego $7^6 \\equiv 6^6 \\equiv 1$ y basta conocer $p$ módulo 6.', porque: 'Las potencias se repiten cuando vuelven a 1.' },
        { texto: 'Todo primo $p > 3$ es $6q + 1$ o $6q + 5$. Si $p = 6q + 1$: $7 - 6 - 1 = 0$. Si $p = 6q + 5$: $7^5 - 6^5 - 1 \\equiv 7^{-1} - 6^2 - 1 \\equiv 37 - 36 - 1 = 0 \\pmod{43}$. En los dos casos $43 \\mid 7^p - 6^p - 1$.', porque: '$7 \\cdot 37 = 259 = 6 \\cdot 43 + 1$, así que $7^{-1} \\equiv 37$; y $6^5 = 6^3 \\cdot 6^2 \\equiv 36$.' },
        { texto: '<b>Segunda: V.</b> Por Fermat, $x^p \\equiv x \\pmod p$ para todo entero $x$. Entonces $(a + b)^p \\equiv a + b \\equiv a^p + b^p \\pmod p$.', porque: 'Fermat en la forma $x^p \\equiv x$, que vale también si $p \\mid x$.' },
        { texto: '<b>Tercera: V (fuera del curso).</b> Si $|G| = p$, toma $g \\ne e$. Sus potencias forman un subgrupo, y por el teorema de Lagrange su tamaño divide a $p$; como no es 1, es $p$. Así $G = \\{e, g, g^2, \\ldots\\}$, y dos potencias de $g$ conmutan: $g^i g^j = g^{i+j} = g^j g^i$.', porque: 'Teorema de Lagrange: el orden de un subgrupo divide al del grupo. No se dio en el curso.' },
      ],
      respuesta: 'Las tres son verdaderas',
      tecnica: 'Para «$m$ divide a una expresión con $p$ primo», calcula el periodo de cada base módulo $m$ y separa $p$ según su resto: aquí $p \\equiv \\pm 1 \\pmod 6$.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: `Usando una función para generar números aleatorios se desea obtener una lista de $k$ números enteros entre 0 y $n$, con $0 < k \\le n$. ¿Cuántas listas es posible formar?
<ol type="a"><li>¿Cuántas de ellas tienen al menos dos números iguales?</li><li>¿Cuántas están ordenadas de mayor a menor?</li><li>¿Cuántas están en orden estrictamente decreciente?</li><li>¿Cuántas cumplen que la suma de sus elementos es menor que $n$?</li></ol>`,
      conceptos: ['7-5-variacion', '7-6-combinacion', '8-8-estrellas'],
      visualizar: visP2,
      pistas: [
        `Es un repaso de las cuatro herramientas de contar: ${enlace('7-5-variacion', 'variaciones')}, ${enlace('7-6-combinacion', 'combinaciones')} y ${enlace('8-8-estrellas', 'estrellas y barras')} (Libros VII y VIII). Entre 0 y $n$ hay $n + 1$ valores.`,
        'a) Es más fácil contar las listas sin repeticiones y restar. b) y c) Una lista ordenada queda determinada por los valores que usa: ¿con o sin repetición?',
        'd) Añade una variable de holgura $x_{k+1}$ para convertir «$<$» en «$=$».',
      ],
      solucion: [
        { texto: 'Cada uno de los $k$ lugares toma uno de los $n + 1$ valores: hay $(n + 1)^k$ listas.', porque: 'Principio del producto.' },
        { texto: '<b>a)</b> Sin repeticiones hay $V_{n+1}^{k} = \\frac{(n+1)!}{(n+1-k)!}$. Con al menos dos iguales: $(n + 1)^k - \\frac{(n+1)!}{(n+1-k)!}$.', porque: 'Complemento.' },
        { texto: '<b>b)</b> Una lista $x_1 \\ge \\cdots \\ge x_k$ queda determinada por cuántas veces aparece cada valor: es una multiselección de $k$ entre $n + 1$ valores. Hay $\\binom{n + k}{k}$.', porque: 'Estrellas y barras: $k$ estrellas y $n$ barras.' },
        { texto: '<b>c)</b> Si es estrictamente decreciente, los $k$ valores son distintos y su orden está fijado: basta elegirlos. Hay $\\binom{n + 1}{k}$.', porque: 'Combinaciones sin repetición.' },
        { texto: `<b>d)</b> $x_1 + \\cdots + x_k < n$ equivale a $x_1 + \\cdots + x_k + x_{k+1} = n - 1$ con $x_{k+1} \\ge 0$; además ningún $x_i$ puede pasar de $n$. Hay $\\binom{n + k - 1}{k}$. (La respuesta a mano termina en $\\binom{n + k + 1}{k + 1}$, que no es correcto: con $n = 2$ y $k = 1$ daría 6 listas, y solo hay 2, la $(0)$ y la $(1)$.)`, porque: 'Estrellas y barras: $n - 1$ estrellas y $k$ barras. (La suma $\\sum_{c=0}^{n-1} \\binom{c + k - 1}{k - 1}$ de la respuesta a mano da lo mismo por el palo de hockey.)' },
      ],
      respuesta: '$(n+1)^k$ · a) $(n+1)^k - \\frac{(n+1)!}{(n+1-k)!}$ · b) $\\binom{n+k}{k}$ · c) $\\binom{n+1}{k}$ · d) $\\binom{n+k-1}{k}$',
      tecnica: 'Listas ordenadas = conjuntos (sin repetición) o multiconjuntos (con repetición): el orden ya no aporta nada. Y una desigualdad se vuelve igualdad con una variable de holgura.',
    },
    {
      id: 'p3', numero: 3,
      fueraDelCurso: true,
      enunciado: `Encuentre una relación de recurrencia que permita calcular el número de formas en que se puede cubrir de ${corregido('losas', 'loyas')} una superficie de 3 metros de ancho por $n$ metros de largo si todas las ${corregido('losas', 'loyas')} son iguales y cada una tiene un metro de ancho por dos metros de largo.`,
      conceptos: ['7-2-suma', '7-3-producto'],
      visualizar: vis3,
      pistas: [
        `Se monta con el ${enlace('7-2-suma', 'principio de la suma')} y el ${enlace('7-3-producto', 'del producto')}; la respuesta es una recurrencia, que no se dio en el curso. (Es la pregunta 3 del Extraordinario 2024 con otro nombre.)`,
        'Si $n$ es impar, el área $3n$ es impar y no se puede cubrir con losas de área 2. Para $n = 2m$, busca una raya vertical que corte la superficie sin partir ninguna losa.',
        'Lo que hay antes de la primera raya no se puede cortar. ¿Cuántos bloques así hay de largo 2? ¿Y de largo 4?',
      ],
      solucion: [
        { texto: 'Si $n$ es impar no hay ninguna forma (área impar). Para $n = 2m$, sea $a_m$ el número de formas. Una falla es una raya vertical que cruza sin partir losas; antes de la primera falla hay un bloque que no se puede cortar.', porque: 'Cada losa ocupa 2 casillas.' },
        { texto: 'Bloques indivisibles: de largo 2 hay 3; de largo $2k \\ge 4$ hay exactamente 2 (una «escalera» de losas tumbadas y su reflejo).', porque: 'Se comprueba columna a columna: en cuanto una columna queda limpia hay falla.' },
        { texto: 'Por el largo del primer bloque: $a_m = 3a_{m-1} + 2(a_{m-2} + \\cdots + a_0)$, con $a_0 = 1$.', porque: 'Principio de la suma sobre el largo, y del producto: bloque por resto.' },
        { texto: 'Restando la igualdad para $m - 1$: $a_m - a_{m-1} = 3a_{m-1} - a_{m-2}$.', porque: 'Los términos $2a_{m-3}, \\ldots, 2a_0$ se cancelan.' },
        { texto: 'Así $a_m = 4a_{m-1} - a_{m-2}$, con $a_0 = 1$ y $a_1 = 3$: en metros, $f(n) = 4f(n-2) - f(n-4)$ con $f(0) = 1$, $f(1) = 0$, $f(2) = 3$, $f(3) = 0$. Da 11, 41, 153… (La respuesta a mano, $3f(n-2) + 2f(n-4)$, olvida los bloques de largo 6 o más: con $n = 6$ da 39 en vez de 41.)', porque: 'Se despeja.' },
      ],
      animacion: anim3,
      respuesta: '$f(n) = 4f(n-2) - f(n-4)$, con $f(0) = 1$, $f(2) = 3$ y $f$ = 0 en los impares',
      tecnica: 'Para contar embaldosados, parte por la primera «falla»: queda un bloque indivisible y una superficie más pequeña.',
    },
    {
      id: 'p4', numero: 4,
      fueraDelCurso: true,
      enunciado: 'Demuestre que todo subgrupo de un grupo cíclico es cíclico.',
      conceptos: ['1-1-buen-orden', '1-5-division', '2-2-combinaciones'],
      pistas: [
        `Los grupos no se dieron en el curso, pero la prueba es la misma idea que ${enlace('2-2-combinaciones', 'fabricar el mcd')}: el menor elemento positivo de un conjunto cerrado lo genera todo (${enlace('1-1-buen-orden', 'buen orden')} y ${enlace('1-5-division', 'algoritmo de la división')}).`,
        'Si $G = \\langle g \\rangle$, todo elemento del subgrupo $H$ es una potencia $g^s$. ¿Qué exponente elegirías como candidato a generador?',
        'Toma el menor $m > 0$ con $g^m \\in H$ y divide cualquier otro exponente $s$ entre $m$. ¿Qué pasa con el resto?',
      ],
      solucion: [
        { texto: '<b>Las palabras.</b> Un grupo es un conjunto con una operación asociativa, un neutro $e$ e inversos. Es cíclico si es $\\langle g \\rangle = \\{g^s : s \\in \\mathbb{Z}\\}$ para algún $g$. Un subgrupo es un subconjunto que es grupo con la misma operación.', porque: 'Definiciones (fuera del curso).' },
        { texto: 'Sea $H$ un subgrupo de $G = \\langle g \\rangle$. Si $H = \\{e\\}$, es $\\langle e \\rangle$. Si no, contiene algún $g^s$ con $s \\ne 0$, y también su inverso $g^{-s}$: hay exponentes positivos. Sea $m$ el menor con $g^m \\in H$.', porque: 'Buen orden.' },
        { texto: 'Para $g^s \\in H$, divide: $s = qm + r$ con $0 \\le r < m$. Entonces $g^r = g^s (g^m)^{-q} \\in H$, y por la minimalidad de $m$, $r = 0$.', porque: 'Algoritmo de la división; $H$ es cerrado bajo producto e inversos.' },
        { texto: 'Así todo elemento de $H$ es $(g^m)^q$: $H = \\langle g^m \\rangle$ es cíclico.', porque: 'Es la misma idea que muestra que el menor $ax + by > 0$ divide a todos los demás.' },
      ],
      tecnica: 'En un conjunto cerrado bajo sumas y restas de exponentes (o de números), el menor positivo genera a todos: el resto de dividir por él vuelve a estar dentro y es más pequeño.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: `Sean $a_1, a_2, a_3, a_4$ números enteros. Pruebe que 12 divide al producto: $(a_4 - a_3)(a_4 - a_2)(a_4 - a_1)(a_3 - a_2)(a_3 - a_1)(a_2 - a_1)$.
<ol type="a"><li>Demuestra que si $a_1 < a_2 < \\cdots < a_n$ son números enteros, entonces el producto ${corregido('$\\prod_{1 \\le i < j \\le n} (a_j - a_i)$', 'el índice va de 1 ≤ i ≤ j ≤ n, y con i = j el producto sería 0')} es divisible por $k^{n-k}$ para todo $2 \\le k \\le n - 1$.</li></ol>`,
      conceptos: ['9-5-palomar', '4-2-clases'],
      pistas: [
        `Se resuelve con el ${enlace('9-5-palomar', 'principio del palomar')} sobre las ${enlace('4-2-clases', 'clases de restos')} (Libros IX y IV).`,
        '$12 = 3 \\cdot 4$ con 3 y 4 coprimos. Para el 3: cuatro números y tres restos. Para el 4 no basta una diferencia par: hacen falta dos.',
        'Para a): cuenta cuántas parejas $(i, j)$ caen en la misma clase módulo $k$. Una clase con $m$ números aporta $\\binom m2$ parejas. ¿Cuánto vale como mínimo $\\binom m2$ comparado con $m - 1$?',
      ],
      solucion: [
        { texto: 'Cuatro enteros y tres restos módulo 3: dos están en la misma clase y su diferencia es múltiplo de 3. Así $3 \\mid \\Pi$.', porque: 'Palomar.' },
        { texto: 'Módulo 2, los cuatro se reparten $2 + 2$, $3 + 1$ o $4 + 0$: hay al menos 2 parejas con la misma paridad, es decir, dos factores pares. Así $4 \\mid \\Pi$.', porque: '$\\binom22 + \\binom22 = 2$, $\\binom32 = 3$, $\\binom42 = 6$.' },
        { texto: 'Como $(3, 4) = 1$, $12 \\mid \\Pi$.', porque: 'Si dos coprimos dividen a un número, su producto también.' },
        { texto: '<b>a)</b> Reparte los $n$ números en las $k$ clases módulo $k$, con $m_r$ en la clase $r$. Las parejas dentro de una misma clase son $\\sum \\binom{m_r}{2} \\ge \\sum_{m_r \\ge 1} (m_r - 1) \\ge n - k$.', porque: '$\\binom m2 \\ge m - 1$ para $m \\ge 1$, y hay como mucho $k$ clases no vacías.' },
        { texto: 'Cada una de esas parejas da un factor $a_j - a_i$ múltiplo de $k$, y son factores distintos del producto. Así $k^{n-k} \\mid \\prod (a_j - a_i)$. Con $n = 4$, $k = 2$ y $k = 3$ dan $2^2$ y $3$: es el 12 del principio.', porque: 'Un producto con $n - k$ factores múltiplos de $k$ es múltiplo de $k^{n-k}$.' },
      ],
      animacion: animP5,
      tecnica: 'Para que un producto de diferencias sea múltiplo de $k^e$, cuenta parejas en la misma clase de restos: el palomar da el mínimo.',
    },
  ],
};
