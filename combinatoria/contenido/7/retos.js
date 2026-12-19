// Retos del Libro VII (Principios de conteo).
import { entero, uno, C, factorial } from '../retos-comun.js';

const V = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
// fuerza bruta: todas las tiras de longitud k sobre {0..n-1}
const tiras = (n, k) => { const r = []; const t = Array(k).fill(0); const rec = (i) => { if (i === k) { r.push([...t]); return; } for (let x = 0; x < n; x++) { t[i] = x; rec(i + 1); } }; rec(0); return r; };
const distintas = (t) => new Set(t).size === t.length;
const inversiones = (p) => { let k = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) k++; return k; };

export default {
  '7-1-emparejar': [
    {
      id: 'emp-casos', tipo: 'casos', enunciado: 'Torneos: ¿cuántos partidos se juegan en total?',
      caso: (rng) => {
        const n = entero(rng, 5, 300);
        if (rng() < 0.5) return { dato: `eliminación directa con $${n}$ jugadores`, respuesta: n - 1, p: { t: 'e', n } };
        const m = entero(rng, 3, 25); return { dato: `liga «todos contra todos» con $${m}$ equipos, un partido por pareja`, respuesta: (m * (m - 1)) / 2, p: { t: 'l', n: m } };
      },
      fuerzaBruta: ({ t, n }) => { if (t === 'e') { let vivos = n, k = 0; while (vivos > 1) { const p = Math.floor(vivos / 2); k += p; vivos -= p; } return k; } let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) k++; return k; },
      pistas: ['Eliminación: empareja cada partido con el jugador que elimina.', 'Liga: empareja cada partido con la pareja de equipos que lo juega.'],
      explicacion: 'En eliminación, cada partido elimina a uno y todos menos el campeón son eliminados: $n - 1$. En la liga, hay un partido por cada pareja.',
    },
    {
      id: 'emp-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si hay una biyección entre $A$ y $B$ (finitos), $|A| = |B|$.', verdad: true, porque: 'Es la idea de contar emparejando.' },
        { texto: 'Si hay una función inyectiva de $A$ en $B$, entonces $|A| \\ge |B|$.', verdad: false, porque: 'Es al revés: $|A| \\le |B|$.' },
        { texto: 'En una eliminación directa, el número de partidos depende de cómo se emparejen las rondas.', verdad: false, porque: 'Siempre $n - 1$: cada partido elimina exactamente a uno.' },
        { texto: 'Los subconjuntos de $\\{1, \\ldots, n\\}$ se emparejan con las tiras de $n$ ceros y unos.', verdad: true, porque: 'El 1 en la posición $i$ dice «$i$ está».' },
      ],
    },
    {
      id: 'emp-error', tipo: 'error', enunciado: '«Hay tantos pares como impares en $\\{1, \\ldots, 2n + 1\\}$.» Es falso. ¿Qué paso falla?',
      pasos: ['Empareja cada impar $k$ con el par $k + 1$.', 'Es inyectiva: impares distintos van a pares distintos.', 'Y todo par $m$ es la imagen de $m - 1$.', 'Luego es biyección y hay los mismos.'],
      falla: 0,
      explicacion: 'El impar $2n + 1$ iría a $2n + 2$, que no está en el conjunto: la regla no es una función de impares en pares. Hay $n + 1$ impares y $n$ pares.',
    },
    {
      id: 'emp-elegir', tipo: 'elegir', enunciado: 'En la eliminación, ¿qué falla si se permite a un jugador perder dos partidos y seguir jugando?',
      opciones: ['Un partido ya no corresponde a un único eliminado', 'Habría menos jugadores', 'El campeón no estaría definido', 'Nada: siguen siendo $n - 1$'],
      correcta: 0,
      porQueNo: [null, 'Los jugadores son los mismos; cambia la correspondencia.', 'Puede seguir habiendo un campeón.', 'Con «doble eliminación» se juegan más partidos: unos $2n - 2$.'],
      explicacion: 'La cuenta era «partido ↔ eliminado». Si una derrota no elimina, esa biyección se rompe.',
    },
    {
      id: 'emp-dem', tipo: 'demostrar', enunciado: 'Demuestra con una biyección que $\\{1, \\ldots, n\\}$ tiene tantos subconjuntos con un número par de elementos como con un número impar ($n \\ge 1$).',
      pistas: ['Mete o saca el 1.'],
      solucion: [
        { texto: 'Define $f(S) = S \\triangle \\{1\\}$: si $1 \\in S$ lo quitas, si no lo pones.', porque: 'Una sola operación.' },
        { texto: '$f$ cambia el tamaño en $\\pm 1$: lleva pares a impares y al revés.', porque: 'Un elemento más o menos.' },
        { texto: '$f(f(S)) = S$: es su propia inversa, luego es una biyección.', porque: 'Hacer y deshacer.' },
      ],
    },
  ],

  '7-2-suma': [
    {
      id: 'sum-casos', tipo: 'casos', enunciado: '¿Cuántos pares de enteros $(x, y)$ cumplen $x^2 + y^2 \\le R$? (Cuenta por casos según $x$ y suma.)',
      caso: (rng) => { const R = entero(rng, 2, 60); let k = 0; for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (x * x + y * y <= R) k++; return { dato: `$R = ${R}$`, respuesta: k, p: R }; },
      fuerzaBruta: (R) => { let k = 0; for (let x = -R; x <= R; x++) { const y = Math.floor(Math.sqrt(R - x * x)); if (x * x <= R) k += 2 * y + 1; } return k; },
      pistas: ['Fija $x$: los $y$ válidos van de $-\\lfloor\\sqrt{R - x^2}\\rfloor$ a $\\lfloor\\sqrt{R - x^2}\\rfloor$.'],
      explicacion: 'Los casos «$x = $ tal valor» son disjuntos y cubren todo: el total es la suma.',
    },
    {
      id: 'sum-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $A \\cap B = \\emptyset$, $|A \\cup B| = |A| + |B|$.', verdad: true, porque: 'Principio de la suma.' },
        { texto: 'Si 12 hablan inglés y 8 francés, el grupo tiene 20 personas.', verdad: false, porque: 'Puede haber quien hable los dos: los conjuntos no son disjuntos.' },
        { texto: 'Para usar la suma, los casos tienen que ser disjuntos y cubrir todo.', verdad: true, porque: 'Si se solapan se cuenta doble; si faltan, de menos.' },
        { texto: '$|A \\cup B| \\le |A| + |B|$ siempre.', verdad: true, porque: 'Lo común se cuenta dos veces en la suma.' },
      ],
    },
    {
      id: 'sum-error', tipo: 'error', enunciado: '¿Cuántos números de 1 a 100 son múltiplos de 2 o de 5? ¿Qué paso falla?',
      pasos: ['Hay 50 múltiplos de 2.', 'Hay 20 múltiplos de 5.', 'Por el principio de la suma, son $50 + 20 = 70$.', 'La respuesta es 70.'],
      falla: 2,
      explicacion: 'Los conjuntos no son disjuntos: los 10 múltiplos de 10 están en los dos. Son $50 + 20 - 10 = 60$.',
    },
    {
      id: 'sum-elegir', tipo: 'elegir', enunciado: 'De La Habana a Matanzas hay 3 guaguas y 2 trenes. ¿Cuántas formas hay de hacer el viaje en un solo transporte?',
      opciones: ['$5$', '$6$', '$2$', '$3$'],
      correcta: 0,
      porQueNo: [null, 'Eso sería elegir una guagua <b>y</b> un tren (producto).', 'Cuenta los tipos de transporte, no las opciones.', 'Solo cuenta las guaguas.'],
      explicacion: 'Se elige guagua <b>o</b> tren, opciones disjuntas: $3 + 2$.',
    },
    {
      id: 'sum-dem', tipo: 'demostrar', enunciado: 'Demuestra que $|A \\cup B| = |A| + |B| - |A \\cap B|$ usando solo el principio de la suma.',
      solucion: [
        { texto: '$A \\cup B$ es la unión disjunta de $A$ y $B \\setminus A$: $|A \\cup B| = |A| + |B \\setminus A|$.', porque: 'Principio de la suma.' },
        { texto: '$B$ es la unión disjunta de $B \\setminus A$ y $A \\cap B$: $|B| = |B \\setminus A| + |A \\cap B|$.', porque: 'Principio de la suma.' },
        { texto: 'Despejando $|B \\setminus A|$ y sustituyendo sale la fórmula.', porque: 'Álgebra.' },
      ],
    },
  ],

  '7-3-producto': [
    {
      id: 'prod-casos', tipo: 'casos', enunciado: '¿Cuántas matrículas hay con $L$ letras (de 26) seguidas de $D$ dígitos, si las letras <b>no</b> se pueden repetir y los dígitos sí?',
      caso: (rng) => { const L = entero(rng, 1, 3), D = entero(rng, 1, 3); return { dato: `$L = ${L}$, $D = ${D}$`, respuesta: V(26, L) * 10 ** D, p: { L, D } }; },
      fuerzaBruta: ({ L, D }) => tiras(26, L).filter(distintas).length * tiras(10, D).length,
      pistas: ['Un hueco detrás de otro: multiplica las opciones de cada uno.', 'La segunda letra tiene una opción menos.'],
      explicacion: 'Letras: $26 \\cdot 25 \\cdots$; dígitos: $10^D$. El producto vale porque el número de opciones de cada paso no depende de lo elegido antes.',
    },
    {
      id: 'prod-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Un conjunto de $n$ elementos tiene $2^n$ subconjuntos.', verdad: true, porque: 'Cada elemento: dentro o fuera.' },
        { texto: '$|A \\times B| = |A| + |B|$.', verdad: false, porque: 'Es $|A| \\cdot |B|$.' },
        { texto: 'El principio del producto exige que el número de opciones de cada paso no dependa de las elecciones anteriores.', verdad: true, porque: 'Las opciones concretas pueden cambiar, pero no cuántas son.' },
        { texto: 'Hay $10^4$ números de 4 cifras.', verdad: false, porque: 'La primera no puede ser 0: $9 \\cdot 10^3$.' },
        { texto: 'Hay $9 \\cdot 9 \\cdot 8 \\cdot 7$ números de 4 cifras distintas.', verdad: true, porque: 'Primera: 9 (no 0); segunda: 9 (ya puede ser 0); luego 8 y 7.' },
      ],
    },
    {
      id: 'prod-error', tipo: 'error', enunciado: '¿Cuántos números de 3 cifras tienen todas sus cifras distintas y son pares? ¿Dónde falla?',
      pasos: ['La primera cifra: 9 opciones (1–9).', 'La segunda: 9 opciones (cualquiera menos la primera).', 'La tercera debe ser par y distinta de las otras dos: 5 opciones.', 'Total: $9 \\cdot 9 \\cdot 5 = 405$.'],
      falla: 2,
      explicacion: 'Cuántas pares quedan depende de si las dos primeras eran pares: el número de opciones no es constante. Hay que separar casos (última cifra 0 o no): $72 + 256 = 328$.',
    },
    {
      id: 'prod-elegir', tipo: 'elegir', enunciado: 'Un menú tiene 4 entrantes, 5 platos fuertes y 3 postres. ¿Cuántas comidas de entrante, plato y postre hay?',
      opciones: ['$60$', '$12$', '$20$', '$64$'],
      correcta: 0,
      porQueNo: [null, 'Eso es la suma: elegirías una sola cosa.', 'Te falta multiplicar por los postres.', '$4^3$: has supuesto 4 opciones en cada paso.'],
      explicacion: '$4 \\cdot 5 \\cdot 3 = 60$.',
    },
    {
      id: 'prod-dem', tipo: 'demostrar', enunciado: 'Demuestra que el número de divisores positivos de $p^a q^b$ ($p \\ne q$ primos) es $(a + 1)(b + 1)$, con el principio del producto.',
      solucion: [
        { texto: 'Todo divisor es $p^i q^j$ con $0 \\le i \\le a$, $0 \\le j \\le b$, y cada par $(i, j)$ da uno distinto.', porque: 'Factorización única.' },
        { texto: 'Elegir el divisor es elegir $i$ ($a + 1$ opciones) y luego $j$ ($b + 1$).', porque: 'Dos pasos independientes.' },
        { texto: 'Total: $(a + 1)(b + 1)$.', porque: 'Principio del producto.' },
      ],
    },
  ],

  '7-4-permutacion': [
    {
      id: 'perm-casos', tipo: 'casos', enunciado: '¿De cuántas formas se pueden sentar $n$ personas en fila si dos de ellas (Ana y Bea) tienen que estar <b>juntas</b>?',
      caso: (rng) => { const n = entero(rng, 2, 9); return { dato: `$n = ${n}$`, respuesta: 2 * factorial(n - 1), p: n }; },
      fuerzaBruta: (n) => { if (n > 7) return 2 * factorial(n - 1); return tiras(n, n).filter(distintas).filter((t) => Math.abs(t.indexOf(0) - t.indexOf(1)) === 1).length; },
      pistas: ['Pega a Ana y Bea en un bloque: ordena $n - 1$ cosas.', 'Dentro del bloque hay 2 órdenes.'],
      explicacion: '$2 \\cdot (n - 1)!$: el bloque cuenta como una persona y luego se elige el orden dentro.',
    },
    {
      id: 'perm-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$P_n = n!$.', verdad: true, porque: '$n$ opciones para el primer puesto, $n - 1$ para el segundo…' },
        { texto: '$0! = 0$.', verdad: false, porque: '$0! = 1$: hay una forma de ordenar nada.' },
        { texto: 'Con 4 candidatos y 4 puestos hay $4^4$ formas.', verdad: false, porque: 'Sin repetir candidato: $4! = 24$.' },
        { texto: 'Las letras de DISCRETA se pueden reordenar de $8!$ formas distintas.', verdad: true, porque: 'Las 8 letras son distintas.' },
        { texto: 'Las letras de PAPA se pueden reordenar de $4!$ formas distintas.', verdad: false, porque: 'Hay letras repetidas: $\\frac{4!}{2!2!} = 6$.' },
      ],
    },
    {
      id: 'perm-error', tipo: 'error', enunciado: '¿De cuántas formas se sientan 5 personas en una mesa redonda (solo importa quién está a la derecha de quién)? ¿Qué paso falla?',
      pasos: ['En fila serían $5! = 120$.', 'En la mesa, cada orden se puede girar 5 veces sin cambiar nada.', 'Así que cada disposición redonda se ha contado 5 veces.', 'Hay $120 \\cdot 5 = 600$.'],
      falla: 3,
      explicacion: 'Si cada una se contó 5 veces, hay que dividir: $120 / 5 = 24 = 4!$.',
    },
    {
      id: 'perm-elegir', tipo: 'elegir', enunciado: 'Con 4 candidatos y 4 puestos hay 24 formas, no $4^4 = 256$. ¿Por qué?',
      opciones: ['Porque un candidato no puede ocupar dos puestos', 'Porque el orden no importa', 'Porque $4^4$ cuenta los subconjuntos', 'Porque hay que dividir entre $4!$'],
      correcta: 0,
      porQueNo: [null, 'Sí importa: presidente y secretario son puestos distintos.', 'Los subconjuntos de 4 son $2^4 = 16$.', 'Eso daría $256/24$, que ni es entero.'],
      explicacion: 'Cada puesto tiene una opción menos: $4 \\cdot 3 \\cdot 2 \\cdot 1$.',
    },
    {
      id: 'perm-dem', tipo: 'demostrar', enunciado: 'Demuestra que $P_n = n \\cdot P_{n-1}$ pensando solo en la fila.',
      solucion: [
        { texto: 'Separa las filas según quién va primero: $n$ casos disjuntos.', porque: 'Principio de la suma.' },
        { texto: 'Fijado el primero, los otros $n - 1$ se ordenan de $P_{n-1}$ formas.', porque: 'Es una fila de $n - 1$.' },
        { texto: 'Total: $n \\cdot P_{n-1}$.', porque: '$n$ casos iguales.' },
      ],
    },
  ],

  '7-5-variacion': [
    {
      id: 'var-casos', tipo: 'casos', enunciado: 'Claves de longitud $k$ con un alfabeto de $n$ símbolos. ¿Cuántas hay, si los símbolos <b>no</b> se pueden repetir, o <b>sí</b>?',
      caso: (rng) => { const n = entero(rng, 3, 9), k = entero(rng, 1, Math.min(n, 4)), rep = rng() < 0.4; return { dato: `$n = ${n}$, $k = ${k}$, ${rep ? 'con' : 'sin'} repetición`, respuesta: rep ? n ** k : V(n, k), p: { n, k, rep } }; },
      fuerzaBruta: ({ n, k, rep }) => tiras(n, k).filter((t) => rep || distintas(t)).length,
      pistas: ['Sin repetición: $n(n - 1)\\cdots(n - k + 1) = \\frac{n!}{(n - k)!}$.', 'Con repetición: $n^k$.'],
      explicacion: '$V^n_k = \\frac{n!}{(n-k)!}$ y $VR^n_k = n^k$: en las dos importa el orden.',
    },
    {
      id: 'var-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$V^n_n = n!$.', verdad: true, porque: 'Es ordenar a todos.' },
        { texto: '$V^n_k = \\binom{n}{k} \\cdot k!$.', verdad: true, porque: 'Elegir quiénes y luego ordenarlos.' },
        { texto: 'Un podio de 3 entre 8 corredores son $\\binom{8}{3} = 56$ formas.', verdad: false, porque: 'Oro, plata y bronce son distintos: $V^8_3 = 336$.' },
        { texto: '$V^n_k$ puede ser mayor que $n^k$.', verdad: false, porque: 'Cada factor de $V^n_k$ es como mucho $n$.' },
      ],
    },
    {
      id: 'var-error', tipo: 'error', enunciado: 'Se calcula $V^{10}_3$. ¿Qué paso falla?',
      pasos: ['$V^n_k = \\frac{n!}{(n - k)!}$.', 'Con $n = 10$, $k = 3$: $\\frac{10!}{3!}$.', '$= 604800$.', 'Hay 604800 variaciones.'],
      falla: 1,
      explicacion: 'Se divide entre $(n - k)! = 7!$, no entre $k!$: $\\frac{10!}{7!} = 10 \\cdot 9 \\cdot 8 = 720$.',
    },
    {
      id: 'var-elegir', tipo: 'elegir', enunciado: '¿Cuántas claves de 4 letras distintas hay con 26 letras?',
      opciones: ['$26 \\cdot 25 \\cdot 24 \\cdot 23$', '$26^4$', '$\\binom{26}{4}$', '$4^{26}$'],
      correcta: 0,
      porQueNo: [null, 'Permite repetir letras.', 'Ignora el orden: ABCD y DCBA serían la misma.', 'Al revés: cada una de las 26 letras elige uno de 4 huecos.'],
      explicacion: '$V^{26}_4 = 358800$.',
    },
    {
      id: 'var-dem', tipo: 'demostrar', enunciado: 'Demuestra, contando, que $V^n_k = n \\cdot V^{n-1}_{k-1}$.',
      solucion: [
        { texto: 'Una variación es una fila de $k$ elegidos entre $n$. Elige el primero: $n$ opciones.', porque: 'Primer paso.' },
        { texto: 'Los $k - 1$ restantes son una fila de entre los $n - 1$ que quedan: $V^{n-1}_{k-1}$.', porque: 'El resto es una variación más pequeña.' },
        { texto: 'Por el producto, $V^n_k = n \\cdot V^{n-1}_{k-1}$.', porque: 'Principio del producto.' },
      ],
    },
  ],

  '7-6-combinacion': [
    {
      id: 'comb7-casos', tipo: 'casos', enunciado: 'Comisiones de $k$ personas de un grupo de $h$ hombres y $m$ mujeres con <b>al menos una mujer</b>. ¿Cuántas hay?',
      caso: (rng) => { const h = entero(rng, 2, 9), m = entero(rng, 1, 7), k = entero(rng, 2, Math.min(5, h + m)); return { dato: `$h = ${h}$, $m = ${m}$, $k = ${k}$`, respuesta: C(h + m, k) - C(h, k), p: { h, m, k } }; },
      fuerzaBruta: ({ h, m, k }) => { const n = h + m; let c = 0; for (let s = 0; s < 1 << n; s++) { let b = 0, mu = 0; for (let i = 0; i < n; i++) if (s >> i & 1) { b++; if (i >= h) mu++; } if (b === k && mu > 0) c++; } return c; },
      pistas: ['Cuenta todas y resta las que no tienen ninguna mujer.'],
      explicacion: '$\\binom{h + m}{k} - \\binom{h}{k}$. Sumar «exactamente 1, exactamente 2…» también vale, pero es más largo.',
    },
    {
      id: 'comb7-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\binom{n}{k} = \\binom{n}{n - k}$.', verdad: true, porque: 'Elegir los que entran es elegir los que se quedan fuera.' },
        { texto: '$\\binom{n}{k} = \\frac{V^n_k}{k!}$.', verdad: true, porque: 'Cada comisión aparece $k!$ veces entre las filas.' },
        { texto: 'Hay $\\binom{9}{2} = 36$ apretones de manos entre 9 personas.', verdad: true, porque: 'Uno por pareja.' },
        { texto: '«Al menos una mujer» se cuenta como: elige una mujer ($m$) y luego $k - 1$ de los demás.', verdad: false, porque: 'Cuenta varias veces las comisiones con más de una mujer.' },
        { texto: '$\\binom{n}{0} = 0$.', verdad: false, porque: 'Hay una forma de no elegir a nadie: $\\binom{n}{0} = 1$.' },
      ],
    },
    {
      id: 'comb7-error', tipo: 'error', enunciado: 'Comisiones de 3 de 5 hombres y 4 mujeres con al menos una mujer. ¿Qué paso falla?',
      pasos: ['Primero se elige una mujer: 4 formas.', 'Después se eligen 2 más entre las 8 personas restantes: $\\binom{8}{2} = 28$.', 'Total: $4 \\cdot 28 = 112$.', 'Hay 112 comisiones.'],
      falla: 2,
      explicacion: 'Una comisión con dos mujeres sale dos veces (según cuál se eligió «primero»). Lo correcto: $\\binom{9}{3} - \\binom{5}{3} = 84 - 10 = 74$.',
    },
    {
      id: 'comb7-elegir', tipo: 'elegir', enunciado: '¿Por qué en $\\binom{n}{k} = \\frac{n!}{k!(n - k)!}$ se divide entre $k!$?',
      opciones: ['Porque cada comisión de $k$ aparece en $k!$ órdenes distintos', 'Porque hay $k!$ comisiones', 'Para que el resultado sea entero', 'Porque los $n - k$ que quedan fuera se pueden ordenar'],
      correcta: 0,
      porQueNo: [null, 'Eso confunde órdenes con comisiones.', 'Es entero por la razón de contar, no al revés.', 'Ese es el $(n - k)!$, que viene de $V^n_k = n!/(n - k)!$.'],
      explicacion: '$V^n_k$ cuenta filas; cada comisión da $k!$ filas.',
    },
    {
      id: 'comb7-dem', tipo: 'demostrar', enunciado: 'Demuestra contando (sin fórmulas) que $\\binom{n}{k} = \\binom{n - 1}{k - 1} + \\binom{n - 1}{k}$.',
      solucion: [
        { texto: 'Fija una persona, Ana. Las comisiones se parten en las que la incluyen y las que no.', porque: 'Casos disjuntos.' },
        { texto: 'Con Ana: faltan $k - 1$ entre los otros $n - 1$: $\\binom{n-1}{k-1}$.', porque: 'Combinación.' },
        { texto: 'Sin Ana: los $k$ salen de los otros $n - 1$: $\\binom{n-1}{k}$.', porque: 'Combinación.' },
        { texto: 'Sumando, sale la igualdad.', porque: 'Principio de la suma.' },
      ],
    },
  ],

  '7-7-rectangulos': [
    {
      id: 'rect-casos', tipo: 'casos', enunciado: 'En un tablero de $m \\times n$ casillas, ¿cuántos rectángulos hay (de cualquier tamaño)?',
      caso: (rng) => { const m = entero(rng, 1, 12), n = entero(rng, 1, 12); return { dato: `$${m} \\times ${n}$`, respuesta: C(m + 1, 2) * C(n + 1, 2), p: { m, n } }; },
      fuerzaBruta: ({ m, n }) => { let k = 0; for (let a = 0; a < m; a++) for (let b = a; b < m; b++) for (let c = 0; c < n; c++) for (let d = c; d < n; d++) k++; return k; },
      pistas: ['Un rectángulo queda fijado por 2 líneas horizontales y 2 verticales.', 'Hay $m + 1$ líneas horizontales.'],
      explicacion: '$\\binom{m + 1}{2}\\binom{n + 1}{2}$.',
    },
    {
      id: 'rect-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Un tablero de $8 \\times 8$ tiene 64 rectángulos.', verdad: false, porque: '64 son las casillas; rectángulos hay $\\binom 92^2 = 1296$.' },
        { texto: 'Cada rectángulo corresponde a exactamente un par de líneas horizontales y uno de verticales.', verdad: true, porque: 'Sus bordes.' },
        { texto: 'Los cuadrados de un tablero de $3 \\times 3$ son $9 + 4 + 1 = 14$.', verdad: true, porque: 'De lado 1, 2 y 3.' },
        { texto: 'En un tablero de $m \\times n$ hay $m + n$ líneas.', verdad: false, porque: 'Hay $(m + 1) + (n + 1)$.' },
      ],
    },
    {
      id: 'rect-error', tipo: 'error', enunciado: 'Cuadrados en un tablero de $4 \\times 4$. ¿Qué paso falla?',
      pasos: ['Un cuadrado de lado $s$ se fija por su esquina superior izquierda.', 'La esquina puede estar en $(5 - s)^2$ posiciones.', 'Sumando $s = 1, \\ldots, 4$: $16 + 9 + 4 + 1$.', 'Total: $\\binom{5}{2}^2 = 100$.'],
      falla: 3,
      explicacion: '$\\binom 52^2 = 100$ cuenta todos los rectángulos. Los cuadrados son $16 + 9 + 4 + 1 = 30$.',
    },
    {
      id: 'rect-elegir', tipo: 'elegir', enunciado: '¿Por qué no basta con contar las $m \\cdot n$ casillas?',
      opciones: ['Porque también son rectángulos los formados por varias casillas', 'Porque las casillas son cuadrados, no rectángulos', 'Porque hay que contar las líneas, no las casillas', 'Porque el tablero entero no cuenta'],
      correcta: 0,
      porQueNo: [null, 'Un cuadrado es un rectángulo.', 'Las líneas son el método, no el motivo.', 'El tablero entero sí es uno de los rectángulos.'],
      explicacion: 'Un rectángulo puede abarcar varias filas y columnas.',
    },
    {
      id: 'rect-dem', tipo: 'demostrar', enunciado: 'Demuestra que en un tablero de $m \\times n$ hay $\\binom{m+1}{2}\\binom{n+1}{2}$ rectángulos.',
      solucion: [
        { texto: 'Un rectángulo determina sus dos bordes horizontales y sus dos verticales, y al revés.', porque: 'Es una biyección.' },
        { texto: 'Bordes horizontales: 2 de las $m + 1$ líneas, $\\binom{m+1}{2}$; verticales: $\\binom{n+1}{2}$.', porque: 'Combinaciones.' },
        { texto: 'Se eligen por separado: se multiplica.', porque: 'Principio del producto.' },
      ],
    },
  ],

  '7-8-cual-uso': [
    {
      id: 'cual-casos', tipo: 'casos', enunciado: 'Decide qué fórmula toca y calcula.',
      caso: (rng) => {
        const n = entero(rng, 5, 12), k = entero(rng, 2, 4);
        const t = uno(rng, ['podio', 'comision', 'pin', 'cola']);
        if (t === 'podio') return { dato: `$${n}$ corredores: ¿cuántos podios de $${k}$ puestos ordenados?`, respuesta: V(n, k), p: { t, n, k } };
        if (t === 'comision') return { dato: `grupos de $${k}$ entre $${n}$ personas, sin cargos`, respuesta: C(n, k), p: { t, n, k } };
        if (t === 'pin') return { dato: `códigos de $${k}$ cifras (0–9), pudiendo repetir`, respuesta: 10 ** k, p: { t, n: 10, k } };
        return { dato: `colas posibles con $${k + 2}$ personas`, respuesta: factorial(k + 2), p: { t, n: k + 2, k: k + 2 } };
      },
      fuerzaBruta: ({ t, n, k }) => { const ts = tiras(n, k); if (t === 'pin') return ts.length; const d = ts.filter(distintas); if (t === 'comision') return d.filter((x) => x.every((v, i) => i === 0 || x[i - 1] < v)).length; return d.length; },
      pistas: ['¿Importa el orden? ¿Se puede repetir?'],
      explicacion: 'Orden y sin repetir: variación. Sin orden: combinación. Con repetición y orden: $n^k$. Todos en fila: permutación.',
    },
    {
      id: 'cual-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Una mano de cartas es una combinación.', verdad: true, porque: 'El orden en que te llegan no importa.' },
        { texto: 'Un PIN de 4 cifras distintas es una combinación.', verdad: false, porque: '1234 y 4321 son PIN distintos: variación.' },
        { texto: 'Elegir 11 titulares de 15 sin posiciones es $\\binom{15}{11}$.', verdad: true, porque: 'Sin orden.' },
        { texto: 'La cola del café de 7 personas son $7^7$ formas.', verdad: false, porque: 'Nadie aparece dos veces: $7!$.' },
      ],
    },
    {
      id: 'cual-error', tipo: 'error', enunciado: '¿Cuántas formas hay de repartir 3 premios distintos entre 10 personas, si una persona puede ganar varios? ¿Qué paso falla?',
      pasos: ['Los premios son distintos: importa quién gana cuál.', 'Por tanto el orden importa.', 'Sin repetición: $V^{10}_3 = 720$.', 'Hay 720 formas.'],
      falla: 2,
      explicacion: 'Una persona puede ganar varios: hay repetición. Cada premio elige ganador: $10^3 = 1000$.',
    },
    {
      id: 'cual-elegir', tipo: 'elegir', enunciado: 'Un PIN de 4 cifras distintas, ¿qué es?',
      opciones: ['Una variación sin repetición: $V^{10}_4$', 'Una combinación: $\\binom{10}{4}$', 'Una variación con repetición: $10^4$', 'Una permutación: $4!$'],
      correcta: 0,
      porQueNo: [null, 'Importa el orden de las cifras.', 'Las cifras no se repiten.', '$4!$ son los órdenes de 4 cifras ya elegidas.'],
      explicacion: 'Orden sí, repetición no: $10 \\cdot 9 \\cdot 8 \\cdot 7 = 5040$.',
    },
    {
      id: 'cual-dem', tipo: 'demostrar', enunciado: 'Una heladería tiene 10 sabores. ¿Cuántos cucuruchos de 3 bolas hay (el orden de las bolas da igual y se pueden repetir sabores)? Justifica qué modelo usas.',
      solucion: [
        { texto: 'Sin orden y con repetición: es una combinación con repetición.', porque: 'Ninguna de las tres fórmulas básicas encaja.' },
        { texto: 'Se codifica con 3 bolas ● y 9 separadores |: cada orden de los 12 símbolos es un cucurucho.', porque: 'Barras y estrellas.' },
        { texto: 'Hay $\\binom{12}{3} = 220$.', porque: 'Elegir dónde van las bolas.' },
      ],
    },
  ],

  '7-9-invariantes': [
    {
      id: 'inv-casos', tipo: 'casos', enunciado: '¿Cuántas inversiones tiene cada permutación? (Pares $i < j$ con el de la izquierda mayor.)',
      caso: (rng) => { const n = entero(rng, 4, 8), p = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return { dato: `$${p.join('\\;')}$`, respuesta: inversiones(p), p }; },
      fuerzaBruta: (p) => p.reduce((s, x, i) => s + p.slice(i + 1).filter((y) => y < x).length, 0),
      pistas: ['Para cada número, cuenta cuántos menores tiene a su derecha.'],
      explicacion: 'Una inversión es un par fuera de orden; contar por cada número evita olvidar pares.',
    },
    {
      id: 'inv7-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Intercambiar dos vecinos cambia el número de inversiones en exactamente 1.', verdad: true, porque: 'Solo cambia el par de esos dos.' },
        { texto: 'Una permutación de $1, \\ldots, n$ tiene como mucho $\\binom n2$ inversiones.', verdad: true, porque: 'Todos los pares, en orden inverso.' },
        { texto: 'En el 8-puzzle, un movimiento vertical no cambia la paridad de las inversiones.', verdad: true, porque: 'La ficha salta 2 fichas: cambia el número en $\\pm 2$ o 0.' },
        { texto: 'Un invariante sirve para demostrar que algo <b>sí</b> se puede alcanzar.', verdad: false, porque: 'Sirve para probar que algo es <b>imposible</b>: si el objetivo no lo cumple, no se llega.' },
      ],
    },
    {
      id: 'inv7-error', tipo: 'error', enunciado: '«Toda configuración del 8-puzzle se puede resolver.» ¿Qué paso falla?',
      pasos: ['Los movimientos horizontales no cambian el orden de la lista de fichas.', 'Los verticales mueven una ficha 2 posiciones en la lista.', 'Con suficientes movimientos se pueden conseguir todos los órdenes.', 'Así que toda configuración es resoluble.'],
      falla: 2,
      explicacion: 'Mover una ficha 2 posiciones cambia las inversiones en un número par: la paridad es invariante. Las configuraciones con paridad impar no se alcanzan.',
    },
    {
      id: 'inv7-elegir', tipo: 'elegir', enunciado: 'En un movimiento vertical del 8-puzzle, ¿por qué la ficha salta exactamente 2 fichas en la lista?',
      opciones: ['Porque en la lista por filas, entre la casilla de arriba y la de abajo hay otras 2', 'Porque el tablero tiene 8 fichas', 'Porque se mueven 2 fichas a la vez', 'Porque el hueco cuenta como 2'],
      correcta: 0,
      porQueNo: [null, 'El 8 no tiene que ver: depende del ancho, 3.', 'Se mueve una sola ficha.', 'El hueco no se cuenta en la lista.'],
      explicacion: 'Con ancho 3, de una casilla a la de abajo hay 3 posiciones; quitando el hueco, la ficha salta 2.',
    },
    {
      id: 'inv7-dem', tipo: 'demostrar', enunciado: 'Demuestra que intercambiar dos vecinos de una permutación cambia el número de inversiones en exactamente 1.',
      solucion: [
        { texto: 'Los pares que no incluyen a los dos vecinos no cambian de orden relativo.', porque: 'Nadie los ha movido entre sí.' },
        { texto: 'Un par formado por uno de ellos y un tercero tampoco: el tercero sigue al mismo lado.', porque: 'Los vecinos son contiguos.' },
        { texto: 'Solo cambia el par de los dos vecinos: pasa de inversión a no inversión o al revés.', porque: 'Se invierte su orden.' },
      ],
    },
  ],
};
