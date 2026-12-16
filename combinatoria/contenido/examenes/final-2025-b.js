// Prueba Final de Matemática Discreta I, 2025, segundo modelo (`PF MD 1 2025.pdf` de la carpeta Pruebas: sin
// cabecera, solo «Nombre y Apellidos»). El otro modelo es `final-2025`.
import { animP3, animP4, animP5 } from './animaciones/final-2025-b.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

/** Palabras de largo n sobre {a, b, c} sin «ab», «bc» ni «ca» seguidas: 3 · 2ⁿ⁻¹. */
export const palabrasEspeciales = (n) => (n === 0 ? 1 : 3 * 2 ** (n - 1));
/** En un bloque de k + 1 símbolos de un alfabeto de k, la menor distancia t con dos símbolos iguales a distancia t. */
export const distanciaRepetida = (bloque) => { for (let t = 1; t < bloque.length; t++) for (let i = 0; i + t < bloque.length; i++) if (bloque[i] === bloque[i + t]) return t; return 0; };

export default {
  id: 'final-2025-b', titulo: 'Prueba Final 2025 · modelo B', cabecera: 'Prueba Final · Matemática Discreta I · 2025',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sea $(a_1, a_2, \\ldots, a_{2018})$ una secuencia estrictamente creciente de enteros positivos tal que: $a_1 + a_2 + \\ldots + a_{2018} = 2018^{2018}$. Calcule el resto de $a_1^3 + a_2^3 + \\ldots + a_{2018}^3$ al ser dividido por 6.',
      conceptos: ['4-3-operar', '4-1-congruencia', '1-4-divisibilidad'],
      pistas: [
        `Se trabaja ${enlace('4-3-operar', 'operando con congruencias')} módulo 6 (Libro IV).`,
        'No se sabe nada de los $a_i$ por separado, solo su suma. Busca una relación entre $a^3$ y $a$ módulo 6.',
        'Factoriza $a^3 - a$. ¿Por qué es siempre múltiplo de 6?',
      ],
      solucion: [
        { texto: '$a^3 - a = (a - 1)a(a + 1)$ es producto de tres enteros consecutivos: uno es par y uno es múltiplo de 3. Así $a^3 \\equiv a \\pmod 6$ para todo entero $a$.', porque: 'Entre dos consecutivos hay un par; entre tres, un múltiplo de 3.' },
        { texto: 'Sumando, $a_1^3 + \\cdots + a_{2018}^3 \\equiv a_1 + \\cdots + a_{2018} = 2018^{2018} \\pmod 6$.', porque: 'Las congruencias se pueden sumar.' },
        { texto: '$2018 \\equiv 2 \\pmod 6$, y las potencias de 2 módulo 6 van $2, 4, 2, 4, \\ldots$: las de exponente par dejan 4. Como 2018 es par, $2018^{2018} \\equiv 4$. El resto es 4.', porque: '$2^2 = 4$ y $4 \\cdot 4 = 16 \\equiv 4 \\pmod 6$.' },
      ],
      respuesta: '4',
      tecnica: 'Si solo conoces una suma, busca una congruencia $f(a) \\equiv a$ que valga para cada término: aquí $a^3 \\equiv a \\pmod 6$.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Encuentre el mayor entero positivo $n$ tal que $n^3 + 100$ es divisible por $n + 10$.',
      conceptos: ['1-5-division', '1-4-divisibilidad'],
      pistas: [
        `Usa el ${enlace('1-5-division', 'algoritmo de la división')} y las propiedades de la ${enlace('1-4-divisibilidad', 'divisibilidad')} (Libro I).`,
        'Divide el polinomio $n^3 + 100$ entre $n + 10$. ¿Qué resto queda?',
        'Si $n + 10$ divide a $n^3 + 100$ y a un múltiplo suyo, divide a la diferencia, que es un número fijo.',
      ],
      solucion: [
        { texto: '$n^3 + 1000 = (n + 10)(n^2 - 10n + 100)$, así que $n^3 + 100 = (n + 10)(n^2 - 10n + 100) - 900$.', porque: 'Suma de cubos: $x^3 + y^3 = (x + y)(x^2 - xy + y^2)$.' },
        { texto: 'Entonces $n + 10 \\mid n^3 + 100$ si y solo si $n + 10 \\mid 900$.', porque: 'Si $d$ divide a dos números, divide a su diferencia.' },
        { texto: 'El mayor divisor de 900 es 900, que da $n = 890$. Comprobación: $890^3 + 100 = 704\\,969\\,100 = 900 \\cdot 783\\,299$.', porque: 'Cuanto mayor es $n + 10$, mayor es $n$.' },
      ],
      respuesta: '$n = 890$',
      tecnica: 'Para «$n + a$ divide a $P(n)$», divide $P$ entre $n + a$: queda $n + a \\mid P(-a)$, un número fijo con pocos divisores.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Cuántos enteros positivos divisores de $2004^{2004}$ son divisibles por exactamente 2004 enteros positivos?',
      conceptos: ['3-2-fundamental', '8-8-estrellas', '7-3-producto'],
      pistas: [
        `Hace falta la ${enlace('3-2-fundamental', 'factorización en primos')} (Libro III) y la fórmula del número de divisores; al final, ${enlace('8-8-estrellas', 'estrellas y barras')} (Libro VIII).`,
        'Factoriza 2004 y escribe un divisor genérico de $2004^{2004}$. ¿Cuántos divisores tiene?',
        'La condición es un producto de tres factores igual a 2004. Cuenta las ternas ordenadas repartiendo los primos de 2004.',
      ],
      solucion: [
        { texto: '$2004 = 2^2 \\cdot 3 \\cdot 167$, así que $2004^{2004} = 2^{4008}\\, 3^{2004}\\, 167^{2004}$. Un divisor es $d = 2^a 3^b 167^c$ con $a \\le 4008$ y $b, c \\le 2004$, y tiene $(a + 1)(b + 1)(c + 1)$ divisores.', porque: 'Teorema Fundamental: cada divisor escoge un exponente por primo.' },
        { texto: 'Hay que contar las ternas ordenadas $(a + 1, b + 1, c + 1)$ de enteros positivos con producto $2004 = 2^2 \\cdot 3 \\cdot 167$. Es repartir los primos en tres casillas: los dos 2 de $\\binom{4}{2} = 6$ formas, el 3 de 3 y el 167 de 3.', porque: 'Repartir 2 objetos iguales en 3 casillas: estrellas y barras.' },
        { texto: 'Cada factor es como mucho 2004, así que los exponentes caben siempre. Hay $6 \\cdot 3 \\cdot 3 = 54$ divisores.', porque: 'Principio del producto.' },
      ],
      animacion: animP3,
      respuesta: '54',
      tecnica: 'Contar ternas ordenadas con producto $N$: reparte cada primo de $N$ por separado entre las casillas (estrellas y barras por primo) y multiplica.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: "Se define una palabra especial como una secuencia de letras: 'a', 'b' o 'c' y algunas de estas letras pueden no aparecer, además se tiene que cumplir que después de cualquier letra 'a' no puede haber una letra 'b', después de cualquier letra 'b' no puede haber una letra 'c' y después de cualquier letra 'c' no puede haber una letra 'a'. Cuántas palabras especiales hay de longitud 7?.",
      conceptos: ['7-3-producto', '8-1-palabras'],
      pistas: [
        `Se cuenta con el ${enlace('7-3-producto', 'principio del producto')} (Libro VII), letra a letra.`,
        '«Después» significa justo después: es un problema clásico (AIME 2004) en el que cada letra prohíbe la siguiente. ¿Cuántas letras pueden ir detrás de una a?',
        'La primera letra es libre. ¿Depende el número de opciones de la segunda de cuál fue la primera?',
      ],
      solucion: [
        { texto: 'Se lee «justo después», como en el problema original: a no va seguida de b, b no de c y c no de a.', porque: 'Con «en cualquier lugar después» la palabra tendría como mucho dos letras distintas y en un orden fijo: solo habría 21.' },
        { texto: 'La primera letra tiene 3 opciones. Cada una de las demás tiene exactamente 2, sea cual sea la anterior: repetirla o poner la letra que la anterior no prohíbe.', porque: 'Cada letra prohíbe una sola de las tres como sucesora.' },
        { texto: 'Con 7 letras: $3 \\cdot 2^6 = 192$.', porque: 'Principio del producto.' },
      ],
      animacion: animP4,
      respuesta: '192',
      tecnica: 'Cuando cada paso tiene el mismo número de opciones sea cual sea el anterior, el principio del producto cuenta las secuencias aunque las opciones cambien.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: 'Demuestre que existe un entero positivo $t$ tal que se pueden encontrar infinitos enteros positivos $n$ que cumplan $S_n = S_{n+t}$ ($S_i$ denota el caracter $i$-ésimo en la cadena) donde $S$ es una cadena cualquiera de longitud infinita sobre un alfabeto $V$ de $k$ símbolos.',
      conceptos: ['9-5-palomar'],
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX), usado dos veces.`,
        'En $k + 1$ posiciones seguidas, con $k$ símbolos, ¿qué se puede asegurar? ¿A qué distancia como mucho están los dos iguales?',
        'Corta la cadena en bloques de $k + 1$. Cada bloque da una distancia entre 1 y $k$. Hay infinitos bloques…',
      ],
      solucion: [
        { texto: 'Corta $S$ en bloques disjuntos de $k + 1$ posiciones seguidas. En cada uno, por el palomar, hay dos posiciones $i < j$ con $S_i = S_j$, y $1 \\le j - i \\le k$.', porque: '$k + 1$ posiciones y solo $k$ símbolos.' },
        { texto: 'A cada bloque le corresponde una distancia en $\\{1, \\ldots, k\\}$. Hay infinitos bloques y $k$ distancias, así que alguna distancia $t$ corresponde a infinitos bloques.', porque: 'Palomar infinito: si cada distancia saliera en finitos bloques, los bloques serían finitos.' },
        { texto: 'Cada uno de esos bloques da un $n$ (su posición $i$) con $S_n = S_{n+t}$, y son distintos porque los bloques no se solapan. Hay infinitos.', porque: 'Bloques disjuntos dan posiciones distintas.' },
      ],
      animacion: animP5,
      tecnica: 'Para encontrar «infinitas veces lo mismo», trocea lo infinito en infinitos trozos finitos, saca de cada uno un dato con finitas opciones y aplica el palomar a los datos.',
    },
  ],
};
