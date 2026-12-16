// Prueba Extraordinaria de Matemática Discreta I, 2025 (`RE MD 1 2025.pdf` de la carpeta Pruebas). Es el segundo
// extraordinario de 2025: el otro es `extra-2025` (el del Pequeño Teorema de Fermat por inducción).
import { animP3, animP4, visP5 } from './animaciones/extra-2025-b.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** sₙ: cadenas de largo n sobre {a, b, c} sin la subcadena «ab» (sₙ = 3sₙ₋₁ − sₙ₋₂). */
export const cadenasSinAB = (n) => { let [x, y] = [1, 3]; if (n === 0) return 1; for (let i = 1; i < n; i++) [x, y] = [y, 3 * y - x]; return y; };
/** Comités con líder entre n personas y dos opciones por miembro, contando primero al líder. */
export const comiteDosOpciones = (n) => n * 2 * 3 ** (n - 1);

export default {
  id: 'extra-2025-b', titulo: 'Extraordinario 2025 · modelo B', cabecera: 'Prueba Extraordinaria · Matemática Discreta I',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Halle todas las soluciones enteras no negativas de $3^a + 1 = 2^b$.',
      conceptos: ['4-3-operar', '4-2-clases'],
      pistas: [
        `Es una ecuación con potencias: se resuelve ${enlace('4-3-operar', 'operando en el reloj')} (Libro IV), con un módulo bien elegido.`,
        'Si $b$ es grande, $2^b$ es múltiplo de una potencia de 2 grande. ¿Qué restos deja $3^a$ entre 8?',
        'Las potencias de 3 entre 8 van alternando: $1, 3, 1, 3, \\ldots$',
      ],
      solucion: [
        { texto: 'Módulo 8: $3^2 = 9 \\equiv 1$, así que $3^a \\equiv 1$ si $a$ es par y $3^a \\equiv 3$ si es impar. Entonces $3^a + 1 \\equiv 2$ o $4 \\pmod 8$.', porque: 'Las potencias de 3 se repiten cada dos pasos módulo 8.' },
        { texto: 'Si $b \\ge 3$, $2^b \\equiv 0 \\pmod 8$, que no es ni 2 ni 4. Luego $b \\le 2$.', porque: '$8 \\mid 2^b$ para $b \\ge 3$.' },
        { texto: '$b = 0$: $3^a = 0$, imposible. $b = 1$: $3^a = 1$, $a = 0$. $b = 2$: $3^a = 3$, $a = 1$. Las soluciones son $(a, b) = (0, 1)$ y $(1, 2)$.', porque: 'Se revisan los tres casos que quedan.' },
      ],
      respuesta: '$(a, b) = (0, 1)$ y $(1, 2)$',
      tecnica: 'En ecuaciones del tipo $x^a \\pm 1 = y^b$, busca un módulo en el que un lado tome muy pocos valores: aquí, 8 deja a $3^a + 1$ solo dos restos.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Sea $n$ un entero positivo. Si $\\varphi(n) \\mid (n - 1)$, demuestre que $n$ es un entero libre de cuadrados (no existe $d > 1$ tal que $d^2 \\mid n$).',
      conceptos: ['5-6-reducido', '5-8-multiplicativas', '3-2-fundamental'],
      pistas: [
        `Usa la fórmula de la ${enlace('5-6-reducido', 'función de Euler')} a partir de la factorización (${enlace('5-8-multiplicativas', 'φ es multiplicativa')}, Libro V).`,
        'Por reducción al absurdo: supón que $p^2 \\mid n$ para un primo $p$. ¿Qué factor aparece entonces en $\\varphi(n)$?',
        'Si $p$ divide a $\\varphi(n)$ y $\\varphi(n)$ divide a $n - 1$, ¿qué pasa con $p$, que también divide a $n$?',
      ],
      solucion: [
        { texto: 'Si $n$ no es libre de cuadrados, hay un primo $p$ con $p^2 \\mid n$: si $d^2 \\mid n$ con $d > 1$, sirve cualquier primo $p \\mid d$.', porque: 'Teorema Fundamental.' },
        { texto: 'Con $n = p^e m$, $e \\ge 2$ y $p \\nmid m$: $\\varphi(n) = \\varphi(p^e)\\varphi(m) = p^{e-1}(p - 1)\\varphi(m)$, y $p \\mid p^{e-1}$. Así $p \\mid \\varphi(n)$.', porque: '$\\varphi$ es multiplicativa y $\\varphi(p^e) = p^e - p^{e-1}$.' },
        { texto: 'Entonces $p \\mid \\varphi(n) \\mid n - 1$ y $p \\mid n$, luego $p \\mid n - (n - 1) = 1$: absurdo. Por tanto $n$ es libre de cuadrados.', porque: 'La divisibilidad es transitiva y $p$ dividiría a la diferencia.' },
      ],
      tecnica: 'Un primo al cuadrado en $n$ deja una huella en $\\varphi(n)$: el propio primo. Si $\\varphi(n)$ divide a algo coprimo con $n$, esa huella no puede estar.',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Encuentre una relación de recurrencia lineal de orden $k$ con coeficientes constantes que calcule la cantidad de cadenas de longitud $n$ sobre el alfabeto $V = \\{a, b, c\\}$ tales que no contienen la subcadena $ab$. Fundamente su respuesta.',
      conceptos: ['7-2-suma', '7-3-producto', '8-1-palabras'],
      fueraDelCurso: true,
      pistas: [
        `Las relaciones de recurrencia no se dieron en el curso, pero plantearla es contar con el ${enlace('7-2-suma', 'principio de la suma')} y el ${enlace('7-3-producto', 'del producto')} (Libro VII).`,
        'Llama $s_n$ a la cantidad buscada. ¿Cómo se fabrica una cadena válida de largo $n$ a partir de una de largo $n - 1$?',
        'Añadir una letra al final solo puede estropear la cadena de una forma: crear «ab». ¿Cuántas cadenas válidas de largo $n - 1$ terminan en a?',
      ],
      solucion: [
        { texto: 'Sea $s_n$ el número de cadenas de largo $n$ sin «ab». Quitando la última letra a una cadena válida de largo $n$ queda una válida de largo $n - 1$; al revés, añadir una letra a una válida da $3 s_{n-1}$ candidatas.', porque: 'Una subcadena de una cadena sin «ab» tampoco lo tiene.' },
        { texto: 'Una candidata solo falla si termina en «ab»: una válida de largo $n - 1$ que acaba en a, seguida de b. Las válidas de largo $n - 1$ que acaban en a son una válida de largo $n - 2$ seguida de a, porque añadir una a nunca crea «ab»: hay $s_{n-2}$.', porque: 'Principio de la suma: candidatas = válidas + las que acaban en «ab».' },
        { texto: 'Así $s_n = 3 s_{n-1} - s_{n-2}$ para $n \\ge 2$, con $s_0 = 1$ (la cadena vacía) y $s_1 = 3$: es lineal, de orden 2 y de coeficientes constantes. Da 1, 3, 8, 21, 55, …', porque: 'Restando las candidatas que fallan.' },
      ],
      animacion: animP3,
      respuesta: '$s_n = 3 s_{n-1} - s_{n-2}$, con $s_0 = 1$ y $s_1 = 3$',
      tecnica: 'Para cadenas que evitan un patrón: añade una letra al final y resta las que crean el patrón; cuéntalas mirando qué tenía que haber justo antes.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: `La fórmula $\\sum_{k=1}^{n} 2^k \\cdot \\binom nk \\cdot k$ expresa la solución general a un problema combinatorio. Interprete dicho problema desde el punto de vista combinatorio y ${corregido('dé', 'de')}, en términos de una ${corregido('fórmula', 'fomula')} cerrada, una nueva solución al problema (también desde la combinatoria).`,
      conceptos: ['8-5-lider', '7-3-producto', '7-2-suma'],
      pistas: [
        `$\\binom nk \\cdot k$ es la ${enlace('8-5-lider', 'parada del comité con líder')} (Libro VIII). ¿Qué añade el $2^k$?`,
        '$2^k$: cada uno de los $k$ elegidos decide algo entre dos opciones. Inventa la historia.',
        'Para la fórmula cerrada, cuenta lo mismo empezando por el líder. Después, ¿cuántas opciones tiene cada una de las demás personas?',
      ],
      solucion: [
        { texto: '<b>El problema.</b> De $n$ personas se forma un comité no vacío, se elige un líder dentro y cada miembro recibe una camiseta de uno de 2 colores. Con $k$ miembros: $\\binom nk$ comités, $k$ líderes y $2^k$ reparto de colores. Sumando en $k$ sale la fórmula.', porque: 'Principio del producto para cada $k$ y de la suma sobre $k$.' },
        { texto: '<b>Otra cuenta.</b> Primero el líder ($n$ formas) y el color de su camiseta (2). Cada una de las otras $n - 1$ personas tiene 3 opciones: no estar en el comité, estar con el color 1 o estar con el color 2.', porque: 'Principio del producto: $3^{n-1}$ para las demás.' },
        { texto: 'Las dos cuentas cuentan lo mismo, así que $\\sum_{k=1}^{n} 2^k \\binom nk k = 2n \\cdot 3^{n-1}$.', porque: 'Contar de dos formas.' },
      ],
      animacion: animP4,
      respuesta: '$2n \\cdot 3^{n-1}$',
      tecnica: 'Un factor $k$ junto a $\\binom nk$ es casi siempre un líder; para cerrar la suma, elige primero al líder y da a cada persona restante todas sus opciones a la vez.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: 'Calcule la cantidad de soluciones no negativas de $x_1 + x_2 + x_3 + x_4 = 26$ tales que exactamente dos variables son mayores que 5.',
      conceptos: ['8-8-estrellas', '9-1-fiesta', '7-6-combinacion'],
      visualizar: visP5,
      pistas: [
        `Son ${enlace('8-8-estrellas', 'estrellas y barras')} (Libro VIII) con límites, que se tratan con ${enlace('9-1-fiesta', 'inclusión-exclusión')} (Libro IX).`,
        'Primero elige cuáles son las dos variables mayores que 5. ¿Influye cuáles sean en la cuenta que queda?',
        'A las dos grandes réstales 6 para que vuelvan a empezar en 0. Las otras dos tienen que quedarse en 5 o menos: cuéntalas quitando las que se pasan.',
      ],
      solucion: [
        { texto: 'Se eligen las dos variables mayores que 5: $\\binom42 = 6$ formas. Por simetría, todas dan la misma cuenta; sean $x_1, x_2 \\ge 6$ y $x_3, x_4 \\le 5$.', porque: 'Cambiar los nombres de las variables no cambia el número de soluciones.' },
        { texto: 'Con $y_i = x_i - 6$ queda $y_1 + y_2 + x_3 + x_4 = 14$ con $y_i \\ge 0$ y $0 \\le x_3, x_4 \\le 5$. Sin límites hay $\\binom{17}{3} = 680$ soluciones.', porque: 'Estrellas y barras: 14 estrellas y 3 barras.' },
        { texto: 'Las que tienen $x_3 \\ge 6$ son $\\binom{11}{3} = 165$, igual con $x_4$, y las que tienen los dos son $\\binom 53 = 10$. Por inclusión-exclusión quedan $680 - 2 \\cdot 165 + 10 = 360$.', porque: 'Restando 6 a la variable que se pasa: $8$ estrellas, y con las dos, $2$.' },
        { texto: 'En total, $6 \\cdot 360 = 2160$ soluciones.', porque: 'Principio del producto.' },
      ],
      respuesta: '2160',
      tecnica: '«Exactamente $r$ variables cumplen algo»: elige cuáles, fuerza esas (restando el mínimo) y prohíbe la condición en las demás con inclusión-exclusión.',
    },
  ],
};
