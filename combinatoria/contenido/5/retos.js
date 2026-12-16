// Retos del Libro V (Ecuaciones congruenciales · Euler).
import { entero, uno, mcd, mod, potMod, phi, esPrimo, primosHasta } from '../retos-comun.js';

const PR = primosHasta(60).filter((p) => p > 5);
const inv = (a, n) => { for (let x = 1; x < n; x++) if (mod(a * x, n) === 1) return x; return NaN; };
const phiLenta = (n) => { let k = 0; for (let x = 1; x <= n; x++) if (mcd(x, n) === 1) k++; return k; };

export default {
  '5-1-residuos': [
    {
      id: 'src-casos', tipo: 'casos', enunciado: 'Multiplicas el sistema $\\{0, 1, \\ldots, n - 1\\}$ por $k$ y reduces módulo $n$. ¿Cuántos restos <b>distintos</b> salen?',
      caso: (rng) => { const n = entero(rng, 4, 40), k = entero(rng, 2, 60); return { dato: `$n = ${n}$, $k = ${k}$`, respuesta: n / mcd(k, n), p: { n, k } }; },
      fuerzaBruta: ({ n, k }) => new Set(Array.from({ length: n }, (_, i) => (i * k) % n)).size,
      pistas: ['Si $(k, n) = 1$, salen todos. Si no, $ki \\equiv kj$ cuando $i \\equiv j \\pmod{n/d}$.'],
      explicacion: 'Salen los múltiplos de $d = (k, n)$: hay $n/d$. Solo con $d = 1$ se obtiene otro sistema completo.',
    },
    {
      id: 'src-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\{12, 5, 3, 2\\}$ es un sistema residual completo módulo 4.', verdad: true, porque: 'Restos 0, 1, 3, 2: uno de cada.' },
        { texto: 'Cualquier conjunto de $n$ enteros es un SRC módulo $n$.', verdad: false, porque: '$\\{0, 4, 8, 12\\}$ son todos $\\equiv 0 \\pmod 4$.' },
        { texto: '$n$ enteros dos a dos no congruentes módulo $n$ forman un SRC.', verdad: true, porque: 'Ocupan $n$ clases distintas de las $n$ que hay.' },
        { texto: 'Si $\\{a_i\\}$ es un SRC módulo $n$, $\\{2a_i\\}$ también lo es.', verdad: false, porque: 'Solo si $n$ es impar: módulo 4, $\\{0, 2, 4, 6\\}$ repite clases.' },
        { texto: 'Sumar la misma constante a todos los elementos de un SRC da otro SRC.', verdad: true, porque: '$a_i + c \\equiv a_j + c \\iff a_i \\equiv a_j$.' },
      ],
    },
    {
      id: 'src-error', tipo: 'error', enunciado: '«Si $\\{a_i\\}$ es un SRC módulo $n$, $\\{ka_i\\}$ también, para cualquier $k \\ne 0$». ¿Qué paso falla?',
      pasos: ['Hay $n$ números $ka_i$.', 'Si $ka_i \\equiv ka_j \\pmod n$, cancelamos $k$: $a_i \\equiv a_j$.', 'Como el $\\{a_i\\}$ es un SRC, $i = j$.', 'Son $n$ números no congruentes dos a dos: forman un SRC.'],
      falla: 1,
      explicacion: 'Solo se puede cancelar $k$ si $(k, n) = 1$. Con $n = 4$, $k = 2$: $2 \\cdot 0 \\equiv 2 \\cdot 2$.',
    },
    {
      id: 'src-elegir', tipo: 'elegir', enunciado: 'Si $\\{a_1, \\ldots, a_n\\}$ es un SRC módulo $n$, ¿cuándo es $\\{ka_1, \\ldots, ka_n\\}$ también un SRC?',
      opciones: ['Exactamente cuando $(k, n) = 1$', 'Siempre que $k \\ne 0$', 'Cuando $k$ es primo', 'Cuando $k < n$'],
      correcta: 0,
      porQueNo: [null, '$k = 2$, $n = 4$: salen solo los restos 0 y 2.', '$k = 2$ es primo y falla con $n$ par.', '$k = 2 < 4$ falla.'],
      explicacion: 'Si $(k, n) = d > 1$, los $ka_i$ solo caen en múltiplos de $d$.',
    },
    {
      id: 'src-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $(k, n) = 1$ y $\\{a_i\\}$ es un SRC módulo $n$, entonces $\\{ka_i\\}$ también lo es.',
      solucion: [
        { texto: 'Son $n$ números; basta ver que no hay dos congruentes.', porque: '$n$ clases distintas de $n$ posibles.' },
        { texto: 'Si $ka_i \\equiv ka_j \\pmod n$, como $(k, n) = 1$, se cancela: $a_i \\equiv a_j$.', porque: 'Cancelación.' },
        { texto: 'Como $\\{a_i\\}$ es un SRC, eso solo pasa si $i = j$.', porque: 'Sus elementos no son congruentes dos a dos.' },
      ],
    },
  ],

  '5-2-ecuacion': [
    {
      id: 'ec-casos', tipo: 'casos', enunciado: 'Resuelve cada congruencia: escribe la <b>menor</b> solución $x \\ge 0$, o $-1$ si no tiene solución.',
      caso: (rng) => { const n = entero(rng, 5, 60), a = entero(rng, 2, n - 1), b = entero(rng, 0, n - 1); let x = -1; for (let i = 0; i < n; i++) if (mod(a * i - b, n) === 0) { x = i; break; } return { dato: `$${a}x \\equiv ${b} \\pmod{${n}}$`, respuesta: x, p: { a, b, n } }; },
      fuerzaBruta: ({ a, b, n }) => { for (let i = 0; i < n; i++) if (((a * i - b) % n + n) % n === 0) return i; return -1; },
      pistas: ['Hay solución si y solo si $(a, n) \\mid b$.', 'Divide todo entre $d = (a, n)$ y usa el inverso de $a/d$ módulo $n/d$.'],
      explicacion: 'Con $d \\mid b$: $\\frac{a}{d}x \\equiv \\frac{b}{d} \\pmod{\\frac{n}{d}}$, que tiene solución única módulo $n/d$; la menor es esa.',
    },
    {
      id: 'ec-vf', tipo: 'vf', enunciado: '¿Verdadero o falso? Sea $d = (a, n)$.',
      afirmaciones: [
        { texto: '$ax \\equiv b \\pmod n$ tiene solución si y solo si $d \\mid b$.', verdad: true, porque: 'Es el teorema de la parada.' },
        { texto: 'Si tiene solución, tiene exactamente $d$ soluciones módulo $n$.', verdad: true, porque: 'Una clase módulo $n/d$ son $d$ clases módulo $n$.' },
        { texto: '$8x \\equiv 12 \\pmod{20}$ tiene 4 soluciones módulo 20.', verdad: true, porque: '$(8, 20) = 4 \\mid 12$.' },
        { texto: '$6x \\equiv 4 \\pmod 9$ tiene 3 soluciones módulo 9.', verdad: false, porque: '$(6, 9) = 3 \\nmid 4$: no tiene ninguna.' },
        { texto: 'Si $(a, n) = 1$, la solución es única módulo $n$.', verdad: true, porque: '$x \\equiv \\bar a b$.' },
      ],
    },
    {
      id: 'ec-error', tipo: 'error', enunciado: 'Se resuelve $18x \\equiv 30 \\pmod{42}$. ¿Dónde está el fallo?',
      pasos: ['$(18, 42) = 6$ y $6 \\mid 30$: tiene solución.', 'Dividiendo entre 6: $3x \\equiv 5 \\pmod 7$.', 'El inverso de 3 módulo 7 es 5: $x \\equiv 25 \\equiv 4 \\pmod 7$.', 'La única solución módulo 42 es $x = 4$.'],
      falla: 3,
      explicacion: 'Módulo 42 son $d = 6$ soluciones: $4, 11, 18, 25, 32, 39$.',
    },
    {
      id: 'ec-elegir', tipo: 'elegir', enunciado: '¿Cuántas soluciones módulo 15 tiene $10x \\equiv 5 \\pmod{15}$?',
      opciones: ['$5$', '$1$', '$0$', '$15$'],
      correcta: 0,
      porQueNo: [null, 'Solo con $(10, 15) = 1$ habría una; aquí es 5.', '$(10, 15) = 5$ divide a 5: sí tiene.', 'No todo $x$ sirve: con $x = 0$, $0 \\not\\equiv 5$.'],
      explicacion: '$d = 5 \\mid 5$: $2x \\equiv 1 \\pmod 3$, $x \\equiv 2 \\pmod 3$: $2, 5, 8, 11, 14$.',
    },
    {
      id: 'ec-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $(a, n) = d$ y $d \\mid b$, entonces $ax \\equiv b \\pmod n$ tiene exactamente $d$ soluciones módulo $n$.',
      solucion: [
        { texto: '$ax \\equiv b \\pmod n \\iff \\frac{a}{d}x \\equiv \\frac{b}{d} \\pmod{\\frac{n}{d}}$.', porque: '$n \\mid ax - b \\iff \\frac{n}{d} \\mid \\frac{a}{d}x - \\frac{b}{d}$.' },
        { texto: 'Como $(\\frac{a}{d}, \\frac{n}{d}) = 1$, hay una única solución $x_0$ módulo $\\frac{n}{d}$.', porque: 'Se multiplica por el inverso.' },
        { texto: 'Módulo $n$ son $x_0 + k\\frac{n}{d}$ con $k = 0, \\ldots, d - 1$: $d$ clases distintas.', porque: 'Difieren en menos de $n$.' },
      ],
    },
  ],

  '5-4-chino': [
    {
      id: 'tcr-casos', tipo: 'casos', enunciado: 'Escribe el menor $x \\ge 0$ que cumple el sistema (o $-1$ si no tiene solución).',
      caso: (rng) => {
        const [m, n] = uno(rng, [[3, 5], [4, 7], [5, 8], [7, 9], [4, 6], [6, 10], [9, 11], [8, 12], [5, 7], [11, 13]]);
        const a = entero(rng, 0, m - 1), b = entero(rng, 0, n - 1); let x = -1; for (let i = 0; i < m * n; i++) if (i % m === a && i % n === b) { x = i; break; }
        return { dato: `$x \\equiv ${a} \\pmod{${m}}$, $x \\equiv ${b} \\pmod{${n}}$`, respuesta: x, p: { m, n, a, b } };
      },
      fuerzaBruta: ({ m, n, a, b }) => { for (let i = 0; i < 10 * m * n; i++) if (i % m === a && i % n === b) return i; return -1; },
      pistas: ['Si $(m, n) = 1$ siempre hay una única solución módulo $mn$.', 'Si no son coprimos, hace falta $a \\equiv b \\pmod{(m, n)}$.'],
      explicacion: 'Con módulos coprimos hay una solución en $[0, mn)$. Con módulos no coprimos, puede no haber ninguna.',
    },
    {
      id: 'tcr-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $(m, n) = 1$, el sistema $x \\equiv a \\pmod m$, $x \\equiv b \\pmod n$ siempre tiene solución.', verdad: true, porque: 'Teorema Chino del Resto.' },
        { texto: 'Con $(m, n) = 1$ la solución es única módulo $m + n$.', verdad: false, porque: 'Es única módulo $mn$.' },
        { texto: '$x \\equiv 1 \\pmod 4$, $x \\equiv 0 \\pmod 6$ no tiene solución.', verdad: true, porque: 'La primera da $x$ impar; la segunda, par.' },
        { texto: '$x \\equiv 2 \\pmod 4$, $x \\equiv 0 \\pmod 6$ no tiene solución porque 4 y 6 no son coprimos.', verdad: false, porque: '$x = 6$ cumple las dos. Sin coprimos, a veces hay y a veces no.' },
      ],
    },
    {
      id: 'tcr-error', tipo: 'error', enunciado: 'Construcción para $x \\equiv 2 \\pmod 3$, $x \\equiv 3 \\pmod 5$. ¿Qué paso falla?',
      pasos: ['$N = 15$. La llave del 3 es un múltiplo de 5 que vale 1 módulo 3: $5$.', 'La llave del 5 es un múltiplo de 3 que vale 1 módulo 5: $6$.', '$x = 2 \\cdot 5 + 3 \\cdot 6 = 28 \\equiv 13 \\pmod{15}$.', 'La solución es $x = 13$.'],
      falla: 0,
      explicacion: '$5 \\equiv 2 \\pmod 3$: no vale 1. La llave es $10$, y $x = 2 \\cdot 10 + 3 \\cdot 6 = 38 \\equiv 8$. Comprobación: $13 \\equiv 1 \\pmod 3$, no 2.',
    },
    {
      id: 'tcr-elegir', tipo: 'elegir', enunciado: '¿Por qué con módulos 4 y 6 no hay solución para $x \\equiv 1 \\pmod 4$, $x \\equiv 0 \\pmod 6$?',
      opciones: ['Porque la primera obliga a $x$ impar y la segunda a $x$ par', 'Porque 4 y 6 no son coprimos, y entonces nunca hay solución', 'Porque $1 > 0$', 'Porque $4 \\cdot 6 = 24$ es demasiado grande'],
      correcta: 0,
      porQueNo: [null, 'Sin coprimos a veces sí hay: $x \\equiv 2 \\pmod 4$, $x \\equiv 0 \\pmod 6$ tiene $x = 6$.', 'El orden de los restos no importa.', 'El tamaño no influye.'],
      explicacion: 'Las dos condiciones se contradicen módulo $(4, 6) = 2$.',
    },
    {
      id: 'tcr-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $(m, n) = 1$, dos números $0 \\le x < y < mn$ no pueden tener los mismos restos módulo $m$ y módulo $n$.',
      solucion: [
        { texto: 'Si los tuvieran, $m \\mid y - x$ y $n \\mid y - x$.', porque: 'Mismo resto.' },
        { texto: 'Como $(m, n) = 1$, $mn \\mid y - x$.', porque: 'Coprimos que dividen a un número.' },
        { texto: 'Pero $0 < y - x < mn$: ningún múltiplo de $mn$ está ahí.', porque: 'Contradicción.' },
      ],
    },
  ],

  '5-3-inverso': [
    {
      id: 'inv-casos', tipo: 'casos', enunciado: 'Calcula el inverso de $a$ módulo $n$ (entre $1$ y $n - 1$), o escribe $0$ si no existe.',
      caso: (rng) => { const n = entero(rng, 5, 60), a = entero(rng, 2, n - 1); return { dato: `$\\bar{${a}}$ módulo $${n}$`, respuesta: mcd(a, n) === 1 ? inv(a, n) : 0, p: { a, n } }; },
      fuerzaBruta: ({ a, n }) => { for (let x = 1; x < n; x++) if ((a * x) % n === 1) return x; return 0; },
      pistas: ['Existe si y solo si $(a, n) = 1$.', 'Euclides al revés: $ax + ny = 1$ da $x$.'],
      explicacion: 'El inverso es la solución de $ax \\equiv 1 \\pmod n$; existe exactamente cuando $(a, n) = 1$.',
    },
    {
      id: 'inv-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $(a, n) = 1$, el inverso de $a$ módulo $n$ es único módulo $n$.', verdad: true, porque: 'Si $ab \\equiv ac \\equiv 1$, multiplicando por $b$: $c \\equiv b$.' },
        { texto: '6 tiene inverso módulo 9.', verdad: false, porque: '$(6, 9) = 3$.' },
        { texto: 'Si $p$ es primo y $p \\nmid a$, el inverso es $a^{p-2}$.', verdad: true, porque: '$a \\cdot a^{p-2} = a^{p-1} \\equiv 1$.' },
        { texto: 'El inverso de $a$ módulo $n$ es $1/a$.', verdad: false, porque: '$1/a$ no es entero. Es un entero $\\bar a$ con $a\\bar a \\equiv 1$.' },
        { texto: '$n - 1$ es su propio inverso módulo $n$.', verdad: true, porque: '$(n - 1)^2 \\equiv (-1)^2 = 1$.' },
      ],
    },
    {
      id: 'inv-error', tipo: 'error', enunciado: 'Se calcula $\\frac{5}{3}$ módulo 11. ¿Qué paso falla?',
      pasos: ['$\\frac{5}{3} \\equiv 5 \\cdot \\bar 3 \\pmod{11}$.', 'El inverso de 3 módulo 11 es 4, porque $3 \\cdot 4 = 12 \\equiv 1$.', '$5 \\cdot 4 = 20 \\equiv 8 \\pmod{11}$.', 'Comprobación: $3 \\cdot 8 = 24 \\equiv 2$.'],
      falla: 2,
      explicacion: '$20 = 11 + 9$: es $9$, no 8. La comprobación ya lo avisaba: $3 \\cdot 8 \\equiv 2 \\ne 5$; con 9, $3 \\cdot 9 = 27 \\equiv 5$ ✓.',
    },
    {
      id: 'inv-elegir', tipo: 'elegir', enunciado: '¿Cuál es el inverso de 7 módulo 10?',
      opciones: ['$3$', '$7$', 'No existe', '$\\frac{1}{7}$'],
      correcta: 0,
      porQueNo: [null, '$7 \\cdot 7 = 49 \\equiv 9$.', '$(7, 10) = 1$: existe.', 'No es un entero: el inverso modular es un resto.'],
      explicacion: '$7 \\cdot 3 = 21 \\equiv 1 \\pmod{10}$.',
    },
    {
      id: 'inv-dem', tipo: 'demostrar', enunciado: 'Demuestra que $a$ tiene inverso módulo $n$ si y solo si $(a, n) = 1$.',
      solucion: [
        { texto: 'Si $ab \\equiv 1$, entonces $ab - 1 = nk$: $ab - nk = 1$.', porque: 'Definición.' },
        { texto: 'Un divisor común de $a$ y $n$ divide a 1: $(a, n) = 1$.', porque: 'Combinación lineal.' },
        { texto: 'Si $(a, n) = 1$, $ax + ny = 1$ y $ax \\equiv 1 \\pmod n$: $x$ es el inverso.', porque: 'Bézout.' },
      ],
    },
  ],

  '5-5-wilson': [
    {
      id: 'wi5-casos', tipo: 'casos', enunciado: 'Calcula el resto con Wilson y los inversos: $(p - k)!$ módulo $p$, con $p$ primo.',
      caso: (rng) => { const p = uno(rng, PR), k = entero(rng, 1, 3); let f = 1; for (let i = 2; i <= p - k; i++) f = (f * i) % p; return { dato: `resto de $${p - k}!$ entre $${p}$`, respuesta: f, p: { p, k } }; },
      fuerzaBruta: ({ p, k }) => { let f = 1n; for (let i = 2n; i <= BigInt(p - k); i++) f *= i; return Number(f % BigInt(p)); },
      pistas: ['$(p - 1)! \\equiv -1$. Quita factores: $(p - 2)! \\cdot (p - 1) \\equiv -1$ y $p - 1 \\equiv -1$.', 'Para $(p - 3)!$: divide entre $(p - 2) \\equiv -2$, es decir, multiplica por el inverso de $-2$.'],
      explicacion: '$(p - 2)! \\equiv 1$ y $(p - 3)! \\equiv \\overline{(-2)} = \\frac{p - 1}{2}$.',
    },
    {
      id: 'wi5-vf', tipo: 'vf', enunciado: '¿Verdadero o falso? ($p$ primo impar.)',
      afirmaciones: [
        { texto: 'Los únicos $x$ con $x^2 \\equiv 1 \\pmod p$ son $x \\equiv \\pm 1$.', verdad: true, porque: '$p \\mid (x - 1)(x + 1)$ y Lema de Euclides.' },
        { texto: 'En $\\{2, \\ldots, p - 2\\}$ cada número se empareja con su inverso, distinto de él.', verdad: true, porque: 'Solo 1 y $p - 1$ son su propio inverso.' },
        { texto: 'El producto de cada pareja $\\{a, \\bar a\\}$ es $-1$.', verdad: false, porque: 'Es $1$: por eso el producto de $2, \\ldots, p - 2$ es 1.' },
        { texto: 'La prueba funciona igual con $n$ compuesto.', verdad: false, porque: 'Con $n$ compuesto no todos tienen inverso, y $x^2 \\equiv 1$ puede tener más soluciones.' },
      ],
    },
    {
      id: 'wi5-error', tipo: 'error', enunciado: 'Se intenta Wilson módulo 8. ¿Qué paso no vale?',
      pasos: ['Empareja cada $a \\in \\{1, \\ldots, 7\\}$ con su inverso.', 'Solo 1 y 7 son su propio inverso.', 'Así $7! \\equiv 1 \\cdot 7 \\equiv -1 \\pmod 8$.', 'Luego 8 «cumple» Wilson.'],
      falla: 0,
      explicacion: 'Módulo 8, los pares 2, 4, 6 no tienen inverso, y además $3^2 \\equiv 5^2 \\equiv 1$. De hecho $7! = 5040 \\equiv 0 \\pmod 8$.',
    },
    {
      id: 'wi5-elegir', tipo: 'elegir', enunciado: '¿Por qué $p - 1$ es su propio inverso módulo $p$?',
      opciones: ['Porque $(p - 1)^2 \\equiv (-1)^2 = 1$', 'Porque $p - 1$ es par', 'Por el teorema de Fermat', 'Porque $(p - 1)! \\equiv -1$'],
      correcta: 0,
      porQueNo: [null, 'Ser par no da nada: 2 no es su propio inverso módulo 7.', 'Fermat habla de $a^{p-1}$, no de $(p - 1)^2$.', 'Eso es Wilson, la conclusión: no puede usarse para probarlo.'],
      explicacion: '$p - 1 \\equiv -1$, y $(-1)(-1) = 1$.',
    },
    {
      id: 'wi5-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $p$ es primo y $x^2 \\equiv 1 \\pmod p$, entonces $x \\equiv \\pm 1$.',
      solucion: [
        { texto: '$p \\mid x^2 - 1 = (x - 1)(x + 1)$.', porque: 'Diferencia de cuadrados.' },
        { texto: 'Por el Lema de Euclides, $p \\mid x - 1$ o $p \\mid x + 1$.', porque: '$p$ es primo.' },
        { texto: 'Es decir, $x \\equiv 1$ o $x \\equiv -1$.', porque: 'Definición.' },
      ],
    },
  ],

  '5-6-reducido': [
    {
      id: 'phi-casos', tipo: 'casos', enunciado: 'Calcula $\\varphi(n)$: cuántos enteros de $1$ a $n$ son coprimos con $n$.',
      caso: (rng) => { const n = uno(rng, [entero(rng, 10, 400), uno(rng, [2, 3, 5, 7]) ** entero(rng, 2, 5)]); return { dato: `$\\varphi(${n})$`, respuesta: phi(n), p: n }; },
      fuerzaBruta: (n) => phiLenta(n),
      pistas: ['$\\varphi(p^k) = p^k - p^{k-1}$: se quitan los múltiplos de $p$.', 'Para varios primos, $\\varphi(n) = n \\prod (1 - 1/p)$.'],
      explicacion: '$\\varphi(n) = n \\prod_{p \\mid n} (1 - \\frac{1}{p})$.',
    },
    {
      id: 'phi-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\varphi(p) = p - 1$ para $p$ primo.', verdad: true, porque: 'Todos menos $p$ son coprimos con $p$.' },
        { texto: 'Si $\\varphi(n) = n - 1$, entonces $n$ es primo.', verdad: true, porque: 'Todos los de 1 a $n - 1$ son coprimos con $n$: no tiene divisores propios (si $n > 1$).' },
        { texto: '$\\varphi(p^k) = (p - 1)^k$.', verdad: false, porque: '$\\varphi(9) = 6$ y $(3 - 1)^2 = 4$. Es $p^k - p^{k-1}$.' },
        { texto: 'Un sistema residual reducido módulo $n$ tiene $\\varphi(n)$ elementos.', verdad: true, porque: 'Uno por cada clase coprima con $n$.' },
        { texto: '$\\varphi(n) = n/2$ solo para $n = 2$.', verdad: false, porque: 'Pasa con toda potencia de 2: $\\varphi(8) = 4$.' },
      ],
    },
    {
      id: 'phi-error', tipo: 'error', enunciado: 'Se calcula $\\varphi(12)$. ¿Dónde está el error?',
      pasos: ['$12 = 2^2 \\cdot 3$.', 'Los que comparten factor con 12 son los múltiplos de 2 y los de 3.', 'Hay 6 múltiplos de 2 y 4 de 3 entre 1 y 12: $6 + 4 = 10$.', '$\\varphi(12) = 12 - 10 = 2$.'],
      falla: 2,
      explicacion: '6 y 12 son múltiplos de ambos y se han contado dos veces: son $6 + 4 - 2 = 8$, y $\\varphi(12) = 4$ (1, 5, 7, 11).',
    },
    {
      id: 'phi-elegir', tipo: 'elegir', enunciado: '¿Cuánto vale $\\varphi(32)$?',
      opciones: ['$16$', '$31$', '$1$', '$8$'],
      correcta: 0,
      porQueNo: [null, 'Sería si 32 fuera primo.', 'Todos los impares son coprimos con 32: hay muchos más que uno.', 'Es $\\varphi(16)$.'],
      explicacion: '$\\varphi(2^5) = 2^5 - 2^4 = 16$: los impares.',
    },
    {
      id: 'phi-dem', tipo: 'demostrar', enunciado: 'Demuestra que $\\varphi(p^k) = p^k - p^{k-1}$.',
      solucion: [
        { texto: 'Un $x$ no es coprimo con $p^k$ si y solo si $p \\mid x$.', porque: 'El único primo de $p^k$ es $p$.' },
        { texto: 'Entre 1 y $p^k$ hay $p^{k-1}$ múltiplos de $p$.', porque: '$p, 2p, \\ldots, p^{k-1} \\cdot p$.' },
        { texto: 'Quedan $p^k - p^{k-1}$ coprimos.', porque: 'Resta.' },
      ],
    },
  ],

  '5-7-euler': [
    {
      id: 'eul-casos', tipo: 'casos', enunciado: 'Calcula cada resto con el Teorema de Euler (o sin él, si no se aplica).',
      caso: (rng) => { const n = entero(rng, 6, 50), a = entero(rng, 2, 99), k = entero(rng, 1000, 999999); return { dato: `resto de $${a}^{${k}}$ entre $${n}$`, respuesta: potMod(a, k, n), p: { a, k, n } }; },
      fuerzaBruta: ({ a, k, n }) => { let r = 1n, x = BigInt(a) % BigInt(n), e = BigInt(k); const m = BigInt(n); while (e > 0n) { if (e & 1n) r = r * x % m; x = x * x % m; e >>= 1n; } return Number(r); },
      pistas: ['Si $(a, n) = 1$: reduce el exponente módulo $\\varphi(n)$.', 'Si $(a, n) \\ne 1$, Euler no se aplica: busca el ciclo de las potencias a mano.'],
      explicacion: 'Con $(a, n) = 1$, $a^k \\equiv a^{k \\bmod \\varphi(n)}$. Si no son coprimos, hay que mirar el ciclo de restos.',
    },
    {
      id: 'eul-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $(a, n) = 1$, $a^{\\varphi(n)} \\equiv 1 \\pmod n$.', verdad: true, porque: 'Teorema de Euler.' },
        { texto: '$2^{\\varphi(10)} \\equiv 1 \\pmod{10}$.', verdad: false, porque: '$2^4 = 16 \\equiv 6$: $(2, 10) \\ne 1$.' },
        { texto: 'Con $n = p$ primo, Euler es el Pequeño Teorema de Fermat.', verdad: true, porque: '$\\varphi(p) = p - 1$.' },
        { texto: '$\\varphi(n)$ es siempre el menor exponente con $a^k \\equiv 1$.', verdad: false, porque: '$3^2 = 9 \\equiv 1 \\pmod 8$ y $\\varphi(8) = 4$.' },
      ],
    },
    {
      id: 'eul-error', tipo: 'error', enunciado: 'Última cifra de $7^{2023}$. ¿Qué paso está mal?',
      pasos: ['$(7, 10) = 1$ y $\\varphi(10) = 4$.', 'Euler: $7^4 \\equiv 1 \\pmod{10}$.', '$2023 = 4 \\cdot 505 + 3$, así $7^{2023} \\equiv 7^3$.', '$7^3 = 343 \\equiv 1 \\pmod{10}$: la cifra es 1.'],
      falla: 3,
      explicacion: '$343$ termina en 3: la última cifra es 3.',
    },
    {
      id: 'eul-elegir', tipo: 'elegir', enunciado: '¿Qué resto deja $3^{100}$ entre 14?',
      opciones: ['$11$', '$9$', '$1$', '$3$'],
      correcta: 0,
      porQueNo: [null, 'Es $3^2$: has reducido el exponente módulo 14 (o 7) en vez de módulo $\\varphi(14) = 6$.', 'Sería si 6 dividiera a 100.', 'Sería $3^1$: el exponente no queda en 1.'],
      explicacion: '$\\varphi(14) = 6$, $100 \\equiv 4 \\pmod 6$: $3^{100} \\equiv 3^4 = 81 \\equiv 11$.',
    },
    {
      id: 'eul-dem', tipo: 'demostrar', enunciado: 'Demuestra el Teorema de Euler a partir de que, si $(a, n) = 1$, multiplicar un SRR $\\{r_i\\}$ por $a$ da otro SRR.',
      solucion: [
        { texto: '$\\{ar_i\\}$ es una reordenación módulo $n$ de $\\{r_i\\}$.', porque: 'Los dos son SRR.' },
        { texto: 'Multiplicando todo: $a^{\\varphi(n)} \\prod r_i \\equiv \\prod r_i \\pmod n$.', porque: 'Mismo producto salvo orden.' },
        { texto: '$\\prod r_i$ es coprimo con $n$: se cancela y queda $a^{\\varphi(n)} \\equiv 1$.', porque: 'Cancelación con factor coprimo.' },
      ],
    },
  ],

  '5-8-multiplicativas': [
    {
      id: 'mul-casos', tipo: 'casos', enunciado: '¿Cuántos $n$ entre $1$ y $N$ cumplen $\\varphi(n) = v$?',
      caso: (rng) => { const v = uno(rng, [2, 4, 6, 8, 10, 12, 16, 18, 20, 24]), N = 200; let k = 0; for (let n = 1; n <= N; n++) if (phi(n) === v) k++; return { dato: `$\\varphi(n) = ${v}$, $1 \\le n \\le ${N}$`, respuesta: k, p: { v, N } }; },
      fuerzaBruta: ({ v, N }) => { let k = 0; for (let n = 1; n <= N; n++) if (phiLenta(n) === v) k++; return k; },
      pistas: ['Si $p \\mid n$, entonces $p - 1 \\mid \\varphi(n)$: solo pueden aparecer primos $p$ con $p - 1 \\mid v$.', 'Combina potencias de esos primos y usa que $\\varphi$ es multiplicativa.'],
      explicacion: 'La fórmula $\\varphi(n) = \\prod p^{a-1}(p - 1)$ limita mucho qué primos pueden aparecer.',
    },
    {
      id: 'mul-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\varphi(mn) = \\varphi(m)\\varphi(n)$ para todo $m$, $n$.', verdad: false, porque: '$\\varphi(4) = 2$ y $\\varphi(2)^2 = 1$: hace falta $(m, n) = 1$.' },
        { texto: '$\\varphi(n)$ es par para todo $n > 2$.', verdad: true, porque: 'Los coprimos se emparejan $x \\leftrightarrow n - x$, y $x \\ne n - x$.' },
        { texto: '$\\varphi(n) = n \\prod_{p \\mid n}(1 - \\frac{1}{p})$.', verdad: true, porque: 'Multiplicando $\\varphi(p^k) = p^k(1 - \\frac 1p)$.' },
        { texto: '$\\varphi(100) = 40$.', verdad: true, porque: '$100 \\cdot \\frac12 \\cdot \\frac45 = 40$.' },
        { texto: '$\\varphi$ es multiplicativa porque $\\varphi(p) = p - 1$.', verdad: false, porque: 'La razón es el Teorema Chino: $x$ es coprimo con $mn$ sii lo es con $m$ y con $n$.' },
      ],
    },
    {
      id: 'mul-error', tipo: 'error', enunciado: 'Se calcula $\\varphi(360)$ con $360 = 8 \\cdot 45$. ¿Qué paso falla?',
      pasos: ['$(8, 45) = 1$, así $\\varphi(360) = \\varphi(8)\\varphi(45)$.', '$\\varphi(8) = 4$.', '$45 = 5 \\cdot 9$, así $\\varphi(45) = \\varphi(5)\\varphi(9) = 4 \\cdot 8 = 32$.', '$\\varphi(360) = 4 \\cdot 32 = 128$.'],
      falla: 2,
      explicacion: '$\\varphi(9) = 9 - 3 = 6$, no 8: $\\varphi(45) = 24$ y $\\varphi(360) = 96$.',
    },
    {
      id: 'mul-elegir', tipo: 'elegir', enunciado: '¿Por qué $\\varphi(n)$ es par para $n > 2$?',
      opciones: ['Porque los coprimos con $n$ van por parejas $x$, $n - x$ distintas', 'Porque $n$ es par', 'Porque $\\varphi(p) = p - 1$ es par', 'Porque $\\varphi$ es multiplicativa'],
      correcta: 0,
      porQueNo: [null, '$n = 9$ es impar y $\\varphi(9) = 6$.', 'Con $p = 2$ falla, y no explica los compuestos.', 'No basta: $\\varphi(2) = 1$ es impar.'],
      explicacion: '$(x, n) = 1 \\iff (n - x, n) = 1$, y $x = n - x$ solo si $n = 2x$, que no es coprimo con $n$ salvo $n = 2$.',
    },
    {
      id: 'mul-dem', tipo: 'demostrar', enunciado: 'Demuestra que $(x, mn) = 1$ si y solo si $(x, m) = 1$ y $(x, n) = 1$.',
      solucion: [
        { texto: 'Si un primo $p$ divide a $x$ y a $mn$, por el Lema de Euclides divide a $m$ o a $n$.', porque: 'Lema de Euclides.' },
        { texto: 'Así, si $(x, m) = (x, n) = 1$, ningún primo divide a $x$ y a $mn$: $(x, mn) = 1$.', porque: 'Contrarrecíproco.' },
        { texto: 'Y si $(x, mn) = 1$, todo divisor común de $x$ y $m$ divide a $mn$: también es 1.', porque: '$m \\mid mn$.' },
      ],
    },
  ],
};
