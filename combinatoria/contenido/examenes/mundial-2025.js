// Mundial 2025. Enunciados transcritos del PDF original; las erratas se corrigen y quedan marcadas.
import { vis1, anim1, vis2, anim2, vis3, anim3, vis4, anim4, vis5, anim5, etiquetasES } from './animaciones/mundial-2025.js';

export { etiquetasES };

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** Cadenas binarias de largo n cuyos bloques maximales miden todos un número impar: b_n = b_{n−1} + b_{n−2}. */
export function cadenasImpares(n) {
  const b = [0, 2, 2];
  for (let i = 3; i <= n; i++) b.push(b[i - 1] + b[i - 2]);
  return b[n];
}

export default {
  id: 'mundial-2025', titulo: 'Mundial 2025', cabecera: 'Mundial 2025 · Matemática Discreta',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: `Sea $a$ un entero positivo. ${corregido('Demuestre', 'DEmuestre')} que si $2^a - 1$ es primo, entonces $n = 2^{a-1}(2^a - 1)$ es perfecto. Un número es perfecto si es igual a la suma de todos sus divisores diferentes de él mismo, Ej: $6 = 3 + 2 + 1$.`,
      conceptos: ['3-2-fundamental', '1-4-divisibilidad'],
      visualizar: vis1,
      pistas: [
        `Hace falta saber escribir todos los divisores de un número: el ${enlace('3-2-fundamental', 'Teorema Fundamental')} (Libro III) y la ${enlace('1-4-divisibilidad', 'divisibilidad')} (Libro I).`,
        'Si $n = 2^{a-1} q$ con $q$ primo impar, por el Teorema Fundamental cada divisor es $2^i q^j$ con $0 \\le i \\le a - 1$ y $j \\in \\{0, 1\\}$.',
        'Coloca los divisores en dos filas: los que no tienen $q$ y los que sí. ¿Qué relación hay entre las dos filas?',
        'La primera fila es una suma geométrica. Suma todos los divisores y luego quita $n$.',
      ],
      solucion: [
        { texto: 'Sea $q = 2^a - 1$, primo (por eso $a \\ge 2$ y $q$ es impar). Por el Teorema Fundamental, los divisores de $n = 2^{a-1} q$ son $2^i$ y $2^i q$ con $0 \\le i \\le a - 1$.', porque: 'Un divisor de $n$ solo puede llevar los primos de $n$, con exponentes que no pasen los de $n$.' },
        { texto: 'Los de la primera fila suman $1 + 2 + \\cdots + 2^{a-1} = 2^a - 1 = q$.', porque: 'Suma geométrica de razón 2.' },
        { texto: 'Los de la segunda son los de la primera multiplicados por $q$: suman $q \\cdot q = q^2$.', porque: 'Se saca $q$ como factor común.' },
        { texto: 'Todos los divisores suman $q + q^2 = q(q + 1) = q \\cdot 2^a = 2n$. Sin contar a $n$, suman $2n - n = n$: $n$ es perfecto.', porque: '$q + 1 = 2^a$ y $q \\cdot 2^a = 2 \\cdot 2^{a-1} q$.' },
      ],
      animacion: anim1,
      tecnica: 'Con la factorización en la mano, los divisores se ordenan en una tabla (una fila por potencia de un primo) y su suma se calcula fila a fila.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Encuentre todos los primos $p$, tales que la suma de todos los divisores positivos de $p^4$ es igual al cuadrado de un entero.',
      conceptos: ['3-2-fundamental', '1-6-primos'],
      visualizar: vis2,
      pistas: [
        `Los divisores de $p^4$ salen del ${enlace('3-2-fundamental', 'Teorema Fundamental')}; lo demás es álgebra con enteros: atrapar un número entre dos cuadrados consecutivos.`,
        'La suma es $S = 1 + p + p^2 + p^3 + p^4$. Busca un polinomio cuyo cuadrado se parezca mucho a $S$. Multiplicar por 4 ayuda a que no salgan fracciones.',
        '$(2p^2 + p)^2 = 4p^4 + 4p^3 + p^2$ se parece a $4S$. ¿Es mayor o menor? ¿Y $(2p^2 + p + 2)^2$?',
        'Si $(2m)^2$ está estrictamente entre dos cuadrados de enteros que se llevan 2, ¿cuánto vale $2m$?',
      ],
      solucion: [
        { texto: 'Los divisores de $p^4$ son $1, p, p^2, p^3, p^4$. Sea $S = 1 + p + p^2 + p^3 + p^4 = m^2$ con $m > 0$. Entonces $(2m)^2 = 4p^4 + 4p^3 + 4p^2 + 4p + 4$.', porque: 'Teorema Fundamental: los divisores de $p^4$ son las potencias $p^i$ con $i \\le 4$.' },
        { texto: '$(2m)^2 - (2p^2 + p)^2 = 3p^2 + 4p + 4 > 0$ y $(2p^2 + p + 2)^2 - (2m)^2 = 5p^2 > 0$.', porque: 'Desarrollando: $(2p^2 + p)^2 = 4p^4 + 4p^3 + p^2$ y $(2p^2 + p + 2)^2 = 4p^4 + 4p^3 + 9p^2 + 4p + 4$.' },
        { texto: 'Así $2p^2 + p < 2m < 2p^2 + p + 2$, y el único entero en medio es $2m = 2p^2 + p + 1$.', porque: 'Entre números positivos, comparar los cuadrados es comparar los números.' },
        { texto: 'Elevando: $4p^4 + 4p^3 + 5p^2 + 2p + 1 = 4p^4 + 4p^3 + 4p^2 + 4p + 4$, o sea $p^2 - 2p - 3 = (p - 3)(p + 1) = 0$. Como $p > 0$, $p = 3$, y en efecto $1 + 3 + 9 + 27 + 81 = 121 = 11^2$.', porque: 'Se igualan los dos desarrollos y se simplifica.' },
      ],
      animacion: anim2,
      respuesta: 'Solo $p = 3$',
      tecnica: 'Para decidir cuándo un polinomio es un cuadrado perfecto, se encierra entre los cuadrados de dos polinomios cercanos: solo quedan unos pocos casos por mirar.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Demuestre utilizando razonamiento combinatorio que: $$4^n 6^n \\mid (4n)!$$',
      conceptos: ['8-7-repeticion', '7-4-permutacion', '7-1-emparejar'],
      visualizar: vis3,
      pistas: [
        `Es una prueba por conteo: ${enlace('7-4-permutacion', 'permutaciones')} y ${enlace('8-7-repeticion', 'permutaciones con repetición')}, donde una división «cuenta» algo y por eso es entera.`,
        'Mira $4^n 6^n$ como una potencia de un factorial. Así la división $\\frac{(4n)!}{4^n 6^n}$ te puede sonar.',
        '$\\frac{(4n)!}{(4!)^n}$ es un coeficiente multinomial. ¿Qué reparto de $4n$ objetos cuenta?',
        'Piensa en $4n$ personas puestas en fila: ¿cuántas filas distintas dan el mismo reparto en equipos de 4?',
      ],
      solucion: [
        { texto: '$4^n 6^n = 24^n = (4!)^n$. Problema: ¿de cuántas formas se reparten $4n$ personas en $n$ equipos con nombre, de 4 personas cada uno?', porque: '$4 \\cdot 6 = 24 = 4!$.' },
        { texto: 'Se ponen en fila, de $(4n)!$ formas, y las 4 primeras van al equipo 1, las 4 siguientes al equipo 2, y así. Todo reparto sale de alguna fila.', porque: 'Permutaciones de $4n$ personas.' },
        { texto: 'Dos filas dan el mismo reparto si y solo si se diferencian solo en el orden dentro de cada tramo de 4. Cada reparto sale de exactamente $(4!)^n$ filas.', porque: 'Principio del producto: $4!$ órdenes en cada uno de los $n$ tramos.' },
        { texto: 'El número de repartos es $\\frac{(4n)!}{(4!)^n}$. Como cuenta algo, es un entero: $4^n 6^n = (4!)^n$ divide a $(4n)!$.', porque: 'Si cada reparto sale de $(4!)^n$ filas, las filas son $(4!)^n$ veces los repartos.' },
      ],
      animacion: anim3,
      tecnica: 'Para probar que $b \\mid a$ con conteo, busca un conjunto de $a$ objetos agrupados en bloques de $b$: el número de bloques es $\\frac{a}{b}$ y, como cuenta algo, es entero.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: `Demuestre que toda lista de enteros de tamaño ${corregido('$n \\cdot t \\cdot r + 1$', 'n ∗ t ∗ r + 1')}, tiene una subsecuencia creciente de tamaño mayor que $n$, o una subsecuencia decreciente de tamaño mayor que $t$, o una subsecuencia de ${corregido('números', 'numeros')} iguales de tamaño mayor que $r$.`,
      conceptos: ['9-5-palomar'],
      visualizar: vis4,
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX). Generaliza el teorema de Erdős–Szekeres de la clase práctica 9.`,
        'Asigna a cada número de la lista una etiqueta con tres números. Las palomas son las $ntr + 1$ posiciones; las casillas, las etiquetas posibles.',
        'La etiqueta de $a_j$: lo que mide la creciente más larga que <em>empieza</em> en $a_j$, y lo mismo con la decreciente y la de iguales.',
        'Toma dos posiciones $j < k$. Según $a_j$ sea menor, mayor o igual que $a_k$, ¿qué coordenada de la etiqueta de $a_j$ es mayor que la de $a_k$?',
      ],
      solucion: [
        { texto: 'A cada $a_j$ se le asigna $(i_j, d_j, e_j)$: lo que miden la subsecuencia creciente, la decreciente y la de iguales más largas que empiezan en $a_j$.', porque: 'Toda posición tiene etiqueta: al menos vale $(1, 1, 1)$.' },
        { texto: 'Si $j < k$ y $a_j < a_k$, poner $a_j$ delante de la creciente más larga de $a_k$ da una creciente desde $a_j$: $i_j \\ge i_k + 1$.', porque: 'Definición de $i_k$.' },
        { texto: 'Igual, si $a_j > a_k$ entonces $d_j > d_k$, y si $a_j = a_k$ entonces $e_j > e_k$. En todo caso, dos posiciones distintas tienen etiquetas distintas.', porque: 'Dos enteros siempre cumplen una de $<$, $>$ o $=$.' },
        { texto: 'Si las etiquetas cumplieran todas $i \\le n$, $d \\le t$, $e \\le r$, solo habría $ntr$ etiquetas posibles para $ntr + 1$ posiciones: dos coincidirían. Por tanto alguna etiqueta tiene $i > n$, $d > t$ o $e > r$.', porque: 'Principio del palomar.' },
      ],
      animacion: anim4,
      tecnica: 'En problemas de subsecuencias, etiqueta cada posición con «lo más largo que empieza aquí». Si las etiquetas nunca se repiten, el palomar acota cuántas posiciones caben.',
    },
    {
      id: 'p5', numero: 5,
      fueraDelCurso: true,
      enunciado: 'Halle una fórmula recurrente para calcular las cadenas binarias que cumplan que los bloques maximales de 1s o 0s sean de tamaño impar.',
      conceptos: ['8-9-composiciones', '7-3-producto'],
      visualizar: vis5,
      pistas: [
        `Las recurrencias no se dieron en el curso, pero esta sale de las ${enlace('8-9-composiciones', 'composiciones')} (Libro VIII) y del ${enlace('7-3-producto', 'principio del producto')}.`,
        'Una cadena queda determinada por su primer símbolo y por los largos de sus bloques, que alternan 0 y 1. ¿Qué es la lista de largos?',
        'Cuenta $c_n$, las composiciones de $n$ en partes impares. La respuesta es $2c_n$.',
        'Para la recurrencia de $c_n$, mira la última parte: ¿es 1, o es 3 o más?',
      ],
      solucion: [
        { texto: 'Una cadena buena equivale a su primer símbolo (2 opciones) y a los largos de sus bloques, que son una composición de $n$ en partes impares. Si hay $c_n$ composiciones, $b_n = 2c_n$.', porque: 'Los bloques alternan símbolo, así que el primero los decide todos. Principio del producto.' },
        { texto: 'Composiciones de $n$ en impares con la última parte igual a 1: quitándola quedan las de $n - 1$. Hay $c_{n-1}$.', porque: 'Quitar o poner un 1 al final es una biyección.' },
        { texto: 'Con la última parte $\\ge 3$: restándole 2 sigue siendo impar y quedan las composiciones de $n - 2$. Hay $c_{n-2}$. Así $c_n = c_{n-1} + c_{n-2}$.', porque: 'Restar o sumar 2 a la última parte es una biyección; principio de la suma.' },
        { texto: '$b_n = b_{n-1} + b_{n-2}$ para $n \\ge 3$, con $b_1 = 2$ (0 y 1) y $b_2 = 2$ (01 y 10): 2, 2, 4, 6, 10, 16, 26, 42, …', porque: 'Se multiplica por 2 la recurrencia de $c_n$.' },
      ],
      animacion: anim5,
      respuesta: '$b_n = b_{n-1} + b_{n-2}$, con $b_1 = b_2 = 2$',
      tecnica: 'Una cadena binaria es su primer símbolo más la composición de los largos de sus bloques: las condiciones sobre los bloques se vuelven condiciones sobre las partes.',
    },
  ],
};
