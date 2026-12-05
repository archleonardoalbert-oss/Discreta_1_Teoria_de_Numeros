// Extraordinario 2025. Enunciados transcritos del PDF original; las erratas se corrigen y quedan marcadas.
import { vis1, anim1, vis2, anim2, vis3, anim3, vis4, anim4, vis5, anim5 } from './animaciones/extra-2025.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** Listas ternarias de largo n sin la sublista consecutiva 012: a_n = 3a_{n−1} − a_{n−3}. */
export function ternarias(n) {
  const a = [1, 3, 9];
  for (let i = 3; i <= n; i++) a.push(3 * a[i - 1] - a[i - 3]);
  return a[n];
}

/** Visitantes del parque i (BigInt) el día n, contando el 1 de enero como día 1: i + (1 − (−2)^(n−1)) ⁄ 3. */
export const visitantesParque = (i, n) => BigInt(i) + (1n - (-2n) ** BigInt(n - 1)) / 3n;

/** Total de los 500 parques el día n. */
export function totalVisitantes(n) {
  let t = 0n;
  for (let i = 1n; i <= 500n; i++) t += visitantesParque(i, n);
  return t;
}

export default {
  id: 'extra-2025', titulo: 'Extraordinario 2025', cabecera: 'Matemática discreta I · Examen extraordinario · Curso 2025',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Enuncie y demuestre el pequeño teorema de Fermat utilizando inducción matemática.',
      conceptos: ['4-4-fermat', '1-2-induccion', '8-2-binomio'],
      visualizar: vis1,
      pistas: [
        `Juntas tres paradas: el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} (Libro IV), la ${enlace('1-2-induccion', 'inducción')} (Libro I) y el ${enlace('8-2-binomio', 'binomio de Newton')} (Libro VIII).`,
        'Usa la forma $a^p \\equiv a \\pmod p$, que vale para todo $a$, y haz inducción en $a$. El paso es pasar de $a^p$ a $(a + 1)^p$.',
        'Desarrolla $(a + 1)^p$ con el binomio. ¿Qué tienen en común los coeficientes $\\binom{p}{k}$ con $0 < k < p$?',
        'En $\\binom{p}{k} = \\frac{p!}{k!\\,(p-k)!}$, el primo $p$ está arriba. ¿Puede estar abajo?',
      ],
      solucion: [
        { texto: '<b>Enunciado.</b> Si $p$ es primo, $a^p \\equiv a \\pmod p$ para todo entero $a$; y si $p \\nmid a$, $a^{p-1} \\equiv 1 \\pmod p$. Se demuestra la primera forma para $a \\ge 0$ por inducción en $a$. Base: $0^p = 0$.', porque: 'La segunda forma sale de la primera cancelando $a$, que es invertible módulo $p$.' },
        { texto: 'Paso: se supone $a^p \\equiv a \\pmod p$. Por el binomio, $(a + 1)^p = \\sum_{k=0}^{p} \\binom{p}{k} a^k$.', porque: 'Binomio de Newton.' },
        { texto: 'Para $0 < k < p$, $p \\mid \\binom{p}{k}$: $p$ divide al numerador $p!$ y no al denominador $k!\\,(p-k)!$, que solo tiene factores menores que $p$.', porque: 'Lema de Euclides: un primo que divide a un producto divide a algún factor.' },
        { texto: 'Módulo $p$ solo quedan los extremos: $(a + 1)^p \\equiv a^p + 1$.', porque: 'Los términos con $0 < k < p$ son múltiplos de $p$.' },
        { texto: 'Por la hipótesis, $(a + 1)^p \\equiv a + 1 \\pmod p$, y queda probado para todo $a \\ge 0$. Un $a$ negativo es congruente con algún $r \\ge 0$, y $a^p \\equiv r^p \\equiv r \\equiv a$.', porque: 'Las congruencias se pueden elevar a potencias.' },
      ],
      animacion: anim1,
      tecnica: 'Para demostrar algo «para todo $a$» módulo un primo, la inducción en $a$ junto con el binomio funciona porque casi todos los coeficientes $\\binom{p}{k}$ desaparecen.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: `Sea $d$ un divisor del número $a$, que no sea divisible por el cuadrado de un número entero superior a 1 y tampoco por los números primos menores que $n$ y sea $x$ el número de divisores primos distintos del número $d$.
<ol class="incisos" type="a">
<li>Demuestre que, los múltiplos de $d$ que a su vez se pueden expresar como ${corregido('el producto', 'el productos')} de $n$ números consecutivos, se puede clasificar en $n^x$ clases.</li>
<li>Demuestre que para cada descomposición de $d$ en $n$ factores ($d = d_1 \\times d_2 \\times \\ldots \\times d_n$) existe sólo una forma en la que el factor $i$-ésimo de $d$ ${corregido('divide al', 'divide al divide al')} $i$-ésimo término en el producto de $n$ términos consecutivos.</li>
<li>Apoyándote en las demostraciones anteriores, demuestre que en la sucesión: ${corregido('$$1 \\cdot 2 \\cdot \\ldots \\cdot n,\\ 2 \\cdot 3 \\cdot \\ldots \\cdot (n + 1),\\ \\ldots,\\ a \\cdot (a + 1) \\cdot \\ldots \\cdot (a + n - 1)$$', 'el último factor es (a + n + 1)')} hay $n^x \\cdot \\frac{a}{d}$ números que son múltiplos de $d$.</li>
</ol>`,
      conceptos: ['3-2-fundamental', '5-4-chino', '7-3-producto', '1-4-divisibilidad'],
      visualizar: vis2,
      pistas: [
        `Es divisibilidad con primos: el ${enlace('3-2-fundamental', 'Teorema Fundamental')} (Libro III), el ${enlace('5-4-chino', 'Teorema Chino del Resto')} (Libro V) y el ${enlace('7-3-producto', 'principio del producto')} para contar clases.`,
        'Como $d$ no tiene cuadrados, $d \\mid N$ si y solo si cada primo de $d$ divide a $N$. Y un primo divide a un producto si y solo si divide a algún factor.',
        'Los primos de $d$ son todos $\\ge n$. ¿Cuántos múltiplos de un $p \\ge n$ caben entre $n$ números consecutivos?',
        'Para c): fijada una clase, cada primo te da una congruencia para $m$. ¿Qué dice el Teorema Chino de ese sistema?',
      ],
      solucion: [
        { texto: '<b>a)</b> Sea $N = m(m+1)\\cdots(m+n-1)$ múltiplo de $d$ y $p$ un primo de $d$. Como $p \\mid N$, $p$ divide a algún factor; y como dos factores distan menos de $n \\le p$, divide a <b>exactamente uno</b>.', porque: 'Lema de Euclides; dos múltiplos de $p$ distan al menos $p$.' },
        { texto: 'La clase de $N$ es la regla «primo $\\mapsto$ posición del factor que divide». Son funciones de los $x$ primos en $n$ posiciones: $n^x$ clases.', porque: 'Principio del producto: $n$ opciones por cada uno de los $x$ primos.' },
        { texto: '<b>b)</b> Una descomposición $d = d_1 \\cdots d_n$ con $d$ sin cuadrados reparte cada primo en un único $d_i$. «$d_i$ divide al término $i$» dice justo «los primos de $d_i$ van a la posición $i$»: es una clase, y solo una.', porque: 'Teorema Fundamental: los $d_i$ son productos de conjuntos disjuntos de primos de $d$.' },
        { texto: '<b>c)</b> Fijada una clase, el primo $p$ en la posición $j$ pide $m + j - 1 \\equiv 0 \\pmod p$. Los primos de $d$ son coprimos dos a dos, y por el Teorema Chino hay una única solución $m$ módulo $d$.', porque: 'Teorema Chino del Resto.' },
        { texto: 'Como $d \\mid a$, $m = 1, \\ldots, a$ recorre $\\frac{a}{d}$ bloques de $d$ consecutivos, y en cada bloque hay una solución por clase. Las clases no se solapan (cada primo divide a un solo factor): en total, $n^x \\cdot \\frac{a}{d}$ múltiplos de $d$.', porque: 'Cada bloque de $d$ consecutivos es un sistema completo de residuos módulo $d$.' },
      ],
      animacion: anim2,
      tecnica: 'Con un divisor sin cuadrados se trabaja primo a primo: cada primo da una condición, y el Teorema Chino las junta en una sola congruencia módulo $d$.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Demuestre utilizando razonamientos combinatorios (encuentre un problema tal que ambos miembros son su solución) que: $$\\sum_{k=1}^{n} \\binom{n}{k}^2 k^2 = \\binom{2n-2}{n-1} n^2$$',
      conceptos: ['8-5-lider', '8-3-simetria', '7-3-producto'],
      visualizar: vis3,
      pistas: [
        `Razonamiento combinatorio de doble conteo, como en el ${enlace('8-5-lider', 'comité con líder')} y ${enlace('8-3-simetria', 'elegir es dejar fuera')} (Libro VIII).`,
        'Parte el sumando: $\\binom{n}{k}^2 k^2 = \\left(k\\binom{n}{k}\\right) \\cdot \\left(k\\binom{n}{n-k}\\right)$. Cada factor es «un grupo con un elegido especial».',
        'Imagina dos poblaciones de $n$: de una tomas $k$ y de la otra $n - k$, para un comité de $n$. ¿Quiénes pueden ser los dos «especiales»?',
        'Uno especial puede estar <em>dentro</em> del comité y el otro <em>fuera</em>: hay $k$ personas de la segunda población que se quedan fuera.',
      ],
      solucion: [
        { texto: 'Problema: hay $n$ hombres y $n$ mujeres. ¿De cuántas formas se elige un comité de $n$ personas con un capitán hombre del comité y una suplente mujer de fuera del comité?', porque: 'Se busca un problema cuyas dos cuentas sean los dos lados.' },
        { texto: 'Por el número $k$ de hombres del comité: $\\binom{n}{k}$ hombres, $k$ capitanes posibles, $\\binom{n}{n-k} = \\binom{n}{k}$ mujeres y $k$ suplentes posibles entre las que quedan fuera. Sumando sobre $k$ sale $\\sum_k \\binom{n}{k}^2 k^2$.', porque: 'Principios de la suma y del producto, y simetría $\\binom{n}{n-k} = \\binom{n}{k}$.' },
        { texto: 'Otra forma: primero el capitán ($n$) y la suplente ($n$); faltan $n - 1$ miembros, elegidos entre las $2n - 2$ personas restantes: $\\binom{2n-2}{n-1}$. En total, $\\binom{2n-2}{n-1} n^2$.', porque: 'Principio del producto. La suplente queda fuera, así que el comité sale de los otros $2n - 2$.' },
        { texto: 'Las dos cuentas resuelven el mismo problema, así que son iguales.', porque: 'Doble conteo.' },
      ],
      animacion: anim3,
      tecnica: 'Cuando un sumando trae $k\\binom{n}{k}$, piensa en «un grupo de $k$ con un jefe». Si el factor $k$ aparece dos veces, busca un segundo especial, quizá fuera del grupo.',
    },
    {
      id: 'p4', numero: 4,
      fueraDelCurso: true,
      enunciado: `${corregido('Dé', 'De')} una relación de recurrencia para calcular el número de listas ternarias de tamaño $n$ que no tienen una sublista consecutiva 012.`,
      conceptos: ['7-2-suma', '8-1-palabras'],
      visualizar: vis4,
      pistas: [
        `Las relaciones de recurrencia no se dieron en el curso, pero esta sale solo contando: ${enlace('8-1-palabras', 'palabras')} y el ${enlace('7-2-suma', 'principio de la suma')} (en su forma de resta).`,
        'Construye las listas buenas de largo $n$ añadiendo un símbolo al final de una buena de largo $n - 1$. ¿Cuántas salen, y cuáles sobran?',
        'Una que sobra tiene 012 justo al final. ¿Qué queda al quitarle esos tres símbolos?',
        'Comprueba que el 012 no puede «montarse» sobre sí mismo: ¿algún final de 012 es también un principio de 012?',
      ],
      solucion: [
        { texto: 'Sea $a_n$ el número de listas buenas (sin 012) de largo $n$. Quitando el último símbolo de una buena queda una buena de largo $n - 1$.', porque: 'Si la corta tuviera un 012, la larga también.' },
        { texto: 'Añadiendo un símbolo cualquiera a una buena de largo $n - 1$ salen $3a_{n-1}$ listas; son todas las buenas de largo $n$ más algunas que tienen un 012.', porque: 'Principio del producto.' },
        { texto: 'Las que sobran tienen el 012 al final (antes no había) y son «buena de largo $n - 3$» seguida de 012. Hay $a_{n-3}$.', porque: 'Un 012 que no está al final ya estaba en la lista de largo $n - 1$.' },
        { texto: 'Cada buena de largo $n - 3$ seguida de 012 es de las que sobran: el 012 final no puede solaparse con otro 012, porque ningún final propio de 012 (2 o 12) es un principio de 012 (0 o 01).', porque: 'Así la lista de largo $n - 1$ que la genera es buena.' },
        { texto: '$a_n = 3a_{n-1} - a_{n-3}$ para $n \\ge 3$, con $a_0 = 1$, $a_1 = 3$, $a_2 = 9$: 26, 75, 216, 622, 1791, 5157, …', porque: 'Principio de la resta.' },
      ],
      animacion: anim4,
      respuesta: '$a_n = 3a_{n-1} - a_{n-3}$, con $a_0 = 1$, $a_1 = 3$, $a_2 = 9$',
      tecnica: 'Para palabras que evitan un patrón, construye por el final y resta las que crean el patrón justo ahí. Comprueba antes si el patrón puede solaparse consigo mismo.',
    },
    {
      id: 'p5', numero: 5,
      fueraDelCurso: true,
      enunciado: `Se conoce que la cantidad de personas que asisten a cada parque de una ciudad a partir del 3 de enero es, por cada día, igual al doble de la cantidad que había dos días atrás menos la cantidad que había el día anterior. Se conoce también que en la ciudad hay 500 parques, numerados del 1 al 500 sin repetición, y que cada uno de ellos recibió el 1ro de enero de 2024 un número de visitantes que coincide con la numeración de dicho parque y que al día siguiente recibieron un visitante más. ${corregido('¿Cuántos', 'Cuántos')} visitantes en total visitaron los parques el 31 de diciembre de 2024${corregido('?', '.')}`,
      conceptos: ['1-2-induccion', '4-1-congruencia'],
      visualizar: vis5,
      pistas: [
        `Es una recurrencia, que no se dio en el curso; pero se puede esquivar con una ${enlace('1-2-induccion', 'inducción')} sencilla y una suma geométrica.`,
        'Llama $x_n$ a los visitantes del día $n$ de un parque. No mires $x_n$: mira el cambio $x_n - x_{n-1}$.',
        'Usa la regla para escribir $x_n - x_{n-1}$ en función de $x_{n-1} - x_{n-2}$.',
        'Con los cambios en la mano, $x_n$ es el primer día más todos los cambios. Y cuidado: 2024 es bisiesto.',
      ],
      solucion: [
        { texto: 'Para el parque $i$: $x_1 = i$, $x_2 = i + 1$ y $x_n = 2x_{n-2} - x_{n-1}$. El 31 de diciembre de 2024 es el día 366, porque el año es bisiesto.', porque: '$31 \\cdot 7 + 30 \\cdot 4 + 29 = 366$.' },
        { texto: 'El cambio diario cumple $x_n - x_{n-1} = 2x_{n-2} - 2x_{n-1} = -2\\,(x_{n-1} - x_{n-2})$, y el primero es $x_2 - x_1 = 1$. Por inducción, $x_n - x_{n-1} = (-2)^{n-2}$.', porque: 'Se resta $x_{n-1}$ a los dos lados de la regla.' },
        { texto: 'Sumando los cambios: $x_n = i + \\sum_{j=0}^{n-2} (-2)^j = i + \\frac{1 - (-2)^{n-1}}{3}$.', porque: 'Suma telescópica y suma geométrica de razón $-2$.' },
        { texto: 'Día 366: $x_{366} = i + \\frac{1 + 2^{365}}{3}$, que es entero porque $2^{365} \\equiv (-1)^{365} = -1 \\pmod 3$.', porque: '$(-2)^{365} = -2^{365}$.' },
        { texto: 'Sumando sobre los parques: $\\sum_{i=1}^{500} x_{366} = \\frac{500 \\cdot 501}{2} + 500 \\cdot \\frac{2^{365} + 1}{3} = 125\\,250 + 500 \\cdot \\frac{2^{365} + 1}{3}$.', porque: 'Suma de Gauss.' },
      ],
      animacion: anim5,
      respuesta: '$125\\,250 + 500 \\cdot \\dfrac{2^{365} + 1}{3}$ visitantes',
      tecnica: 'Si una regla mezcla los dos días anteriores, mira las diferencias: muchas veces cada una es un múltiplo fijo de la anterior, y todo se reduce a una suma geométrica.',
    },
  ],
};
