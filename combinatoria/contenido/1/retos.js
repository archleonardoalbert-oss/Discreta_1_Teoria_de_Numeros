// Retos del Libro I (Principios · Divisibilidad): varios casos, verdadero/falso, ¿dónde falla?, elegir y demostrar.
import { entero, uno, mod, menorPrimo } from '../retos-comun.js';

export default {
  '1-1-buen-orden': [
    {
      id: 'bo-minimos', tipo: 'casos', enunciado: 'Cada conjunto es un subconjunto no vacío de $\\mathbb{N}$, así que tiene mínimo. Escríbelo.',
      caso: (rng) => {
        if (rng() < 0.5) { const N = entero(rng, 20, 2000); return { dato: `el mínimo de $\\{n \\ge 1 : n^2 > ${N}\\}$`, respuesta: Math.floor(Math.sqrt(N)) + 1, p: { t: 'c', N } }; }
        const a = entero(rng, 3, 19), L = entero(rng, 50, 900);
        return { dato: `el mínimo de $\\{n \\ge ${L} : ${a} \\mid n\\}$`, respuesta: Math.ceil(L / a) * a, p: { t: 'm', a, L } };
      },
      fuerzaBruta: (p) => { let n = p.t === 'c' ? 1 : p.L; while (p.t === 'c' ? n * n <= p.N : n % p.a) n++; return n; },
      pistas: ['El mínimo es el primer elemento del conjunto, recorriendo $1, 2, 3, \\ldots$', 'Para $n^2 > N$: el primer entero estrictamente mayor que $\\sqrt N$.'],
      explicacion: 'El buen orden garantiza que el mínimo existe; encontrarlo es buscar el primero que cumple la condición.',
    },
    {
      id: 'bo-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Todo subconjunto no vacío de $\\mathbb{Z}$ tiene un elemento mínimo.', verdad: false, porque: 'El propio $\\mathbb{Z}$ no lo tiene: para cualquier $m$, $m - 1$ es menor. El buen orden es para $\\mathbb{N}$.' },
        { texto: '$\\{x \\in \\mathbb{Q} : x > 0\\}$ tiene un elemento mínimo.', verdad: false, porque: 'Si $x$ fuera el mínimo, $x/2$ sería un racional positivo menor.' },
        { texto: 'Todo subconjunto no vacío de $\\mathbb{N}$ tiene un elemento máximo.', verdad: false, porque: 'Los pares no tienen máximo. El buen orden habla del mínimo.' },
        { texto: '$\\{n \\in \\mathbb{N} : n > 10^6\\}$ tiene mínimo.', verdad: true, porque: 'Es un subconjunto no vacío de $\\mathbb{N}$: su mínimo es $10^6 + 1$.' },
        { texto: 'El conjunto de los enteros $n \\ge -5$ tiene mínimo, aunque no esté contenido en $\\mathbb{N}$.', verdad: true, porque: 'Su mínimo es $-5$: el buen orden vale para cualquier conjunto de enteros acotado inferiormente.' },
      ],
    },
    {
      id: 'bo-error', tipo: 'error', enunciado: 'Este «teorema» dice que no hay enteros negativos, lo cual es falso. ¿Qué paso falla?',
      pasos: [
        'Supón que hay enteros negativos y sea $S = \\{n \\in \\mathbb{Z} : n < 0\\}$, que no es vacío.',
        'Por el principio del buen orden, $S$ tiene un elemento mínimo $m$.',
        'Pero $m - 1$ también es negativo, así que $m - 1 \\in S$, y $m - 1 < m$.',
        'Eso contradice que $m$ sea el mínimo; por tanto $S$ es vacío.',
      ],
      falla: 1,
      explicacion: 'El buen orden vale para subconjuntos de $\\mathbb{N}$ (o acotados inferiormente). $S$ no está acotado inferiormente y no tiene mínimo: el razonamiento del paso 3 lo prueba.',
    },
    {
      id: 'bo-elegir', tipo: 'elegir', enunciado: '¿Cuál de estos conjuntos <b>no</b> tiene elemento mínimo?',
      opciones: ['$\\{1/n : n \\ge 1\\}$', '$\\{n \\in \\mathbb{N} : n^2 > 50\\}$', '$\\{p : p \\text{ primo}, p > 100\\}$', '$\\{n \\in \\mathbb{Z} : n^2 < 30\\}$'],
      correcta: 0,
      porQueNo: [null, 'Sí tiene: $8$, porque $7^2 = 49 \\le 50 < 64$.', 'Sí tiene: $101$, el primer primo mayor que 100.', 'Sí tiene: $-5$. Aunque tenga negativos, está acotado: $n^2 < 30$ obliga a $-5 \\le n \\le 5$.'],
      explicacion: '$1/n$ se acerca a 0 sin alcanzarlo: cualquier $1/n$ es mayor que $1/(n+1)$. No es un conjunto de enteros.',
    },
    {
      id: 'bo-descenso', tipo: 'demostrar', enunciado: 'Demuestra con el buen orden que no existe una sucesión infinita de naturales estrictamente decreciente $a_1 > a_2 > a_3 > \\cdots$',
      pistas: ['Mira el conjunto de todos los términos de la sucesión.'],
      solucion: [
        { texto: 'Supón que existe y sea $S = \\{a_1, a_2, a_3, \\ldots\\} \\subseteq \\mathbb{N}$, no vacío.', porque: 'Reducción al absurdo.' },
        { texto: 'Por el buen orden, $S$ tiene un mínimo, que es algún término $a_k$.', porque: 'Todo subconjunto no vacío de $\\mathbb{N}$ tiene mínimo.' },
        { texto: 'Pero $a_{k+1} < a_k$ y $a_{k+1} \\in S$: contradicción.', porque: 'La sucesión es estrictamente decreciente.' },
      ],
    },
  ],

  '1-2-induccion': [
    {
      id: 'ind-sumas', tipo: 'casos', enunciado: 'Calcula cada suma. Con números tan grandes no compensa sumar término a término: usa la fórmula que se prueba por inducción.',
      caso: (rng) => {
        const t = uno(rng, ['impares', 'enteros', 'cuadrados']), n = entero(rng, 12, 150);
        if (t === 'impares') return { dato: `$1 + 3 + 5 + \\cdots + ${2 * n - 1}$`, respuesta: n * n, p: { t, n } };
        if (t === 'enteros') return { dato: `$1 + 2 + 3 + \\cdots + ${n}$`, respuesta: (n * (n + 1)) / 2, p: { t, n } };
        return { dato: `$1^2 + 2^2 + \\cdots + ${n}^2$`, respuesta: (n * (n + 1) * (2 * n + 1)) / 6, p: { t, n } };
      },
      fuerzaBruta: ({ t, n }) => { let s = 0; for (let k = 1; k <= n; k++) s += t === 'impares' ? 2 * k - 1 : t === 'enteros' ? k : k * k; return s; },
      pistas: ['¿Cuántos sumandos tiene la suma de los impares hasta $2n - 1$?', '$1 + \\cdots + n = \\frac{n(n+1)}{2}$ y $1^2 + \\cdots + n^2 = \\frac{n(n+1)(2n+1)}{6}$.'],
      explicacion: 'Las tres fórmulas se prueban por inducción: la base es trivial y el paso consiste en sumar el término siguiente.',
    },
    {
      id: 'ind-vf', tipo: 'vf', enunciado: '¿Verdadero o falso? Piensa en cómo funciona la inducción, no en ejemplos concretos.',
      afirmaciones: [
        { texto: 'En el paso inductivo se supone que $P(n)$ es cierta para todo $n$.', verdad: false, porque: 'Eso sería suponer lo que se quiere probar. Se supone $P(n)$ para <b>un</b> $n$ y se deduce $P(n+1)$.' },
        { texto: 'Si $P(1)$ es cierta y $P(n) \\Rightarrow P(n+2)$, entonces $P$ vale para todo $n \\ge 1$.', verdad: false, porque: 'Solo para los impares: $1, 3, 5, \\ldots$ Nada dice de $P(2)$.' },
        { texto: 'Para probar algo para todo $n \\ge 5$ basta la base $n = 5$ y el paso $P(n) \\Rightarrow P(n+1)$ para $n \\ge 5$.', verdad: true, porque: 'La inducción puede empezar en cualquier entero.' },
        { texto: 'Comprobar $P(1), P(2), \\ldots, P(1000)$ demuestra $P(n)$ para todo $n$.', verdad: false, porque: 'Una comprobación finita no es una demostración: $n^2 + n + 41$ es primo hasta $n = 39$ y falla en $40$.' },
        { texto: 'En la inducción fuerte se puede usar $P(1), \\ldots, P(n)$ para probar $P(n+1)$.', verdad: true, porque: 'Es equivalente a la inducción simple y a veces es más cómoda.' },
      ],
    },
    {
      id: 'ind-caballos', tipo: 'error', enunciado: '«Todos los caballos son del mismo color», por inducción en el número $n$ de caballos de un grupo. ¿Dónde falla?',
      pasos: [
        'Base, $n = 1$: en un grupo de un caballo, todos tienen el mismo color.',
        'Paso: supón que en todo grupo de $n$ caballos todos son del mismo color.',
        'Dado un grupo de $n + 1$, quitando el primero quedan $n$ del mismo color, y quitando el último también.',
        'Los dos grupos de $n$ comparten caballos, así que los $n + 1$ son del mismo color.',
      ],
      falla: 3,
      explicacion: 'Con $n + 1 = 2$, los dos grupos son {primero} y {segundo}: no comparten ningún caballo. El paso $P(1) \\Rightarrow P(2)$ es falso, y la cadena se rompe desde el principio.',
    },
    {
      id: 'ind-base', tipo: 'elegir', enunciado: 'Alguien prueba el paso $P(n) \\Rightarrow P(n+1)$ para todo $n \\ge 1$, pero no comprueba ninguna base. ¿Qué se puede concluir?',
      opciones: ['Nada: la afirmación puede ser falsa para todo $n$', 'Que vale para todo $n \\ge 2$', 'Que vale para todo $n$ salvo, quizá, el primero', 'Que es falsa para todo $n$'],
      correcta: 0,
      porQueNo: [null, 'Sin una base que arranque la cadena no se llega a ningún $n$.', 'Sin base no se sabe de ningún $n$ concreto, tampoco de los siguientes.', 'Tampoco: el paso no dice nada de la verdad de ningún caso concreto. Puede ser cierta (falta comprobarlo) o falsa.'],
      explicacion: 'Por ejemplo, $P(n)$: «$n = n + 1$» cumple el paso ($n = n + 1 \\Rightarrow n + 1 = n + 2$) y es falsa siempre.',
    },
    {
      id: 'ind-desigualdad', tipo: 'demostrar', enunciado: 'Demuestra por inducción que $2^n > n^2$ para todo $n \\ge 5$.',
      pistas: ['En el paso, $2^{n+1} = 2 \\cdot 2^n > 2n^2$. Basta ver que $2n^2 \\ge (n+1)^2$ cuando $n \\ge 5$.'],
      solucion: [
        { texto: 'Base: $2^5 = 32 > 25 = 5^2$.', porque: 'Comprobación directa.' },
        { texto: 'Paso: supón $2^n > n^2$ con $n \\ge 5$. Entonces $2^{n+1} = 2 \\cdot 2^n > 2n^2$.', porque: 'Hipótesis de inducción.' },
        { texto: '$2n^2 - (n+1)^2 = n^2 - 2n - 1 = (n-1)^2 - 2 > 0$ para $n \\ge 3$, así que $2n^2 > (n+1)^2$.', porque: 'Álgebra.' },
        { texto: 'Luego $2^{n+1} > (n+1)^2$, y por inducción vale para todo $n \\ge 5$.', porque: 'Principio de inducción con base en 5.' },
      ],
    },
  ],

  '1-3-equivalencia': [
    {
      id: 'eq-vf', tipo: 'vf', enunciado: 'Sobre el método del contraejemplo mínimo, ¿verdadero o falso?',
      afirmaciones: [
        { texto: 'Si una afirmación falla para algún natural, el conjunto de sus fallos tiene un mínimo.', verdad: true, porque: 'Es un subconjunto no vacío de $\\mathbb{N}$: buen orden.' },
        { texto: 'Si $m$ es el menor fallo, entonces la afirmación vale para todos los naturales menores que $m$ (dentro del dominio).', verdad: true, porque: 'Es lo que significa ser el menor fallo.' },
        { texto: 'El método no necesita comprobar ningún caso inicial.', verdad: false, porque: 'Si el menor fallo fuera el primer caso, no habría un caso anterior al que apelar. Hay que comprobarlo aparte: es la base.' },
        { texto: 'El buen orden y la inducción son equivalentes: cada uno se demuestra a partir del otro.', verdad: true, porque: 'Es el teorema de la parada.' },
      ],
    },
    {
      id: 'eq-error', tipo: 'error', enunciado: '«$3 \\mid 4^n + 1$ para todo $n \\ge 1$», por contraejemplo mínimo. La afirmación es falsa ($4^1 + 1 = 5$). ¿Dónde falla?',
      pasos: [
        'Supón que falla para algún $n$ y sea $m$ el menor fallo.',
        'Entonces vale para $m - 1$: $4^{m-1} + 1 = 3k$.',
        'Así $4^m + 1 = 4(4^{m-1} + 1) - 3 = 12k - 3$.',
        'Luego $3 \\mid 4^m + 1$, lo que contradice que $m$ falle.',
      ],
      falla: 1,
      explicacion: 'Solo vale si $m - 1 \\ge 1$, es decir, si $m \\ne 1$. Y el menor fallo es justamente $m = 1$. Al no comprobar la base, el argumento se apoya en un caso que no existe.',
    },
    {
      id: 'eq-por-que', tipo: 'elegir', enunciado: 'En la demostración «buen orden ⇒ inducción», $m$ es el menor elemento donde $P$ falla. ¿Por qué se cumple $P(m - 1)$?',
      opciones: ['Porque $m - 1 < m$ y $m$ es el <b>menor</b> fallo, y $m \\ne 1$ porque $P(1)$ es cierta', 'Porque $P(n) \\Rightarrow P(n+1)$', 'Porque $m - 1$ es un natural', 'Por la hipótesis de inducción $P(m-1)$'],
      correcta: 0,
      porQueNo: [null, 'Eso va de $m - 1$ a $m$, no al revés: se usa en el paso siguiente para llegar a la contradicción.', 'Que sea natural no dice que cumpla $P$. Lo importante es que es menor que el menor fallo (y para eso hace falta $m \\ne 1$).', 'En esta demostración no hay hipótesis de inducción: se razona por reducción al absurdo.'],
      explicacion: 'Que $m - 1$ no falle viene de la minimalidad de $m$, y que exista viene de haber comprobado la base.',
    },
    {
      id: 'eq-monedas', tipo: 'demostrar', enunciado: 'Demuestra con el contraejemplo mínimo que toda cantidad $n \\ge 8$ de céntimos se puede pagar con monedas de 3 y de 5.',
      pistas: ['Comprueba 8, 9 y 10. Si $m$ es el menor fallo y $m \\ge 11$, ¿qué pasa con $m - 3$?'],
      solucion: [
        { texto: '$8 = 3 + 5$, $9 = 3 + 3 + 3$ y $10 = 5 + 5$.', porque: 'Tres casos base.' },
        { texto: 'Supón que alguna cantidad $\\ge 8$ no se puede pagar y sea $m$ la menor. Por lo anterior, $m \\ge 11$.', porque: 'Buen orden.' },
        { texto: 'Entonces $m - 3 \\ge 8$ y $m - 3 < m$, así que $m - 3$ sí se puede pagar.', porque: 'Minimalidad de $m$.' },
        { texto: 'Añadiendo una moneda de 3 se paga $m$: contradicción.', porque: 'Hacen falta tres bases porque el salto es de 3.' },
      ],
    },
  ],

  '1-4-divisibilidad': [
    {
      id: 'div-multiplos', tipo: 'casos', enunciado: '¿Cuántos múltiplos de $a$ hay en cada intervalo? Busca la fórmula: contar uno a uno no es el camino.',
      caso: (rng) => { const a = entero(rng, 3, 17), L = entero(rng, 1, 400), R = L + entero(rng, 60, 900); return { dato: `múltiplos de $${a}$ entre $${L}$ y $${R}$ (incluidos)`, respuesta: Math.floor(R / a) - Math.floor((L - 1) / a), p: { a, L, R } }; },
      fuerzaBruta: ({ a, L, R }) => { let c = 0; for (let n = L; n <= R; n++) if (n % a === 0) c++; return c; },
      pistas: ['Entre $1$ y $R$ hay $\\lfloor R/a \\rfloor$ múltiplos de $a$.', 'Resta los que hay entre $1$ y $L - 1$.'],
      explicacion: '$\\lfloor R/a \\rfloor - \\lfloor (L-1)/a \\rfloor$: los múltiplos son saltos de $a$ desde 0.',
    },
    {
      id: 'div-vf', tipo: 'vf', enunciado: '¿Verdadero o falso, para enteros cualesquiera?',
      afirmaciones: [
        { texto: 'Si $a \\mid b$ y $a \\mid c$, entonces $a \\mid 3b - 5c$.', verdad: true, porque: 'Divide a cualquier combinación $bx + cy$.' },
        { texto: 'Si $a \\mid b + c$, entonces $a \\mid b$ y $a \\mid c$.', verdad: false, porque: '$2 \\mid 1 + 1$ pero $2 \\nmid 1$.' },
        { texto: 'Si $a \\mid bc$, entonces $a \\mid b$ o $a \\mid c$.', verdad: false, porque: '$6 \\mid 2 \\cdot 3$ pero $6 \\nmid 2$ y $6 \\nmid 3$. (Con $a$ primo sí vale: Lema de Euclides.)' },
        { texto: 'Todo entero $a \\ne 0$ divide a $0$.', verdad: true, porque: '$0 = a \\cdot 0$.' },
        { texto: 'Si $a \\mid b$ y $b \\ne 0$, entonces $|a| \\le |b|$.', verdad: true, porque: '$b = ak$ con $k \\ne 0$, así que $|b| = |a||k| \\ge |a|$.' },
        { texto: 'Si $a \\mid b$ y $b \\mid c$, entonces $c \\mid a$.', verdad: false, porque: 'Es al revés: transitividad da $a \\mid c$.' },
      ],
    },
    {
      id: 'div-error', tipo: 'error', enunciado: '«Si $a \\mid b$ y $b \\mid a$, entonces $a = b$». La conclusión correcta es $a = \\pm b$. ¿Qué paso falla?',
      pasos: ['$b = ak$ y $a = bl$ para ciertos enteros $k$, $l$.', 'Sustituyendo, $a = akl$, y si $a \\ne 0$, $kl = 1$.', 'Como $k$ y $l$ son enteros con $kl = 1$, $k = l = 1$.', 'Por tanto $b = a$.'],
      falla: 2,
      explicacion: '$kl = 1$ también lo cumplen $k = l = -1$. Por eso $a = \\pm b$; por ejemplo, $3 \\mid -3$ y $-3 \\mid 3$.',
    },
    {
      id: 'div-seguro', tipo: 'elegir', enunciado: 'Si $6 \\mid n$, marca todas las que son <b>seguro</b> ciertas.',
      opciones: ['$2 \\mid n$', '$3 \\mid n$', '$36 \\mid n^2$', '$12 \\mid n$', '$9 \\mid n$'],
      correctas: [0, 1, 2],
      porQueNo: [null, null, null, 'Falla con $n = 6$.', 'Falla con $n = 6$: $9 \\nmid 6$.'],
      explicacion: '$n = 6k$ da $n = 2(3k) = 3(2k)$ y $n^2 = 36k^2$. Para descartar, basta un contraejemplo como $n = 6$.',
    },
    {
      id: 'div-combinacion', tipo: 'demostrar', enunciado: 'Demuestra que si $a \\mid b$ y $a \\mid c$, entonces $a \\mid bx + cy$ para todos los enteros $x$, $y$. Deduce que si $a \\mid 5n + 3$ y $a \\mid 3n + 2$, entonces $a = \\pm 1$.',
      pistas: ['Escribe $b = ak$, $c = al$. Para la segunda parte, busca $x$, $y$ con $(5n + 3)x + (3n + 2)y = 1$.'],
      solucion: [
        { texto: '$b = ak$, $c = al$, así que $bx + cy = a(kx + ly)$, y $a \\mid bx + cy$.', porque: 'Definición de divisibilidad.' },
        { texto: '$3(5n + 3) - 5(3n + 2) = -1$.', porque: 'Se eliminan las $n$.' },
        { texto: 'Así $a \\mid -1$, luego $a = \\pm 1$.', porque: 'Un divisor de 1 tiene valor absoluto como mucho 1.' },
      ],
    },
  ],

  '1-5-division': [
    {
      id: 'dv-restos', tipo: 'casos', enunciado: 'Escribe el cociente $q$ o el resto $r$ de dividir $a$ entre $b$, con $a = bq + r$ y $0 \\le r < b$. Ojo con los negativos.',
      caso: (rng) => {
        const b = entero(rng, 2, 13), a = entero(rng, -250, 250), q = Math.floor(a / b), r = a - b * q;
        return rng() < 0.5 ? { dato: `el resto de $${a}$ entre $${b}$`, respuesta: r, p: { a, b, t: 'r' } } : { dato: `el cociente de $${a}$ entre $${b}$`, respuesta: q, p: { a, b, t: 'q' } };
      },
      fuerzaBruta: ({ a, b, t }) => { for (let q = -300; q <= 300; q++) { const r = a - b * q; if (r >= 0 && r < b) return t === 'r' ? r : q; } return NaN; },
      pistas: ['El resto nunca es negativo: para $a < 0$, el cociente baja un poco más de lo que diría la calculadora.', '$-17 = 5 \\cdot (-4) + 3$.'],
      explicacion: '$q = \\lfloor a/b \\rfloor$ y $r = a - bq$: el redondeo es siempre hacia abajo, también con negativos.',
    },
    {
      id: 'dv-negativo', tipo: 'elegir', enunciado: '¿Qué resto deja $-17$ al dividir entre $5$, en el sentido del Algoritmo de la División?',
      opciones: ['$3$', '$-2$', '$2$', '$-3$'],
      correcta: 0,
      porQueNo: [null, 'Es lo que da el operador «%» de muchos lenguajes, pero el resto tiene que cumplir $0 \\le r < 5$.', 'Es el resto de $17$, no de $-17$: cambiar el signo no conserva el resto.', 'Negativo: no cumple $0 \\le r < 5$.'],
      explicacion: '$-17 = 5 \\cdot (-4) + 3$, con $0 \\le 3 < 5$.',
    },
    {
      id: 'dv-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Todo entero es de la forma $3k$, $3k + 1$ o $3k + 2$.', verdad: true, porque: 'Son los tres restos posibles al dividir entre 3.' },
        { texto: 'Todo entero impar es de la forma $4k + 1$.', verdad: false, porque: '$3 = 4 \\cdot 0 + 3$: los impares son $4k + 1$ o $4k + 3$.' },
        { texto: 'El cociente de $-7$ entre $2$ es $-3$.', verdad: false, porque: '$-7 = 2 \\cdot (-4) + 1$: el cociente es $-4$.' },
        { texto: 'El cociente y el resto son únicos.', verdad: true, porque: 'Si $bq + r = bq\' + r\'$ con $0 \\le r, r\' < b$, entonces $b \\mid r - r\'$ y $|r - r\'| < b$, así que $r = r\'$.' },
        { texto: 'Si el resto de $a$ entre $b$ es $0$, entonces $b \\mid a$.', verdad: true, porque: '$a = bq$.' },
      ],
    },
    {
      id: 'dv-cuadrados', tipo: 'error', enunciado: 'Se quiere ver qué restos deja un cuadrado entre 4. ¿Dónde está el error?',
      pasos: ['Si $n = 2k$, $n^2 = 4k^2$ deja resto 0.', 'Si $n = 2k + 1$, $n^2 = 4k^2 + 2k + 1$.', 'Así que un cuadrado impar deja resto $2k + 1$ entre 4, es decir, 1 o 3.', 'Luego los cuadrados dejan resto 0, 1 o 3 entre 4.'],
      falla: 1,
      explicacion: '$(2k + 1)^2 = 4k^2 + 4k + 1 = 4(k^2 + k) + 1$: un cuadrado impar deja siempre resto 1. Los cuadrados dejan resto 0 o 1, nunca 2 ni 3.',
    },
    {
      id: 'dv-tres', tipo: 'demostrar', enunciado: 'Demuestra con el Algoritmo de la División que el producto de tres enteros consecutivos es múltiplo de 6.',
      pistas: ['Divide el primero entre 3 y separa casos según el resto. Para el 2, mira dos consecutivos.'],
      solucion: [
        { texto: 'Sean $n, n+1, n+2$. Al dividir $n$ entre 3, $n = 3q + r$ con $r \\in \\{0, 1, 2\\}$.', porque: 'Algoritmo de la División.' },
        { texto: 'Si $r = 0$, $3 \\mid n$; si $r = 1$, $3 \\mid n + 2 = 3q + 3$; si $r = 2$, $3 \\mid n + 1 = 3q + 3$.', porque: 'Un caso por resto.' },
        { texto: 'De dos consecutivos, uno es par (dividiendo entre 2), así que $2$ también divide al producto.', porque: 'Mismo argumento con $b = 2$.' },
        { texto: 'Como $(2, 3) = 1$ y ambos dividen al producto, $6$ lo divide.', porque: 'Si dos coprimos dividen a un número, su producto también (o: el producto es par y múltiplo de 3).' },
      ],
    },
  ],

  '1-6-primos': [
    {
      id: 'pr-menor', tipo: 'casos', enunciado: 'Escribe el menor divisor primo de cada número (si es primo, el propio número).',
      caso: (rng) => { const n = uno(rng, [entero(rng, 101, 999), entero(rng, 11, 41) * entero(rng, 11, 41), entero(rng, 2, 9) * entero(rng, 50, 200) + 1]); return { dato: `$${n}$`, respuesta: menorPrimo(n), p: n }; },
      fuerzaBruta: (n) => { for (let d = 2; d <= n; d++) if (n % d === 0) return d; return n; },
      pistas: ['Prueba primos $2, 3, 5, 7, 11, \\ldots$ solo hasta $\\sqrt n$: si ninguno divide, $n$ es primo.'],
      explicacion: 'El menor divisor mayor que 1 siempre es primo, y si $n$ es compuesto es como mucho $\\sqrt n$.',
    },
    {
      id: 'pr-raiz', tipo: 'elegir', enunciado: 'Para decidir si $221$ es primo, ¿hasta qué número basta probar divisores?',
      opciones: ['Hasta $14$ (o sea, los primos hasta $13$)', 'Hasta $110$, la mitad de $221$', 'Hasta $220$', 'Hasta $15$, porque $15^2 = 225$ hay que incluirlo'],
      correcta: 0,
      porQueNo: [null, 'Funciona pero sobra mucho: si $221 = ab$ con $a \\le b$, entonces $a \\le \\sqrt{221} < 15$.', 'Prueba todos los posibles divisores; es lo más lento.', '$15^2 = 225 > 221$: un divisor $a \\le b$ cumple $a^2 \\le 221$, así que $a \\le 14$.'],
      explicacion: '$\\sqrt{221} \\approx 14{,}9$. Probando $2, 3, 5, 7, 11, 13$ se encuentra $221 = 13 \\cdot 17$.',
    },
    {
      id: 'pr-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$1$ es primo.', verdad: false, porque: 'Por definición un primo es mayor que 1: así la factorización en primos es única.' },
        { texto: '$2$ es el único primo par.', verdad: true, porque: 'Cualquier otro par es divisible por 2.' },
        { texto: 'La suma de dos primos es siempre par.', verdad: false, porque: '$2 + 3 = 5$.' },
        { texto: 'Todo compuesto $n$ tiene un divisor primo $p \\le \\sqrt n$.', verdad: true, porque: 'Si $n = ab$ con $1 < a \\le b$, entonces $a \\le \\sqrt n$, y un divisor primo de $a$ también divide a $n$.' },
        { texto: '$91$ es primo.', verdad: false, porque: '$91 = 7 \\cdot 13$.' },
      ],
    },
    {
      id: 'pr-error', tipo: 'error', enunciado: '«$n^2 + n + 41$ es primo para todo $n \\ge 0$». ¿Qué paso no se sostiene?',
      pasos: ['Con $n = 0$ da 41, que es primo.', 'Con $n = 1, 2, \\ldots, 39$ da 43, 47, 53, …, 1601, todos primos.', 'Son 40 casos seguidos sin ningún fallo.', 'Por tanto es primo para todo $n$.'],
      falla: 3,
      explicacion: 'Muchos ejemplos no prueban nada: con $n = 40$ da $1681 = 41^2$. (Y con $n = 41$, es obvio que 41 divide a $41^2 + 41 + 41$.)',
    },
    {
      id: 'pr-divisor', tipo: 'demostrar', enunciado: 'Demuestra que si $n > 1$ es compuesto, tiene un divisor primo $p \\le \\sqrt n$.',
      solucion: [
        { texto: 'Como $n$ es compuesto, $n = ab$ con $1 < a \\le b < n$.', porque: 'Definición, ordenando los factores.' },
        { texto: 'Entonces $a^2 \\le ab = n$, así que $a \\le \\sqrt n$.', porque: '$a \\le b$.' },
        { texto: '$a > 1$ tiene un divisor primo $p$, y $p \\le a \\le \\sqrt n$ y $p \\mid n$.', porque: 'Todo entero mayor que 1 tiene un divisor primo; la divisibilidad es transitiva.' },
      ],
    },
  ],

  '1-7-infinitos': [
    {
      id: 'inf-vf', tipo: 'vf', enunciado: 'Sobre $N = p_1 p_2 \\cdots p_k + 1$ en la demostración de Euclides, ¿verdadero o falso?',
      afirmaciones: [
        { texto: '$N$ es siempre primo.', verdad: false, porque: 'Con los seis primeros primos, $N = 30031 = 59 \\cdot 509$.' },
        { texto: 'Ningún $p_i$ de la lista divide a $N$.', verdad: true, porque: 'Cada $p_i$ deja resto 1.' },
        { texto: '$N$ tiene algún factor primo que no está en la lista.', verdad: true, porque: '$N > 1$ tiene un divisor primo, y no es ninguno de los $p_i$.' },
        { texto: 'La demostración da una fórmula para calcular el siguiente primo.', verdad: false, porque: 'Solo asegura que existe un primo fuera de la lista; no dice cuál ni que sea el siguiente.' },
        { texto: 'Para todo $n \\ge 2$ hay un primo $p$ con $n < p \\le n! + 1$.', verdad: true, porque: 'Cualquier divisor primo de $n! + 1$ es mayor que $n$ (los menores dividen a $n!$) y no supera $n! + 1$.' },
      ],
    },
    {
      id: 'inf-error', tipo: 'error', enunciado: 'Un razonamiento parecido al de Euclides, pero con un error. ¿Cuál?',
      pasos: ['Sea $N = 2 \\cdot 3 \\cdot 5 \\cdots p_k + 1$ con los $k$ primeros primos.', 'Ninguno de esos primos divide a $N$: todos dejan resto 1.', 'Así que $N$ no tiene divisores primos menores o iguales que $p_k$.', 'Por tanto $N$ es primo.'],
      falla: 3,
      explicacion: 'Puede tener divisores primos mayores que $p_k$: $2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 \\cdot 13 + 1 = 30031 = 59 \\cdot 509$.',
    },
    {
      id: 'inf-que', tipo: 'elegir', enunciado: '¿Qué prueba exactamente la demostración de Euclides?',
      opciones: ['Que ninguna lista finita de primos los contiene a todos', 'Que $p_1 \\cdots p_k + 1$ es primo', 'Que entre $n$ y $2n$ siempre hay un primo', 'Que los primos son infinitos porque hay infinitos números'],
      correcta: 0,
      porQueNo: [null, 'Falso en general (30031); la prueba solo usa que tiene un factor primo nuevo.', 'Es cierto (postulado de Bertrand), pero es otro teorema, mucho más difícil.', 'Que haya infinitos números no implica nada: podrían ser todos productos de unos pocos primos.'],
      explicacion: 'Dada cualquier lista finita, $N$ tiene un factor primo fuera de ella. Así ninguna lista finita está completa.',
    },
    {
      id: 'inf-4k3', tipo: 'demostrar', enunciado: 'Demuestra que hay infinitos primos de la forma $4k + 3$.',
      pistas: ['Supón que solo están $p_1, \\ldots, p_k$ y mira $N = 4p_1 \\cdots p_k - 1$.', 'Un producto de números de la forma $4k + 1$ vuelve a ser de la forma $4k + 1$.'],
      solucion: [
        { texto: 'Supón que los primos $4k + 3$ son solo $p_1, \\ldots, p_k$ y sea $N = 4p_1 \\cdots p_k - 1$, que es de la forma $4k + 3$.', porque: 'Reducción al absurdo.' },
        { texto: '$N$ es impar, así que sus factores primos son de la forma $4k + 1$ o $4k + 3$.', porque: 'Los impares dejan resto 1 o 3 entre 4.' },
        { texto: 'No pueden ser todos $4k + 1$: su producto sería $4k + 1$. Así que algún primo $q \\mid N$ es de la forma $4k + 3$.', porque: '$(4a + 1)(4b + 1) = 4(\\ldots) + 1$.' },
        { texto: 'Pero $q$ es algún $p_i$, y $p_i \\mid N$ daría $p_i \\mid -1$. Contradicción.', porque: '$p_i$ divide a $4p_1 \\cdots p_k$.' },
      ],
    },
  ],
};
