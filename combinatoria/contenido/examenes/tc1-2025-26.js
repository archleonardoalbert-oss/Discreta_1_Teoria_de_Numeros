// TC-1 de Matemática Discreta 1, curso 2025-26. Las soluciones parten de las respuestas resueltas a mano.
import { animTC1p1 } from './animaciones/tc-2025-26.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** φ(np) a partir de n, p y φ(n), sin factorizar. */
export const phiNP = (n, p, phiN) => (n % p === 0 ? p * phiN : (p - 1) * phiN);

export default {
  id: 'tc1-2025-26', titulo: 'Trabajo de control 1', cabecera: 'Matemática Discreta 1 · TC-1 · Curso 2025-26',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: `Sean $p, n$ enteros positivos, $p$ un primo. Asumiendo que se conocen los valores de $p, n, \\phi(p), \\phi(n)$ calcule $\\phi(np)$, de su respuesta en función de los valores conocidos, no utilice la descomposición en primos para realizar este ${corregido('cálculo', 'calculo')}.`,
      conceptos: ['5-6-reducido', '5-8-multiplicativas', '5-1-residuos'],
      pistas: [
        `Es sobre la ${enlace('5-6-reducido', 'función de Euler')} y su ${enlace('5-8-multiplicativas', 'multiplicatividad')} (Libro V).`,
        'Separa dos casos: $p \\nmid n$ y $p \\mid n$. En el primero, $\\varphi$ es multiplicativa.',
        'Si $p \\mid n$, ¿qué relación hay entre «coprimo con $np$» y «coprimo con $n$»?',
        'Parte $\\{1, \\ldots, np\\}$ en $p$ tramos de $n$ números seguidos. ¿Cuántos coprimos con $n$ hay en cada tramo?',
      ],
      solucion: [
        { texto: 'Si $p \\nmid n$: $(n, p) = 1$ y, por ser $\\varphi$ multiplicativa, $\\varphi(np) = \\varphi(n)\\varphi(p) = (p - 1)\\varphi(n)$.', porque: '$\\varphi(p) = p - 1$ para $p$ primo.' },
        { texto: 'Si $p \\mid n$: $(a, np) = 1 \\iff (a, n) = 1$. Si $(a, np) = 1$, claramente $(a, n) = 1$; si $(a, n) = 1$, como $p \\mid n$ también $(a, p) = 1$, y entonces $(a, np) = 1$.', porque: 'Un primo que divide a $np$ divide a $n$ o a $p$.' },
        { texto: '$\\{1, \\ldots, np\\}$ son $p$ tramos $\\{kn + 1, \\ldots, kn + n\\}$, cada uno un sistema completo de residuos módulo $n$ con $\\varphi(n)$ coprimos con $n$.', porque: '$(kn + r, n) = (r, n)$.' },
        { texto: 'Así $\\varphi(np) = p\\,\\varphi(n)$ cuando $p \\mid n$.', porque: 'Principio de la suma sobre los $p$ tramos.' },
      ],
      animacion: animTC1p1,
      respuesta: '$\\varphi(np) = (p - 1)\\,\\varphi(n)$ si $p \\nmid n$; $\\ p\\,\\varphi(n)$ si $p \\mid n$',
      tecnica: 'Para contar coprimos sin factorizar, parte el rango en tramos que sean sistemas completos de residuos: cada tramo aporta lo mismo.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Calcule el resto de $(20!)^{46}$ al dividirlo por 23.',
      conceptos: ['3-4-wilson', '4-4-fermat', '5-3-inverso'],
      pistas: [
        `Junta el ${enlace('3-4-wilson', 'Teorema de Wilson')} (Libro III) con el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} (Libro IV).`,
        'Wilson da $22! \\bmod 23$. ¿Cómo pasas de $22!$ a $20!$?',
        '$22! = 22 \\cdot 21 \\cdot 20!$, y en el reloj de 23, $22 \\equiv -1$, $21 \\equiv -2$.',
        'Para el exponente 46, Fermat: $(20!)^{22} \\equiv 1$.',
      ],
      solucion: [
        { texto: 'Por Wilson, $22! \\equiv -1 \\pmod{23}$. Como $22 \\equiv -1$ y $21 \\equiv -2$: $(-1)(-2) \\cdot 20! = 2 \\cdot 20! \\equiv -1$.', porque: 'Teorema de Wilson.' },
        { texto: 'Multiplicando por 12, el inverso de 2 módulo 23 ($2 \\cdot 12 = 24 \\equiv 1$): $20! \\equiv -12 \\equiv 11 \\pmod{23}$.', porque: 'Inverso módulo un primo.' },
        { texto: 'Por Fermat, $(20!)^{22} \\equiv 1$, luego $(20!)^{44} \\equiv 1$ y $(20!)^{46} \\equiv (20!)^2 \\equiv 11^2 = 121 = 5 \\cdot 23 + 6$.', porque: '$23 \\nmid 20!$.' },
      ],
      respuesta: '6',
      tecnica: 'Con un factorial casi completo módulo un primo, Wilson da su valor; los factores que faltan son $-1, -2, \\ldots$ y se despejan con inversos.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Si $n$ es un entero mayor que 1 demuestre que $n$ no divide a $2^n - 1$.',
      conceptos: ['4-4-fermat', '2-2-combinaciones', '1-6-primos'],
      pistas: [
        `Combina el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} con la ${enlace('2-2-combinaciones', 'identidad de Bézout')} (Libros II y IV).`,
        'Si $n$ es par no puede dividir a un impar. Para $n$ impar, mira su menor divisor primo $p$.',
        'Si $n \\mid 2^n - 1$, entonces $2^n \\equiv 1 \\pmod p$; y por Fermat, $2^{p-1} \\equiv 1$. ¿Qué es $(n, p - 1)$?',
        'Como $p$ es el menor primo de $n$, $(n, p - 1) = 1$. Usa Bézout en los exponentes.',
      ],
      solucion: [
        { texto: 'Si $n$ es par, no divide a $2^n - 1$, que es impar. Sea $n$ impar y $p$ su menor divisor primo; supongamos que $n \\mid 2^n - 1$. Entonces $2^n \\equiv 1 \\pmod p$.', porque: 'Si $n$ divide, también $p$.' },
        { texto: 'Por Fermat, $2^{p-1} \\equiv 1 \\pmod p$. Además $(n, p - 1) = 1$: un primo común dividiría a $n$ y sería menor que $p$.', porque: 'Todos los primos de $p - 1$ son menores que $p$.' },
        { texto: 'Por Bézout, $nx + (p - 1)y = 1$ con enteros $x, y$; elevando: $2 = 2^{nx}\\,2^{(p-1)y} \\equiv 1^x \\cdot 1^y = 1 \\pmod p$ (con exponentes negativos se usa el inverso de 2).', porque: 'Las congruencias se pueden elevar a potencias.' },
        { texto: 'Así $p \\mid 2 - 1 = 1$, absurdo. Ningún $n > 1$ divide a $2^n - 1$.', porque: 'Reducción al absurdo.' },
      ],
      tecnica: 'Si $a^m \\equiv 1$ y $a^k \\equiv 1$, entonces $a^{(m, k)} \\equiv 1$: Bézout en los exponentes. Elegir el menor primo de $n$ hace que ese mcd sea 1.',
    },
  ],
};
