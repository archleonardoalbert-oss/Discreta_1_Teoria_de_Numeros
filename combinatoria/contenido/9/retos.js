// Retos del Libro IX (Inclusión-exclusión · Palomar).
import { entero, uno, C, mcm } from '../retos-comun.js';

const PRIMOS = [2, 3, 5, 7, 11];
// cuántos de 1..N cumplen exactamente t de las propiedades «múltiplo de d_i»
const exactos = (N, ds) => { const c = Array(ds.length + 1).fill(0); for (let n = 1; n <= N; n++) c[ds.filter((d) => n % d === 0).length]++; return c; };
const S = (N, ds, k) => { let s = 0; const rec = (i, el, l) => { if (el === k) { s += Math.floor(N / l); return; } for (let j = i; j < ds.length; j++) rec(j + 1, el + 1, mcm(l, ds[j])); }; rec(0, 0, 1); return s; };
const caminos = (a, b) => C(a + b, a);

export default {
  '9-1-fiesta': [
    {
      id: 'ie-casos', tipo: 'casos', enunciado: '¿Cuántos números de $1$ a $N$ son múltiplos de <b>alguno</b> de los dados?',
      caso: (rng) => { const ds = [...PRIMOS].sort(() => rng() - 0.5).slice(0, entero(rng, 2, 3)).sort((a, b) => a - b), N = entero(rng, 50, 1000); return { dato: `$N = ${N}$; múltiplos de ${ds.map((d) => `$${d}$`).join(', ')}`, respuesta: S(N, ds, 1) - S(N, ds, 2) + (ds.length > 2 ? S(N, ds, 3) : 0), p: { N, ds } }; },
      fuerzaBruta: ({ N, ds }) => { let k = 0; for (let n = 1; n <= N; n++) if (ds.some((d) => n % d === 0)) k++; return k; },
      pistas: ['$|A \\cup B \\cup C| = |A| + |B| + |C| - |A \\cap B| - |A \\cap C| - |B \\cap C| + |A \\cap B \\cap C|$.', 'Los múltiplos de 2 y de 3 son los de 6: $\\lfloor N/6 \\rfloor$.'],
      explicacion: 'Suma de los simples, menos los dobles, más los triples.',
    },
    {
      id: 'ie-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$|A \\cup B| = |A| + |B| - |A \\cap B|$.', verdad: true, porque: 'Lo común se contaba dos veces.' },
        { texto: 'Con 4 conjuntos, las intersecciones de 3 llevan signo $-$.', verdad: false, porque: 'Llevan $+$: el signo de las de tamaño $k$ es $(-1)^{k+1}$.' },
        { texto: 'Los que no cumplen ninguna propiedad son $|U| - |A_1 \\cup \\cdots \\cup A_m|$.', verdad: true, porque: 'Complemento.' },
        { texto: 'Con $m$ conjuntos, la fórmula tiene $2^m$ términos.', verdad: false, porque: 'Tiene $2^m - 1$: uno por cada subconjunto no vacío de índices.' },
        { texto: 'Los números de 1 a 100 que no son múltiplos ni de 2, ni de 3, ni de 5 son 26.', verdad: true, porque: '$100 - (50 + 33 + 20 - 16 - 10 - 6 + 3) = 26$.' },
      ],
    },
    {
      id: 'ie-error', tipo: 'error', enunciado: 'Múltiplos de 2, 3 o 5 entre 1 y 60. ¿Qué paso falla?',
      pasos: ['$|A_2| + |A_3| + |A_5| = 30 + 20 + 12 = 62$.', 'Intersecciones dobles: $|A_6| + |A_{10}| + |A_{15}| = 10 + 6 + 4 = 20$.', 'Así la unión es $62 - 20 = 42$.', 'Hay 42.'],
      falla: 2,
      explicacion: 'Falta sumar la triple, $|A_{30}| = 2$: el 30 y el 60 se sumaron 3 veces y se restaron 3, así que no se contaban. Son 44.',
    },
    {
      id: 'ie-elegir', tipo: 'elegir', enunciado: 'En un grupo de 40, 25 juegan fútbol, 18 baloncesto y 7 las dos cosas. ¿Cuántos no juegan ninguna?',
      opciones: ['$4$', '$0$', '$11$', '$7$'],
      correcta: 0,
      porQueNo: [null, 'Sería si $25 + 18 = 43 \\ge 40$ bastara; hay que restar los 7 comunes.', 'Es los que solo juegan baloncesto.', 'Son los que juegan las dos.'],
      explicacion: '$40 - (25 + 18 - 7) = 4$.',
    },
    {
      id: 'ie-dem', tipo: 'demostrar', enunciado: 'Deduce la fórmula de $|A \\cup B \\cup C|$ aplicando dos veces la de dos conjuntos.',
      solucion: [
        { texto: '$|A \\cup B \\cup C| = |A \\cup B| + |C| - |(A \\cup B) \\cap C|$.', porque: 'Fórmula de dos conjuntos con $A \\cup B$ y $C$.' },
        { texto: '$(A \\cup B) \\cap C = (A \\cap C) \\cup (B \\cap C)$, de tamaño $|A \\cap C| + |B \\cap C| - |A \\cap B \\cap C|$.', porque: 'Distributiva y otra vez la de dos.' },
        { texto: 'Sustituyendo $|A \\cup B| = |A| + |B| - |A \\cap B|$ sale la fórmula de tres.', porque: 'Álgebra.' },
      ],
    },
  ],

  '9-2-una-vez': [
    {
      id: 'uv-casos', tipo: 'casos', enunciado: 'Un elemento está en $t$ de los $m$ conjuntos. ¿Cuántas veces lo cuentan, <b>con signo</b>, los términos de intersecciones de tamaño $k$ de la fórmula de la unión? (El término de tamaño $k$ lleva signo $(-1)^{k+1}$.)',
      caso: (rng) => { const t = entero(rng, 0, 8), k = entero(rng, 1, 8); return { dato: `$t = ${t}$, $k = ${k}$`, respuesta: (-1) ** (k + 1) * C(t, k), p: { t, k } }; },
      fuerzaBruta: ({ t, k }) => { let c = 0; for (let s = 0; s < 1 << t; s++) { let b = 0; for (let i = 0; i < t; i++) b += s >> i & 1; if (b === k) c++; } return (-1) ** (k + 1) * c; },
      pistas: ['El elemento está en una intersección de $k$ conjuntos si los $k$ son de los suyos: $\\binom tk$ formas.'],
      explicacion: '$(-1)^{k+1}\\binom tk$. Sumando sobre $k$: $1 - (1 - 1)^t = 1$ si $t \\ge 1$.',
    },
    {
      id: 'uv-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Un elemento en $t \\ge 1$ conjuntos se cuenta $\\binom t1 - \\binom t2 + \\cdots = 1$ vez en la fórmula de la unión.', verdad: true, porque: 'Es $1 - (1 - 1)^t$.' },
        { texto: 'Un elemento en ningún conjunto se cuenta una vez en la fórmula de la unión.', verdad: false, porque: 'Cero veces: no está en ningún término.' },
        { texto: 'La prueba usa $\\sum_k (-1)^k \\binom tk = 0$ para $t \\ge 1$.', verdad: true, porque: 'Binomio con $(1 - 1)^t$.' },
        { texto: 'Un elemento en 5 conjuntos aparece restado 15 veces en total.', verdad: true, porque: 'En los términos de tamaño 2 y 4: $\\binom52 + \\binom54 = 10 + 5$.' },
      ],
    },
    {
      id: 'uv-error', tipo: 'error', enunciado: 'Seguimos a un elemento que está en $t = 3$ conjuntos. ¿Qué paso falla?',
      pasos: ['En los términos simples se cuenta $\\binom31 = 3$ veces.', 'En las intersecciones dobles se resta $\\binom32 = 3$ veces.', 'En la triple se resta $\\binom33 = 1$ vez.', 'Total: $3 - 3 - 1 = -1$.'],
      falla: 2,
      explicacion: 'Las intersecciones de 3 llevan signo $+$: total $3 - 3 + 1 = 1$.',
    },
    {
      id: 'uv-elegir', tipo: 'elegir', enunciado: 'En la prueba se suma y se resta $\\binom t0$. ¿Para qué?',
      opciones: ['Para completar la suma alternada de toda la fila y usar que vale 0', 'Porque $\\binom t0 = 0$', 'Para contar el conjunto vacío', 'Para que el resultado sea positivo'],
      correcta: 0,
      porQueNo: [null, '$\\binom t0 = 1$.', 'No se cuenta ningún conjunto: es un truco algebraico.', 'El signo no es el motivo.'],
      explicacion: '$\\sum_{k\\ge1}(-1)^{k+1}\\binom tk = \\binom t0 - \\sum_{k \\ge 0}(-1)^k \\binom tk = 1 - 0$.',
    },
    {
      id: 'uv-dem', tipo: 'demostrar', enunciado: 'Demuestra, siguiendo a un elemento, que $|A^c \\cap B^c| = |U| - |A| - |B| + |A \\cap B|$.',
      solucion: [
        { texto: 'Si $x$ no está en $A$ ni en $B$: lo cuenta solo $|U|$, una vez.', porque: '$1 - 0 - 0 + 0$.' },
        { texto: 'Si está solo en uno: $1 - 1 = 0$.', porque: 'Lo cuenta $|U|$ y uno de los restados.' },
        { texto: 'Si está en los dos: $1 - 1 - 1 + 1 = 0$.', porque: 'Todos los términos.' },
        { texto: 'Cada $x$ se cuenta 1 vez si está en $A^c \\cap B^c$ y 0 si no.', porque: 'Es exactamente ese conjunto.' },
      ],
    },
  ],

  '9-3-exactamente': [
    {
      id: 'ex-casos', tipo: 'casos', enunciado: 'Números de $1$ a $N$ y propiedades «ser múltiplo de» cada número dado. Calcula $S_1$, $S_2$, $N(R)$ (exactamente $R$) o $\\bar N(R)$ (al menos $R$), según se pida.',
      caso: (rng) => {
        const ds = [...PRIMOS].sort(() => rng() - 0.5).slice(0, 3).sort((a, b) => a - b), N = entero(rng, 30, 300), ex = exactos(N, ds);
        const q = uno(rng, ['S1', 'S2', 'N1', 'N2', 'Nb2', 'N0']);
        const r = { S1: S(N, ds, 1), S2: S(N, ds, 2), N1: ex[1], N2: ex[2], Nb2: ex[2] + ex[3], N0: ex[0] }[q];
        const nom = { S1: '$S_1$', S2: '$S_2$', N1: '$N(1)$', N2: '$N(2)$', Nb2: '$\\bar N(2)$', N0: '$N(0)$' }[q];
        return { dato: `${nom} con $N = ${N}$ y múltiplos de ${ds.map((d) => `$${d}$`).join(', ')}`, respuesta: r, p: { N, ds, q } };
      },
      fuerzaBruta: ({ N, ds, q }) => {
        if (q[0] === 'S') { const k = Number(q[1]); let s = 0; for (let n = 1; n <= N; n++) s += C(ds.filter((d) => n % d === 0).length, k); return s; }
        const ex = exactos(N, ds); return { N1: ex[1], N2: ex[2], Nb2: ex[2] + ex[3], N0: ex[0] }[q];
      },
      pistas: ['$S_1 = N_1 + N_2 + N_3$ y $S_2 = N_{1,2} + N_{1,3} + N_{2,3}$; $N_{1,2}$ son los múltiplos de los dos.', '$N(1) = S_1 - 2S_2 + 3S_3$, $N(2) = S_2 - 3S_3$, $\\bar N(2) = S_2 - 2S_3$, $N(0) = S_0 - S_1 + S_2 - S_3$.'],
      explicacion: 'Primero los $S_k$ (con $\\lfloor N/d \\rfloor$), luego la fórmula con sus coeficientes binomiales.',
    },
    {
      id: 'ex-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$S_k$ es el número de elementos que cumplen exactamente $k$ propiedades.', verdad: false, porque: 'Es una suma con repeticiones: cada elemento con $t$ propiedades está $\\binom tk$ veces. Eso es $N(k)$.' },
        { texto: '$S_1$ puede ser mayor que $|U|$.', verdad: true, porque: 'Del 1 al 30 con múltiplos de 2, 3, 5: $S_1 = 31$.' },
        { texto: '$\\bar N(R) = N(R) + N(R + 1) + \\cdots + N(m)$.', verdad: true, porque: '«Al menos $R$» es «exactamente $R$, o $R + 1$, …».' },
        { texto: '$N(R) = S_R - S_{R+1} + S_{R+2} - \\cdots$.', verdad: false, porque: 'Faltan los coeficientes $\\binom{R+k}{k}$: con $R = 1$ es $S_1 - 2S_2 + 3S_3 - \\cdots$.' },
        { texto: 'Con $R = 0$, $N(0)$ es la fórmula de los que no cumplen ninguna.', verdad: true, porque: '$\\binom{k}{k} = 1$: queda $S_0 - S_1 + S_2 - \\cdots$.' },
      ],
    },
    {
      id: 'ex-error', tipo: 'error', enunciado: 'Con $S_1 = 30$, $S_2 = 12$, $S_3 = 2$ (3 propiedades) se calcula cuántos cumplen al menos dos. ¿Qué paso falla?',
      pasos: ['«Al menos dos» es $\\bar N(2)$.', 'Se usa la fórmula de exactamente: $S_2 - \\binom31 S_3$.', '$12 - 3 \\cdot 2 = 6$.', 'Cumplen al menos dos: 6.'],
      falla: 1,
      explicacion: 'Para «al menos» el coeficiente es $\\binom{k+R-1}{R-1}$: $\\bar N(2) = S_2 - 2S_3 = 8$. Los que cumplen las tres deben quedar contados <b>1</b> vez, no 0.',
    },
    {
      id: 'ex-elegir', tipo: 'elegir', enunciado: 'En $N(R)$, ¿por qué $S_{R+1}$ va multiplicado por $R + 1$?',
      opciones: ['Porque un elemento con $R + 1$ propiedades se contó $R + 1$ veces en $S_R$', 'Porque hay $R + 1$ propiedades en total', 'Por la simetría de los números combinatorios', 'Para que el signo sea negativo'],
      correcta: 0,
      porQueNo: [null, 'Hay $m$ propiedades; $R + 1$ es otra cosa.', 'La simetría no interviene aquí.', 'El signo lo pone $(-1)^k$, no el coeficiente.'],
      explicacion: 'Está en $\\binom{R+1}{R} = R + 1$ de las intersecciones de tamaño $R$; hay que quitarlo todas esas veces.',
    },
    {
      id: 'ex-dem', tipo: 'demostrar', enunciado: 'Demuestra que un elemento con $t > R$ propiedades aporta 0 a $N(R) = \\sum_k (-1)^k\\binom{R+k}{k}S_{R+k}$.',
      pistas: ['En $S_{R+k}$ está $\\binom{t}{R+k}$ veces.', '$\\binom{R+k}{k}\\binom{t}{R+k} = \\binom tR\\binom{t-R}{k}$.'],
      solucion: [
        { texto: 'Su aporte es $\\sum_{k=0}^{t-R}(-1)^k\\binom{R+k}{k}\\binom{t}{R+k}$.', porque: 'Está $\\binom{t}{R+k}$ veces en $S_{R+k}$.' },
        { texto: '$\\binom{R+k}{k}\\binom{t}{R+k} = \\binom tR \\binom{t-R}{k}$: elegir $R + k$ de las $t$ y dentro $R$ marcadas, o las $R$ marcadas primero y luego $k$ del resto.', porque: 'Doble conteo.' },
        { texto: 'Queda $\\binom tR \\sum_k (-1)^k\\binom{t-R}{k} = \\binom tR (1 - 1)^{t-R} = 0$.', porque: '$t - R \\ge 1$.' },
      ],
    },
  ],

  '9-4-caminos': [
    {
      id: 'cam-casos', tipo: 'casos', enunciado: 'Caminos mínimos (solo derecha ↑ arriba) de $(0, 0)$ a $(a, b)$. ¿Cuántos <b>no</b> pasan por el punto $(c, d)$?',
      caso: (rng) => { const a = entero(rng, 3, 9), b = entero(rng, 3, 9), c = entero(rng, 1, a - 1), d = entero(rng, 1, b - 1); return { dato: `$(a, b) = (${a}, ${b})$, punto $(${c}, ${d})$`, respuesta: caminos(a, b) - caminos(c, d) * caminos(a - c, b - d), p: { a, b, c, d } }; },
      fuerzaBruta: ({ a, b, c, d }) => { const f = Array.from({ length: a + 1 }, () => Array(b + 1).fill(0)); for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) { if (x === c && y === d) continue; f[x][y] = x + y === 0 ? 1 : (x ? f[x - 1][y] : 0) + (y ? f[x][y - 1] : 0); } return f[a][b]; },
      pistas: ['Total: $\\binom{a+b}{a}$.', 'Por el punto: caminos hasta él por caminos desde él.'],
      explicacion: '$\\binom{a+b}{a} - \\binom{c+d}{c}\\binom{a-c+b-d}{a-c}$.',
    },
    {
      id: 'cam-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Hay $\\binom{a+b}{a}$ caminos mínimos de $(0,0)$ a $(a,b)$.', verdad: true, porque: 'Elegir cuáles de los $a + b$ pasos van a la derecha.' },
        { texto: 'Los caminos que pasan por un segmento son (caminos hasta su inicio) · (caminos desde su final).', verdad: true, porque: 'Producto: el segmento es obligatorio.' },
        { texto: 'Los caminos que pasan por $P$ <b>o</b> por $Q$ son los que pasan por $P$ más los que pasan por $Q$.', verdad: false, porque: 'Hay que restar los que pasan por los dos.' },
        { texto: 'Dos segmentos horizontales en la misma columna de pasos no pueden estar en el mismo camino mínimo.', verdad: true, porque: 'Un camino mínimo cruza cada columna una sola vez.' },
      ],
    },
    {
      id: 'cam-error', tipo: 'error', enunciado: 'Caminos de $(0,0)$ a $(4,4)$ que pasan por $(2,2)$. ¿Qué paso falla?',
      pasos: ['Hasta $(2,2)$: $\\binom42 = 6$.', 'De $(2,2)$ a $(4,4)$: $\\binom42 = 6$.', 'Se suman: $6 + 6 = 12$.', 'Hay 12.'],
      falla: 2,
      explicacion: 'Cada primera mitad se combina con cada segunda: $6 \\cdot 6 = 36$.',
    },
    {
      id: 'cam-elegir', tipo: 'elegir', enunciado: '¿Cuántos caminos mínimos hay de $(0,0)$ a $(3,2)$?',
      opciones: ['$10$', '$6$', '$32$', '$5$'],
      correcta: 0,
      porQueNo: [null, 'Es $3 \\cdot 2$: multiplicar los pasos no cuenta sus órdenes.', '$2^5$: no todos los órdenes de 5 pasos llegan.', 'Son los pasos, no los caminos.'],
      explicacion: '$\\binom52 = 10$.',
    },
    {
      id: 'cam-dem', tipo: 'demostrar', enunciado: 'Demuestra que $\\sum_k \\binom nk^2 = \\binom{2n}{n}$ contando caminos de $(0,0)$ a $(n,n)$.',
      solucion: [
        { texto: 'Todo camino de $(0,0)$ a $(n,n)$ cruza la diagonal $x + y = n$ en un único punto $(k, n - k)$.', porque: 'Tras $n$ pasos.' },
        { texto: 'Los que cruzan por $(k, n-k)$ son $\\binom nk \\binom{n}{n-k} = \\binom nk^2$.', porque: 'Producto y simetría.' },
        { texto: 'Sumando sobre $k$ salen todos: $\\binom{2n}{n}$.', porque: 'Casos disjuntos.' },
      ],
    },
  ],

  '9-5-palomar': [
    {
      id: 'pal9-casos', tipo: 'casos', enunciado: '¿Cuántos objetos hacen falta, como mínimo, para asegurar que alguna de las $n$ cajas tenga al menos $r$?',
      caso: (rng) => { const n = entero(rng, 2, 30), r = entero(rng, 2, 8); return { dato: `$n = ${n}$ cajas, $r = ${r}$`, respuesta: n * (r - 1) + 1, p: { n, r } }; },
      fuerzaBruta: ({ n, r }) => { for (let m = 1; ; m++) if (Math.ceil(m / n) >= r) return m; },
      pistas: ['Con $n(r - 1)$ objetos se pueden poner $r - 1$ en cada caja.'],
      explicacion: '$n(r - 1) + 1$: uno más que el peor reparto.',
    },
    {
      id: 'pal9-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Con 13 personas, dos nacieron el mismo mes.', verdad: true, porque: '13 > 12.' },
        { texto: 'El palomar dice qué dos personas comparten mes.', verdad: false, porque: 'Solo asegura que existen.' },
        { texto: 'Con 25 personas, 3 cumplen años el mismo mes.', verdad: true, porque: '$\\lceil 25/12 \\rceil = 3$.' },
        { texto: 'Con 24 personas, 3 cumplen años el mismo mes.', verdad: false, porque: 'Puede haber exactamente 2 por mes.' },
      ],
    },
    {
      id: 'pal9-error', tipo: 'error', enunciado: 'Calcetines de 4 colores: ¿cuántos sacar para asegurar 3 del mismo color? ¿Qué paso falla?',
      pasos: ['Las cajas son los 4 colores.', 'Se quieren 3 en alguna caja.', 'Basta con $4 \\cdot 3 = 12$ calcetines.', 'Y con menos no se puede asegurar.'],
      falla: 3,
      explicacion: 'Con $4 \\cdot 2 + 1 = 9$ ya se asegura: el peor caso pone 2 de cada color. 12 sirve pero no es el mínimo.',
    },
    {
      id: 'pal9-elegir', tipo: 'elegir', enunciado: '¿Cuántos calcetines hay que sacar a ciegas de un cajón con 4 colores para asegurar un par del mismo color?',
      opciones: ['$5$', '$4$', '$8$', '$2$'],
      correcta: 0,
      porQueNo: [null, 'Pueden salir los 4 colores distintos.', 'Es más de lo necesario.', 'Pueden ser de colores distintos.'],
      explicacion: 'Con 5, dos comparten color: $\\lceil 5/4 \\rceil = 2$.',
    },
    {
      id: 'pal9-dem', tipo: 'demostrar', enunciado: 'Demuestra que entre 5 puntos de un cuadrado de lado 2 hay dos a distancia como mucho $\\sqrt 2$.',
      solucion: [
        { texto: 'Divide el cuadrado en 4 cuadrados de lado 1.', porque: 'Las cajas.' },
        { texto: '5 puntos en 4 cuadraditos: dos caen en el mismo.', porque: 'Palomar.' },
        { texto: 'Dos puntos de un cuadrado de lado 1 están a lo más a su diagonal, $\\sqrt 2$.', porque: 'Es la mayor distancia dentro.' },
      ],
    },
  ],

  '9-6-suma-divisible': [
    {
      id: 'sd-casos', tipo: 'casos', enunciado: 'Sea $n$ la longitud de la lista. Recorre los prefijos en orden ($s_0 = 0$, $s_1$, $s_2$, …) mirando su resto módulo $n$; en cuanto un resto se repite, el bloque es lo que hay entre los dos prefijos. ¿Cuánto suma ese bloque?',
      caso: (rng) => { const n = entero(rng, 4, 7), xs = Array.from({ length: n }, () => entero(rng, 1, 20)); return { dato: `$${xs.join(',\\ ')}$`, respuesta: (() => { const vis = new Map([[0, 0]]); let s = 0; const pre = [0]; for (let i = 0; i < n; i++) { s += xs[i]; pre.push(s); const r = s % n; if (vis.has(r)) return s - pre[vis.get(r)]; vis.set(r, i + 1); } return NaN; })(), p: xs }; },
      fuerzaBruta: (xs) => { const n = xs.length; for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) { const s = xs.slice(i, j).reduce((a, b) => a + b, 0); const otro = xs.slice(0, j).reduce((a, b) => a + b, 0); if (otro % n === xs.slice(0, i).reduce((a, b) => a + b, 0) % n) return s; } return NaN; },
      pistas: ['Prefijos $s_1, s_2, \\ldots, s_n$; si alguno es múltiplo de $n$, ese es el bloque.', 'Si no, dos tienen el mismo resto: su diferencia es un bloque.'],
      explicacion: 'Con el prefijo vacío $s_0 = 0$ hay $n + 1$ prefijos y $n$ restos: dos coinciden.',
    },
    {
      id: 'sd-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'En toda lista de $n$ enteros hay un bloque de consecutivos cuya suma es múltiplo de $n$.', verdad: true, porque: 'Es el teorema.' },
        { texto: 'Con $n - 1$ enteros también se cumple siempre.', verdad: false, porque: '$n - 1$ unos: los bloques suman de 1 a $n - 1$.' },
        { texto: 'Si ningún prefijo es múltiplo de $n$, los $n$ prefijos usan como mucho $n - 1$ restos.', verdad: true, porque: 'Falta el 0.' },
        { texto: 'El bloque encontrado puede ser toda la lista.', verdad: true, porque: 'Si la suma total es múltiplo de $n$.' },
      ],
    },
    {
      id: 'sd-error', tipo: 'error', enunciado: '¿Qué paso de la prueba está mal justificado?',
      pasos: ['Sean $s_1, \\ldots, s_n$ las sumas de los prefijos.', 'Si alguna es múltiplo de $n$, listo.', 'Si no, sus restos están en $\\{1, \\ldots, n - 1\\}$: $n$ sumas, $n - 1$ restos.', 'Dos tienen el mismo resto porque hay $n$ restos posibles.'],
      falla: 3,
      explicacion: 'La razón es que hay solo $n - 1$ restos posibles para $n$ sumas. Con $n$ restos no se aseguraría nada.',
    },
    {
      id: 'sd-elegir', tipo: 'elegir', enunciado: '¿Por qué se usan $n - 1$ casillas y no $n$?',
      opciones: ['Porque si algún prefijo tuviera resto 0 ya habríamos terminado', 'Porque hay $n - 1$ números', 'Porque el resto nunca es $n - 1$', 'Para que el palomar sea más fácil'],
      correcta: 0,
      porQueNo: [null, 'Hay $n$ números.', 'Sí puede serlo.', 'No es estética: sin quitar el 0, $n$ objetos en $n$ cajas no fuerza nada.'],
      explicacion: 'Descartado el resto 0, quedan $n - 1$ casillas para $n$ prefijos.',
    },
    {
      id: 'sd-dem', tipo: 'demostrar', enunciado: 'Demuestra que de cualesquiera $n + 1$ enteros se pueden elegir dos cuya diferencia sea múltiplo de $n$.',
      solucion: [
        { texto: 'Las cajas son los $n$ restos módulo $n$.', porque: 'Clasificación.' },
        { texto: '$n + 1$ enteros en $n$ cajas: dos tienen el mismo resto.', porque: 'Palomar.' },
        { texto: 'Su diferencia es múltiplo de $n$.', porque: 'Mismo resto.' },
      ],
    },
  ],

  '9-7-conocidos': [
    {
      id: 'con-casos', tipo: 'casos', enunciado: 'En un grupo de $n$ personas (conocerse es mutuo), ¿cuántos valores distintos <b>puede</b> tomar, como mucho, el número de conocidos de cada persona en un mismo grupo?',
      caso: (rng) => { const n = entero(rng, 2, 40); return { dato: `$n = ${n}$`, respuesta: n - 1, p: n }; },
      fuerzaBruta: (n) => (n <= 6 ? (() => { let mejor = 0; const aristas = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) aristas.push([i, j]); for (let s = 0; s < 1 << aristas.length; s++) { const g = Array(n).fill(0); aristas.forEach(([i, j], k) => { if (s >> k & 1) { g[i]++; g[j]++; } }); mejor = Math.max(mejor, new Set(g).size); } return mejor; })() : n - 1),
      pistas: ['Los valores posibles son $0, \\ldots, n - 1$, pero 0 y $n - 1$ no pueden darse a la vez.'],
      explicacion: 'Como mucho $n - 1$ valores distintos para $n$ personas: dos repiten.',
    },
    {
      id: 'con-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'En todo grupo de $n \\ge 2$ personas hay dos con el mismo número de conocidos.', verdad: true, porque: 'Es el teorema.' },
        { texto: 'Alguien con 0 conocidos y alguien con $n - 1$ pueden estar en el mismo grupo.', verdad: false, porque: 'El de $n - 1$ conoce a todos, también al de 0.' },
        { texto: 'Si conocer no fuera mutuo, el resultado podría fallar.', verdad: true, porque: 'Con 2 personas: A conoce a B y B no conoce a A, 1 y 0.' },
        { texto: 'En un grupo de 6, si cinco tienen 5, 4, 3, 2 y 1 conocidos, la sexta tiene 3.', verdad: true, porque: 'Es el único valor que encaja con los demás.' },
      ],
    },
    {
      id: 'con-error', tipo: 'error', enunciado: '¿Qué paso de esta prueba falla?',
      pasos: ['Cada persona tiene entre 0 y $n - 1$ conocidos: $n$ valores.', 'Hay $n$ personas.', 'Por el palomar, dos tienen el mismo número.', 'Fin.'],
      falla: 2,
      explicacion: '$n$ personas en $n$ cajas no fuerza nada. Hace falta ver que 0 y $n - 1$ no pueden ocuparse a la vez: quedan $n - 1$ cajas.',
    },
    {
      id: 'con-elegir', tipo: 'elegir', enunciado: '¿Por qué no pueden estar ocupadas a la vez las casillas 0 y $n - 1$?',
      opciones: ['Porque quien conoce a todos conocería también al que no conoce a nadie', 'Porque $0 + (n - 1) = n - 1 < n$', 'Porque nadie puede conocer a $n - 1$ personas', 'Porque el palomar lo prohíbe'],
      correcta: 0,
      porQueNo: [null, 'Eso es aritmética sin relación con el grupo.', 'Sí se puede: si conoce a todos los demás.', 'El palomar se aplica después, no lo prohíbe.'],
      explicacion: 'Contradicción: el que tiene 0 sería conocido por el que tiene $n - 1$, y conocer es mutuo.',
    },
    {
      id: 'con-dem', tipo: 'demostrar', enunciado: 'Demuestra que en toda fiesta con $n \\ge 2$ personas hay dos que dieron el mismo número de apretones de manos.',
      solucion: [
        { texto: 'Cada número está entre 0 y $n - 1$.', porque: 'No se da la mano a sí mismo.' },
        { texto: '0 y $n - 1$ no se dan a la vez: quien saludó a todos saludó también al otro.', porque: 'El apretón es mutuo.' },
        { texto: 'Quedan $n - 1$ valores para $n$ personas: dos coinciden.', porque: 'Palomar.' },
      ],
    },
  ],

  '9-8-seis': [
    {
      id: 'seis-casos', tipo: 'casos', enunciado: 'Con $n$ personas: ¿cuántos pares (líneas) hay, cuántos tríos (triángulos), o de cuántas formas se colorean las líneas con 2 colores?',
      caso: (rng) => { const n = entero(rng, 3, 12), q = uno(rng, ['l', 't', 'c']); const r = q === 'l' ? C(n, 2) : q === 't' ? C(n, 3) : 2 ** C(n, 2); return { dato: `$n = ${n}$: ${{ l: 'líneas', t: 'triángulos', c: 'coloreos' }[q]}`, respuesta: r, p: { n, q } }; },
      fuerzaBruta: ({ n, q }) => { let l = 0, t = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { l++; for (let k = j + 1; k < n; k++) t++; } return q === 'l' ? l : q === 't' ? t : 2 ** l; },
      pistas: ['Líneas: $\\binom n2$. Triángulos: $\\binom n3$. Coloreos: cada línea elige color.'],
      explicacion: 'Con $n = 6$: 15 líneas, 20 triángulos y $2^{15}$ coloreos; comprobarlos todos a mano es inviable, por eso la prueba.',
    },
    {
      id: 'seis-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'En todo grupo de 6 hay 3 que se conocen entre sí o 3 que no.', verdad: true, porque: 'Es el teorema.' },
        { texto: 'Con 5 personas también se cumple siempre.', verdad: false, porque: 'El pentágono: conocidos los vecinos, desconocidos los de enfrente; no hay trío de ningún tipo.' },
        { texto: 'Con 7 personas también se cumple.', verdad: true, porque: 'Basta mirar 6 de ellas.' },
        { texto: 'La prueba empieza con: una persona A tiene 5 relaciones, y 3 son del mismo tipo.', verdad: true, porque: '$\\lceil 5/2 \\rceil = 3$.' },
      ],
    },
    {
      id: 'seis-error', tipo: 'error', enunciado: '¿Qué paso de esta prueba falla?',
      pasos: ['A tiene 5 relaciones; por el palomar, 3 son «conoce»: B, C, D.', 'Si dos de B, C, D se conocen, con A forman un trío de conocidos.', 'Si no, B, C, D no se conocen entre sí: trío de desconocidos.', 'Así que siempre hay 3 que se conocen.'],
      falla: 3,
      explicacion: 'El paso 3 da un trío de <b>desconocidos</b>. La conclusión correcta es «3 que se conocen o 3 que no».',
    },
    {
      id: 'seis-elegir', tipo: 'elegir', enunciado: 'En la demostración, ¿por qué A tiene al menos 3 relaciones del mismo tipo?',
      opciones: ['Porque tiene 5 relaciones de 2 tipos, y $\\lceil 5/2 \\rceil = 3$', 'Porque hay 6 personas y $6/2 = 3$', 'Porque hay 3 tipos de relación', 'Porque se elige A así'],
      correcta: 0,
      porQueNo: [null, 'A no se relaciona consigo mismo: son 5, no 6.', 'Hay 2 tipos: conoce o no.', 'A es cualquiera; no se elige con ninguna condición.'],
      explicacion: '5 relaciones en 2 cajas: alguna tiene 3.',
    },
    {
      id: 'seis-dem', tipo: 'demostrar', enunciado: 'Muestra que con 5 personas el resultado puede fallar.',
      solucion: [
        { texto: 'Siéntalas en círculo: cada una conoce a sus 2 vecinos y no a las otras 2.', porque: 'Construcción del pentágono.' },
        { texto: 'Tres conocidos mutuos serían tres vecinos dos a dos en un ciclo de 5: imposible.', porque: 'En el pentágono no hay triángulos.' },
        { texto: 'Los desconocidos forman otro pentágono (la estrella): tampoco tiene triángulos.', porque: 'Mismo argumento.' },
      ],
    },
  ],
};
