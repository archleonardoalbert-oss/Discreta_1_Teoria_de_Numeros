import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './9-6-suma-divisible.pelicula.js';

const R = String.raw;

/** Listas de ejemplo: la conferencia no da números, así que se generan de forma fija a partir de una semilla. */
export function lista(n, semilla) {
  let x = 7 + semilla * 31 + n * 13;
  const out = [];
  while (out.length < n) { x = (x * 1103515245 + 12345) % 2147483648; const v = 1 + (x % 19); if (!out.includes(v)) out.push(v); }
  return out;
}
/** Busca el bloque: un prefijo con resto 0, o dos prefijos con el mismo resto. */
export function bloque(a) {
  const n = a.length, visto = new Map([[0, 0]]); let s = 0;
  for (let i = 1; i <= n; i++) {
    s += a[i - 1];
    const r = s % n;
    if (visto.has(r)) return { j: visto.get(r), i, resto: r };
    visto.set(r, i);
  }
  return null;
}
const sumas = (a) => { const out = []; let s = 0; for (const v of a) out.push((s += v)); return out; };

export default {
  id: '9-6-suma-divisible',
  titulo: 'Una suma divisible por n',
  origen: 'Ejemplo 1 del principio del palomar en la Conferencia 9: en todo conjunto de n enteros hay un subconjunto cuya suma es divisible por n.',
  pregunta: 'Elige 5 enteros cualesquiera, por ejemplo 12, 7, 3, 18, 9. ¿Seguro que algunos de ellos suman un múltiplo de 5? ¿Por qué siempre pasa, elijas los que elijas?',
  puente: 'Aquí las palomas eran sumas y las casillas restos. En el próximo ejemplo las palomas son personas y las casillas, números de conocidos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Hay demasiados subconjuntos para probarlos todos, así que se eligen solo $n$ de ellos, los «prefijos». Si ninguno suma un múltiplo de $n$, sus $n$ sumas solo pueden dejar $n - 1$ restos distintos, y dos coinciden. Restando, sale un bloque cuya suma es múltiplo de $n$.' },
    { tipo: 'ejemplo', texto: 'Con $n = 5$ y la lista 12, 7, 3, 18, 9:', tabla: [['Sumas de los prefijos', '12, 19, 22, 40, 49'], ['Restos al dividir entre 5', '2, 4, 2, 0, 4'], ['El prefijo $A_4$ deja resto 0', '12 + 7 + 3 + 18 = 40']], cierre: 'Aquí ya hay un prefijo divisible. Y además 12 y 22 dejan el mismo resto: $22 - 12 = 7 + 3 = 10$, también múltiplo de 5.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 1', tex: 'En todo conjunto de $n$ números enteros es posible encontrar un subconjunto tal que la suma de los elementos del subconjunto es divisible por $n$.' },
    { tipo: 'demo', fuente: 'Conferencia 9', titulo: 'Una suma divisible por $n$', plan: 'Palomas: las sumas de los $n$ prefijos. Casillas: los restos módulo $n$.', pasos: [
      { texto: 'Tomando los subconjuntos $A_1, A_2, \\ldots, A_n$ tal que $A_1 \\subset A_2 \\subset \\cdots \\subset A_n$: $A_1 = \\{a_1\\}$, $A_2 = \\{a_1, a_2\\}$, $A_3 = \\{a_1, a_2, a_3\\}$, …, $A_n = \\{a_1, a_2, \\ldots, a_n\\}$.', porque: 'Son solo $n$ subconjuntos, pero bastan.' },
      { texto: 'Si hay algún $A_i$ tal que la suma de sus elementos $S(A_i)$ cumple que $S(A_i) \\equiv 0 \\pmod{n}$, entonces ya queda demostrado.', porque: 'Ese $A_i$ es el subconjunto buscado.' },
      { texto: 'Si esto no ocurre, entonces para estos conjuntos en sus sumas hay $n - 1$ posibles restos; entonces, por el principio del palomar, hay dos que dejan el mismo resto, o sea, existen $i, j$, $i \\ne j$, tal que $S(A_i) \\equiv S(A_j) \\pmod{n}$.', porque: 'Los restos posibles son $1, \\ldots, n - 1$ (el 0 está descartado): $n$ palomas en $n - 1$ casillas.' },
      { texto: 'Luego $S(A_i) - S(A_j) \\equiv 0 \\pmod{n}$.', porque: 'Mismo resto ⟺ la diferencia es múltiplo de $n$.' },
      { texto: 'Entonces se toma el conjunto <span class="corregido" title="En el PDF: «A_i − A_j = A_{i−j}». La diferencia de conjuntos es {a_{j+1}, …, a_i}, que no es A_{i−j} (ese empieza en a_1).">$A_i \\setminus A_j = \\{a_{j+1}, \\ldots, a_i\\}$</span>, asumiendo, sin pérdida de generalidad, que $|A_i| > |A_j|$; luego $S(A_i \\setminus A_j) \\equiv 0 \\pmod{n}$.', porque: 'Como $A_j \\subset A_i$, la suma de la diferencia es la diferencia de las sumas. Y no es vacío porque $i > j$.' },
    ] },
    { tipo: 'nota', titulo: 'Más fuerte de lo que pide', texto: 'La demostración da algo mejor: el subconjunto puede elegirse formado por elementos <em>consecutivos</em> de la lista, $a_{j+1}, \\ldots, a_i$. Y el resultado no se puede mejorar: con $n - 1$ números iguales a 1 no hay ninguna suma divisible por $n$.' },
  ],
  tecnicas: [
    { titulo: 'Prefijos', texto: 'Cuando se buscan bloques consecutivos con una propiedad aditiva, mira las sumas de los prefijos: un bloque es la diferencia de dos prefijos.' },
    { titulo: 'Restos como casillas', texto: 'Para probar que una diferencia es múltiplo de $n$, busca dos números con el mismo resto: hay solo $n$ restos posibles.' },
  ],
  retos: RETOS['9-6-suma-divisible'],
};
