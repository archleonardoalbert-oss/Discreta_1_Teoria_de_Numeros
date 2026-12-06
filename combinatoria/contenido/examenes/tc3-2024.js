// Tercer Trabajo de Control (3er Examen Intrasemestral), curso 2024. Las soluciones parten de las resueltas a
// mano que acompañan al examen; la del ejercicio 1 se rehace sin teoría de recurrencias.
import { visTC3p2, animTC3p2, visTC3p3, animTC3p3 } from './animaciones/tc-2024.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** A_n = 9 + 2n + 2n² + (4n − 8)·2ⁿ. */
export const formaCerradaA = (n) => 9 + 2 * n + 2 * n * n + (4 * n - 8) * 2 ** n;

/** Cadenas de largo n que empiezan y terminan en 0, sin 00 ni 111: a_n = a_{n−2} + a_{n−3}. */
export function cadenas010(n) {
  const a = [0, 1, 0, 1];
  for (let i = 4; i <= n; i++) a.push(a[i - 2] + a[i - 3]);
  return a[n];
}

export default {
  id: 'tc3-2024', titulo: 'Trabajo de control 3', cabecera: 'Matemática discreta I · 3er Examen Intrasemestral · Curso 2024',
  preguntas: [
    {
      id: 'p1', numero: 1,
      fueraDelCurso: true,
      enunciado: 'Halla la forma cerrada de la siguiente relación de recurrencia: $$A_n = 2A_{n-1} - A_{n-2} + 4 + n2^n,\\qquad A_0 = 1,\\quad A_1 = 5$$',
      conceptos: ['1-2-induccion'],
      pistas: [
        `La teoría de recurrencias no se dio en el curso, pero esta se resuelve con sumas telescópicas y ${enlace('1-2-induccion', 'inducción')}.`,
        'Pasa todo a un lado: $A_n - 2A_{n-1} + A_{n-2}$ es la diferencia de dos diferencias consecutivas.',
        'Llama $D_n = A_n - A_{n-1}$. ¿Qué es $D_n - D_{n-1}$?',
        'Suma dos veces: primero para hallar $D_n$, luego para hallar $A_n$. Te hará falta $\\sum_{k=1}^{n} k\\,2^k = (n - 1)2^{n+1} + 2$.',
      ],
      solucion: [
        { texto: 'Con $D_n = A_n - A_{n-1}$, la recurrencia dice $D_n - D_{n-1} = 4 + n\\,2^n$, y $D_1 = A_1 - A_0 = 4$.', porque: '$A_n - 2A_{n-1} + A_{n-2} = (A_n - A_{n-1}) - (A_{n-1} - A_{n-2})$.' },
        { texto: 'Sumando de 2 a $n$: $D_n = 4 + \\sum_{k=2}^{n} (4 + k\\,2^k) = 4n + (n - 1)2^{n+1} + 2 - 2 = 4n + (n-1)2^{n+1}$.', porque: 'Suma telescópica y $\\sum_{k=1}^{n} k\\,2^k = (n - 1)2^{n+1} + 2$ (por inducción).' },
        { texto: 'Sumando otra vez: $A_n = 1 + \\sum_{k=1}^{n} \\left(4k + (k - 1)2^{k+1}\\right) = 1 + 2n(n+1) + \\sum_{k=1}^{n} (k-1)2^{k+1}$.', porque: 'Suma telescópica con $A_0 = 1$.' },
        { texto: '$\\sum_{k=1}^{n} (k - 1)2^{k+1} = (n - 2)2^{n+2} + 8$, así que $A_n = 9 + 2n + 2n^2 + (4n - 8)2^n$. Comprobación: $A_2 = 9 + 4 + 8 + 0 = 21 = 2 \\cdot 5 - 1 + 4 + 8$.', porque: 'Misma suma de antes desplazada; se comprueba por inducción.' },
      ],
      respuesta: '$A_n = 9 + 2n + 2n^2 + (4n - 8)\\,2^n$',
      tecnica: 'Si una recurrencia tiene la forma $A_n - 2A_{n-1} + A_{n-2} = g(n)$, las diferencias $A_n - A_{n-1}$ forman una suma telescópica: se integra dos veces.',
    },
    {
      id: 'p2', numero: 2,
      fueraDelCurso: true,
      enunciado: `Encuentre una relación de recurrencia para determinar el número de cadenas de ${corregido('longitud', 'losngitud')} $n$ sobre el alfabeto $\\{0, 1\\}$ tales que empiezan con 0, terminan con 0, no tienen dos 0s consecutivos y no tienen tres 1s consecutivos (${corregido('simultáneamente', 'simultaneamente')}).`,
      conceptos: ['8-1-palabras', '7-2-suma'],
      visualizar: visTC3p2,
      pistas: [
        `La recurrencia se monta solo con ${enlace('8-1-palabras', 'palabras')} y el ${enlace('7-2-suma', 'principio de la suma')}.`,
        'Si no hay dos 0 seguidos y la cadena empieza y acaba en 0, ¿qué hay entre cada dos ceros?',
        'Entre dos ceros hay un bloque de unos, de largo 1 o 2. Mira cómo termina la cadena.',
      ],
      solucion: [
        { texto: 'Como no hay 00 y la cadena empieza y termina en 0, entre cada dos ceros hay un bloque de 1 de largo 1 o 2 (no hay 111): la cadena es $0\\,B\\,0\\,B\\,0 \\cdots B\\,0$ con cada $B$ igual a «1» o «11».', porque: 'Descomposición en bloques maximales.' },
        { texto: 'Una cadena válida de largo $n \\ge 4$ termina en «10» o en «110». Quitando esa terminación queda una válida de largo $n - 2$ o $n - 3$; y pegando «10» o «110» a una válida se obtiene otra.', porque: 'La cadena corta acaba en 0 y la terminación empieza por 1: no se crea 00 ni 111.' },
        { texto: '$a_n = a_{n-2} + a_{n-3}$ para $n \\ge 4$, con $a_1 = 1$, $a_2 = 0$, $a_3 = 1$: 1, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7, …', porque: 'Principio de la suma de los dos casos.' },
      ],
      animacion: animTC3p2,
      respuesta: '$a_n = a_{n-2} + a_{n-3}$, con $a_1 = 1$, $a_2 = 0$, $a_3 = 1$',
      tecnica: 'Cuando las reglas prohíben patrones cortos, describe la cadena como bloques separados; el último bloque da la recurrencia.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: `Sea $X \\subset \\{1, 2, \\ldots, 99\\}$, $|X| = 10$. Demuestre que siempre es posible seleccionar dos subconjuntos propios, disjuntos y no vacíos ($Y$, $Z$) de $X$, tales que: $$\\sum_{y_i \\in Y} y_i = \\sum_{z_j \\in Z} z_j$$ Por ejemplo: si $X = \\{2, 7, 15, 19, 23, 50, 56, 60, 66, 99\\}$, si se toma $Y = \\{19, 50\\}$ y ${corregido('$Z = \\{2, 7, 60\\}$', 'X = {2, 7, 60}')}, se tiene que $19 + 50 = 2 + 7 + 60$.`,
      conceptos: ['9-5-palomar'],
      visualizar: visTC3p3,
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX). La «pista del reverso» del original es una broma.`,
        '¿Cuántos subconjuntos propios no vacíos tiene $X$? ¿Entre qué valores están sus sumas?',
        'Compara: $2^{10} - 2$ subconjuntos, y sumas como mucho $91 + \\cdots + 99$.',
        'Dos subconjuntos con la misma suma pueden compartir elementos. ¿Cómo los vuelves disjuntos sin cambiar la igualdad?',
      ],
      solucion: [
        { texto: '$X$ tiene $2^{10} - 2 = 1022$ subconjuntos propios no vacíos.', porque: 'Se quitan el vacío y el propio $X$.' },
        { texto: 'Un subconjunto propio tiene como mucho 9 elementos, todos $\\le 99$ y distintos: su suma está entre 1 y $91 + 92 + \\cdots + 99 = 855$.', porque: 'La suma de 9 enteros distintos $\\le 99$ es máxima con los 9 mayores.' },
        { texto: '$1022 > 855$: por el palomar, dos subconjuntos distintos $A \\ne B$ tienen la misma suma.', porque: 'Principio del palomar.' },
        { texto: '$Y = A \\setminus B$ y $Z = B \\setminus A$ son disjuntos y tienen la misma suma (se quitó lo mismo a los dos). Ninguno es vacío: si $Y = \\emptyset$, $Z$ sumaría 0, sería vacío y $A = B$.', porque: 'Los elementos son positivos.' },
      ],
      animacion: animTC3p3,
      tecnica: 'Si hay más subconjuntos que sumas posibles, dos tienen la misma suma; quitar la intersección los vuelve disjuntos.',
    },
  ],
};
