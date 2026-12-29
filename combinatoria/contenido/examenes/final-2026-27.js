// Examen Final de Matemática Discreta I, curso 2026-2027 (`Examen.pdf` de la carpeta Pruebas).
import { animP2, visP3, animP3, visP4, animP4, visP5 } from './animaciones/final-2026-27.js';
export { coteja } from '../taller/examen.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const taller = (id, t) => `<a class="enlace-taller" href="maquina.html?r=${id}&ref=1">${t}</a>`;

/** Las sumas parciales a₁, a₁ + a₂, … de una lista. */
export const sumasParciales = (a) => { let s = 0; return a.map((x) => (s += x)); };
/** Para n par: (n, 1, n − 2, 3, n − 4, 5, …, 2, n − 1); sus sumas parciales recorren todos los restos módulo n. */
export const permutacionResidual = (n) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? n - i : i));
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** El decisor de la pregunta 6: ¿es n un contraejemplo de Goldbach? Siempre termina: a lo sumo n pruebas de primalidad. */
export const enC = (n) => { if (n < 4 || n % 2) return false; for (let p = 2; p <= n - 2; p++) if (esPrimo(p) && esPrimo(n - p)) return false; return true; };

export default {
  id: 'final-2026-27', titulo: 'Examen Final 2026-27', cabecera: 'Matemática Discreta I · Examen Final · Curso&nbsp;2026\u20112027',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Halle el mayor entero que divide a $n^{13} - n$ para todo entero $n$.',
      conceptos: ['4-4-fermat', '3-2-fundamental', '1-4-divisibilidad'],
      pistas: [
        `Hacen falta el ${enlace('4-4-fermat', 'Pequeño Teorema de Fermat')} (Libro IV) y la ${enlace('3-2-fundamental', 'factorización en primos')} (Libro III).`,
        'Separa en dos partes: una cota (el número buscado divide a $n^{13} - n$ con un $n$ concreto) y la prueba de que un candidato divide siempre.',
        'Con $n = 2$: el número buscado divide a $2^{13} - 2 = 8190$. Factoriza 8190.',
        'Para un primo $p$ que no divide a $n$, Fermat da $n^{p-1} \\equiv 1 \\pmod p$. ¿Para qué primos eso convierte $n^{12}$ en 1?',
        'No olvides los cuadrados: ¿divide 9 siempre? Prueba con $n = 3$.',
      ],
      solucion: [
        { texto: 'Sea $D$ el mayor entero que divide a todos los $n^{13} - n$. En particular $D \\mid 2^{13} - 2 = 8190 = 2 \\cdot 3^2 \\cdot 5 \\cdot 7 \\cdot 13$.', porque: 'Si divide a todos, divide al de $n = 2$.' },
        { texto: '$9 \\nmid D$: con $n = 3$, $3^{13} - 3 = 3(3^{12} - 1)$, y $3^{12} - 1$ no es múltiplo de 3. Así $D \\mid 2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 13 = 2730$.', porque: '$3^{13} - 3$ tiene un solo factor 3.' },
        { texto: 'Cada $p \\in \\{2, 3, 5, 7, 13\\}$ divide a $n^{13} - n$ para todo $n$. Si $p \\mid n$, es claro. Si no, $p - 1 \\in \\{1, 2, 4, 6, 12\\}$ divide a 12, y por Fermat $n^{12} = (n^{p-1})^{12/(p-1)} \\equiv 1$, luego $n^{13} \\equiv n \\pmod p$.', porque: 'Pequeño Teorema de Fermat: $n^{p-1} \\equiv 1 \\pmod p$ si $p \\nmid n$.' },
        { texto: 'Los cinco primos son distintos, así que su producto 2730 divide a $n^{13} - n$ para todo $n$. Con la cota del paso 2, $D = 2730$.', porque: 'Si primos distintos dividen a un número, su producto también (Teorema Fundamental).' },
      ],
      respuesta: '$2730 = 2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 13$',
      tecnica: 'Para el mayor divisor común de toda una familia: acota con un caso pequeño ($n = 2$, $n = 3$) y luego prueba cada primo candidato con Fermat; $p$ sirve cuando $p - 1$ divide al exponente menos uno.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: '¿Cuántos enteros positivos de tres dígitos no son divisores de 3960?',
      conceptos: ['3-2-fundamental', '7-3-producto', '7-1-emparejar'],
      pistas: [
        `Usa la ${enlace('3-2-fundamental', 'factorización en primos')} (Libro III) para describir los divisores, y ${enlace('7-1-emparejar', 'contar emparejando')} (Libro VII).`,
        'Es más fácil contar al revés: cuántos números de tres cifras <em>sí</em> dividen a 3960, y restarlos de 900.',
        'Los divisores van por parejas: $d \\cdot e = 3960$. Si $d$ tiene tres cifras, ¿entre qué valores queda su pareja $e$?',
      ],
      solucion: [
        { texto: '$3960 = 2^3 \\cdot 3^2 \\cdot 5 \\cdot 11$. Sus divisores son $2^a 3^b 5^c 11^d$ con $0 \\le a \\le 3$, $0 \\le b \\le 2$, $0 \\le c, d \\le 1$: hay $4 \\cdot 3 \\cdot 2 \\cdot 2 = 48$.', porque: 'Teorema Fundamental y principio del producto.' },
        { texto: '$d \\mapsto 3960/d$ empareja los divisores. Y $100 \\le d \\le 999$ equivale a $3{,}96 \\le 3960/d \\le 39{,}6$: los divisores de tres cifras se corresponden con los divisores $e$ entre 4 y 39.', porque: 'Dividir 3960 entre los dos extremos invierte las desigualdades.' },
        { texto: 'Los divisores de 3960 entre 4 y 39 son 4, 5, 6, 8, 9, 10, 11, 12, 15, 18, 20, 22, 24, 30, 33 y 36: hay 16. Así que 3960 tiene 16 divisores de tres cifras (de 110 a 990).', porque: 'Recorriendo las combinaciones de exponentes que dan menos de 40.' },
        { texto: 'Hay $999 - 100 + 1 = 900$ enteros de tres cifras: los que no dividen a 3960 son $900 - 16 = 884$.', porque: 'Complemento.' },
      ],
      animacion: animP2,
      respuesta: '884',
      tecnica: 'Para contar divisores en una franja $[a, b]$, empareja $d$ con $N/d$: la franja se convierte en $[N/b, N/a]$, que suele tener números mucho más pequeños.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Halle todos los enteros positivos $n$ para los que existe una permutación $(a_1, \\ldots, a_n)$ de $(1, \\ldots, n)$ tal que las sumas parciales $a_1, a_1 + a_2, \\ldots, a_1 + \\cdots + a_n$ forman un sistema residual completo módulo $n$.',
      conceptos: ['5-1-residuos', '4-1-congruencia'],
      visualizar: visP3,
      pistas: [
        `Es una pregunta de ${enlace('5-1-residuos', 'sistemas completos de residuos')} (Libro V): $n$ sumas que dejan los $n$ restos posibles, cada uno una vez.`,
        'Llama $S_k = a_1 + \\cdots + a_k$. Para descartar un $n$ basta encontrar dos sumas con el mismo resto.',
        '¿Dónde puede ir el número $n$ en la permutación? Sumar $n$ no cambia el resto.',
        'La última suma no depende de la permutación: $S_n = 1 + 2 + \\cdots + n$. ¿Qué resto deja cuando $n$ es impar?',
        'Para $n$ par, prueba a alternar: un número grande, uno pequeño, otro grande… Mira los restos de las sumas con $n = 4$ o $n = 6$.',
      ],
      solucion: [
        { texto: 'Sea $S_k = a_1 + \\cdots + a_k$. Si $n = a_k$ con $k \\ge 2$, entonces $S_k = S_{k-1} + n \\equiv S_{k-1} \\pmod n$: dos sumas con el mismo resto. Así que $a_1 = n$ y $S_1 \\equiv 0$.', porque: 'En un sistema completo los $n$ restos son distintos.' },
        { texto: 'Si $n > 1$ es impar, $S_n = \\frac{n(n+1)}{2} = n \\cdot \\frac{n+1}{2}$ con $\\frac{n+1}{2}$ entero, luego $S_n \\equiv 0 \\equiv S_1$, y $1 \\ne n$. No existe la permutación. Para $n = 1$ sí: $(1)$.', porque: 'Suma de los $n$ primeros enteros.' },
        { texto: 'Si $n = 2m$ es par, toma $(n, 1, n-2, 3, n-4, 5, \\ldots, 2, n-1)$: en los lugares impares van los pares de mayor a menor y en los pares los impares de menor a mayor. Sus sumas dan los restos $0, 1, -1, 2, -2, \\ldots, m-1, -(m-1), m$: es decir, $S_{2j} \\equiv j$ y $S_{2j+1} \\equiv -j$.', porque: 'Cada paso suma $2j - 1$ y luego $n - 2j \\equiv -2j$: $S_{2j} \\equiv -(j-1) + (2j-1) = j$ y $S_{2j+1} \\equiv j - 2j = -j$.' },
        { texto: 'Esos $n$ restos son distintos: $0$, los $\\pm 1, \\ldots, \\pm (m-1)$ y $m$, que es su propio opuesto módulo $2m$. Forman un sistema completo. Respuesta: $n = 1$ y todos los $n$ pares.', porque: '$j \\not\\equiv -j$ si $0 < j < m$.' },
      ],
      animacion: animP3,
      respuesta: '$n = 1$ y todos los $n$ pares',
      tecnica: 'En un sistema completo no se pueden repetir restos: para descartar casos, busca dos elementos que por fuerza caigan en la misma casilla (aquí, el lugar de $n$ y la suma total).',
    },
    {
      id: 'p4', numero: 4,
      enunciado: 'Diecisiete personas se escriben todas entre sí, y en las cartas solo se tratan tres temas distintos. Demuestre que hay tres personas que hablan del mismo tema entre ellas.',
      conceptos: ['9-5-palomar', '9-8-seis'],
      visualizar: visP4,
      pistas: [
        `Es un problema del ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX), y se apoya en ${enlace('9-8-seis', 'Seis personas')}, que es la misma pregunta con 6 personas y 2 temas.`,
        'Fíjate en una sola persona. ¿Cuántas cartas escribe, y entre cuántos temas se reparten?',
        'Si con al menos 6 personas trata el mismo tema, mira las cartas entre esas 6. Hay dos casos: alguna usa ese tema, o ninguna.',
      ],
      solucion: [
        { texto: 'Fija a una persona $A$. Escribe 16 cartas en 3 temas, así que con al menos $\\lceil 16/3 \\rceil = 6$ personas trata el mismo tema; llámalo $T$.', porque: 'Principio del palomar: si las 16 se repartieran con 5 o menos por tema, serían como mucho 15.' },
        { texto: 'Si dos de esas 6 personas se escriben sobre $T$, junto con $A$ son tres personas que hablan de $T$ entre ellas.', porque: 'Las tres cartas del trío son de tema $T$.' },
        { texto: 'Si no, las cartas entre esas 6 usan solo los otros dos temas. Por «Seis personas», entre 6 personas con cartas de dos temas siempre hay tres que se escriben sobre el mismo. Así que siempre hay un trío.', porque: 'Es el resultado de la parada 9-8 (Libro IX), con los dos temas restantes en lugar de «se conocen» y «no se conocen».' },
      ],
      animacion: animP4,
      tecnica: 'Fija un elemento y aplica el palomar a sus relaciones: queda el mismo problema, más pequeño y con una opción menos. Así se sube de «6 personas y 2 temas» a «17 personas y 3 temas».',
    },
    {
      id: 'p5', numero: 5,
      enunciado: `Una expresión de cotejo es una cadena sobre el alfabeto $\\{0, 1, ?, *\\}$ en la que:
<ul><li>los símbolos 0 y 1 se cotejan consigo mismos;</li><li>el símbolo ? se coteja con exactamente un símbolo, 0 o 1;</li><li>el símbolo $*$ aparece a lo sumo una vez y se coteja con cualquier cantidad de símbolos, incluso cero;</li></ul>
Dada una expresión de cotejo $E$ y una cadena binaria $w$, escribimos $E|w$ para indicar que $E$ es la expresión y $w$ la cadena que se desea cotejar. Por ejemplo, <code>1?*0|10110</code> se acepta porque <code>1?</code> coteja con <code>10</code>, <code>*</code> absorbe <code>11</code> y <code>0</code> coteja con <code>0</code>. Diseñe una máquina de Turing determinista, de una cinta y una cabeza, que acepte exactamente las entradas $E|w$ en las que $w$ satisface la expresión $E$.`,
      conceptos: ['10-2-anatomia', '10-5-ceros-unos', '10-7-aceptar'],
      visualizar: visP5,
      pistas: [
        `Repasa la ${enlace('10-2-anatomia', 'anatomía de una máquina')} y la técnica de ${enlace('10-5-ceros-unos', 'tachar parejas')} (Libro X): emparejar un símbolo de cada lado, tacharlos y volver.`,
        'Si $E$ no tiene $*$, cotejar es comparar símbolo a símbolo, y los dos largos tienen que coincidir. ¿Y si lo tiene?',
        'Con $E = P{*}S$, $w$ casa si y solo si su principio casa con $P$, su final casa con $S$ y le sobran 0 o más símbolos en medio. El principio se puede emparejar de izquierda a derecha y el final de derecha a izquierda.',
        'La máquina recuerda qué símbolo de $E$ acaba de tachar con su estado: uno para «busco un 0», otro para «busco un 1» y otro para «me vale cualquiera».',
        '«Exactamente» incluye rechazar las entradas mal formadas: dos $*$, dos barras o un $?$ dentro de $w$. Una primera pasada puede comprobarlo.',
      ],
      solucion: [
        { texto: '<b>Validar.</b> Una pasada de izquierda a derecha comprueba la forma: símbolos de $\\{0, 1, ?\\}$ con a lo sumo un $*$ (estados $v_0$ y $v_1$), un solo $|$ y después solo 0 y 1 ($v_2$). Si algo falla, no hay regla y la máquina rechaza. Si no, vuelve al principio ($r_0$).', porque: 'Una máquina rechaza al quedarse sin regla en un estado no final.' },
        { texto: '<b>Antes del *.</b> En $a_0$ se busca el primer símbolo de $E$ sin tachar. Si es 0, 1 o ?, se tacha con $X$ y se va hasta $w$ recordándolo en el estado ($c_0$, $c_1$, $c_q$). Allí se tacha con $Y$ el primer símbolo sin tachar de $w$ si casa ($d_0$, $d_1$, $d_q$), y se vuelve ($g_A$).', porque: 'Es la técnica de tachar parejas: cada vuelta empareja un símbolo de $E$ con el siguiente de $w$.' },
        { texto: '<b>E sin *.</b> Si $a_0$ encuentra la barra, $E$ se acabó: acepta si toda $w$ está tachada ($f_0$ llega al blanco solo pasando por $Y$). Si $w$ se acabó antes, $d$ no encuentra símbolo y rechaza.', porque: 'Sin $*$, $E$ y $w$ tienen que tener el mismo largo.' },
        { texto: '<b>Después del *.</b> Si $a_0$ encuentra el $*$, se empareja desde la derecha. $b_2$ toma el último símbolo de $E$ sin tachar (lo marca con $Z$); $e$ corre hasta el final de la cinta; $h$ retrocede saltando las $Y$ y tacha el último símbolo libre de $w$ si casa. Si $b_2$ llega al $*$, acepta: lo que queda sin tachar en medio lo absorbe el $*$.', porque: 'Con $E = P{*}S$, $w$ casa si y solo si casa $P$ con su principio y $S$ con su final, sin solaparse.' },
        { texto: '<b>Por qué no se solapan.</b> Al buscar desde la derecha, $h$ salta las $Y$ del final y para en el primer símbolo libre. Si ya no queda ninguno libre, salta también las $Y$ del principio, llega a la barra y rechaza: $w$ era demasiado corta para $P$ y $S$. La máquina final tiene 23 estados y 97 reglas.', porque: 'Las $Y$ del principio y las del final rodean exactamente a los símbolos libres.' },
      ],
      respuesta: `Una máquina de 23 estados y 97 reglas, comprobada con 3911 entradas. ${taller('ex-cotejo', 'Ábrela en el taller ▸')}`,
      tecnica: 'Si un patrón tiene una parte libre en medio, empareja lo fijo desde los dos extremos: de izquierda a derecha el prefijo y de derecha a izquierda el sufijo. Lo que quede en medio es la parte libre.',
    },
    {
      id: 'p6', numero: 6,
      enunciado: 'La conjetura de Goldbach afirma que todo entero par mayor que 2 es suma de dos números primos. Sea $C = \\{n \\mid n \\in \\mathbb{N},\\ n \\ge 4,\\ n \\text{ es par, }\\allowbreak\\text{y no existen primos }\\allowbreak p, q \\text{ tales que } p + q = n\\}$ el conjunto de sus contraejemplos y sea $P$ el problema que consiste en, dado $n$ en $\\mathbb{N}$, determinar si $n$ pertenece a $C$. Determine si $P$ es semidecidible o no. Demuéstrelo.',
      conceptos: ['11-4-decidir', '11-1-church-turing'],
      pistas: [
        `Repasa la diferencia entre ${enlace('11-4-decidir', 'reconocer y decidir')} (Libro XI) y la ${enlace('11-1-church-turing', 'tesis de Church-Turing')}.`,
        'Ojo con la trampa: nadie sabe si $C$ es vacío, pero eso no es lo que se pregunta. Se pregunta si, dado un $n$ concreto, se puede saber si está en $C$.',
        'Para un $n$ concreto, ¿cuántas parejas $(p, q)$ con $p + q = n$ hay que probar? ¿Es un número finito?',
      ],
      solucion: [
        { texto: 'La pregunta es sobre un $n$ dado, no sobre todo $C$. Saber si $C$ es vacío es la conjetura, que está abierta; pero decidir si un $n$ concreto está en $C$ es otra cosa.', porque: 'Un lenguaje es decidible si una máquina responde sí o no para cada entrada.' },
        { texto: 'Algoritmo: si $n < 4$ o $n$ es impar, $n \\notin C$. Si no, para $p = 2, 3, \\ldots, n - 2$ se comprueba si $p$ y $n - p$ son primos (dividiendo entre los números menores). Si alguna pareja sirve, $n \\notin C$; si ninguna, $n \\in C$.', porque: 'Es la definición de $C$, comprobada pareja a pareja.' },
        { texto: 'El algoritmo siempre termina: hace a lo sumo $n$ pruebas de primalidad, cada una con finitas divisiones. Por la tesis de Church-Turing hay una máquina de Turing que lo ejecuta y siempre para: $P$ es decidible.', porque: 'Tesis de Church-Turing: todo algoritmo se puede hacer con una máquina de Turing.' },
        { texto: 'Todo problema decidible es semidecidible: la misma máquina acepta exactamente los $n \\in C$. Así que $P$ es semidecidible, y esto vale sea cierta o no la conjetura. Si es cierta, $C = \\varnothing$ y la máquina rechaza siempre.', porque: 'Decidir es reconocer con la garantía extra de parar también en el no.' },
      ],
      respuesta: 'Sí: $P$ es decidible, luego semidecidible',
      tecnica: 'Distingue «¿está $n$ en $C$?», una pregunta sobre un objeto que se responde con una búsqueda finita, de «¿es $C$ vacío?», una pregunta sobre infinitos objetos. Que la segunda esté abierta no dice nada de la primera.',
    },
  ],
};
