// Retos del Libro III (Primos · Teorema Fundamental).
import { entero, uno, esPrimo, factorizar, divisores, primosHasta } from '../retos-comun.js';

const PRIMOS = primosHasta(3000);
const legendre = (N, p) => { let e = 0; for (let q = p; q <= N; q *= p) e += Math.floor(N / q); return e; };
const collares = (p, a) => { // fuerza bruta: tiras de p cuentas con a colores, no monocolores, salvo rotación
  const vistos = new Set(); let k = 0;
  for (let m = 0; m < a ** p; m++) {
    const s = Array.from({ length: p }, (_, i) => Math.floor(m / a ** i) % a).join('');
    if (new Set(s).size === 1) continue;
    const canon = Array.from({ length: p }, (_, i) => s.slice(i) + s.slice(0, i)).sort()[0];
    if (!vistos.has(canon)) { vistos.add(canon); k++; }
  }
  return k;
};

export default {
  '3-1-lema-euclides': [
    {
      id: 'le-casos', tipo: 'casos', enunciado: '¿Cuántos $n$ entre $1$ y $N$ cumplen $m \\mid n^2$? Piensa qué condición sobre $n$ equivale a eso.',
      caso: (rng) => { const m = uno(rng, [3, 5, 7, 11, 13, 4, 8, 9, 12, 18]), N = entero(rng, 30, 400); let k = 0; for (let n = 1; n <= N; n++) if ((n * n) % m === 0) k++; return { dato: `$m = ${m}$, $N = ${N}$`, respuesta: k, p: { m, N } }; },
      fuerzaBruta: ({ m, N }) => { let k = 0; for (let n = 1; n <= N; n++) if ((n * n) % m === 0) k++; return k; },
      pistas: ['Si $m = p$ es primo: $p \\mid n^2 \\iff p \\mid n$ (Lema de Euclides).', 'Si $m$ no es primo, no basta $m \\mid n$: con $m = 4$, $4 \\mid 2^2$. Mira los exponentes de cada primo.'],
      explicacion: 'Para $p$ primo, $p \\mid n^2$ equivale a $p \\mid n$. Para $m = 4$ basta $2 \\mid n$; para $m = 8$ hace falta $4 \\mid n$; para $m = 12$, $6 \\mid n$.',
    },
    {
      id: 'le-vf', tipo: 'vf', enunciado: '¿Verdadero o falso? ($p$ es primo.)',
      afirmaciones: [
        { texto: 'Si $p \\mid ab$, entonces $p \\mid a$ o $p \\mid b$.', verdad: true, porque: 'Es el Lema de Euclides.' },
        { texto: 'Si $6 \\mid ab$, entonces $6 \\mid a$ o $6 \\mid b$.', verdad: false, porque: '$6 \\mid 2 \\cdot 3$. El lema es para primos.' },
        { texto: 'Si $p \\mid a^n$, entonces $p \\mid a$.', verdad: true, porque: 'Aplicando el lema $n - 1$ veces.' },
        { texto: 'Si $p \\mid a^2 + b^2$, entonces $p \\mid a$ y $p \\mid b$.', verdad: false, porque: '$5 \\mid 1^2 + 2^2$. El lema habla de productos, no de sumas.' },
        { texto: 'Si $p \\nmid a$, entonces $(p, a) = 1$.', verdad: true, porque: 'Los únicos divisores positivos de $p$ son 1 y $p$.' },
      ],
    },
    {
      id: 'le-error', tipo: 'error', enunciado: 'Esta «prueba» del Lema de Euclides no usa en ningún sitio que $p$ sea primo, y el lema es falso para $p = 6$. ¿Qué paso es el que solo vale para primos?',
      pasos: ['Supón $p \\mid ab$ y $p \\nmid a$.', 'Entonces $(p, a) = 1$, porque $p \\nmid a$.', 'Así $1 = px + ay$, y multiplicando por $b$: $b = pbx + aby$.', '$p$ divide a los dos sumandos, luego $p \\mid b$.'],
      falla: 1,
      explicacion: 'De $p \\nmid a$ se deduce $(p, a) = 1$ solo si $p$ es primo. Con $p = 6$ y $a = 4$: $6 \\nmid 4$ pero $(6, 4) = 2$.',
    },
    {
      id: 'le-elegir', tipo: 'elegir', enunciado: 'Si $p$ es primo y $p \\mid a^3$, ¿qué es seguro?',
      opciones: ['$p \\mid a$', '$p^3 \\mid a$', '$p^2 \\nmid a$', '$a$ es primo'],
      correcta: 0,
      porQueNo: [null, 'Al revés: de $p \\mid a$ sale $p^3 \\mid a^3$. Con $a = p$, $p^3 \\nmid p$.', 'Puede ser $a = p^2$.', '$a = 2p$ también cumple $p \\mid a^3$.'],
      explicacion: 'Por el lema, $p \\mid a \\cdot a \\cdot a$ obliga a $p$ a dividir a algún factor, que siempre es $a$.',
    },
    {
      id: 'le-dem', tipo: 'demostrar', enunciado: 'Demuestra con el Lema de Euclides que $\\sqrt 3$ es irracional.',
      pistas: ['Supón $\\sqrt 3 = a/b$ con $(a, b) = 1$ y llega a que 3 divide a los dos.'],
      solucion: [
        { texto: 'Supón $\\sqrt 3 = a/b$ con $(a, b) = 1$. Entonces $a^2 = 3b^2$.', porque: 'Fracción irreducible.' },
        { texto: '$3 \\mid a^2$, luego $3 \\mid a$: $a = 3k$.', porque: 'Lema de Euclides con $p = 3$.' },
        { texto: '$9k^2 = 3b^2$, así $b^2 = 3k^2$ y, por lo mismo, $3 \\mid b$.', porque: 'Mismo argumento.' },
        { texto: '3 divide a $a$ y a $b$, contra $(a, b) = 1$.', porque: 'Contradicción.' },
      ],
    },
  ],

  '3-2-fundamental': [
    {
      id: 'tf-casos', tipo: 'casos', enunciado: 'Usa la factorización en primos: el número de divisores positivos de $n$, o el exponente del primo $p$ en $N!$.',
      caso: (rng) => {
        if (rng() < 0.5) { const n = entero(rng, 60, 3000); return { dato: `divisores positivos de $${n}$`, respuesta: factorizar(n).reduce((s, [, e]) => s * (e + 1), 1), p: { t: 'd', n } }; }
        const p = uno(rng, [2, 3, 5, 7]), N = entero(rng, 10, 200); return { dato: `exponente de $${p}$ en $${N}!$`, respuesta: legendre(N, p), p: { t: 'l', p, N } };
      },
      fuerzaBruta: (q) => { if (q.t === 'd') return divisores(q.n).length; let e = 0; for (let k = 2; k <= q.N; k++) { let x = k; while (x % q.p === 0) { x /= q.p; e++; } } return e; },
      pistas: ['Si $n = p_1^{a_1} \\cdots p_k^{a_k}$, tiene $(a_1 + 1) \\cdots (a_k + 1)$ divisores.', 'En $N!$, cada múltiplo de $p$ aporta un $p$, cada múltiplo de $p^2$ otro más, y así: $\\lfloor N/p \\rfloor + \\lfloor N/p^2 \\rfloor + \\cdots$'],
      explicacion: 'Las dos cuentas salen de la factorización única: un divisor elige un exponente por primo, y el exponente en $N!$ suma los de cada factor.',
    },
    {
      id: 'tf-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La factorización en primos es única salvo el orden.', verdad: true, porque: 'Es el Teorema Fundamental.' },
        { texto: 'La unicidad se demuestra con el Lema de Euclides.', verdad: true, porque: 'Un primo de una factorización divide al producto de la otra, y por tanto a uno de sus factores.' },
        { texto: 'Si 1 fuera primo, la factorización seguiría siendo única.', verdad: false, porque: '$6 = 2 \\cdot 3 = 1 \\cdot 2 \\cdot 3 = 1 \\cdot 1 \\cdot 2 \\cdot 3$…' },
        { texto: 'Todo entero mayor que 1 es producto de primos distintos.', verdad: false, porque: '$4 = 2 \\cdot 2$: los primos se pueden repetir.' },
        { texto: '$2^3 \\cdot 3^2 \\cdot 5$ tiene 24 divisores positivos.', verdad: true, porque: '$(3 + 1)(2 + 1)(1 + 1) = 24$.' },
      ],
    },
    {
      id: 'tf-error', tipo: 'error', enunciado: 'Una «prueba» del Teorema Fundamental (existencia y unicidad) por inducción fuerte. ¿Qué paso no está justificado?',
      pasos: ['Si $n$ es primo, $n$ es su propia factorización.', 'Si no, $n = ab$ con $1 < a, b < n$.', 'Por hipótesis de inducción, $a$ y $b$ son productos de primos, así que $n$ también.', 'Y como las factorizaciones de $a$ y de $b$ son únicas, la de $n$ también lo es.'],
      falla: 3,
      explicacion: '$n$ se puede partir de varias formas: $60 = 6 \\cdot 10 = 4 \\cdot 15$. Que cada partición dé una factorización única no impide que dos particiones distintas den factorizaciones distintas. La unicidad necesita el Lema de Euclides.',
    },
    {
      id: 'tf-elegir', tipo: 'elegir', enunciado: '¿Cuántos divisores positivos tiene $360 = 2^3 \\cdot 3^2 \\cdot 5$?',
      opciones: ['$24$', '$6$', '$30$', '$12$'],
      correcta: 0,
      porQueNo: [null, 'Es la suma de los exponentes: no cuenta las combinaciones.', 'Es el producto de los exponentes: falta sumar 1 a cada uno (el exponente puede ser 0).', 'Falta un factor.'],
      explicacion: 'Un divisor es $2^a 3^b 5^c$ con $0 \\le a \\le 3$, $0 \\le b \\le 2$, $0 \\le c \\le 1$: $4 \\cdot 3 \\cdot 2 = 24$.',
    },
    {
      id: 'tf-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $bc = a^2$ con $b, c > 0$ y $(b, c) = 1$, entonces $b$ y $c$ son cuadrados perfectos.',
      pistas: ['Mira los exponentes de cada primo en la factorización de $a^2$.'],
      solucion: [
        { texto: 'En $a^2$ todos los primos aparecen con exponente par.', porque: 'Se duplican los exponentes de $a$.' },
        { texto: 'Como $(b, c) = 1$, cada primo de $a^2$ está entero en $b$ o entero en $c$, nunca repartido.', porque: 'Un primo que dividiera a los dos sería un divisor común.' },
        { texto: 'Así cada primo aparece en $b$ (o en $c$) con el mismo exponente que en $a^2$, que es par: $b$ y $c$ son cuadrados.', porque: 'Unicidad de la factorización.' },
      ],
    },
  ],

  '3-3-canonica': [
    {
      id: 'can-casos', tipo: 'casos', enunciado: 'Dos cuentas con la forma canónica: ¿cuántos enteros de $1$ a $N$ son de la forma $6q \\pm 1$?, o ¿qué exponente tiene el primo $p$ en la forma canónica de $n$?',
      caso: (rng) => {
        if (rng() < 0.5) { const N = entero(rng, 20, 600); let k = 0; for (let n = 1; n <= N; n++) if (n % 6 === 1 || n % 6 === 5) k++; return { dato: `enteros $6q \\pm 1$ entre $1$ y $${N}$`, respuesta: k, p: { t: 's', N } }; }
        const p = uno(rng, [2, 3, 5, 7]), e = entero(rng, 0, 5), resto = uno(rng, [1, 11, 13, 17, 19, 23, 29, 31]), n = p ** e * resto;
        return { dato: `exponente de $${p}$ en $${n}$`, respuesta: e, p: { t: 'e', p, n } };
      },
      fuerzaBruta: (q) => { if (q.t === 's') { let k = 0; for (let n = 1; n <= q.N; n++) if ([1, 5].includes(n % 6)) k++; return k; } let e = 0, n = q.n; while (n % q.p === 0) { n /= q.p; e++; } return e; },
      pistas: ['En cada bloque de 6 seguidos hay exactamente dos de la forma $6q \\pm 1$.'],
      explicacion: '$6q \\pm 1$ son los restos 1 y 5 entre 6. Y el exponente de $p$ es cuántas veces se puede dividir $n$ entre $p$.',
    },
    {
      id: 'can-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Todo primo mayor que 3 es de la forma $6q \\pm 1$.', verdad: true, porque: 'Los demás restos entre 6 dan múltiplos de 2 o de 3.' },
        { texto: 'Todo número de la forma $6q \\pm 1$ es primo.', verdad: false, porque: '$25 = 6 \\cdot 4 + 1$. El recíproco es falso.' },
        { texto: '$p^2 - 1$ es múltiplo de 24 para todo primo $p > 3$.', verdad: true, porque: '$(p - 1)(p + 1)$: dos pares consecutivos (uno múltiplo de 4) y uno de los dos múltiplo de 3.' },
        { texto: 'En la forma canónica, los primos aparecen en orden creciente con exponentes mayores o iguales que 1.', verdad: true, porque: 'Es la convención que la hace única.' },
      ],
    },
    {
      id: 'can-error', tipo: 'error', enunciado: '¿Qué paso no se deduce de los anteriores?',
      pasos: ['Todo entero es $6q + r$ con $r \\in \\{0, 1, 2, 3, 4, 5\\}$.', 'Si $r = 0, 2, 4$, el número es par; si $r = 3$, es múltiplo de 3.', 'Así, un primo mayor que 3 tiene $r = 1$ o $r = 5$: es de la forma $6q \\pm 1$.', 'Por tanto, los números de la forma $6q \\pm 1$ son primos.'],
      falla: 3,
      explicacion: 'Se ha probado «primo $\\Rightarrow$ $6q \\pm 1$», no al revés. $35 = 6 \\cdot 6 - 1 = 5 \\cdot 7$.',
    },
    {
      id: 'can-elegir', tipo: 'elegir', enunciado: 'Si $p > 3$ es primo, ¿qué resto deja $p^2$ al dividir entre 24?',
      opciones: ['$1$', '$0$', '$p$', 'Depende de $p$'],
      correcta: 0,
      porQueNo: [null, '$p^2$ no es múltiplo de 2 ni de 3.', 'El resto tiene que estar entre 0 y 23 y no depender de $p$.', 'Pruébalo con 5, 7, 11, 13: siempre 1.'],
      explicacion: '$24 \\mid p^2 - 1$, así que $p^2 \\equiv 1$.',
    },
    {
      id: 'can-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $p > 3$ es primo, entonces $24 \\mid p^2 - 1$.',
      solucion: [
        { texto: '$p^2 - 1 = (p - 1)(p + 1)$, y $p$ es impar: $p - 1$ y $p + 1$ son pares consecutivos.', porque: 'Diferencia de cuadrados.' },
        { texto: 'De dos pares consecutivos, uno es múltiplo de 4: el producto es múltiplo de 8.', porque: 'Los pares alternan entre $4k$ y $4k + 2$.' },
        { texto: '$p - 1$, $p$, $p + 1$ son tres consecutivos, uno es múltiplo de 3 y no es $p$: 3 divide al producto.', porque: '$p > 3$ primo no es múltiplo de 3.' },
        { texto: 'Como $(8, 3) = 1$, $24 \\mid p^2 - 1$.', porque: 'Coprimos que dividen a un número.' },
      ],
    },
  ],

  '3-4-wilson': [
    {
      id: 'wi-casos', tipo: 'casos', enunciado: 'Escribe cada resto sin calcular el factorial entero: ¿qué te dice el Teorema de Wilson, o que $n$ sea compuesto?',
      caso: (rng) => {
        if (rng() < 0.6) { const n = entero(rng, 2, 45); let f = 1; for (let k = 2; k < n; k++) f = (f * k) % n; return { dato: `resto de $(${n} - 1)!$ entre $${n}$`, respuesta: f % n, p: { t: 'n', n } }; }
        const p = uno(rng, PRIMOS.filter((x) => x > 3 && x < 60)); return { dato: `resto de $${p - 2}!$ entre $${p}$`, respuesta: 1, p: { t: 'p2', p } };
      },
      fuerzaBruta: (q) => { const n = q.t === 'n' ? q.n : q.p, hasta = q.t === 'n' ? n - 1 : n - 2; let f = 1n; for (let k = 2n; k <= BigInt(hasta); k++) f *= k; return Number(f % BigInt(n)); },
      pistas: ['Si $n$ es primo, $(n - 1)! \\equiv -1$. Si $n > 4$ es compuesto, $(n - 1)! \\equiv 0$. Y $n = 4$ es el caso raro.', '$(p - 2)! \\cdot (p - 1) = (p - 1)!$, y $p - 1 \\equiv -1$.'],
      explicacion: 'Primo: resto $n - 1$. Compuesto mayor que 4: resto 0. Con $n = 4$: $3! = 6$, resto 2.',
    },
    {
      id: 'wi-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $p$ es primo, $(p - 1)! \\equiv -1 \\pmod p$.', verdad: true, porque: 'Teorema de Wilson.' },
        { texto: 'Si $n > 4$ es compuesto, $n \\mid (n - 1)!$.', verdad: true, porque: 'Sus factores (o $k$ y $2k$ si $n = k^2$) aparecen por separado en el factorial.' },
        { texto: '$3! \\equiv -1 \\pmod 4$.', verdad: false, porque: '$6 \\equiv 2 \\pmod 4$: el recíproco de Wilson se cumple, 4 no es primo.' },
        { texto: 'Wilson da un método rápido para saber si un número grande es primo.', verdad: false, porque: 'Calcular $(n - 1)!$ módulo $n$ cuesta $n$ multiplicaciones: mucho más que probar divisores hasta $\\sqrt n$.' },
        { texto: '$(p - 2)! \\equiv 1 \\pmod p$ para todo primo $p$.', verdad: true, porque: '$(p - 1)! = (p - 2)!(p - 1) \\equiv -(p - 2)!$, y vale $-1$.' },
      ],
    },
    {
      id: 'wi-error', tipo: 'error', enunciado: 'Una prueba de Wilson con un error: llega a $(p - 1)! \\equiv 1$ en vez de $-1$. ¿Dónde está?',
      pasos: ['Cada $a$ entre 1 y $p - 1$ tiene un único inverso $a\'$ en ese rango, con $aa\' \\equiv 1 \\pmod p$.', 'Todos los $a$ se pueden agrupar en parejas $\\{a, a\'\\}$ con $a \\ne a\'$.', 'Cada pareja multiplica 1.', 'Así $(p - 1)! \\equiv 1 \\pmod p$.'],
      falla: 1,
      explicacion: '$1$ y $p - 1$ son sus propios inversos ($a^2 \\equiv 1$ tiene esas dos soluciones). Se quedan sueltos y aportan $1 \\cdot (p - 1) \\equiv -1$.',
    },
    {
      id: 'wi-elegir', tipo: 'elegir', enunciado: '¿Qué resto deja $10!$ al dividir entre 11?',
      opciones: ['$10$', '$1$', '$0$', '$9$'],
      correcta: 0,
      porQueNo: [null, 'Es el resto de $9!$: $(p - 2)! \\equiv 1$.', '11 es primo y no aparece en $10!$: no lo divide.', 'No sale de ninguna regla.'],
      explicacion: 'Wilson: $10! \\equiv -1 \\equiv 10 \\pmod{11}$.',
    },
    {
      id: 'wi-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $n > 4$ es compuesto, entonces $n \\mid (n - 1)!$.',
      pistas: ['Escribe $n = ab$ con $1 < a \\le b < n$ y separa $a < b$ y $a = b$.'],
      solucion: [
        { texto: 'Si $n = ab$ con $1 < a < b < n$, $a$ y $b$ son factores distintos de $(n - 1)!$, y $ab = n$ lo divide.', porque: 'Los dos son menores que $n$.' },
        { texto: 'Si $n = p^2$, como $n > 4$, $p > 2$ y $2p < p^2 = n$: $p$ y $2p$ son factores distintos de $(n - 1)!$.', porque: '$2p < p^2 \\iff p > 2$.' },
        { texto: 'Así $2p^2$ divide a $(n - 1)!$, y en particular $n = p^2$ también.', porque: 'Transitividad.' },
      ],
    },
  ],

  '3-5-fermat': [
    {
      id: 'fc-casos', tipo: 'casos', enunciado: '¿Cuántos collares distintos (salvo giro) de $p$ cuentas con $a$ colores hay, sin contar los de un solo color?',
      caso: (rng) => { const [p, a] = uno(rng, [[3, 2], [3, 3], [3, 4], [3, 5], [5, 2], [5, 3], [5, 4], [7, 2], [7, 3], [11, 2], [13, 2], [5, 5]]); return { dato: `$p = ${p}$, $a = ${a}$`, respuesta: (a ** p - a) / p, p: { p, a } }; },
      fuerzaBruta: ({ p, a }) => collares(p, a),
      pistas: ['Hay $a^p$ tiras y $a$ de un solo color. Las demás se agrupan de $p$ en $p$ al girarlas.'],
      explicacion: '$\\frac{a^p - a}{p}$: que sea entero es justamente el teorema de Fermat.',
    },
    {
      id: 'fc-vf', tipo: 'vf', enunciado: '¿Verdadero o falso? ($p$ es primo.)',
      afirmaciones: [
        { texto: '$a^p \\equiv a \\pmod p$ para todo entero $a$.', verdad: true, porque: 'Es el corolario de Fermat, sin condiciones sobre $a$.' },
        { texto: '$a^{p-1} \\equiv 1 \\pmod p$ para todo entero $a$.', verdad: false, porque: 'Falla si $p \\mid a$: $0^{p-1} = 0$.' },
        { texto: 'Si $2^{n-1} \\equiv 1 \\pmod n$, entonces $n$ es primo.', verdad: false, porque: '$341 = 11 \\cdot 31$ cumple $2^{340} \\equiv 1 \\pmod{341}$.' },
        { texto: 'Con $p$ cuentas, un collar no monocolor tiene $p$ giros distintos.', verdad: true, porque: 'Si un giro de $k$ posiciones ($0 < k < p$) lo dejara igual, como $(k, p) = 1$ todas las cuentas serían iguales.' },
        { texto: 'Con 4 cuentas, todo collar no monocolor tiene 4 giros distintos.', verdad: false, porque: 'ABAB solo tiene 2: con $n$ compuesto falla.' },
      ],
    },
    {
      id: 'fc-error', tipo: 'error', enunciado: 'En la prueba con collares, ¿qué paso se justifica mal?',
      pasos: ['Hay $a^p$ tiras de $p$ cuentas y $a$ de ellas son de un solo color.', 'Girando, las demás tiras se agrupan en collares.', 'Cada collar tiene exactamente $p$ tiras porque la tira tiene $p$ cuentas.', 'Así $p \\mid a^p - a$.'],
      falla: 2,
      explicacion: 'Tener $p$ cuentas no basta: con 4 cuentas, ABAB forma un collar de solo 2 tiras. Hace falta que $p$ sea primo para que ningún giro propio deje fija una tira no monocolor.',
    },
    {
      id: 'fc-elegir', tipo: 'elegir', enunciado: '¿Para qué se usa en la prueba que $p$ sea primo?',
      opciones: ['Para que ningún giro propio deje igual una tira no monocolor', 'Para que haya $a^p$ tiras', 'Para que existan tiras de un solo color', 'Para que $a < p$'],
      correcta: 0,
      porQueNo: [null, 'Hay $a^n$ tiras de $n$ cuentas para cualquier $n$.', 'Las tiras de un color existen siempre: son $a$.', 'No hace falta: Fermat vale para todo $a$.'],
      explicacion: 'Así cada collar no monocolor tiene exactamente $p$ tiras, y se pueden contar de $p$ en $p$.',
    },
    {
      id: 'fc-dem', tipo: 'demostrar', enunciado: 'Deduce de $p \\mid a^p - a$ que, si $p \\nmid a$, entonces $p \\mid a^{p-1} - 1$.',
      solucion: [
        { texto: '$a^p - a = a(a^{p-1} - 1)$, y $p$ divide a ese producto.', porque: 'Sacar factor común.' },
        { texto: 'Como $p \\nmid a$, por el Lema de Euclides $p \\mid a^{p-1} - 1$.', porque: '$p$ es primo.' },
      ],
    },
  ],

  '3-6-compuestos': [
    {
      id: 'des-casos', tipo: 'casos', enunciado: '¿Cuántos compuestos seguidos hay justo después de cada primo $p$ (hasta el primo siguiente)?',
      caso: (rng) => { const p = uno(rng, PRIMOS.filter((x) => x > 100)); let q = p + 1; while (!esPrimo(q)) q++; return { dato: `después de $${p}$`, respuesta: q - p - 1, p }; },
      fuerzaBruta: (p) => { let k = 0, n = p + 1; for (; ; n++) { let primo = n > 1; for (let d = 2; d < n; d++) if (n % d === 0) { primo = false; break; } if (primo) return k; k++; } },
      pistas: ['Busca el primo siguiente: los números de en medio son todos compuestos.'],
      explicacion: 'Los huecos varían mucho: hay primos gemelos (hueco 1) y, según el lema, huecos tan largos como se quiera.',
    },
    {
      id: 'des-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$(n + 1)! + k$ es divisible por $k$ para $2 \\le k \\le n + 1$.', verdad: true, porque: '$k$ divide a $(n + 1)!$ y a $k$.' },
        { texto: 'La construcción da los <b>primeros</b> $n$ compuestos seguidos.', verdad: false, porque: 'Para 5 seguidos da $722, \\ldots, 726$, pero ya están $24, \\ldots, 28$.' },
        { texto: 'Hay huecos entre primos consecutivos tan largos como se quiera.', verdad: true, porque: 'Es lo que prueba el lema.' },
        { texto: '$n! + 1$ es compuesto para todo $n \\ge 2$.', verdad: false, porque: '$2! + 1 = 3$ y $3! + 1 = 7$ son primos.' },
      ],
    },
    {
      id: 'des-error', tipo: 'error', enunciado: 'Una versión con $n!$ en lugar de $(n + 1)!$. ¿Dónde se equivoca?',
      pasos: ['Para $2 \\le k \\le n$, $k \\mid n!$, así que $k \\mid n! + k$.', 'Luego $n! + 2, \\ldots, n! + n$ son compuestos: $n - 1$ números.', 'Además $n! + (n + 1)$ es compuesto, porque $n + 1 \\mid n!$.', 'En total, $n$ compuestos seguidos.'],
      falla: 2,
      explicacion: '$n + 1$ no tiene por qué dividir a $n!$: con $n = 4$, $4! + 5 = 29$ es primo. Por eso la construcción usa $(n + 1)!$.',
    },
    {
      id: 'des-elegir', tipo: 'elegir', enunciado: 'Quieres <b>garantizar</b>, sin comprobarlos uno a uno, 5 compuestos seguidos con la construcción del lema. ¿Qué números tomas?',
      opciones: ['$6! + 2, \\ldots, 6! + 6$', '$4! + 2, \\ldots, 4! + 6$', '$5! + 1, \\ldots, 5! + 5$', '$6! + 2, \\ldots, 6! + 7$'],
      correcta: 0,
      porQueNo: [null, 'No hay garantía para todos: $5 \\nmid 4!$, y de hecho $4! + 5 = 29$ es primo.', 'Empieza en $+1$, y nada garantiza que $n! + 1$ sea compuesto: aquí $121 = 11^2$ lo es por casualidad, pero $3! + 1 = 7$ es primo.', 'Son 6 números, y el último falla: $7 \\nmid 6!$ y $6! + 7 = 727$ es primo.'],
      explicacion: '$(n + 1)! + k$ con $2 \\le k \\le n + 1$: con $n = 5$, $720 + 2, \\ldots, 720 + 6$, cada uno divisible por su $k$.',
    },
    {
      id: 'des-dem', tipo: 'demostrar', enunciado: 'Demuestra que existen 100 enteros consecutivos todos compuestos.',
      solucion: [
        { texto: 'Considera $101! + 2, 101! + 3, \\ldots, 101! + 101$: son 100 consecutivos.', porque: 'La construcción con $n = 100$.' },
        { texto: 'Para cada $2 \\le k \\le 101$, $k \\mid 101!$, así que $k \\mid 101! + k$.', porque: '$k$ es un factor de $101!$.' },
        { texto: 'Como $1 < k < 101! + k$, cada uno tiene un divisor propio: son compuestos.', porque: 'Definición de compuesto.' },
      ],
    },
  ],
};
