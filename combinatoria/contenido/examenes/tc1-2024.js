// Primer Trabajo de Control (1er Examen Intrasemestral), curso 2024. Hubo dos versiones que solo cambian la
// pregunta 1: la otra va como pregunta 4, marcada como variante.
import { visTC1p3, animTC1p3 } from './animaciones/tc-2024.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;

const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const phi = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (mcd(i, n) === 1) c++; return c; };
/** Suma de los i de 1 a 2n con (i, n) = 1: 2nφ(n) para n ≥ 2; con n = 1 son 1 + 2 = 3. */
export const sumaCoprimos = (n) => (n === 1 ? 3 : 2 * n * phi(n));

export default {
  id: 'tc1-2024', titulo: 'Trabajo de control 1', cabecera: 'Matemática discreta I · 1er Examen Intrasemestral · Curso 2024',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sean $p, q, r$ primos y $n > 0$ tales que: $p^n + q^n = r^2$. Prueba que $n = 1$.',
      conceptos: ['1-6-primos', '3-2-fundamental', '1-4-divisibilidad'],
      pistas: [
        `Divisibilidad con primos (Libros I y III): ${enlace('1-6-primos', 'primos')} y el ${enlace('3-2-fundamental', 'Teorema Fundamental')}. Los divisores de $r^2$ son muy pocos.`,
        'Empieza por la paridad: ¿pueden ser $p$ y $q$ los dos impares? ¿Y los dos iguales a 2?',
        'Con $p = 2$ y $q$ impar, separa $n$ impar y $n$ par. Para $n$ impar, $2^n + q^n$ tiene un factor conocido.',
        'Para $n = 2m$ par, escribe $2^{2m} = r^2 - q^{2m}$ como un producto de dos factores.',
      ],
      solucion: [
        { texto: 'Si $p$ y $q$ son impares, $r^2$ es par, así que $r = 2$ y $p^n + q^n = 4$, imposible porque $p^n + q^n \\ge 6$. Si $p = q = 2$, $2^{n+1} = r^2$ obliga a $r = 2$ y $n = 1$. Queda $p = 2$, $q$ impar (y $r$ impar).', porque: 'Un primo par es 2.' },
        { texto: '$n$ impar y $n \\ge 3$: $q + 2 \\mid 2^n + q^n = r^2$. Los divisores de $r^2$ son $1, r, r^2$, y $1 < q + 2 < r^2$, así que $q + 2 = r$ y $2^n + q^n = (q + 2)^2$.', porque: 'Para $n$ impar, $x + y \\mid x^n + y^n$; Teorema Fundamental.' },
        { texto: 'Pero para $n \\ge 3$, $2^n + q^n \\ge 8 + q^3 > q^2 + 4q + 4$ (con $q \\ge 3$). Contradicción.', porque: '$q^3 \\ge 3q^2 > q^2 + 4q$ para $q \\ge 3$.' },
        { texto: '$n = 2m$ par: $(r - q^m)(r + q^m) = 2^{2m}$, así que los dos factores son potencias de 2. Su diferencia es $2q^m$, con $q$ impar: el menor es 2 y $q^m = 2^{2m-2} - 1 = (2^{m-1} - 1)(2^{m-1} + 1)$.', porque: 'Teorema Fundamental; dos potencias de 2 que difieren en $2 \\cdot$impar son $2$ y $2^k$.' },
        { texto: 'Con $m = 1$ saldría $q = 0$. Con $m \\ge 2$, los dos factores son impares y coprimos (difieren en 2), y su producto es una potencia de $q$: el menor tiene que ser 1, así que $m = 2$ y $q^2 = 3$, imposible. Solo queda $n = 1$ (por ejemplo, $2 + 7 = 3^2$).', porque: 'Dos potencias coprimas del mismo primo: una de ellas es $q^0 = 1$.' },
      ],
      respuesta: '$n = 1$',
      tecnica: 'Cuando un primo al cuadrado es igual a algo, sus únicos divisores ($1$, $r$, $r^2$) dejan muy pocas opciones: busca una factorización del otro lado.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Sean 3 enteros positivos $a, b, c$, tales que $a + b = c$. Sea $g = (a, b)$. Además, sea $a = gA$ y $b = gB$, demuestre que existe $C$ tal que $c = gC$, $A + B = C$ y $A$, $B$ y $C$ son primos relativos dos a dos.',
      conceptos: ['2-1-mcd', '2-2-combinaciones'],
      pistas: [
        `Es sobre el ${enlace('2-1-mcd', 'máximo común divisor')} y la ${enlace('2-2-combinaciones', 'identidad de Bézout')} (Libro II).`,
        'Para encontrar $C$, saca factor común $g$ en $a + b$.',
        'Bézout: $ax + by = g$. Divide entre $g$. ¿Qué dice eso de $A$ y $B$?',
        'Sustituye $A = C - B$ (o $B = C - A$) en la combinación de Bézout para obtener $(C, B) = 1$ y $(A, C) = 1$.',
      ],
      solucion: [
        { texto: '$c = a + b = gA + gB = g(A + B)$. Con $C = A + B$ se tiene $c = gC$.', porque: 'Factor común.' },
        { texto: 'Por Bézout, $ax + by = g$ para ciertos enteros $x, y$. Dividiendo entre $g$: $Ax + By = 1$, luego $(A, B) = 1$.', porque: 'Si una combinación entera vale 1, el mcd es 1.' },
        { texto: 'Sustituyendo $A = C - B$: $Cx + B(y - x) = 1$, luego $(B, C) = 1$. Sustituyendo $B = C - A$: $A(x - y) + Cy = 1$, luego $(A, C) = 1$.', porque: 'Mismo argumento: hay una combinación que vale 1.' },
      ],
      tecnica: 'Para probar que dos números son coprimos, escribe 1 como combinación de ellos; una combinación de Bézout se reutiliza cambiando una variable por otra.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Calcule: $\\sum_{i=1}^{2n} i$ tal que $(i, n) = 1$.',
      conceptos: ['5-6-reducido', '2-1-mcd'],
      visualizar: visTC1p3,
      pistas: [
        `Aparece la ${enlace('5-6-reducido', 'función de Euler')} (Libro V): cuántos números son coprimos con $n$.`,
        '¿Cuántos sumandos hay? Parte $\\{1, \\ldots, 2n\\}$ en dos tramos de $n$ números.',
        'Si $i$ es coprimo con $n$, ¿qué pasa con $2n - i$?',
        'Empareja cada $i$ con $2n - i$. ¿Cuánto suma cada pareja?',
      ],
      solucion: [
        { texto: 'En $\\{1, \\ldots, n\\}$ y en $\\{n+1, \\ldots, 2n\\}$ hay $\\varphi(n)$ coprimos con $n$ cada uno, porque $(i + n, n) = (i, n)$: en total $2\\varphi(n)$ sumandos.', porque: 'Cada tramo es un sistema completo de residuos módulo $n$.' },
        { texto: 'Si $(i, n) = 1$ entonces $(2n - i, n) = 1$: un divisor común de $2n - i$ y $n$ divide a $i$. Así los coprimos se emparejan: $i \\leftrightarrow 2n - i$.', porque: 'Propiedades del mcd.' },
        { texto: 'Para $n \\ge 2$, ni $n$ ni $2n$ son coprimos con $n$, así que nadie queda emparejado consigo mismo: hay $\\varphi(n)$ parejas, cada una suma $2n$, y el total es $2n\\,\\varphi(n)$. (Con $n = 1$ la suma es $1 + 2 = 3$.)', porque: 'Principio de la suma.' },
      ],
      animacion: animTC1p3,
      respuesta: '$2n\\,\\varphi(n)$ para $n \\ge 2$ (y 3 si $n = 1$)',
      tecnica: 'Para sumar los coprimos con $n$, emparéjalos con su simétrico respecto del centro: todas las parejas suman lo mismo.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: '<em>Variante de la pregunta 1, de la otra versión del examen.</em> Sea $n, a, b > 0$ tal que $(a, b) = 1$. Encuentre $a, b$ si $a + b \\mid a^n + b^n$.',
      conceptos: ['4-1-congruencia', '4-3-operar', '2-1-mcd'],
      pistas: [
        `Trabaja en el ${enlace('4-3-operar', 'reloj')} de $a + b$ (${enlace('4-1-congruencia', 'congruencias')}, Libro IV).`,
        'Módulo $a + b$, ¿a qué es congruente $b$?',
        'Con $b \\equiv -a$: $a^n + b^n \\equiv a^n + (-a)^n$. Separa $n$ par y $n$ impar.',
      ],
      solucion: [
        { texto: 'Módulo $a + b$, $b \\equiv -a$, así que $a^n + b^n \\equiv a^n + (-a)^n$.', porque: 'Las potencias respetan la congruencia.' },
        { texto: 'Si $n$ es impar, $a^n + (-a)^n = 0$: $a + b$ divide siempre. Sirven todos los $a, b$ coprimos.', porque: '$(-a)^n = -a^n$ con $n$ impar.' },
        { texto: 'Si $n$ es par, hace falta $a + b \\mid 2a^n$. Como $(a, a + b) = (a, b) = 1$, también $(a^n, a + b) = 1$, así que $a + b \\mid 2$: $a = b = 1$.', porque: 'Lema de Euclides.' },
      ],
      respuesta: '$n$ impar: todos los $a, b$ coprimos; $n$ par: solo $a = b = 1$',
      tecnica: 'Para estudiar divisibilidad por una suma $a + b$, trabaja módulo $a + b$: allí $b$ es $-a$.',
    },
  ],
};
