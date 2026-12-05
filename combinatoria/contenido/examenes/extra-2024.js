// Extraordinario 2024. Enunciados transcritos del PDF original; las erratas se corrigen y quedan marcadas.
import { anim1, anim2, vis3, anim3, vis4, anim4, vis5, anim5, vis6, anim6 } from './animaciones/extra-2024.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const corregido = (t, original) => `<span class="corregido" title="En el PDF: ${original}">${t}</span>`;

/** Embaldosados de 3 × 2n con dominós: a_n = 4a_{n−1} − a_{n−2}, a_0 = 1, a_1 = 3. */
export function domino3(n) {
  const a = [1, 3];
  for (let i = 2; i <= n; i++) a.push(4 * a[i - 1] - a[i - 2]);
  return a[n];
}

/** Permutaciones especiales de {1, …, n}. */
export const especiales = (n) => 2 ** (n - 1);

/** Tableros n × n llenos con la regla roja–azul: a_n = a_{n−1} + 2(n−1)a_{n−2}. */
export function tableroColores(n) {
  const a = [1, 1];
  for (let i = 2; i <= n; i++) a.push(a[i - 1] + 2 * (i - 1) * a[i - 2]);
  return a[n];
}

export default {
  id: 'extra-2024', titulo: 'Extraordinario 2024', cabecera: 'Matemática discreta I · Examen Extraordinario · Curso 2024',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: `Demuestra que $22!\\,6! + 1$ ${corregido('no es primo', 'es primo')}.`,
      conceptos: ['3-4-wilson', '4-1-congruencia', '4-3-operar'],
      pistas: [
        `Es aritmética modular con el ${enlace('3-4-wilson', 'Teorema de Wilson')} (Libro III) y las ${enlace('4-3-operar', 'operaciones en el reloj')} (Libro IV). Para que un número no sea primo basta encontrar un divisor.`,
        'Wilson: si $p$ es primo, $(p - 1)! \\equiv -1 \\pmod p$. ¿Qué primo $p$ hace que $(p-1)!$ se parezca a $22!\\,6!$?',
        'Prueba con $p = 29$: $28! = 22! \\cdot 23 \\cdot 24 \\cdots 28$.',
        'En el reloj de 29, ¿cuánto vale $23$? ¿Y $28$? Escríbelos como números negativos pequeños.',
      ],
      solucion: [
        { texto: '29 es primo; por el Teorema de Wilson, $28! \\equiv -1 \\pmod{29}$.', porque: 'Teorema de Wilson.' },
        { texto: '$28! = 22! \\cdot (23 \\cdot 24 \\cdot 25 \\cdot 26 \\cdot 27 \\cdot 28)$.', porque: 'Definición de factorial.' },
        { texto: 'Módulo 29: $23 \\equiv -6$, $24 \\equiv -5$, …, $28 \\equiv -1$.', porque: '$23 + 6 = 29$, y así con cada uno.' },
        { texto: 'Por tanto $23 \\cdots 28 \\equiv (-6)(-5)\\cdots(-1) = (-1)^6 \\, 6! = 6!$.', porque: 'Las congruencias se multiplican; seis factores negativos dan signo +.' },
        { texto: 'Así $22! \\cdot 6! \\equiv 28! \\equiv -1 \\pmod{29}$: 29 divide a $22! \\cdot 6! + 1$, que es mayor que 29. No es primo.', porque: 'Un número mayor que 29 con divisor 29 es compuesto.' },
      ],
      animacion: anim1,
      respuesta: 'No es primo: $29 \\mid 22!\\,6! + 1$',
      tecnica: 'Ante un factorial más 1, piensa en Wilson: $(p-1)!$ se parte en dos trozos, y los factores del final son, en el reloj de $p$, los del principio con signo cambiado.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Demuestre que para $t < 4$, no existen enteros $x_1, x_2, \\ldots, x_t$ tales que: $$x_1^3 + x_2^3 + \\ldots + x_t^3 = 2002^{2002}$$',
      conceptos: ['4-2-clases', '4-3-operar', '4-1-congruencia'],
      pistas: [
        `Se resuelve con ${enlace('4-1-congruencia', 'congruencias')} y ${enlace('4-2-clases', 'clases de restos')} (Libro IV): una igualdad de enteros también se cumple en cualquier reloj.`,
        'Busca un módulo en el que los cubos dejen muy pocos restos posibles. ¿Qué pasa con los cubos módulo 7 o módulo 9?',
        'Calcula $x^3 \\bmod 9$ para $x = 0, \\ldots, 8$. ¿Qué restos salen?',
        'Con esos restos, ¿qué valores puede tomar una suma de 1, 2 o 3 cubos módulo 9? Compáralo con $2002^{2002} \\bmod 9$.',
      ],
      solucion: [
        { texto: 'Para $x = 0, \\ldots, 8$, $x^3 \\bmod 9$ vale 0, 1, 8, 0, 1, 8, 0, 1, 8.', porque: 'Cuenta directa: $2^3 = 8$, $4^3 = 64 = 63 + 1$, $5^3 = 125 = 117 + 8$, …' },
        { texto: 'Todo cubo es $\\equiv 0, 1$ u $8 \\equiv -1 \\pmod 9$.', porque: 'Todo entero es congruente con uno de 0, …, 8, y las potencias respetan la congruencia.' },
        { texto: 'Una suma de $t \\le 3$ cubos es $\\equiv$ un número entre $-3$ y $3$, o sea 0, 1, 2, 3, 6, 7 u 8 módulo 9.', porque: 'Suma de $t$ números de $\\{-1, 0, 1\\}$.' },
        { texto: '$2002 = 9 \\cdot 222 + 4 \\equiv 4$, y $4^3 = 64 \\equiv 1$. Como $2002 = 3 \\cdot 667 + 1$, $2002^{2002} \\equiv 4^{3 \\cdot 667} \\cdot 4 \\equiv 4 \\pmod 9$.', porque: 'Se reduce la base y se agrupa el exponente de 3 en 3.' },
        { texto: '4 no está entre los restos posibles: no hay enteros $x_1, \\ldots, x_t$ con $t < 4$.', porque: 'Si la igualdad se cumpliera, también se cumpliría módulo 9.' },
      ],
      animacion: anim2,
      tecnica: 'Para probar que una ecuación no tiene solución entera, busca un reloj donde los dos lados no puedan coincidir: para cubos, el 9 (o el 7) deja muy pocos restos.',
    },
    {
      id: 'p3', numero: 3,
      fueraDelCurso: true,
      enunciado: `${corregido('¿De cuántas', 'De cuantas')} formas se puede llenar un tablero de $3 \\times 2n$ con fichas de ${corregido('dominó?', 'domino.')}`,
      conceptos: ['7-2-suma', '7-3-producto'],
      visualizar: vis3,
      pistas: [
        `Se monta con el ${enlace('7-2-suma', 'principio de la suma')} y el ${enlace('7-3-producto', 'del producto')}; la respuesta es una recurrencia, que no se dio en el curso.`,
        'Busca una raya vertical que corte el tablero sin partir ninguna ficha. ¿Dónde está la primera?',
        'Lo que hay antes de esa primera raya no se puede cortar. ¿Cuántos bloques así hay de anchura 2? ¿Y de anchura 4?',
        'Escribe $a_n$ sumando según la anchura del primer bloque; luego compara con la misma fórmula para $n - 1$.',
      ],
      solucion: [
        { texto: 'Una falla es una raya vertical que cruza el tablero sin partir fichas. Antes de la primera falla (o del final) hay un bloque que no se puede cortar.', porque: 'Toda raya interior que no corte fichas es una falla; se mira la primera.' },
        { texto: 'Bloques indivisibles: de anchura 2 hay 3; de anchura $2k \\ge 4$ hay exactamente 2 (una «escalera» de fichas tumbadas y su reflejo). Con anchura impar no hay ninguno.', porque: 'Se comprueba columna a columna: en cuanto una columna queda limpia hay falla. (Verificado por ordenador hasta anchura 8.)' },
        { texto: 'Por la anchura del primer bloque: $a_n = 3a_{n-1} + 2(a_{n-2} + a_{n-3} + \\cdots + a_0)$, con $a_0 = 1$ (el tablero vacío).', porque: 'Principio de la suma sobre la anchura, y del producto: bloque por resto del tablero.' },
        { texto: 'Restando la igualdad para $n - 1$: $a_n - a_{n-1} = 3a_{n-1} - a_{n-2}$.', porque: 'Los términos $2a_{n-3}, \\ldots, 2a_0$ se cancelan.' },
        { texto: '$a_n = 4a_{n-1} - a_{n-2}$, con $a_0 = 1$ y $a_1 = 3$: 11, 41, 153, 571, …', porque: 'Se despeja $a_n$.' },
      ],
      animacion: anim3,
      respuesta: '$a_n = 4a_{n-1} - a_{n-2}$, con $a_0 = 1$, $a_1 = 3$',
      tecnica: 'Para contar embaldosados, parte por la primera «falla»: el problema se divide en un bloque indivisible y un tablero más pequeño.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: `Sea un ${corregido('área', 'area')} rectangular de $3 \\times 3$. Demuestre que para todo subconjunto de 10 puntos que ${corregido('estén', 'esten')} dentro de esta área, ${corregido('existen', 'exiten')} al menos dos puntos que ${corregido('están', 'estan')} a distancia a lo sumo $\\sqrt 2$.`,
      conceptos: ['9-5-palomar'],
      visualizar: vis4,
      pistas: [
        `Es el ${enlace('9-5-palomar', 'principio del palomar')} (Libro IX).`,
        'Los 10 puntos son las palomas. Hacen falta como mucho 9 casillas, y que dos puntos de una misma casilla estén cerca.',
        '¿Qué figura de diámetro $\\sqrt 2$ conoces? Piensa en un cuadrado y su diagonal.',
      ],
      solucion: [
        { texto: 'Se parte el cuadrado de $3 \\times 3$ en 9 cuadraditos de lado 1.', porque: 'Tres franjas por tres franjas.' },
        { texto: 'Hay 10 puntos y 9 cuadraditos: alguno contiene al menos 2 puntos.', porque: 'Principio del palomar.' },
        { texto: 'Dos puntos de un cuadrado de lado 1 distan como mucho su diagonal, $\\sqrt{1^2 + 1^2} = \\sqrt 2$.', porque: 'La mayor distancia dentro de un cuadrado es la diagonal (Pitágoras).' },
      ],
      animacion: anim4,
      tecnica: 'En el palomar geométrico, las casillas son trozos de la figura cuyo tamaño máximo es la distancia que pide el enunciado.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: 'Una permutación $p_1 p_2 \\ldots p_n$ se llama especial si $\\forall i = 1 \\to n - 1$ existe $j > i$ tal que $|p_i - p_j| = 1$. Calcule el número de permutaciones especiales del conjunto $\\{1, 2, \\ldots, n\\}$.',
      conceptos: ['7-1-emparejar', '7-3-producto'],
      visualizar: vis5,
      pistas: [
        `Es un problema de ${enlace('7-1-emparejar', 'contar emparejando')} (Libro VII): busca una biyección con algo fácil de contar.`,
        'Calcula a mano los casos $n = 1, 2, 3, 4$. ¿Qué sucesión sale?',
        'Lee la permutación de derecha a izquierda. ¿Cómo es el conjunto de valores que llevas vistos?',
        'Ese conjunto crece de uno en uno… ¿por dónde puede crecer?',
      ],
      solucion: [
        { texto: 'Se lee la permutación de derecha a izquierda: $p_n, p_{n-1}, \\ldots, p_1$. Por ejemplo, 4 1 3 2 se lee 2, 3, 1, 4.', porque: 'La condición habla de lo que hay a la derecha de cada número.' },
        { texto: 'Leída así, la condición dice: cada número nuevo se lleva 1 con alguno ya leído.', porque: 'Los $p_j$ con $j > i$ son los que están a la derecha de $p_i$, es decir, los leídos antes.' },
        { texto: 'Así, los valores leídos forman siempre un intervalo de enteros: un número nuevo vecino de un intervalo, y que no está en él, lo alarga por un extremo.', porque: 'Inducción: al principio hay un solo valor, que es un intervalo.' },
        { texto: 'La permutación queda determinada por la palabra de $n - 1$ letras I (crece por la izquierda) o D (por la derecha); el último número es $1 + $ (número de I).', porque: 'El intervalo final es $\\{1, \\ldots, n\\}$: hay tantos valores a la izquierda del inicial como letras I.' },
        { texto: 'Cada palabra da una permutación especial distinta, y toda especial sale de una palabra: hay $2^{n-1}$.', porque: 'Biyección y principio del producto.' },
      ],
      animacion: anim5,
      respuesta: '$2^{n-1}$',
      tecnica: 'Si una condición habla de «más a la derecha», lee la secuencia al revés: muchas veces lo que se va formando tiene una estructura simple (aquí, un intervalo).',
    },
    {
      id: 'p6', numero: 6,
      fueraDelCurso: true,
      enunciado: `Calcule una ${corregido('relación', 'relacion')} de recurrencia para determinar de ${corregido('cuántas', 'cuantas')} formas se puede rellenar un tablero cuadrado de $n \\times n$, si se usan fichas rojas y azules, en cada jugada se pone una ficha roja en la posición $(i, j)$ de ser posible se coloca una azul en la posición $(j, i)$. No puede haber más de una ficha en una fila o una columna.`,
      conceptos: ['7-2-suma', '7-3-producto'],
      visualizar: vis6,
      pistas: [
        `Se cuenta con el ${enlace('7-2-suma', 'principio de la suma')} y el ${enlace('7-3-producto', 'del producto')}; la respuesta es una recurrencia, que no se dio en el curso. Se cuentan los tableros llenos distintos.`,
        'Antes de contar, mira cómo son las fichas puestas en cualquier momento de la partida. ¿Qué simetría tienen?',
        'Divide en casos según dónde está la ficha de la fila 1.',
        'Si la ficha de la fila 1 no está en la diagonal, ¿qué otra ficha hay seguro? ¿De qué colores pueden ser las dos?',
      ],
      solucion: [
        { texto: 'Invariante: las fichas puestas son simétricas ($(i, j)$ ocupada si y solo si $(j, i)$ lo está). Entonces la fila $i$ está libre justo cuando lo está la columna $i$; al poner una roja en $(i, j)$ con $i \\ne j$, la fila $j$ y la columna $i$ están libres y la azul siempre se pone.', porque: 'Inducción sobre las jugadas; vale al empezar, con el tablero vacío.' },
        { texto: 'Si la ficha de la fila 1 está en $(1, 1)$, es roja y no tiene pareja. Quitando fila y columna 1 queda un tablero de $(n - 1) \\times (n - 1)$: $a_{n-1}$ formas.', porque: 'Las demás fichas no usan la fila ni la columna 1.' },
        { texto: 'Si está en $(1, j)$ con $j \\ne 1$, por la simetría hay otra en $(j, 1)$, y una de las dos es roja y la otra azul: $(n - 1) \\cdot 2$ opciones. Quitando filas y columnas 1 y $j$ quedan $a_{n-2}$ formas.', porque: 'Principio del producto.' },
        { texto: '$a_n = a_{n-1} + 2(n - 1)\\,a_{n-2}$, con $a_0 = a_1 = 1$: 3, 7, 25, 81, 331, …', porque: 'Principio de la suma de los dos casos. Comprobado simulando todas las partidas hasta $n = 5$.' },
      ],
      animacion: anim6,
      respuesta: '$a_n = a_{n-1} + 2(n-1)\\,a_{n-2}$, con $a_0 = a_1 = 1$',
      tecnica: 'Antes de contar las posiciones finales de un juego, busca un invariante de las jugadas: aquí, la simetría reduce el tablero a parejas de casillas.',
    },
  ],
};
