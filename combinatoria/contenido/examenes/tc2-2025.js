// Segundo Trabajo de Control, curso 2025. Las soluciones parten de las que trae el propio documento.
import { visTC2p1, animTC2p1, animTC2p2, animTC2p3 } from './animaciones/tc-2025.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

/** Pares ordenados (a, b) con mcm(a, b) = n: ∏(2eᵢ + 1). */
export function paresMcm(n) {
  let t = 1;
  for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) t *= 2 * e + 1; }
  if (n > 1) t *= 3;
  return t;
}

export default {
  id: 'tc2-2025', titulo: 'Trabajo de control 2', cabecera: 'Segundo Trabajo de Control · Matemática Discreta',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sea $n$ tal que se conoce su descomposición en primos, $n = p_1^{e_1} \\cdot p_2^{e_2} \\cdots p_k^{e_k}$. Calcule la cantidad de pares de números enteros positivos $(a, b)$ tales que $\\text{mcm}(a, b) = n$.',
      conceptos: ['3-3-canonica', '2-7-mcm', '7-3-producto'],
      visualizar: visTC2p1,
      pistas: [
        `Usa la ${enlace('3-3-canonica', 'forma canónica')} (Libro III), el ${enlace('2-7-mcm', 'mínimo común múltiplo')} y el ${enlace('7-3-producto', 'principio del producto')}.`,
        'Escribe $a$ y $b$ con los mismos primos que $n$. ¿Cómo se calcula el mcm a partir de los exponentes?',
        'El mcm toma el máximo de los exponentes. Para un solo primo con exponente $e$, ¿cuántas parejas de exponentes tienen máximo $e$?',
      ],
      solucion: [
        { texto: '$a$ y $b$ dividen a $n$: $a = \\prod p_i^{a_i}$, $b = \\prod p_i^{b_i}$, con $0 \\le a_i, b_i \\le e_i$.', porque: 'Forma canónica de los divisores de $n$.' },
        { texto: '$\\text{mcm}(a, b) = \\prod p_i^{\\max(a_i, b_i)}$, así que $\\text{mcm}(a, b) = n$ si y solo si $\\max(a_i, b_i) = e_i$ para cada $i$.', porque: 'Unicidad de la factorización.' },
        { texto: 'Para un primo: $a_i = e_i$ con $b_i$ libre ($e_i + 1$ opciones), o $b_i = e_i$ con $a_i$ libre (otras $e_i + 1$); el par $(e_i, e_i)$ se contó dos veces: $2e_i + 1$.', porque: 'Principio de inclusión-exclusión para dos conjuntos.' },
        { texto: 'Los primos son independientes: hay $\\prod_{i=1}^{k} (2e_i + 1)$ pares.', porque: 'Principio del producto.' },
      ],
      animacion: animTC2p1,
      respuesta: '$\\displaystyle\\prod_{i=1}^{k} (2e_i + 1)$',
      tecnica: 'Con mcd y mcm, trabaja primo a primo: los exponentes se tratan por separado y las cuentas se multiplican.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Demuestre utilizando razonamientos combinatorios que $2^n \\cdot 3^n$ divide a $(3n)!$ para $n \\ge 1$.',
      conceptos: ['8-7-repeticion', '7-1-emparejar'],
      pistas: [
        `Las ${enlace('8-7-repeticion', 'permutaciones con repetición')} (Libro VIII) dan divisiones que siempre son enteras.`,
        '$2^n \\cdot 3^n$ es una potencia de un factorial pequeño. ¿Cuál?',
        'Cuenta las palabras de $3n$ letras que usan exactamente 3 copias de cada una de $n$ letras distintas.',
      ],
      solucion: [
        { texto: '$2^n \\cdot 3^n = 6^n = (3!)^n$.', porque: '$2 \\cdot 3 = 6 = 3!$.' },
        { texto: 'Las palabras de $3n$ letras con 3 copias de cada una de $n$ letras distintas son $\\frac{(3n)!}{3! \\cdot 3! \\cdots 3!} = \\frac{(3n)!}{(3!)^n}$.', porque: 'Permutaciones con repetición.' },
        { texto: 'Es un número de palabras, luego entero: $(3!)^n = 2^n 3^n$ divide a $(3n)!$.', porque: 'Un número de formas es entero.' },
      ],
      animacion: animTC2p2,
      tecnica: 'Cuando hay que probar que un producto de factoriales divide a otro factorial, busca qué palabras con letras repetidas cuenta el cociente.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Sean $A, B$ enteros positivos. Dada una lista con $A \\cdot B + 1$ enteros distintos, demuestre que se puede extraer una sublista (no necesariamente consecutiva) que cumple que: es creciente con más de $A$ elementos o es decreciente con más de $B$ elementos.',
      conceptos: ['9-5-palomar'],
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX): el teorema de Erdős–Szekeres de la clase práctica 9.`,
        'Pon a cada posición una etiqueta con dos números relacionados con sublistas que terminan en ella.',
        'Etiqueta $(a_i, b_i)$: la creciente y la decreciente más largas que terminan en la posición $i$. ¿Pueden dos posiciones tener la misma etiqueta?',
      ],
      solucion: [
        { texto: 'A cada posición $i$ se le asigna $(a_i, b_i)$: lo que miden la sublista creciente y la decreciente más largas que terminan en $i$.', porque: 'Toda posición tiene etiqueta, al menos $(1, 1)$.' },
        { texto: 'Si $i < j$: si $L_i < L_j$, la creciente que termina en $i$ se alarga con $L_j$ y $a_j > a_i$; si $L_i > L_j$, $b_j > b_i$. Las etiquetas son distintas.', porque: 'Los números son distintos: o $L_i < L_j$ o $L_i > L_j$.' },
        { texto: 'Si todas cumplieran $a_i \\le A$ y $b_i \\le B$, habría $A \\cdot B$ etiquetas para $A \\cdot B + 1$ posiciones: dos coincidirían. Por tanto alguna tiene $a_i > A$ o $b_i > B$.', porque: 'Principio del palomar.' },
      ],
      animacion: animTC2p3,
      tecnica: 'En problemas de subsecuencias monótonas, etiqueta cada posición con lo más largo que termina en ella; las etiquetas distintas llaman al palomar.',
    },
  ],
};
