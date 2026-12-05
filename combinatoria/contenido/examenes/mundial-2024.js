// Mundial 2024. Enunciados transcritos del PDF original; las soluciones parten de las resueltas a mano que
// acompañan al examen, adaptadas a los contenidos del curso.
import { anim1, anim2, vis3, anim3, vis4, anim4, vis5, anim5, vis6, anim6 } from './animaciones/mundial-2024.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** Repartos de 3 R, 3 A y 3 V en 8 urnas sin vacías (con 8 o con 9 pelotas). */
export function repartosUrnas() {
  const f = (n) => (n <= 1 ? 1 : n * f(n - 1));
  const con8 = 3 * (f(8) / (f(2) * f(3) * f(3)));
  const con9mismo = 3 * 8 * (f(7) / (f(1) * f(3) * f(3)));
  const con9distinto = 3 * 8 * (f(7) / (f(2) * f(2) * f(3)));
  return con8 + con9mismo + con9distinto;
}

/** Subconjuntos de {1, …, n} sin consecutivos y sin 1 y n a la vez: F(n−1) + F(n+1). */
export function sinConsecutivosCirculo(n) {
  const F = [0, 1];
  for (let i = 2; i <= n + 1; i++) F.push(F[i - 1] + F[i - 2]);
  return F[n - 1] + F[n + 1];
}

/** Mínimo de movimientos de las Torres de Hanói con n discos. */
export const hanoi = (n) => 2 ** n - 1;

export default {
  id: 'mundial-2024', titulo: 'Mundial 2024', cabecera: 'Matemática discreta I · Examen Mundial · Curso 2024',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Demuestre que si $a$ y $b$ son números naturales mayores o igual a 1, entonces $a!\\,b! \\mid (a + b)!$',
      conceptos: ['7-6-combinacion', '7-4-permutacion', '7-3-producto'],
      pistas: [
        `Hay una prueba de una línea con ${enlace('7-6-combinacion', 'combinaciones')} y ${enlace('7-4-permutacion', 'permutaciones')} (Libro VII): una división que cuenta algo es entera.`,
        '¿Conoces algún número que se escriba como $\\frac{(a+b)!}{a!\\,b!}$?',
        'Cuenta las filas de $a + b$ personas de dos maneras: directamente, y eligiendo primero qué posiciones ocupa un grupo de $a$ de ellas.',
      ],
      solucion: [
        { texto: 'Se cuentan las filas de $a + b$ personas distintas: hay $(a+b)!$.', porque: 'Permutaciones de $a + b$ elementos.' },
        { texto: 'Se separan en un grupo de $a$ personas y otro de $b$. Una fila queda fijada al decidir qué posiciones son del primer grupo, en qué orden van sus $a$ personas y en qué orden van las otras $b$.', porque: 'Cada fila se obtiene así de una sola manera.' },
        { texto: 'Esas decisiones se toman de $\\binom{a+b}{a}$, $a!$ y $b!$ formas: $(a+b)! = \\binom{a+b}{a}\\,a!\\,b!$.', porque: 'Principio del producto.' },
        { texto: '$\\binom{a+b}{a}$ cuenta subconjuntos, luego es un entero: $a!\\,b!$ divide a $(a+b)!$. (También sale por inducción sobre $a + b$.)', porque: 'Un número de formas es entero.' },
      ],
      animacion: anim1,
      tecnica: 'Si $\\frac{X}{Y}$ es un número de formas de hacer algo, es entero sin hacer cuentas: busca qué cuenta.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: `Solucione la siguiente ecuación: $x^{59} \\equiv 604 \\pmod{2013}$.`,
      conceptos: ['4-4-fermat', '5-4-chino', '5-3-inverso'],
      pistas: [
        `Se combina el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} (Libro IV) con el ${enlace('5-4-chino', 'Teorema Chino del Resto')} y los ${enlace('5-3-inverso', 'inversos')} (Libro V).`,
        'Factoriza 2013 en primos y resuelve la congruencia módulo cada uno; el Teorema Chino junta las respuestas.',
        'Fíjate en que $59 = 60 - 1$, y que $p - 1$ divide a 60 para cada primo $p$ de 2013. ¿Qué es $x^{59}$ entonces?',
        'Si $x^{60} \\equiv 1$, entonces $x^{59} \\equiv x^{-1}$: la ecuación pide el inverso de 604.',
      ],
      solucion: [
        { texto: '$2013 = 3 \\cdot 11 \\cdot 61$. Por el Teorema Chino, basta resolver la ecuación módulo 3, 11 y 61.', porque: 'Los tres primos son distintos.' },
        { texto: 'Módulo 3: $604 \\equiv 1$, así que $3 \\nmid x$ y, por Fermat, $x^2 \\equiv 1$. Entonces $x^{59} = x \\cdot (x^2)^{29} \\equiv x$, y $x \\equiv 1 \\pmod 3$.', porque: 'Si $3 \\mid x$, el lado izquierdo sería 0.' },
        { texto: 'Módulo 11: $11 \\nmid x$, $x^{10} \\equiv 1$ y $x^{60} \\equiv 1$, luego $x^{59} \\equiv x^{-1}$. Como $604 = 55 \\cdot 11 - 1 \\equiv -1$, $x^{-1} \\equiv -1$ y $x \\equiv -1 \\equiv 10 \\pmod{11}$.', porque: 'Pequeño Teorema de Fermat; el inverso de $-1$ es $-1$.' },
        { texto: 'Módulo 61: $x^{60} \\equiv 1$, así que $x^{-1} \\equiv 604 \\equiv 55$ y $x \\equiv 55^{-1}$. Como $55 \\cdot 10 = 550 = 9 \\cdot 61 + 1$, $x \\equiv 10 \\pmod{61}$.', porque: 'El inverso se halla con Euclides o tanteando.' },
        { texto: 'El sistema $x \\equiv 1\\ (3)$, $x \\equiv 10\\ (11)$, $x \\equiv 10\\ (61)$ tiene una única solución módulo 2013, y $x = 10$ cumple las tres: $x \\equiv 10 \\pmod{2013}$.', porque: 'Teorema Chino del Resto.' },
      ],
      animacion: anim2,
      respuesta: '$x \\equiv 10 \\pmod{2013}$',
      tecnica: 'Si el exponente es casi un múltiplo de $p - 1$ para cada primo del módulo, Fermat lo convierte en un inverso; el Teorema Chino hace el resto.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: `Demuestre que, si ${corregido('más', 'mas')} de 1001 enteros son seleccionados del conjunto $\\{1, \\ldots, 2000\\}$ entonces entre los seleccionados hay dos enteros que ${corregido('serán', 'seran')} primos relativos.`,
      conceptos: ['9-5-palomar', '2-1-mcd'],
      visualizar: vis3,
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX), con un dato sencillo sobre el ${enlace('2-1-mcd', 'máximo común divisor')} (Libro II).`,
        '¿Qué parejas de números son siempre primos relativos, sin hacer cuentas?',
        'Reparte $\\{1, \\ldots, 2000\\}$ en casillas de dos números cada una, de forma que dos números de la misma casilla sean coprimos.',
      ],
      solucion: [
        { texto: 'Se reparten los números en las 1000 parejas $(1, 2), (3, 4), \\ldots, (1999, 2000)$.', porque: 'Cada número está en exactamente una pareja.' },
        { texto: 'Se eligen más de 1001 números (bastaría con 1001) y hay 1000 parejas: alguna pareja tiene sus dos números elegidos.', porque: 'Principio del palomar.' },
        { texto: 'Esos dos números son consecutivos, $k$ y $k + 1$, y son coprimos: un divisor común divide a su diferencia, que es 1.', porque: 'Si $d \\mid k$ y $d \\mid k + 1$, entonces $d \\mid 1$.' },
      ],
      animacion: anim3,
      tecnica: 'En el palomar, las casillas se eligen para que dos palomas de la misma casilla cumplan lo pedido: aquí, parejas de consecutivos.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: 'De cuántas formas se pueden repartir 3 pelotas rojas, 3 azules y 3 verdes en 8 urnas de modo que ninguna urna quede vacía y teniendo en cuenta que no es necesario utilizar todas las pelotas.',
      conceptos: ['8-7-repeticion', '7-2-suma', '7-3-producto'],
      visualizar: vis4,
      pistas: [
        `Se cuenta con ${enlace('8-7-repeticion', 'permutaciones con repetición')} (Libro VIII) y los principios de la ${enlace('7-2-suma', 'suma')} y del ${enlace('7-3-producto', 'producto')} (Libro VII).`,
        '¿Cuántas pelotas hacen falta como mínimo para no dejar urnas vacías? Eso deja muy pocos casos.',
        'Con 8 pelotas, cada urna lleva una: el reparto es una palabra de 8 letras. ¿Qué pelota sobra?',
        'Con 9, una urna lleva dos. Separa según si esas dos son del mismo color o no.',
      ],
      solucion: [
        { texto: 'Para que ninguna de las 8 urnas quede vacía hacen falta al menos 8 pelotas: se usan 8 o las 9.', porque: 'Cada urna necesita una pelota.' },
        { texto: 'Con 8 pelotas, una por urna, sobra una pelota de alguno de los 3 colores. Si sobra una roja, el reparto es una palabra con 2 R, 3 A, 3 V: $\\frac{8!}{2!\\,3!\\,3!} = 560$. En total $3 \\cdot 560 = 1680$.', porque: 'Permutaciones con repetición; los tres colores se tratan igual.' },
        { texto: 'Con 9, una urna lleva 2 pelotas. Si son del mismo color: 3 colores, 8 urnas y las otras 7 pelotas en las otras 7 urnas, $\\frac{7!}{1!\\,3!\\,3!} = 140$: $3 \\cdot 8 \\cdot 140 = 3360$.', porque: 'Principio del producto.' },
        { texto: 'Si son de colores distintos: 3 parejas de colores, 8 urnas y $\\frac{7!}{2!\\,2!\\,3!} = 210$: $3 \\cdot 8 \\cdot 210 = 5040$.', porque: 'Principio del producto.' },
        { texto: 'En total, $1680 + 3360 + 5040 = 10080$ repartos.', porque: 'Principio de la suma: los casos no se solapan.' },
      ],
      animacion: anim4,
      respuesta: '10080',
      tecnica: 'Con objetos repetidos en cajas distintas, fija primero cuántos objetos van en cada caja; luego cada caso es una palabra con letras repetidas.',
    },
    {
      id: 'p5', numero: 5,
      fueraDelCurso: true,
      enunciado: 'Determine una relación de recurrencia que permita calcular la cantidad de subconjuntos de $\\{1, 2, \\ldots, n\\}$ que no contienen 2 enteros consecutivos y ni a 1 y a $n$ simultáneamente. Establezca la relación en términos de relaciones de recurrencia ya conocidas.',
      conceptos: ['7-2-suma', '8-9-composiciones'],
      visualizar: vis5,
      pistas: [
        `Las recurrencias no se dieron en el curso, pero esta se monta solo con el ${enlace('7-2-suma', 'principio de la suma')}: separar en casos.`,
        'Primero olvida la condición de 1 y $n$: ¿cuántos subconjuntos de $\\{1, \\ldots, m\\}$ no tienen consecutivos? Separa según si contienen a $m$.',
        'Ahora separa los del problema según si contienen a $n$ o no. ¿Qué números quedan prohibidos en cada caso?',
        'Si $n$ está, no pueden estar ni $n - 1$ ni 1. ¿Qué conjunto queda libre?',
      ],
      solucion: [
        { texto: 'Sea $C_m$ el número de subconjuntos de $\\{1, \\ldots, m\\}$ sin consecutivos. Si no contienen a $m$, son de $\\{1, \\ldots, m-1\\}$; si lo contienen, no tienen $m - 1$: $C_m = C_{m-1} + C_{m-2}$, con $C_1 = 2$, $C_2 = 3$. Es la sucesión de Fibonacci: $C_m = F_{m+2}$.', porque: 'Principio de la suma; $F_1 = F_2 = 1$.' },
        { texto: 'Los válidos que no contienen a $n$ son los subconjuntos sin consecutivos de $\\{1, \\ldots, n-1\\}$: $C_{n-1} = F_{n+1}$.', porque: 'Sin $n$, la condición de 1 y $n$ se cumple sola.' },
        { texto: 'Los que contienen a $n$ no tienen ni $n - 1$ ni 1, y el resto es un subconjunto sin consecutivos de $\\{2, \\ldots, n-2\\}$, que tiene $n - 3$ números: $C_{n-3} = F_{n-1}$.', porque: 'Desplazar en 1 no cambia la propiedad de no tener consecutivos.' },
        { texto: '$L_n = F_{n-1} + F_{n+1}$. Como los dos sumandos cumplen la regla de Fibonacci, $L_n = L_{n-1} + L_{n-2}$ para $n \\ge 5$, con $L_3 = 4$, $L_4 = 7$: 11, 18, 29, …', porque: 'Suma de dos sucesiones que cumplen la misma recurrencia.' },
      ],
      animacion: anim5,
      respuesta: '$L_n = F_{n-1} + F_{n+1}$; $L_n = L_{n-1} + L_{n-2}$, con $L_3 = 4$, $L_4 = 7$',
      tecnica: 'Para una condición «en círculo» (el primero y el último también son vecinos), separa según si el último está: cada caso es un problema en línea recta, ya conocido.',
    },
    {
      id: 'p6', numero: 6,
      fueraDelCurso: true,
      enunciado: 'Se tienen $n$ discos y 3 torres, inicialmente todos los discos están en la primera torre ordenados de mayor a menor. El objetivo es pasar todos los discos de la primer torre a la última, utilizando para ello la torre intermedia y teniendo como restricción que en ninguna torre puede haber discos desordenados. Encuentre la relación de recurrencia en su forma cerrada que determine el número mínimo de pasos que se requieren para cumplimentar el objetivo planteado.',
      conceptos: ['1-2-induccion'],
      visualizar: vis6,
      pistas: [
        `Es una recurrencia, que no se dio en el curso; la forma cerrada sale con una ${enlace('1-2-induccion', 'inducción')} sencilla.`,
        'Piensa en el disco más grande. ¿Qué tiene que pasar antes de poder moverlo?',
        'Escribe $a_n$ en función de $a_{n-1}$: los $n - 1$ de encima, el grande y otra vez los $n - 1$.',
        'Suma 1 a los dos lados de la recurrencia. ¿Qué le pasa a $a_n + 1$?',
      ],
      solucion: [
        { texto: 'Para mover el disco más grande, los otros $n - 1$ tienen que estar juntos en otra torre (en la de destino del grande no puede haber nada): eso cuesta al menos $a_{n-1}$ movimientos.', porque: 'Encima del grande no puede haber nada, ni en su torre de llegada.' },
        { texto: 'Luego se mueve el grande y hay que volver a llevar los $n - 1$ encima de él: al menos $a_{n-1}$ más. Haciéndolo así se consigue: $a_n = 2a_{n-1} + 1$, con $a_1 = 1$.', porque: 'La cota se alcanza moviendo los $n - 1$ de la forma óptima.' },
        { texto: 'Sumando 1: $a_n + 1 = 2(a_{n-1} + 1)$. La cantidad $a_n + 1$ se duplica en cada paso y empieza en $a_1 + 1 = 2$.', porque: 'Se reescribe la recurrencia.' },
        { texto: 'Por inducción, $a_n + 1 = 2^n$: el mínimo es $a_n = 2^n - 1$.', porque: 'Inducción sobre $n$.' },
      ],
      animacion: anim6,
      respuesta: '$a_n = 2a_{n-1} + 1$; en forma cerrada, $a_n = 2^n - 1$',
      tecnica: 'En una recurrencia del tipo $a_n = 2a_{n-1} + c$, suma la constante adecuada para que la sucesión se duplique: la forma cerrada aparece sola.',
    },
  ],
};
