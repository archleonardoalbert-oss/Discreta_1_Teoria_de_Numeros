// Hoja «Ejercicios Extras» del .zip (no es un examen: ejercicios de práctica de Teoría de Números).
import { animP1, animP4 } from './animaciones/ejercicios-extra.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

/** Coeficientes de la pregunta 7: 198x + 288y + 512z = 2. */
export const BEZOUT3 = [171, -114, -2];

export default {
  id: 'ejercicios-extra', titulo: 'Ejercicios extra', cabecera: 'Ejercicios Extras',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Encuentre todos los primos tales que pueden ser representados como la suma y la diferencia de dos primos (a la vez).',
      conceptos: ['1-6-primos', '4-2-clases'],
      pistas: [
        `Trabaja con la paridad y con las ${enlace('4-2-clases', 'clases de restos')} módulo 3 (Libro IV) de los ${enlace('1-6-primos', 'primos')}.`,
        'Si $p$ es impar y es suma de dos primos, uno de ellos es par. ¿Cuál? ¿Y en la diferencia?',
        'Llegarás a que tres números con la forma $p - 2$, $p$, $p + 2$ son primos. Mira sus restos entre 3.',
      ],
      solucion: [
        { texto: '$p = 2$ no es suma de dos primos (el menor es $2 + 2 = 4$). Así $p$ es impar y, si $p = a + b$ con $a, b$ primos, uno es par: $p = 2 + (p - 2)$ con $p - 2$ primo.', porque: 'Impar = par + impar, y el único primo par es 2.' },
        { texto: 'Si $p = r - s$, entonces $r = p + s > p$ es un primo impar, y como $p$ también lo es, $s = r - p$ es par: $s = 2$ y $p + 2$ es primo.', porque: 'Impar − impar = par.' },
        { texto: '$p - 2$, $p$, $p + 2$ dejan restos distintos entre 3, así que uno es múltiplo de 3; siendo primo, es 3. Como $p \\ge 3$ y $p + 2 \\ge 5$, ha de ser $p - 2 = 3$: $p = 5 = 2 + 3 = 7 - 2$.', porque: 'Tres números de la forma $m, m + 2, m + 4$ cubren los tres restos módulo 3.' },
      ],
      animacion: animP1,
      respuesta: '$p = 5$',
      tecnica: 'Con primos, la paridad obliga a que aparezca el 2; y tres números en progresión de razón no múltiplo de 3 contienen siempre un múltiplo de 3.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Demuestre que para cualquier entero positivo $n$ existe un entero positivo $x$ tal que todos los términos de la siguiente secuencia son divisibles por $n$: $$x + 1,\\quad x^x + 1,\\quad x^{x^x} + 1,\\ \\ldots$$',
      conceptos: ['4-3-operar', '4-1-congruencia'],
      pistas: [
        `Se trabaja ${enlace('4-3-operar', 'operando con congruencias')} (Libro IV).`,
        'El primer término pide $x \\equiv -1 \\pmod n$. ¿Qué vale $(-1)^e$? ¿De qué depende?',
        'Si además $x$ es impar, todos los exponentes de la torre son impares.',
      ],
      solucion: [
        { texto: 'Toma $x = 2n - 1$: es impar y $x \\equiv -1 \\pmod n$.', porque: '$2n - 1 = n + (n - 1)$, y $n - 1 \\equiv -1$.' },
        { texto: 'Cada término es $x^E + 1$ con $E$ una torre de $x$ (o $E = 1$ en el primero). Una potencia de un impar es impar, así que todos los exponentes $E$ son impares.', porque: 'Producto de impares es impar.' },
        { texto: 'Entonces $x^E + 1 \\equiv (-1)^E + 1 = -1 + 1 = 0 \\pmod n$: $n$ divide a todos los términos.', porque: 'Las congruencias se conservan al elevar.' },
      ],
      respuesta: '$x = 2n - 1$',
      tecnica: 'Si una expresión tiene exponentes enormes, busca una base cuyas potencias solo tomen dos valores: $-1$ con exponente impar es siempre $-1$.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Demuestre que $20801 \\mid 20^{15} - 1$.',
      conceptos: ['3-2-fundamental', '4-3-operar', '4-4-fermat'],
      pistas: [
        `Factoriza 20801 (${enlace('3-2-fundamental', 'Teorema Fundamental')}) y trabaja ${enlace('4-3-operar', 'módulo cada factor')} (Libro IV).`,
        '$20801 = 11 \\cdot 31 \\cdot 61$. Si cada uno divide a $20^{15} - 1$, el producto también.',
        'Busca potencias pequeñas de 20 que den algo sencillo: $20 \\equiv -2 \\pmod{11}$, $20^2 \\equiv -3 \\pmod{31}$, $20^3 \\equiv 9 \\pmod{61}$.',
      ],
      solucion: [
        { texto: '$20801 = 11 \\cdot 31 \\cdot 61$, tres primos distintos: basta ver que cada uno divide a $20^{15} - 1$.', porque: 'Si primos distintos dividen a un número, su producto también.' },
        { texto: 'Módulo 11: $20 \\equiv -2$ y $20^5 \\equiv -32 \\equiv 1$, luego $20^{15} \\equiv 1$.', porque: '$-32 + 33 = 1$.' },
        { texto: 'Módulo 31: $20^2 = 400 \\equiv -3$, $20^4 \\equiv 9$ y $20^5 \\equiv 180 \\equiv 25$; y $25^3 = 15625 = 504 \\cdot 31 + 1$, luego $20^{15} \\equiv 1$.', porque: 'Se reduce en cada paso.' },
        { texto: 'Módulo 61: $20^3 = 8000 = 131 \\cdot 61 + 9 \\equiv 9$, y $20^{15} \\equiv 9^5 = 59049 = 968 \\cdot 61 + 1 \\equiv 1$. Los tres dividen a $20^{15} - 1$, y su producto 20801 también.', porque: 'Se reduce en cada paso.' },
      ],
      tecnica: 'Para una divisibilidad con un número grande, factorízalo y prueba cada factor primo por separado, buscando una potencia pequeña de la base que dé 1 o $\\pm$ algo fácil.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: 'Asumiendo 495 divide a $273x49y5$, encuentre $x$ e $y$.',
      conceptos: ['1-4-divisibilidad', '4-1-congruencia'],
      pistas: [
        `Factoriza 495 y usa los criterios de ${enlace('1-4-divisibilidad', 'divisibilidad')} que salen de ${enlace('4-1-congruencia', 'congruencias')} con potencias de 10.`,
        '$495 = 5 \\cdot 9 \\cdot 11$. Escribe la condición del 9 (suma de cifras) y la del 11 (suma alternada).',
        'Una da $x + y$, la otra $x - y$. Las cifras van de 0 a 9: ¿cuántas opciones quedan?',
      ],
      solucion: [
        { texto: '$495 = 5 \\cdot 9 \\cdot 11$. El número acaba en 5, así que el 5 ya lo divide. Por 9: $2 + 7 + 3 + x + 4 + 9 + y + 5 = 30 + x + y \\equiv 0 \\pmod 9$, luego $x + y \\in \\{6, 15\\}$.', porque: 'Criterios del 5 y del 9 ($10 \\equiv 1 \\pmod 9$); y $0 \\le x + y \\le 18$.' },
        { texto: 'Por 11: $5 - y + 9 - 4 + x - 3 + 7 - 2 = 12 + x - y \\equiv 0 \\pmod{11}$. Con $-9 \\le x - y \\le 9$, solo $x - y = -1$.', porque: '$10 \\equiv -1 \\pmod{11}$: las cifras alternan de signo.' },
        { texto: 'Entonces $x + y = 2x + 1$ es impar, vale 15, y $x = 7$, $y = 8$. Comprobación: $27\\,374\\,985 = 495 \\cdot 55\\,303$.', porque: 'Las dos condiciones a la vez.' },
      ],
      animacion: animP4,
      respuesta: '$x = 7$, $y = 8$',
      tecnica: 'Para cifras desconocidas, descompón el divisor y usa un criterio por factor: el del 9 da la suma de las cifras y el del 11 su diferencia.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: 'Si $a$ es un entero impar entonces para $n \\ge 1$ se cumple que $2^{n+2} \\mid a^{2^n} - 1$.',
      conceptos: ['1-2-induccion', '1-4-divisibilidad'],
      pistas: [
        `Por ${enlace('1-2-induccion', 'inducción')} sobre $n$ (Libro I).`,
        'Caso $n = 1$: $a^2 - 1 = (a - 1)(a + 1)$. ¿Qué tienen de especial dos pares consecutivos?',
        'Paso: $a^{2^{n+1}} - 1 = (a^{2^n} - 1)(a^{2^n} + 1)$. ¿Cuántos factores 2 aporta cada paréntesis?',
      ],
      solucion: [
        { texto: '$n = 1$: $a^2 - 1 = (a - 1)(a + 1)$ es producto de dos pares consecutivos, uno de ellos múltiplo de 4. Así $8 = 2^3 \\mid a^2 - 1$.', porque: 'De dos pares consecutivos, uno es múltiplo de 4.' },
        { texto: 'Paso: $a^{2^{n+1}} - 1 = (a^{2^n} - 1)(a^{2^n} + 1)$. El primer factor es múltiplo de $2^{n+2}$ por hipótesis, y el segundo es par, porque $a^{2^n}$ es impar.', porque: 'Diferencia de cuadrados.' },
        { texto: 'Así $2^{n+3} \\mid a^{2^{n+1}} - 1$, y la inducción termina.', porque: '$2^{n+2} \\cdot 2 = 2^{n+3}$.' },
      ],
      tecnica: 'Con exponentes $2^n$, la diferencia de cuadrados parte la expresión en la del paso anterior por un factor más: cada paso suma al menos un 2.',
    },
    {
      id: 'p6', numero: 6,
      enunciado: 'Encuentre los últimos dos dígitos de $9^{9^9}$.',
      conceptos: ['5-7-euler', '4-3-operar'],
      pistas: [
        `Los dos últimos dígitos son el resto módulo 100. Para reducir el exponente sirve el ${enlace('5-7-euler', 'Teorema de Euler')}, o mejor aún el periodo de 9 (Libro V).`,
        'Calcula $9^5$ módulo 100 y luego $9^{10}$.',
        'Si $9^{10} \\equiv 1$, solo importa el exponente $9^9$ módulo 10.',
      ],
      solucion: [
        { texto: '$9^2 = 81$, $9^4 \\equiv 81^2 = 6561 \\equiv 61$, $9^5 \\equiv 61 \\cdot 9 = 549 \\equiv 49$ y $9^{10} \\equiv 49^2 = 2401 \\equiv 1 \\pmod{100}$.', porque: 'Se reduce en cada paso.' },
        { texto: 'Así $9^{9^9} \\equiv 9^{r}$ con $r$ el resto de $9^9$ entre 10. Como $9 \\equiv -1 \\pmod{10}$ y 9 es impar, $9^9 \\equiv -1 \\equiv 9$.', porque: 'Las potencias de 9 se repiten cada 10.' },
        { texto: '$9^{9^9} \\equiv 9^9 = 9^5 \\cdot 9^4 \\equiv 49 \\cdot 61 = 2989 \\equiv 89 \\pmod{100}$. Termina en 89.', porque: 'Se multiplica lo ya calculado.' },
      ],
      respuesta: '89',
      tecnica: 'Con torres de exponentes, busca el periodo de la base módulo $m$ y reduce el exponente módulo ese periodo; a veces es mucho menor que $\\varphi(m)$.',
    },
    {
      id: 'p7', numero: 7,
      enunciado: 'Encuentre $x, y, z$ enteros que cumplen que $(198, 288, 512) = 198x + 288y + 512z$.',
      conceptos: ['2-4-euclides', '2-5-al-reves', '2-1-mcd'],
      pistas: [
        `Usa el ${enlace('2-4-euclides', 'algoritmo de Euclides')} y ${enlace('2-5-al-reves', 'Euclides al revés')} (Libro II), dos veces.`,
        '$(198, 288, 512) = ((198, 288), 512)$. Primero escribe $(198, 288)$ como combinación de 198 y 288.',
        'Después combina ese mcd con 512, y sustituye.',
      ],
      solucion: [
        { texto: '$288 = 1 \\cdot 198 + 90$, $198 = 2 \\cdot 90 + 18$, $90 = 5 \\cdot 18$: $(198, 288) = 18 = 198 - 2 \\cdot 90 = 198 - 2(288 - 198) = 3 \\cdot 198 - 2 \\cdot 288$.', porque: 'Euclides y vuelta atrás.' },
        { texto: '$512 = 28 \\cdot 18 + 8$, $18 = 2 \\cdot 8 + 2$, $8 = 4 \\cdot 2$: $(18, 512) = 2 = 18 - 2 \\cdot 8 = 18 - 2(512 - 28 \\cdot 18) = 57 \\cdot 18 - 2 \\cdot 512$.', porque: 'Euclides y vuelta atrás.' },
        { texto: 'Sustituyendo, $2 = 57(3 \\cdot 198 - 2 \\cdot 288) - 2 \\cdot 512 = 171 \\cdot 198 - 114 \\cdot 288 - 2 \\cdot 512$: $x = 171$, $y = -114$, $z = -2$.', porque: 'Comprobación: $33858 - 32832 - 1024 = 2$.' },
      ],
      respuesta: '$x = 171$, $y = -114$, $z = -2$ (mcd 2)',
      tecnica: 'El mcd de tres números es el de dos de ellos con el tercero: haz Euclides al revés por etapas y sustituye.',
    },
    {
      id: 'p8', numero: 8,
      enunciado: 'Si $n > 1$ es un entero que no es de la forma $6k + 3$, demuestre que $n^2 + 2^n$ es compuesto.',
      conceptos: ['4-2-clases', '1-6-primos'],
      pistas: [
        `Separa en casos según los ${enlace('4-2-clases', 'restos')} de $n$ entre 2 y entre 3 (Libro IV).`,
        'Si $n$ es par, ¿qué paridad tiene $n^2 + 2^n$?',
        'Si $n$ es impar y no es $6k + 3$, no es múltiplo de 3. ¿Qué restos dejan entonces $n^2$ y $2^n$ entre 3?',
      ],
      solucion: [
        { texto: 'Si $n$ es par, $n^2 + 2^n$ es par y mayor que 2: compuesto.', porque: 'Dos pares suman par.' },
        { texto: 'Si $n$ es impar y no es $6k + 3$, entonces $3 \\nmid n$ (los impares múltiplos de 3 son justo los $6k + 3$). Así $n^2 \\equiv 1 \\pmod 3$, y $2^n \\equiv (-1)^n = -1 \\pmod 3$.', porque: 'Un no múltiplo de 3 al cuadrado deja resto 1; $2 \\equiv -1$.' },
        { texto: 'Entonces $n^2 + 2^n \\equiv 0 \\pmod 3$ y es mayor que 3: compuesto.', porque: 'Un múltiplo de 3 mayor que 3 no es primo.' },
      ],
      tecnica: 'Para ver que una familia es compuesta, busca un primo pequeño (2, 3) que la divida en cada caso: la condición del enunciado suele decir qué caso hay que excluir.',
    },
  ],
};
