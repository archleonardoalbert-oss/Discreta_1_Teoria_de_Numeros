// TC-2 de Matemática Discreta 1, curso 2025-26. Las soluciones parten de las respuestas resueltas a mano.
import { animTC2p1, visTC2p2, animTC2p2, visTC2p3, animTC2p3 } from './animaciones/tc-2025-26.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

/** Suma de las sumas alternantes de todos los subconjuntos de {1, …, n}. */
export const sumaAlternante = (n) => n * 2 ** (n - 1);

/** Subconjuntos de {1, …, n} con a lo sumo un elemento en cada tres consecutivos: Σ C(n − 2(k − 1), k). */
export function sinDosEnTres(n) {
  const C = (a, b) => { if (b < 0 || b > a) return 0; let r = 1; for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1); return Math.round(r); };
  let t = 1;
  for (let k = 1; n - 2 * (k - 1) >= k; k++) t += C(n - 2 * (k - 1), k);
  return t;
}

export default {
  id: 'tc2-2025-26', titulo: 'Trabajo de control 2', cabecera: 'Matemática Discreta 1 · TC-2 · Curso 2025-26',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sea $A$ un conjunto con $n$ elementos. Sea $B$ un conjunto de subconjuntos de $A$ tal que $|B| > 2^{n-1}$. Demuestre que en $B$ hay dos elementos (subconjuntos de $A$) tales que son disjuntos.',
      conceptos: ['9-5-palomar', '8-3-simetria'],
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX).`,
        '¿Cuántas casillas hacen falta? $2^{n-1}$ es la mitad de los subconjuntos.',
        'Empareja cada subconjunto con otro de forma que dos de la misma pareja sean disjuntos.',
      ],
      solucion: [
        { texto: 'Cada $C \\subseteq A$ se empareja con su complemento $C^c$. Las parejas $\\{C, C^c\\}$ son disjuntas, $C \\ne C^c$ y $(C^c)^c = C$.', porque: 'Un conjunto y su complemento no tienen elementos comunes.' },
        { texto: 'Los $2^n$ subconjuntos de $A$ forman $\\frac{2^n}{2} = 2^{n-1}$ parejas: son las casillas.', porque: 'Cada subconjunto está en exactamente una pareja.' },
        { texto: '$|B| > 2^{n-1}$: por el palomar, dos elementos de $B$ están en la misma pareja; son $C$ y $C^c$, disjuntos.', porque: 'Principio del palomar.' },
      ],
      animacion: animTC2p1,
      tecnica: 'Para el palomar con subconjuntos, emparejar cada conjunto con su complemento parte la familia en mitades con la propiedad buscada.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Sea $N_n = \\{1, 2, \\ldots, n\\}$. Para cualquier subconjunto $S$ de $N_n$ se define $f(S)$ como la suma alternante al ordenar el conjunto de mayor a menor. Por ejemplo para $f(\\{1, 2, 3, 6, 9\\}) = 9 - 6 + 3 - 2 + 1 = 5$. Encuentre una fórmula cerrada para calcular $\\sum_{S \\subseteq N_n} f(S)$.',
      conceptos: ['7-1-emparejar', '8-3-simetria'],
      visualizar: visTC2p2,
      pistas: [
        `Se resuelve ${enlace('7-1-emparejar', 'emparejando')} (Libro VII) subconjuntos de forma que cada pareja sume algo fijo.`,
        'Calcula a mano $n = 1, 2, 3$. ¿Qué patrón ves?',
        '¿Qué le pasa a $f(C)$ si a un conjunto sin $n$ le añades $n$?',
      ],
      solucion: [
        { texto: 'Se emparejan los subconjuntos que no tienen $n$ con los que sí: $C \\leftrightarrow C \\cup \\{n\\}$. Es una biyección, y hay $2^{n-1}$ parejas.', porque: 'Quitar o poner $n$ es una operación que se deshace.' },
        { texto: 'Al añadir $n$, este va primero (es el mayor) con signo $+$, y todos los demás cambian de signo: $f(C \\cup \\{n\\}) = n - f(C)$.', porque: 'Cada elemento baja una posición en el orden.' },
        { texto: 'Cada pareja suma $f(C) + n - f(C) = n$: el total es $n \\cdot 2^{n-1}$.', porque: 'Principio de la suma sobre las parejas.' },
      ],
      animacion: animTC2p2,
      respuesta: '$\\displaystyle\\sum_{S \\subseteq N_n} f(S) = n \\cdot 2^{n-1}$',
      tecnica: 'Si sumar sobre todos los subconjuntos parece imposible, empareja $C$ con $C \\cup \\{n\\}$: muchas veces cada pareja aporta lo mismo.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Determine el número de subconjuntos de $N_{12}$ que satisfacen la siguiente propiedad: la intersección del subconjunto con cualquier conjunto de tres enteros consecutivos tiene cardinalidad menor o igual a 1.',
      conceptos: ['7-6-combinacion', '7-1-emparejar', '8-9-composiciones'],
      visualizar: visTC2p3,
      pistas: [
        `Se cuenta con ${enlace('7-6-combinacion', 'combinaciones')} y una ${enlace('7-1-emparejar', 'biyección')} (Libro VII).`,
        'Traduce la condición: ¿cuántos números sin elegir tiene que haber, como mínimo, entre dos elegidos?',
        'Fija la cantidad $k$ de elegidos. Si quitas los huecos obligatorios, ¿qué queda?',
      ],
      solucion: [
        { texto: 'La condición equivale a que entre dos elegidos haya al menos dos números sin elegir. Como $1 + 3 \\cdot 3 = 10 \\le 12 < 13$, caben como mucho 4 elegidos.', porque: 'Tres consecutivos con dos elegidos violan la condición, y al revés.' },
        { texto: 'Con $k$ elegidos, se quitan dos números de cada uno de los $k - 1$ huecos obligatorios: queda una elección cualquiera de $k$ números entre $12 - 2(k-1)$. Es una biyección.', porque: 'Al revés, se vuelven a meter dos huecos entre cada par.' },
        { texto: 'Total: $\\sum_{k=0}^{4} \\binom{14 - 2k}{k} = 1 + 12 + 45 + 56 + 15 = 129$. (También: $f_n = f_{n-1} + f_{n-3}$, según si $n$ está.)', porque: 'Principio de la suma sobre $k$.' },
      ],
      animacion: animTC2p3,
      respuesta: '129',
      tecnica: 'Para elegir con separación mínima, «comprime» los huecos obligatorios: la elección se convierte en una combinación libre.',
    },
  ],
};
