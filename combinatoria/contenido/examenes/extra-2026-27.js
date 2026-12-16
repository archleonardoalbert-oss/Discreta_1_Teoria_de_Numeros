// Examen Extraordinario de Matemática Discreta I, curso 26-27 (`examen-repeated.pdf` de la carpeta Pruebas).
import { animP1, visP3, animP3, animP4, animP6 } from './animaciones/extra-2026-27.js';

const enlace = (id, t) => `<a href="concepto.html?c=${id}">${t}</a>`;
const taller = (id, t) => `<a class="enlace-taller" href="maquina.html?r=${id}&ref=1">${t}</a>`;

/** El número de n cifras impares múltiplo de 5ⁿ que da la inducción: se añade por la izquierda la cifra que sirve. */
export function cifrasImpares(n) {
  let N = 5n;
  for (let k = 1; k < n; k++) {
    const pot = 10n ** BigInt(k), mod = 5n ** BigInt(k + 1);
    N = [1n, 3n, 5n, 7n, 9n].map((d) => d * pot + N).find((x) => x % mod === 0n);
  }
  return N;
}
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
/** k(n) · 2n: la suma de los i ≤ 2n coprimos con n, por el emparejamiento i ↔ 2n − i. */
export const sumaCoprimos = (n) => { let k = 0; for (let i = 1; i < n; i++) if (mcd(i, n) === 1) k++; return 2 * n * k; };
const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
/** Repartos de p personas distintas en f pisos sin dejar ninguno vacío (inclusión-exclusión). */
export const repartosAscensor = (p, f) => Array.from({ length: f + 1 }, (_, j) => (-1) ** j * C(f, j) * (f - j) ** p).reduce((a, b) => a + b, 0);

export default {
  id: 'extra-2026-27', titulo: 'Extraordinario 2026-27', cabecera: 'Examen Extraordinario · Matemática Discreta I · curso 26‑27',
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Demuestre que para cada entero positivo $n$ existe un número de $n$ cifras, divisible por $5^n$, cuyas cifras son todas impares.',
      conceptos: ['1-2-induccion', '5-1-residuos', '5-2-ecuacion'],
      pistas: [
        `Se hace por ${enlace('1-2-induccion', 'inducción')} (Libro I), y el paso inductivo es una cuestión de ${enlace('5-1-residuos', 'sistemas completos de residuos')} (Libro V).`,
        'Construye el número cifra a cifra. ¿Por qué lado conviene añadir la cifra nueva para no estropear lo que ya es múltiplo de $5^n$?',
        'Si $N = 5^n m$ tiene $n$ cifras, prueba $N\' = d \\cdot 10^n + N$. Saca $5^n$ factor común: ¿qué tiene que cumplir $d$?',
        '¿Qué restos dejan 1, 3, 5, 7, 9 al dividir entre 5? ¿Y si los multiplicas por $2^n$?',
      ],
      solucion: [
        { texto: 'Por inducción en $n$. Para $n = 1$ sirve 5.', porque: 'Una cifra, impar y múltiplo de 5.' },
        { texto: 'Supón que $N$ tiene $n$ cifras impares y $N = 5^n m$. Para $d \\in \\{1, 3, 5, 7, 9\\}$, $N\' = d \\cdot 10^n + N$ tiene $n + 1$ cifras impares, y $N\' = 5^n (d \\cdot 2^n + m)$. Así $5^{n+1} \\mid N\'$ si y solo si $5 \\mid d \\cdot 2^n + m$.', porque: '$10^n = 2^n 5^n$; poner $d$ delante no cambia las demás cifras.' },
        { texto: '1, 3, 5, 7, 9 dejan restos 1, 3, 0, 2, 4 entre 5: son un sistema completo. Como $(2^n, 5) = 1$, los $d \\cdot 2^n$ también lo son, así que exactamente uno cumple $d \\cdot 2^n \\equiv -m \\pmod 5$.', porque: 'Multiplicar un sistema completo por un número coprimo con el módulo da otro sistema completo.' },
        { texto: 'Con ese $d$, $N\'$ es un número de $n + 1$ cifras impares divisible por $5^{n+1}$, y la inducción termina. La construcción da 5, 75, 375, 9375, 59375…', porque: 'Paso inductivo.' },
      ],
      animacion: animP1,
      tecnica: 'Para construir un número con una divisibilidad creciente, añade cifras por la izquierda: no tocan lo ya conseguido, y elegir la cifra se reduce a resolver una congruencia.',
    },
    {
      id: 'p2', numero: 2,
      enunciado: 'Sea $k$ una función que, para cada entero $n \\ge 2$, devuelve la cantidad de enteros positivos menores que $n$ y coprimos con él. Es decir, $k(n) = |\\{i \\in \\mathbb{N} : 1 \\le i < n,\\ \\text{mcd}(i, n) = 1\\}|$. Calcule, en función de $k$, la suma $\\sum_{i=1}^{2n} i$ <i>tal que</i> $\\text{mcd}(i, n) = 1$.',
      conceptos: ['5-6-reducido', '2-1-mcd', '7-1-emparejar'],
      pistas: [
        `$k$ es la ${enlace('5-6-reducido', 'función de Euler')} (Libro V); la suma se calcula ${enlace('7-1-emparejar', 'emparejando')} (Libro VII).`,
        'Es la idea de Gauss para $1 + 2 + \\cdots + m$: empareja cada término con otro de forma que cada pareja sume lo mismo.',
        'Si $i$ es coprimo con $n$, ¿lo es también $2n - i$? ¿Cuánto suman los dos?',
      ],
      solucion: [
        { texto: '$\\text{mcd}(2n - i, n) = \\text{mcd}(i, n)$: si $i$ es coprimo con $n$, también lo es $2n - i$, y $i + (2n - i) = 2n$.', porque: 'Un divisor común de $n$ y $i$ divide a $2n - i$, y al revés.' },
        { texto: 'Entre 1 y $2n$ hay $2k(n)$ coprimos con $n$: $k(n)$ menores que $n$ y otros $k(n)$ de la forma $n + i$ con $1 \\le i < n$. Ni $n$ ni $2n$ lo son, porque $n \\ge 2$.', porque: '$\\text{mcd}(n + i, n) = \\text{mcd}(i, n)$.' },
        { texto: 'Ningún $i$ es pareja de sí mismo ($i = 2n - i$ daría $i = n$), así que los $2k(n)$ coprimos forman $k(n)$ parejas que suman $2n$ cada una. La suma es $2n \\cdot k(n)$.', porque: 'Emparejamiento.' },
      ],
      respuesta: '$2n \\cdot k(n)$',
      tecnica: 'Para sumar los coprimos con $n$ en un tramo simétrico, empareja $i$ con su simétrico: el mcd no cambia y cada pareja suma lo mismo. (Es la pregunta 3 del Trabajo de control 1 de 2024.)',
    },
    {
      id: 'p3', numero: 3,
      enunciado: 'Ocho personas distintas entran en un ascensor en el primer piso de un edificio de cinco plantas. El ascensor va dejando pasajeros en cada uno de los pisos siguientes, hasta quedar completamente vacío en el quinto piso. ¿De cuántas maneras diferentes pueden distribuirse las ocho personas entre los pisos segundo, tercero, cuarto y quinto?',
      conceptos: ['9-1-fiesta', '8-10-particiones', '7-3-producto'],
      visualizar: visP3,
      pistas: [
        `Es un reparto de objetos distintos en cajas distintas sin cajas vacías: ${enlace('9-1-fiesta', 'inclusión-exclusión')} (Libro IX) o ${enlace('8-10-particiones', 'números de Stirling')} (Libro VIII).`,
        'Primero sin restricciones: cada persona elige su piso. ¿Cuántos repartos hay?',
        '«Va dejando pasajeros en cada uno de los pisos» quiere decir que en ningún piso se queda sin bajar nadie. Cuenta los repartos que dejan algún piso vacío y réstalos.',
      ],
      solucion: [
        { texto: 'Un reparto es una función de las 8 personas en los 4 pisos (2.º a 5.º). Como el ascensor deja pasajeros en cada piso, ningún piso queda vacío: se cuentan las funciones sobreyectivas.', porque: 'Las personas son distintas y los pisos también; el orden en que bajan en un mismo piso no importa.' },
        { texto: 'Sea $A_i$ el conjunto de repartos en que nadie se baja en el piso $i$. Por inclusión-exclusión, los que no están en ningún $A_i$ son $4^8 - \\binom41 3^8 + \\binom42 2^8 - \\binom43 1^8$.', porque: 'Con $j$ pisos vacíos fijados, cada persona elige entre los $4 - j$ restantes: $(4 - j)^8$.' },
        { texto: '$65536 - 26244 + 1536 - 4 = 40824$, que es también $4! \\cdot S(8, 4) = 24 \\cdot 1701$. (Si se admitiera que en algún piso no se baje nadie, serían $4^8 = 65536$.)', porque: 'Una sobreyección es una partición en 4 bloques con un piso para cada bloque.' },
      ],
      animacion: animP3,
      respuesta: '40824',
      tecnica: 'Objetos distintos en cajas distintas sin cajas vacías: $\\sum_j (-1)^j \\binom{m}{j} (m - j)^n = m!\\, S(n, m)$.',
    },
    {
      id: 'p4', numero: 4,
      enunciado: 'Utilizando razonamientos combinatorios, demuestre que, para todo entero positivo $n$, se cumple $\\sum_{j=0}^{n-1} 2^j \\cdot 3^{n-1-j} = 3^n - 2^n$.',
      conceptos: ['7-2-suma', '7-3-producto', '8-1-palabras'],
      pistas: [
        `Busca un conjunto que cuenten los dos lados, con el ${enlace('7-2-suma', 'principio de la suma')} y el ${enlace('7-3-producto', 'del producto')} (Libro VII).`,
        '$3^n - 2^n$ es «todas menos algunas»: ¿qué cadenas de largo $n$ sobre tres símbolos se cuentan así?',
        'En la suma, $2^j$ y $3^{n-1-j}$ cuentan dos trozos de una cadena con un símbolo especial entre ellos. ¿Cuál es ese símbolo, y en qué lugar está?',
      ],
      solucion: [
        { texto: 'El lado derecho cuenta las cadenas de largo $n$ sobre $\\{0, 1, 2\\}$ que tienen algún 2: son $3^n$ en total y $2^n$ sin ningún 2.', porque: 'Principio del producto y complemento.' },
        { texto: 'Clasifícalas por el lugar del primer 2. Si está en el lugar $j + 1$ ($0 \\le j \\le n - 1$), los $j$ lugares anteriores son 0 o 1 ($2^j$ formas) y los $n - 1 - j$ posteriores son libres ($3^{n-1-j}$ formas).', porque: 'Principio del producto.' },
        { texto: 'Cada cadena con algún 2 tiene un único primer 2, así que los grupos no se solapan y las cubren todas: $\\sum_{j=0}^{n-1} 2^j\\, 3^{n-1-j} = 3^n - 2^n$.', porque: 'Principio de la suma.' },
      ],
      animacion: animP4,
      tecnica: 'Una suma de productos suele contar algo clasificado por «la primera vez que pasa X»: antes, X está prohibido; después, todo vale.',
    },
    {
      id: 'p5', numero: 5,
      enunciado: 'Sea $\\langle n \\rangle_2$ la notación que denota la representación binaria del entero no negativo $n$, proponga la Máquina de Turing (MT) determinista, con una sola cinta y un único cabezal, que permite computar, utilizando el alfabeto $\\{0, 1\\}^*$, la función $f : 1^n \\to \\langle n \\rangle_2$, de manera que en la cinta se recibe $1^n$ y se obtiene $1^n | \\langle n \\rangle_2$. Ejemplo, se recibe en la cinta 1111# y luego de ejecutada la MT se obtiene en la cinta 1111|100#. La MT que se proponga no debe tener más de 11 estados.',
      conceptos: ['10-1-calcular', '10-8-sumar', '10-2-anatomia'],
      pistas: [
        `Repasa ${enlace('10-1-calcular', 'qué es calcular')} con una máquina y ${enlace('10-8-sumar', 'sumar en unario')} (Libro X).`,
        'Deja un contador binario a la derecha y súmale 1 por cada 1 de la entrada. Para no contar dos veces un 1, táchalo (y al final destáchalo).',
        'Sumar 1 en binario: desde la derecha, los 1 pasan a 0 hasta el primer 0, que pasa a 1. Si todo eran unos, el contador queda todo en ceros: entonces la primera cifra pasa a 1 y se añade un 0 al final.',
        'Cuenta estados: preparar el contador, buscar un 1, ir al final, sumar, el acarreo largo y destachar. Reutiliza el estado que escribe al final de la cinta.',
      ],
      solucion: [
        { texto: '<b>Preparar.</b> $q_0$ recorre los unos; al ver el # lo cambia por la barra y $q_9$, $q_{10}$ escriben detrás el contador <code>0</code> y un # nuevo: <code>1111|0#</code>.', porque: 'El contador empieza en 0 y los unos quedan intactos a la izquierda.' },
        { texto: '<b>Tachar un 1.</b> $q_3$ vuelve a la barra; $q_4$ sigue a la izquierda saltando las $X$ y tacha el primer 1 que encuentra. Si en vez de un 1 encuentra el blanco, ya no quedan unos.', porque: 'Los tachados quedan juntos, pegados a la barra.' },
        { texto: '<b>Sumar 1.</b> $q_5$ va hasta el #; $q_6$ convierte en 0 los 1 del final y el primer 0 en 1. Si el acarreo llega a la barra, el contador era 11…1 y ahora es 00…0: $q_8$ pone un 1 en su primera cifra y $q_9$, $q_{10}$ corren el # una casilla con un 0 delante. Así 11 + 1 = 100.', porque: '$2^k - 1 + 1 = 2^k$, que en binario es un 1 seguido de $k$ ceros.' },
        { texto: '<b>Terminar.</b> Cuando $q_4$ llega al blanco, $q_7$ convierte las $X$ en 1 y para en $q_f$ al llegar a la barra. La cinta queda <code>1ⁿ|⟨n⟩₂#</code>. En total, 10 estados: $q_0, q_3, \\ldots, q_{10}, q_f$.', porque: 'Se ha sumado 1 al contador exactamente $n$ veces.' },
      ],
      respuesta: `Una máquina de 10 estados, comprobada con $n = 0, \\ldots, 60$. ${taller('ex-unario-binario', 'Ábrela en el taller ▸')}`,
      tecnica: 'Para convertir unario en otra base: un contador que crece de 1 en 1 mientras se tachan los palotes. El acarreo que se desborda se resuelve poniendo un 1 delante y un 0 al final.',
    },
    {
      id: 'p6', numero: 6,
      enunciado: 'Se dice que una Máquina de Turing $M$ se autorrechaza si, al ejecutarse sobre su propia codificación $\\langle M \\rangle$, se detiene en un estado de rechazo. Entonces, llamemos $AR$ al conjunto de todas las Máquinas de Turing que se rechazan a sí misma $AR = \\{\\langle M \\rangle \\mid M \\textit{ rechaza a } \\langle M \\rangle\\}$. Determine si $AR$ es decidible o no, demuestre su respuesta.',
      conceptos: ['11-7-diagonal', '11-2-codificacion', '11-4-decidir'],
      pistas: [
        `Es un problema de ${enlace('11-7-diagonal', 'diagonalización')} (Libro XI): una máquina que se ejecuta sobre su ${enlace('11-2-codificacion', 'propia codificación')}.`,
        'Supón que existe un decisor $D$ de $AR$ y busca una contradicción, como en el problema de la parada.',
        'Construye una máquina $N$ que use $D$ y ejecútala sobre $\\langle N \\rangle$. ¿Qué debería hacer $N$ con un código para llevarle la contraria a la definición de $AR$?',
      ],
      solucion: [
        { texto: 'Supón que $AR$ es decidible: hay una máquina $D$ que siempre para, acepta $\\langle M \\rangle$ si $M$ rechaza $\\langle M \\rangle$ y lo rechaza en otro caso.', porque: 'Definición de lenguaje decidible.' },
        { texto: 'Construye $N$: ante una entrada $\\langle M \\rangle$, ejecuta $D$ sobre $\\langle M \\rangle$ y responde lo mismo que $D$. $N$ siempre para.', porque: '$D$ siempre para.' },
        { texto: 'Ejecuta $N$ sobre $\\langle N \\rangle$. Si $N$ rechaza $\\langle N \\rangle$, entonces $\\langle N \\rangle \\in AR$, $D$ acepta y $N$ acepta: contradicción. Si $N$ no rechaza $\\langle N \\rangle$, $D$ rechaza y $N$ rechaza: contradicción otra vez.', porque: '$N$ copia la respuesta de $D$, que es la contraria de lo que hace $N$ sobre sí misma.' },
        { texto: 'Por tanto no existe $D$: $AR$ no es decidible. (Sí es semidecidible: simular $M$ sobre $\\langle M \\rangle$ y aceptar si la rechaza.)', porque: 'Reducción al absurdo.' },
      ],
      animacion: animP6,
      respuesta: '$AR$ no es decidible',
      tecnica: 'Cuando el lenguaje habla de lo que hace una máquina sobre su propio código, supón un decisor y fabrica una máquina que haga lo contrario de lo que él predice sobre ella: la diagonal.',
    },
  ],
};
