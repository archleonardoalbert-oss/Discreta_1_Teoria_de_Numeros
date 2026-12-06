// Primer Trabajo de Control Parcial, curso 2025 (15 de enero de 2025). Las soluciones parten de las que trae el
// propio documento, ordenadas y acortadas.
import { animTC1p1, visTC1p3, animTC1p3 } from './animaciones/tc-2025.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** (n! + 1, (n+1)!) para n > 1: n + 1 si es primo, 1 si no. */
export const mcdFactorial = (n) => (esPrimo(n + 1) ? n + 1 : 1);

export default {
  id: 'tc1-2025', titulo: 'Trabajo de control 1', cabecera: 'Primer Trabajo de Control Parcial · Matemática Discreta 1 · 15 de enero de 2025',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: `Demuestre que ${corregido('ningún', 'nungún')} triángulo rectángulo (de lados enteros) tiene una hipotenusa ${corregido('tal', 'sutal')} que el cuadrado de su longitud sea 10083.`,
      conceptos: ['4-2-clases', '1-5-division'],
      pistas: [
        `Se resuelve con ${enlace('4-2-clases', 'clases de restos')} (Libro IV) y el ${enlace('1-5-division', 'algoritmo de la división')}.`,
        'Por Pitágoras, hay que ver que 10083 no es suma de dos cuadrados.',
        '¿Qué restos deja un cuadrado al dividirlo entre 4?',
      ],
      solucion: [
        { texto: 'Por el Teorema de Pitágoras, $h^2 = a^2 + b^2$: basta ver que no hay enteros con $a^2 + b^2 = 10083$.', porque: 'Los catetos son enteros.' },
        { texto: 'Todo entero es $4q$, $4q + 1$, $4q + 2$ o $4q + 3$, y su cuadrado deja resto 0, 1, 0 o 1 entre 4.', porque: 'Algoritmo de la división; por ejemplo $(4q + 3)^2 = 4(4q^2 + 6q + 2) + 1$.' },
        { texto: 'Una suma de dos cuadrados deja resto 0, 1 o 2 entre 4.', porque: '$0 + 0$, $0 + 1$ o $1 + 1$.' },
        { texto: '$10083 = 4 \\cdot 2520 + 3$ deja resto 3: no es suma de dos cuadrados.', porque: 'Comparación de restos.' },
      ],
      animacion: animTC1p1,
      tecnica: 'Para descartar sumas de cuadrados, mira los restos entre 4 (o entre 8): los cuadrados dejan muy pocos.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Determine el $\\text{mcd}(n! + 1, (n + 1)!)$ con $n \\in \\mathbb{Z}$, $n > 1$.',
      conceptos: ['2-1-mcd', '3-4-wilson', '3-1-lema-euclides'],
      pistas: [
        `Junta el ${enlace('2-1-mcd', 'máximo común divisor')} (Libro II) con el ${enlace('3-4-wilson', 'Teorema de Wilson')} (Libro III).`,
        'Un divisor común $d$ divide a $n! + 1$; ¿puede tener factores en común con $n!$?',
        'Como $(n+1)! = (n + 1) \\cdot n!$ y $(d, n!) = 1$, $d$ divide a $n + 1$. Separa: $n + 1$ primo o compuesto.',
      ],
      solucion: [
        { texto: 'Sea $d$ el mcd. Como $d \\mid n! + 1$, $(d, n!) = 1$; y como $d \\mid (n+1)! = (n+1) \\cdot n!$, por Euclides $d \\mid n + 1$.', porque: 'Un divisor común de $d$ y $n!$ dividiría a 1.' },
        { texto: 'Si $n + 1$ es primo, por Wilson $n! \\equiv -1 \\pmod{n+1}$: $n + 1$ divide a $n! + 1$ y a $(n + 1)!$, así que $d = n + 1$.', porque: 'Teorema de Wilson.' },
        { texto: 'Si $n + 1$ es compuesto, todo primo $p \\mid n + 1$ cumple $p \\le n$, luego $p \\mid n!$ y $p \\nmid n! + 1$. Así $d$ no tiene factores primos: $d = 1$.', porque: 'Los divisores primos de un compuesto son menores que él.' },
      ],
      respuesta: '$n + 1$ si $n + 1$ es primo; $1$ si es compuesto',
      tecnica: 'Si $d$ divide a $N + 1$, es coprimo con $N$: eso permite «quitar» $N$ de cualquier producto que $d$ divida.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Encuentre todos los $n$ tales que para cualquier múltiplo de $n$, cualquier permutación de sus dígitos es también múltiplo de $n$.',
      conceptos: ['4-1-congruencia', '1-4-divisibilidad', '1-5-division'],
      visualizar: visTC1p3,
      pistas: [
        `Se trabaja con ${enlace('4-1-congruencia', 'congruencias')} y criterios de ${enlace('1-4-divisibilidad', 'divisibilidad')}: ¿qué $n$ conoces cuyo criterio no depende del orden de las cifras?`,
        'Para descartar los demás, basta un múltiplo y una permutación que fallen. Prueba a intercambiar dos cifras.',
        'Si intercambias dos cifras vecinas $x$ e $y$ al final de un número, ¿cuánto cambia el número?',
        '¿Hay siempre un múltiplo de $n$ que contenga las cifras 1 y 0? Piensa en múltiplos que empiecen por «10».',
      ],
      solucion: [
        { texto: '$n = 1, 3, 9$ cumplen: $3 \\mid x$ (y $9 \\mid x$) si y solo si divide a la suma de las cifras, que no cambia al permutarlas.', porque: 'Criterios del 3 y del 9: $10 \\equiv 1$.' },
        { texto: 'Sea $n$ cualquiera. Con $10^k \\ge n$, en $[10 \\cdot 10^k, 11 \\cdot 10^k)$ hay un múltiplo de $n$ (el intervalo tiene $10^k$ números): empieza por las cifras 1 y 0.', porque: 'En $n$ enteros consecutivos hay un múltiplo de $n$.' },
        { texto: 'Permutando, se llevan ese 1 y ese 0 al final, en los dos órdenes. Si $m$ es el número que forman las demás cifras, salen $100m + 10$ y $100m + 1$. Si $n$ cumpliera la propiedad, los dos serían múltiplos de $n$, y también su diferencia, 9.', porque: 'La diferencia de dos múltiplos de $n$ es múltiplo de $n$.' },
        { texto: 'Así $n \\mid 9$: los únicos son $n = 1$, $3$ y $9$.', porque: 'Divisores de 9.' },
      ],
      animacion: animTC1p3,
      respuesta: '$n \\in \\{1, 3, 9\\}$',
      tecnica: 'Para descartar casos en una propiedad «para todo múltiplo», fabrica un múltiplo a medida: empezar por unas cifras dadas siempre es posible.',
    },
  ],
};
