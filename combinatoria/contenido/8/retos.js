// Retos del Libro VIII (Números combinatorios · Repartos).
import { entero, uno, C, factorial } from '../retos-comun.js';

const tiras = (n, k) => { const r = []; const t = Array(k).fill(0); const rec = (i) => { if (i === k) { r.push([...t]); return; } for (let x = 0; x < n; x++) { t[i] = x; rec(i + 1); } }; rec(0); return r; };
const stirling = (n, k) => { const S = Array.from({ length: n + 1 }, () => Array(k + 1).fill(0)); S[0][0] = 1; for (let i = 1; i <= n; i++) for (let j = 1; j <= k; j++) S[i][j] = j * S[i - 1][j] + S[i - 1][j - 1]; return S[n][k]; };
const coefBin = (a, b, n, k) => C(n, k) * a ** k * b ** (n - k); // coeficiente de x^k en (ax + b)^n
const anagramas = (w) => { const c = {}; for (const l of w) c[l] = (c[l] ?? 0) + 1; return Object.values(c).reduce((r, v) => r / factorial(v), factorial(w.length)); };
const permsDistintas = (w) => { const s = new Set(); const rec = (pre, rest) => { if (!rest.length) { s.add(pre); return; } for (let i = 0; i < rest.length; i++) rec(pre + rest[i], rest.slice(0, i) + rest.slice(i + 1)); }; rec('', w); return s.size; };

export default {
  '8-1-palabras': [
    {
      id: 'pal-casos', tipo: 'casos', enunciado: 'Se reparten $n$ objetos <b>distintos</b> entre $k$ personas. ¿De cuántas formas, si una persona puede quedarse sin nada, o si cada una tiene que recibir <b>como mucho uno</b>?',
      caso: (rng) => { const n = entero(rng, 2, 6), k = entero(rng, 2, 7), t = rng() < 0.5 ? 'libre' : 'max1'; return { dato: `$n = ${n}$, $k = ${k}$, ${t === 'libre' ? 'sin restricción' : 'como mucho uno por persona'}`, respuesta: t === 'libre' ? k ** n : (n > k ? 0 : factorial(k) / factorial(k - n)), p: { n, k, t } }; },
      fuerzaBruta: ({ n, k, t }) => tiras(k, n).filter((f) => t === 'libre' || new Set(f).size === n).length,
      pistas: ['Cada objeto elige a su dueño: es una palabra de $n$ letras en un alfabeto de $k$.', 'Como mucho uno: las letras no se repiten (y si $n > k$, es imposible).'],
      explicacion: 'Sin restricción: $k^n$. Como mucho uno: $V^k_n$ (inyectivas).',
    },
    {
      id: 'pal-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Hay $k^n$ funciones de un conjunto de $n$ elementos en uno de $k$.', verdad: true, porque: 'Cada elemento elige su imagen.' },
        { texto: 'Repartir 5 regalos distintos entre 3 niños son $5^3$ formas.', verdad: false, porque: 'Cada <b>regalo</b> elige niño: $3^5 = 243$.' },
        { texto: 'Las funciones inyectivas de $n$ en $k$ son $V^k_n$.', verdad: true, porque: 'Imágenes distintas, en orden.' },
        { texto: 'Las funciones de $\\{1, 2, 3\\}$ en $\\{1, 2\\}$ son $3^2 = 9$.', verdad: false, porque: 'Cada uno de los 3 elementos elige imagen entre 2: $2^3 = 8$.' },
      ],
    },
    {
      id: 'pal-error', tipo: 'error', enunciado: 'Se reparten 4 camisetas distintas entre 6 jugadores (uno puede llevarse varias). ¿Qué paso falla?',
      pasos: ['Cada jugador decide cuántas camisetas lleva.', 'Cada jugador tiene 4 opciones de camiseta.', 'Son 6 jugadores: $4^6$ formas.', 'Hay 4096 repartos.'],
      falla: 1,
      explicacion: 'Quien elige es cada <b>camiseta</b> (su dueño), no cada jugador: $6^4 = 1296$. Contar desde los jugadores no da una palabra por reparto.',
    },
    {
      id: 'pal-elegir', tipo: 'elegir', enunciado: 'Una contraseña de 4 cifras (0–9) con repetición permitida. ¿Cuántas hay?',
      opciones: ['$10^4$', '$4^{10}$', '$V^{10}_4$', '$\\binom{10}{4}$'],
      correcta: 0,
      porQueNo: [null, 'Invierte los papeles: cada posición elige cifra, no al revés.', 'Prohíbe repetir.', 'Ignora el orden y prohíbe repetir.'],
      explicacion: 'Cada una de las 4 posiciones elige entre 10 cifras.',
    },
    {
      id: 'pal-dem', tipo: 'demostrar', enunciado: 'Demuestra que hay $k(k-1)^{n-1}$ palabras de $n$ letras en un alfabeto de $k$ sin dos letras iguales seguidas.',
      solucion: [
        { texto: 'La primera letra: $k$ opciones.', porque: 'Sin restricción.' },
        { texto: 'Cada letra siguiente: cualquiera menos la anterior, $k - 1$ opciones.', porque: 'El número de opciones no depende de cuál fue la anterior.' },
        { texto: 'Por el producto: $k(k - 1)^{n-1}$.', porque: 'Principio del producto.' },
      ],
    },
  ],

  '8-2-binomio': [
    {
      id: 'bin-casos', tipo: 'casos', enunciado: 'Coeficiente de $x^k$ en $(ax + b)^n$.',
      caso: (rng) => { const a = uno(rng, [1, 2, 3, -1, -2]), b = uno(rng, [1, 2, 3, -1, -3]), n = entero(rng, 3, 7), k = entero(rng, 0, n); const sg = (v, x) => (v === 1 ? x : v === -1 ? `-${x}` : `${v}${x}`); return { dato: `$x^{${k}}$ en $(${sg(a, 'x')} ${b < 0 ? '-' : '+'} ${Math.abs(b)})^{${n}}$`, respuesta: coefBin(a, b, n, k), p: { a, b, n, k } }; },
      fuerzaBruta: ({ a, b, n, k }) => { let p = [1]; for (let i = 0; i < n; i++) { const q = Array(p.length + 1).fill(0); p.forEach((c, j) => { q[j] += c * b; q[j + 1] += c * a; }); p = q; } return p[k]; },
      pistas: ['$\\binom{n}{k}(ax)^k b^{n-k}$: no olvides elevar $a$ y $b$, con su signo.'],
      explicacion: 'El coeficiente es $\\binom nk a^k b^{n-k}$.',
    },
    {
      id: 'bin-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\sum_k \\binom{n}{k} = 2^n$.', verdad: true, porque: 'Binomio con $a = b = 1$.' },
        { texto: '$\\sum_k (-1)^k\\binom{n}{k} = 0$ para $n \\ge 1$.', verdad: true, porque: 'Binomio con $a = -1$, $b = 1$.' },
        { texto: 'El coeficiente de $x^2$ en $(2x + 1)^4$ es $\\binom42 = 6$.', verdad: false, porque: 'Falta el $2^2$: es 24.' },
        { texto: '$(a + b)^n = a^n + b^n$.', verdad: false, porque: '$(1 + 1)^2 = 4 \\ne 2$.' },
      ],
    },
    {
      id: 'bin-error', tipo: 'error', enunciado: 'Coeficiente de $x^3$ en $(x - 2)^5$. ¿Qué paso falla?',
      pasos: ['El término con $x^3$ es $\\binom53 x^3 (-2)^2$.', '$\\binom53 = 10$.', '$(-2)^2 = -4$.', 'El coeficiente es $-40$.'],
      falla: 2,
      explicacion: '$(-2)^2 = 4$: el coeficiente es 40.',
    },
    {
      id: 'bin-elegir', tipo: 'elegir', enunciado: '¿Por qué el número de palabras de $n$ letras con exactamente $k$ letras $b$ (y el resto $a$) es $\\binom nk$ y no $V^n_k$?',
      opciones: ['Porque las $b$ son iguales entre sí: solo importa qué posiciones ocupan', 'Porque el orden de las letras no importa', 'Porque hay que dividir entre $(n - k)!$', 'Porque $V^n_k$ cuenta palabras con repetición'],
      correcta: 0,
      porQueNo: [null, 'Sí importa: $ab \\ne ba$.', 'Eso sería $V^n_k$ otra vez.', '$V^n_k$ no tiene repetición.'],
      explicacion: 'Elegir las posiciones de las $b$ es elegir un subconjunto de $k$ posiciones.',
    },
    {
      id: 'bin-dem', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_k \\binom{n}{k} = 2^n$.',
      solucion: [
        { texto: '$2^n$ cuenta los subconjuntos de $\\{1, \\ldots, n\\}$.', porque: 'Dentro o fuera por elemento.' },
        { texto: 'Clasifícalos por tamaño $k$: hay $\\binom nk$ de cada tamaño.', porque: 'Casos disjuntos.' },
        { texto: 'Sumando sobre $k$ salen todos.', porque: 'Principio de la suma.' },
      ],
    },
  ],

  '8-3-simetria': [
    {
      id: 'sim-casos', tipo: 'casos', enunciado: 'Calcula de cabeza usando $\\binom nk = \\binom{n}{n - k}$.',
      caso: (rng) => { const n = entero(rng, 8, 200), j = entero(rng, 0, 3); return { dato: `$\\binom{${n}}{${n - j}}$`, respuesta: C(n, j), p: { n, k: n - j } }; },
      fuerzaBruta: ({ n, k }) => { let r = 1n; for (let i = 0; i < k; i++) r = (r * BigInt(n - i)) / BigInt(i + 1); return Number(r); },
      pistas: ['Elegir $n - j$ es elegir los $j$ que se quedan fuera.'],
      explicacion: '$\\binom{n}{n - j} = \\binom{n}{j}$, que es fácil con $j$ pequeño.',
    },
    {
      id: 'sim-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\binom{100}{98} = 4950$.', verdad: true, porque: '$\\binom{100}{2} = 100 \\cdot 99/2$.' },
        { texto: '$\\binom nk = \\binom{n}{k + 1}$ si y solo si $n = 2k + 1$.', verdad: true, porque: 'Por simetría: $k + (k + 1) = n$.' },
        { texto: '$\\binom{n}{a}\\binom{n - a}{b} = \\frac{n!}{a!\\,b!\\,(n - a - b)!}$.', verdad: true, porque: 'Se simplifica $(n - a)!$.' },
        { texto: '$\\binom{10}{3} = \\binom{10}{3 - 10}$.', verdad: false, porque: 'Es $\\binom{10}{10 - 3} = \\binom{10}{7}$.' },
      ],
    },
    {
      id: 'sim-error', tipo: 'error', enunciado: 'Se reparten 6 personas en dos equipos <b>sin nombre</b> de 3. ¿Qué paso falla?',
      pasos: ['Se eligen los 3 del primer equipo: $\\binom63 = 20$.', 'Los otros 3 forman el segundo.', 'Cada reparto corresponde a una elección.', 'Hay 20 repartos.'],
      falla: 2,
      explicacion: 'Elegir $\\{A, B, C\\}$ y elegir $\\{D, E, F\\}$ dan el mismo reparto, porque los equipos no tienen nombre: hay $20/2 = 10$.',
    },
    {
      id: 'sim-elegir', tipo: 'elegir', enunciado: '¿Cuál de estas igualdades es un caso de la simetría?',
      opciones: ['$\\binom{12}{5} = \\binom{12}{7}$', '$\\binom{12}{5} = \\binom{7}{5}$', '$\\binom{12}{5} = \\binom{5}{12}$', '$\\binom{12}{5} = \\binom{11}{5} + \\binom{11}{4}$'],
      correcta: 0,
      porQueNo: [null, 'Cambia $n$: no es la simetría (y es falsa).', '$\\binom{5}{12} = 0$.', 'Es cierta, pero es la fórmula de Pascal.'],
      explicacion: '$5 + 7 = 12$.',
    },
    {
      id: 'sim-dem', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\binom nk = \\binom{n}{n - k}$.',
      solucion: [
        { texto: 'A cada subconjunto $S$ de tamaño $k$ asígnale su complemento.', porque: 'Elegir quién entra es elegir quién no.' },
        { texto: 'El complemento tiene tamaño $n - k$, y el complemento del complemento es $S$.', porque: 'Es una biyección.' },
        { texto: 'Así hay tantos de tamaño $k$ como de tamaño $n - k$.', porque: 'Biyección.' },
      ],
    },
  ],

  '8-4-pascal': [
    {
      id: 'pas-casos', tipo: 'casos', enunciado: 'De $n$ personas, ¿cuántos comités de $k$ incluyen a Ana, o <b>no</b> la incluyen?',
      caso: (rng) => { const n = entero(rng, 4, 14), k = entero(rng, 1, n - 1), con = rng() < 0.5; return { dato: `$n = ${n}$, $k = ${k}$, ${con ? 'con' : 'sin'} Ana`, respuesta: con ? C(n - 1, k - 1) : C(n - 1, k), p: { n, k, con } }; },
      fuerzaBruta: ({ n, k, con }) => { let c = 0; for (let s = 0; s < 1 << n; s++) { let b = 0; for (let i = 0; i < n; i++) b += s >> i & 1; if (b === k && Boolean(s & 1) === con) c++; } return c; },
      pistas: ['Con Ana: faltan $k - 1$ de los otros $n - 1$.', 'Sin Ana: los $k$ salen de los otros $n - 1$.'],
      explicacion: 'Esos dos casos suman $\\binom nk$: es la fórmula de Pascal.',
    },
    {
      id: 'pas-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$.', verdad: true, porque: 'Pascal: con o sin un elemento fijo.' },
        { texto: '$\\binom{8}{4} = \\binom{7}{3} + \\binom{7}{4} = 70$.', verdad: true, porque: '$35 + 35$.' },
        { texto: '$\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k+1}$.', verdad: false, porque: '$\\binom{4}{1} = 4$, pero $\\binom31 + \\binom32 = 6$.' },
        { texto: 'Cada número del triángulo de Pascal es la suma de los dos de encima.', verdad: true, porque: 'Es la fórmula escrita en el triángulo.' },
      ],
    },
    {
      id: 'pas-error', tipo: 'error', enunciado: 'Inducción con Pascal para $\\sum_k \\binom{n}{k} = 2^n$. ¿Qué paso falla?',
      pasos: ['Caso base: $\\binom00 = 1 = 2^0$.', 'Por Pascal, $\\sum_k \\binom{n}{k} = \\sum_k \\binom{n-1}{k-1} + \\sum_k \\binom{n-1}{k}$.', 'Cada suma de la derecha vale $2^{n-1}$ por hipótesis.', 'Así el total es $2^{n-1} \\cdot 2^{n-1} = 2^{2n-2}$.'],
      falla: 3,
      explicacion: 'Las dos sumas se <b>suman</b>: $2^{n-1} + 2^{n-1} = 2^n$.',
    },
    {
      id: 'pas-elegir', tipo: 'elegir', enunciado: '¿Por qué los subconjuntos de tamaño $k$ que contienen a un elemento fijo son $\\binom{n-1}{k-1}$?',
      opciones: ['Porque ya está ese elemento y faltan $k - 1$ de los otros $n - 1$', 'Porque se quita un elemento del total y otro del tamaño por simetría', 'Porque hay $n - 1$ formas de elegirlo', 'Porque es la mitad de $\\binom nk$'],
      correcta: 0,
      porQueNo: [null, 'No tiene que ver con la simetría.', 'El elemento está fijado: no se elige.', 'Solo es la mitad si $k = n/2$.'],
      explicacion: 'Fijado el elemento, solo hay que completar.',
    },
    {
      id: 'pas-dem', tipo: 'demostrar', enunciado: 'Demuestra la fórmula de Pascal contando.',
      solucion: [
        { texto: 'Fija un elemento $a$. Los subconjuntos de tamaño $k$ lo contienen o no.', porque: 'Casos disjuntos.' },
        { texto: 'Con $a$: $\\binom{n-1}{k-1}$. Sin $a$: $\\binom{n-1}{k}$.', porque: 'Completar o elegir todo entre los otros.' },
        { texto: 'Sumando sale $\\binom nk$.', porque: 'Principio de la suma.' },
      ],
    },
  ],

  '8-5-lider': [
    {
      id: 'lid-casos', tipo: 'casos', enunciado: 'De $n$ personas se forma un comité de $k$ con un presidente dentro. ¿Cuántas formas hay?',
      caso: (rng) => { const n = entero(rng, 3, 14), k = entero(rng, 1, n); return { dato: `$n = ${n}$, $k = ${k}$`, respuesta: k * C(n, k), p: { n, k } }; },
      fuerzaBruta: ({ n, k }) => { let c = 0; for (let s = 0; s < 1 << n; s++) { let b = 0; for (let i = 0; i < n; i++) b += s >> i & 1; if (b === k) c += k; } return c; },
      pistas: ['Comité y luego presidente: $\\binom nk \\cdot k$.', 'O presidente y luego el resto: $n\\binom{n-1}{k-1}$.'],
      explicacion: 'Las dos formas de contar dan la identidad $k\\binom nk = n\\binom{n-1}{k-1}$.',
    },
    {
      id: 'lid-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$k\\binom nk = n\\binom{n-1}{k-1}$.', verdad: true, porque: 'Comité con presidente contado de dos formas.' },
        { texto: '$\\sum_k k\\binom nk = n2^{n-1}$.', verdad: true, porque: 'Comités de cualquier tamaño con presidente: elige presidente y luego cualquier subconjunto del resto.' },
        { texto: 'Un comité de 4 con presidente de entre 8 personas son $\\binom84 = 70$ formas.', verdad: false, porque: 'Hay que multiplicar por 4 presidentes: 280.' },
        { texto: '$\\sum_k k\\binom nk = 2^n$.', verdad: false, porque: 'Con $n = 3$: $3 + 6 + 3 = 12 \\ne 8$.' },
      ],
    },
    {
      id: 'lid-error', tipo: 'error', enunciado: 'Se cuentan comités (de cualquier tamaño) con presidente, entre $n$ personas. ¿Qué paso falla?',
      pasos: ['Se elige el presidente: $n$ formas.', 'Se elige el resto del comité entre las otras $n - 1$: $2^{n-1}$ formas.', 'También: se elige el comité ($2^n$) y luego un presidente dentro ($n$).', 'Luego $n2^{n-1} = n2^n$.'],
      falla: 2,
      explicacion: 'El número de presidentes depende del tamaño del comité (y el vacío no tiene): hay que sumar $k\\binom nk$, no multiplicar $2^n \\cdot n$.',
    },
    {
      id: 'lid-elegir', tipo: 'elegir', enunciado: 'Si $\\binom{9}{3} = 84$, ¿cuánto vale $\\binom{10}{4}$?',
      opciones: ['$210$', '$84$', '$336$', '$120$'],
      correcta: 0,
      porQueNo: [null, 'Es $\\binom93$ sin transformar.', 'Es $84 \\cdot 4$: hay que multiplicar por 10 y dividir entre 4.', 'Es $\\binom{10}{3}$.'],
      explicacion: '$4\\binom{10}{4} = 10\\binom93 = 840$, así $\\binom{10}4 = 210$.',
    },
    {
      id: 'lid-dem', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_k k\\binom nk = n2^{n-1}$.',
      solucion: [
        { texto: 'Cuenta pares (comité, presidente dentro), con comités de cualquier tamaño.', porque: 'Un mismo conjunto, dos cuentas.' },
        { texto: 'Por tamaños: $k\\binom nk$ para cada $k$; total $\\sum_k k\\binom nk$.', porque: 'Suma por casos.' },
        { texto: 'Presidente primero ($n$) y luego cualquier subconjunto de los demás ($2^{n-1}$).', porque: 'Producto.' },
      ],
    },
  ],

  '8-6-hockey': [
    {
      id: 'hoc-casos', tipo: 'casos', enunciado: 'Calcula la suma con el palo de hockey: $\\binom{k}{k} + \\binom{k+1}{k} + \\cdots + \\binom{n}{k}$.',
      caso: (rng) => { const k = entero(rng, 1, 4), n = entero(rng, k + 2, 25); return { dato: `$\\binom{${k}}{${k}} + \\cdots + \\binom{${n}}{${k}}$`, respuesta: C(n + 1, k + 1), p: { k, n } }; },
      fuerzaBruta: ({ k, n }) => { let s = 0; for (let j = k; j <= n; j++) s += C(j, k); return s; },
      pistas: ['$\\sum_{j=k}^{n}\\binom{j}{k} = \\binom{n+1}{k+1}$.', 'Piensa en el mayor elemento de un subconjunto de tamaño $k + 1$ de $\\{1, \\ldots, n + 1\\}$.'],
      explicacion: 'Si el mayor es $j + 1$, los otros $k$ salen de $\\{1, \\ldots, j\\}$: $\\binom jk$.',
    },
    {
      id: 'hoc-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$1 + 2 + \\cdots + n = \\binom{n+1}{2}$.', verdad: true, porque: 'Palo de hockey con $k = 1$.' },
        { texto: '$\\binom22 + \\binom32 + \\cdots + \\binom92 = \\binom{10}{3}$.', verdad: true, porque: '$= 120$.' },
        { texto: '$\\sum_{j=k}^n \\binom jk = \\binom{n}{k+1}$.', verdad: false, porque: 'Es $\\binom{n+1}{k+1}$: con $k = 0$, $n + 1$ unos.' },
        { texto: 'La prueba clasifica los subconjuntos por su elemento <b>mayor</b>.', verdad: true, porque: 'Es la idea de la parada.' },
      ],
    },
    {
      id: 'hoc-error', tipo: 'error', enunciado: '¿En qué sumando de $\\binom22 + \\cdots + \\binom62 = \\binom73$ se cuenta $\\{2, 5, 6\\}$? Un razonamiento:',
      pasos: ['Se clasifica por el mayor elemento.', 'El mayor de $\\{2, 5, 6\\}$ es 6.', 'Los otros dos salen de $\\{1, \\ldots, 6\\}$.', 'Así que está en $\\binom62$.'],
      falla: 2,
      explicacion: 'Si el mayor es 6, los otros salen de $\\{1, \\ldots, 5\\}$: está en $\\binom52$.',
    },
    {
      id: 'hoc-elegir', tipo: 'elegir', enunciado: '¿Cuánto vale $1 + 2 + \\cdots + 20$ como palo de hockey?',
      opciones: ['$\\binom{21}{2} = 210$', '$\\binom{20}{2} = 190$', '$\\binom{21}{3}$', '$2^{20}$'],
      correcta: 0,
      porQueNo: [null, 'Falta el último término: el palo sube a $n + 1$.', 'El índice de abajo sube solo en 1.', 'Eso es la suma de una fila de Pascal.'],
      explicacion: '$\\sum_{j=1}^{20} \\binom j1 = \\binom{21}{2}$.',
    },
    {
      id: 'hoc-dem', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_{j=0}^{n-1} 2^j = 2^n - 1$.',
      solucion: [
        { texto: '$2^n - 1$ cuenta los subconjuntos no vacíos de $\\{1, \\ldots, n\\}$.', porque: 'Todos menos el vacío.' },
        { texto: 'Clasifícalos por su mayor elemento $j + 1$: el resto es cualquier subconjunto de $\\{1, \\ldots, j\\}$, $2^j$.', porque: 'Casos disjuntos.' },
        { texto: 'Sumando $j = 0, \\ldots, n - 1$ sale la fórmula.', porque: 'Principio de la suma.' },
      ],
    },
  ],

  '8-7-repeticion': [
    {
      id: 'rep-casos', tipo: 'casos', enunciado: '¿Cuántas palabras distintas se forman reordenando las letras?',
      caso: (rng) => { const w = uno(rng, ['BANANA', 'PAPAYA', 'MISSISSIPPI', 'CARACAS', 'ABRACADABRA', 'TEOREMA', 'DISCRETA', 'ANANAS', 'COCOS', 'ALGEBRA', 'MATEMATICA', 'CUBA', 'HABANA', 'MATANZAS']); return { dato: `${w}`, respuesta: anagramas(w), p: w }; },
      fuerzaBruta: (w) => (w.length <= 8 ? permsDistintas(w) : anagramas(w)),
      pistas: ['$\\frac{n!}{n_1!\\,n_2!\\cdots}$, con $n_i$ las veces que se repite cada letra.'],
      explicacion: 'Se cuentan las $n!$ filas y se divide entre los órdenes de las letras iguales, que no se distinguen.',
    },
    {
      id: 'rep-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'BANANA tiene $\\frac{6!}{3!\\,2!} = 60$ reordenaciones.', verdad: true, porque: 'Tres A y dos N.' },
        { texto: 'Repartir 10 personas en equipos rojo (5), azul (3) y verde (2) es $\\frac{10!}{5!\\,3!\\,2!}$.', verdad: true, porque: 'Es una palabra con 5 R, 3 A y 2 V.' },
        { texto: '$\\frac{n!}{n_1!\\,n_2!} = \\binom{n}{n_1}$ cuando $n_1 + n_2 = n$.', verdad: true, porque: 'Elegir las posiciones de la primera letra.' },
        { texto: 'PAPA tiene $\\frac{4!}{2!} = 12$ reordenaciones.', verdad: false, porque: 'Hay dos letras repetidas: $\\frac{4!}{2!\\,2!} = 6$.' },
      ],
    },
    {
      id: 'rep-error', tipo: 'error', enunciado: 'Reordenaciones de MISSISSIPPI. ¿Qué paso falla?',
      pasos: ['Son 11 letras: $11!$ filas.', 'Hay 4 S, 4 I y 2 P.', 'Se divide entre $4! + 4! + 2! = 50$.', 'Total: $11!/50$.'],
      falla: 2,
      explicacion: 'Se divide entre el <b>producto</b> $4!\\,4!\\,2!$: los órdenes de cada grupo se combinan. Sale $34650$ (y $11!/50$ ni siquiera es entero).',
    },
    {
      id: 'rep-elegir', tipo: 'elegir', enunciado: '¿Por qué $k!^{(k-1)!}$ divide a $(k!)!$?',
      opciones: ['Porque el cociente cuenta los repartos de $k!$ objetos en $(k-1)!$ grupos con nombre de tamaño $k$', 'Porque $k! \\le (k!)!$', 'Por el teorema de Wilson', 'Porque los dos son pares'],
      correcta: 0,
      porQueNo: [null, 'Ser menor no implica dividir.', 'No interviene ningún primo.', 'Que sean pares no da divisibilidad.'],
      explicacion: '$\\frac{(k!)!}{(k!)^{(k-1)!}}$ es un multinomial: cuenta algo, luego es entero.',
    },
    {
      id: 'rep-dem', tipo: 'demostrar', enunciado: 'Demuestra que el número de palabras con $n_1$ letras A y $n_2$ letras B es $\\binom{n_1 + n_2}{n_1}$.',
      solucion: [
        { texto: 'Una palabra queda fijada al decir en qué posiciones van las A.', porque: 'El resto son B.' },
        { texto: 'Son $n_1$ posiciones de $n_1 + n_2$.', porque: 'Un subconjunto.' },
        { texto: 'Hay $\\binom{n_1+n_2}{n_1}$.', porque: 'Combinación.' },
      ],
    },
  ],

  '8-8-estrellas': [
    {
      id: 'est-casos', tipo: 'casos', enunciado: '¿Cuántas soluciones enteras tiene $x_1 + \\cdots + x_k = n$ con cada $x_i \\ge m$?',
      caso: (rng) => { const k = entero(rng, 2, 4), m = entero(rng, 0, 2), n = entero(rng, k * m, 18); return { dato: `$k = ${k}$, $n = ${n}$, $x_i \\ge ${m}$`, respuesta: C(n - k * m + k - 1, k - 1), p: { k, m, n } }; },
      fuerzaBruta: ({ k, m, n }) => { const rec = (i, r) => (i === k - 1 ? (r >= m ? 1 : 0) : Array.from({ length: Math.max(0, r - m + 1) }, (_, x) => rec(i + 1, r - m - x)).reduce((a, b) => a + b, 0)); return rec(0, n); },
      pistas: ['Si $x_i \\ge m$, cambia a $y_i = x_i - m \\ge 0$: la suma baja a $n - km$.', 'Con $y_i \\ge 0$: $\\binom{(n - km) + k - 1}{k - 1}$.'],
      explicacion: 'Estrellas y barras tras quitar el mínimo a cada variable.',
    },
    {
      id: 'est-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$x_1 + x_2 + x_3 + x_4 = 10$ con $x_i \\ge 0$ tiene $\\binom{13}{3}$ soluciones.', verdad: true, porque: '10 estrellas y 3 barras.' },
        { texto: 'Estrellas y barras sirve para repartir 5 libros <b>distintos</b>.', verdad: false, porque: 'Las estrellas son iguales: sirve para objetos idénticos.' },
        { texto: 'Los multiconjuntos de tamaño $r$ con $n$ tipos son $\\binom{n + r - 1}{r}$.', verdad: true, porque: 'Cuántos de cada tipo: $x_1 + \\cdots + x_n = r$.' },
        { texto: 'Con $x_i \\ge 1$, $x_1 + \\cdots + x_k = n$ tiene $\\binom{n+k-1}{k-1}$ soluciones.', verdad: false, porque: 'Es $\\binom{n-1}{k-1}$: barras en los huecos entre estrellas.' },
      ],
    },
    {
      id: 'est-error', tipo: 'error', enunciado: 'Soluciones de $x_1 + x_2 + x_3 = 10$ con $x_i \\ge 2$. ¿Qué paso falla?',
      pasos: ['Cambio $y_i = x_i - 2 \\ge 0$.', 'La ecuación queda $y_1 + y_2 + y_3 = 8$.', 'Con 8 estrellas y 2 barras: $\\binom{10}{2} = 45$.', 'Hay 45 soluciones.'],
      falla: 1,
      explicacion: 'Se quitan 2 a <b>cada</b> variable: $10 - 6 = 4$. Son $\\binom{6}{2} = 15$.',
    },
    {
      id: 'est-elegir', tipo: 'elegir', enunciado: '¿De cuántas formas se reparten 7 caramelos iguales entre 3 niños, si cada uno recibe al menos uno?',
      opciones: ['$\\binom{6}{2} = 15$', '$\\binom{9}{2} = 36$', '$3^7$', '$\\binom{7}{3} = 35$'],
      correcta: 0,
      porQueNo: [null, 'Permite que un niño se quede sin nada.', 'Trata los caramelos como distintos.', 'Elegir 3 de 7 no modela el reparto.'],
      explicacion: 'Barras en 2 de los 6 huecos entre los 7 caramelos.',
    },
    {
      id: 'est-dem', tipo: 'demostrar', enunciado: 'Demuestra que $x_1 + \\cdots + x_k = n$ con $x_i \\ge 0$ tiene $\\binom{n+k-1}{k-1}$ soluciones.',
      solucion: [
        { texto: 'Cada solución se dibuja como $n$ estrellas y $k - 1$ barras en fila: $x_i$ es el número de estrellas del bloque $i$.', porque: 'Codificación.' },
        { texto: 'Es una biyección entre soluciones y filas de $n + k - 1$ símbolos con $k - 1$ barras.', porque: 'Se lee en los dos sentidos.' },
        { texto: 'Esas filas son $\\binom{n+k-1}{k-1}$: dónde van las barras.', porque: 'Combinación.' },
      ],
    },
  ],

  '8-9-composiciones': [
    {
      id: 'cmp-casos', tipo: 'casos', enunciado: 'Composiciones de $n$ (sumas ordenadas de enteros positivos): ¿cuántas hay en total, o con exactamente $k$ partes?',
      caso: (rng) => { const n = entero(rng, 3, 14); if (rng() < 0.4) return { dato: `todas las de $${n}$`, respuesta: 2 ** (n - 1), p: { n, k: 0 } }; const k = entero(rng, 1, n); return { dato: `las de $${n}$ con $${k}$ partes`, respuesta: C(n - 1, k - 1), p: { n, k } }; },
      fuerzaBruta: ({ n, k }) => { let c = 0; for (let s = 0; s < 1 << (n - 1); s++) { let b = 1; for (let i = 0; i < n - 1; i++) b += s >> i & 1; if (!k || b === k) c++; } return c; },
      pistas: ['Pon $n$ unos en fila: entre cada dos hay un hueco donde puedes cortar o no.', 'Con $k$ partes, eliges $k - 1$ cortes de $n - 1$ huecos.'],
      explicacion: '$2^{n-1}$ composiciones, $\\binom{n-1}{k-1}$ con $k$ partes.',
    },
    {
      id: 'cmp-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$7$ tiene $2^6 = 64$ composiciones.', verdad: true, porque: '6 huecos, cortar o no.' },
        { texto: '$3 + 1$ y $1 + 3$ son la misma composición de 4.', verdad: false, porque: 'En las composiciones importa el orden.' },
        { texto: 'Las composiciones débiles de 4 en 3 partes son $\\binom{6}{2} = 15$.', verdad: true, porque: 'Partes $\\ge 0$: estrellas y barras.' },
        { texto: 'Las composiciones de $n$ con partes 1 o 2 cumplen $f(n) = f(n-1) + f(n-2)$.', verdad: true, porque: 'Según la última parte sea 1 o 2.' },
      ],
    },
    {
      id: 'cmp-error', tipo: 'error', enunciado: 'Composiciones de 10 con 3 partes. ¿Qué paso falla?',
      pasos: ['Pon 10 unos en fila.', 'Hay 11 huecos entre ellos, contando los extremos.', 'Se eligen 2 cortes: $\\binom{11}{2} = 55$.', 'Hay 55 composiciones.'],
      falla: 1,
      explicacion: 'Cortar en un extremo daría una parte vacía. Solo valen los 9 huecos <b>interiores</b>: $\\binom92 = 36$.',
    },
    {
      id: 'cmp-elegir', tipo: 'elegir', enunciado: '¿Cuántas composiciones <em>débiles</em> (partes $\\ge 0$) de 4 en 3 partes hay?',
      opciones: ['$15$', '$3$', '$8$', '$64$'],
      correcta: 0,
      porQueNo: [null, 'Esas son las composiciones con partes positivas: $\\binom32$.', 'Son todas las composiciones de 4: $2^3$.', 'Es $4^3$, que trata cada parte como libre.'],
      explicacion: '$\\binom{4 + 2}{2} = 15$.',
    },
    {
      id: 'cmp-dem', tipo: 'demostrar', enunciado: 'Demuestra que las composiciones de $n$ con partes 1 o 2 cumplen $f(n) = f(n-1) + f(n-2)$ para $n \\ge 2$.',
      solucion: [
        { texto: 'Clasifica por la última parte: 1 o 2.', porque: 'Casos disjuntos que lo cubren todo.' },
        { texto: 'Si es 1, lo de antes es una composición de $n - 1$: $f(n - 1)$.', porque: 'Quitar la última parte es biyectivo.' },
        { texto: 'Si es 2, lo de antes es una composición de $n - 2$: $f(n - 2)$.', porque: 'Igual.' },
      ],
    },
  ],

  '8-10-particiones': [
    {
      id: 'par-casos', tipo: 'casos', enunciado: '¿Cuántas formas hay de repartir $n$ personas en exactamente $k$ grupos no vacíos, si los grupos <b>no</b> tienen nombre ($S(n, k)$), o si <b>sí</b> lo tienen?',
      caso: (rng) => { const n = entero(rng, 2, 7), k = entero(rng, 1, Math.min(n, 4)), nom = rng() < 0.4; return { dato: `$n = ${n}$, $k = ${k}$, ${nom ? 'con' : 'sin'} nombre`, respuesta: nom ? factorial(k) * stirling(n, k) : stirling(n, k), p: { n, k, nom } }; },
      fuerzaBruta: ({ n, k, nom }) => { const sobre = tiras(k, n).filter((f) => new Set(f).size === k).length; return nom ? sobre : sobre / factorial(k); },
      pistas: ['$S(n, k) = kS(n-1, k) + S(n-1, k-1)$: la última persona va sola o se une a un grupo.', 'Con nombre, se multiplica por $k!$.'],
      explicacion: 'Con nombre son las funciones sobreyectivas: $k!\\,S(n, k)$.',
    },
    {
      id: 'par-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$S(n, 2) = 2^{n-1} - 1$.', verdad: true, porque: 'Grupo de la persona 1 y el resto, no vacío.' },
        { texto: '$B(4) = 15$.', verdad: true, porque: '$1 + 7 + 6 + 1$.' },
        { texto: '5 juguetes distintos entre 3 niños, cada uno con al menos uno: $S(5, 3) = 25$.', verdad: false, porque: 'Los niños tienen nombre: $3!\\,S(5, 3) = 150$.' },
        { texto: '$S(n, n) = 1$ y $S(n, 1) = 1$.', verdad: true, porque: 'Todos solos, o todos juntos.' },
      ],
    },
    {
      id: 'par-error', tipo: 'error', enunciado: 'Una «prueba» de $S(n, k) = S(n-1, k) + S(n-1, k-1)$. ¿Qué paso falla?',
      pasos: ['Mira a la persona $n$.', 'Si va sola, el resto forma $k - 1$ grupos: $S(n-1, k-1)$.', 'Si no, se une a uno de los grupos que forma el resto: $S(n-1, k)$ formas.', 'Sumando, sale la fórmula.'],
      falla: 2,
      explicacion: 'Una vez repartidos los demás en $k$ grupos, la persona $n$ puede unirse a cualquiera de los $k$: son $kS(n-1, k)$.',
    },
    {
      id: 'par-elegir', tipo: 'elegir', enunciado: '¿Cuántas formas hay de repartir 4 amigos en exactamente 2 grupos sin nombre, no vacíos?',
      opciones: ['$7$', '$14$', '$6$', '$8$'],
      correcta: 0,
      porQueNo: [null, 'Es con nombre: $2!\\,S(4, 2)$.', 'Es $\\binom42$: cuenta dos veces cada reparto 2 + 2 y olvida los 3 + 1.', 'Es $2^{4-1}$: incluye el reparto con un grupo vacío.'],
      explicacion: '$S(4, 2) = 2^3 - 1 = 7$: 4 de tipo 3 + 1 y 3 de tipo 2 + 2.',
    },
    {
      id: 'par-dem', tipo: 'demostrar', enunciado: 'Demuestra contando que $S(n, 2) = 2^{n-1} - 1$.',
      solucion: [
        { texto: 'Un reparto en 2 grupos sin nombre queda fijado por el grupo que contiene a la persona 1.', porque: 'El otro grupo es el resto.' },
        { texto: 'Ese grupo es $\\{1\\}$ más cualquier subconjunto de los otros $n - 1$, salvo todos ellos.', porque: 'El otro grupo no puede quedar vacío.' },
        { texto: 'Hay $2^{n-1} - 1$.', porque: 'Subconjuntos menos uno.' },
      ],
    },
  ],
};
