// Retos del Libro IV (Congruencia).
import { entero, uno, mcd, mod, potMod, primosHasta } from '../retos-comun.js';

const P = primosHasta(30).filter((p) => p > 3);
const potLenta = (a, k, n) => { let r = 1 % n; for (let i = 0; i < k; i++) r = (r * mod(a, n)) % n; return r; };

export default {
  '4-1-congruencia': [
    {
      id: 'cg-casos', tipo: 'casos', enunciado: 'Escribe el menor $x \\ge 0$ con $x \\equiv a \\pmod n$ (es decir, el resto de $a$ entre $n$).',
      caso: (rng) => { const n = entero(rng, 2, 13), a = uno(rng, [entero(rng, -500, -1), entero(rng, 100, 100000)]); return { dato: `$${a} \\pmod{${n}}$`, respuesta: mod(a, n), p: { a, n } }; },
      fuerzaBruta: ({ a, n }) => { for (let x = 0; x < n; x++) if ((a - x) % n === 0) return x; return NaN; },
      pistas: ['$a \\equiv x \\pmod n$ significa que $n \\mid a - x$.', 'Con negativos, suma $n$ las veces que haga falta.'],
      explicacion: 'Cada entero es congruente con exactamente un resto entre $0$ y $n - 1$.',
    },
    {
      id: 'cg-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$-3 \\equiv 4 \\pmod 7$.', verdad: true, porque: '$7 \\mid -3 - 4 = -7$.' },
        { texto: 'Si $a \\equiv b \\pmod n$, entonces $a = b + n$.', verdad: false, porque: 'Solo $a = b + kn$ para algún $k$: $15 \\equiv 1 \\pmod 7$ y $15 = 1 + 2 \\cdot 7$.' },
        { texto: '$a \\equiv b \\pmod n$ significa que $a$ y $b$ dan el mismo cociente al dividir entre $n$.', verdad: false, porque: 'El mismo <b>resto</b>: $3$ y $10$ dan cocientes 0 y 1 entre 7.' },
        { texto: 'Todo entero es congruente con su resto módulo $n$.', verdad: true, porque: '$a - r = nq$.' },
        { texto: '$100 \\equiv 2 \\pmod 7$.', verdad: true, porque: '$100 - 2 = 98 = 7 \\cdot 14$.' },
      ],
    },
    {
      id: 'cg-error', tipo: 'error', enunciado: '¿Es $38 \\equiv -2 \\pmod 8$? Alguien dice que no. ¿Dónde se equivoca?',
      pasos: ['$38 = 8 \\cdot 4 + 6$: resto 6.', '$-2 = 8 \\cdot 0 - 2$: resto $-2$.', 'Los restos son distintos.', 'Luego $38 \\not\\equiv -2 \\pmod 8$.'],
      falla: 1,
      explicacion: 'El resto no puede ser negativo: $-2 = 8 \\cdot (-1) + 6$, resto 6. Son congruentes; también se ve porque $8 \\mid 38 - (-2) = 40$.',
    },
    {
      id: 'cg-dias', tipo: 'elegir', enunciado: 'Si hoy es lunes, ¿qué día será dentro de 100 días?',
      opciones: ['Miércoles', 'Martes', 'Jueves', 'Lunes'],
      correcta: 0,
      porQueNo: [null, 'Sería dentro de $7k + 1$ días; $100 = 7 \\cdot 14 + 2$.', 'Has contado un día de más: $100 \\equiv 2$, no 3.', '$100$ no es múltiplo de 7.'],
      explicacion: '$100 \\equiv 2 \\pmod 7$: dos días después del lunes.',
    },
    {
      id: 'cg-dem', tipo: 'demostrar', enunciado: 'Demuestra que $a \\equiv b \\pmod n$ (mismo resto) si y solo si $n \\mid a - b$.',
      solucion: [
        { texto: 'Si $a = nq + r$ y $b = nq\' + r$, entonces $a - b = n(q - q\')$.', porque: 'Mismo resto.' },
        { texto: 'Si $n \\mid a - b$ y $b = nq\' + r$, entonces $a = b + nk = n(q\' + k) + r$ con $0 \\le r < n$.', porque: 'Se reescribe $a$.' },
        { texto: 'Por la unicidad del resto, $a$ deja resto $r$, el mismo que $b$.', porque: 'Algoritmo de la división.' },
      ],
    },
  ],

  '4-2-clases': [
    {
      id: 'cl-casos', tipo: 'casos', enunciado: '¿Cuántos enteros entre $L$ y $R$ (incluidos) están en la clase $[r]$ módulo $n$?',
      caso: (rng) => { const n = entero(rng, 2, 12), r = entero(rng, 0, n - 1), L = entero(rng, -100, 100), R = L + entero(rng, 20, 300); let k = 0; for (let x = L; x <= R; x++) if (mod(x, n) === r) k++; return { dato: `$[${r}]$ módulo $${n}$, entre $${L}$ y $${R}$`, respuesta: k, p: { n, r, L, R } }; },
      fuerzaBruta: ({ n, r, L, R }) => { let k = 0; for (let x = L; x <= R; x++) if (((x - r) % n + n) % n === 0) k++; return k; },
      pistas: ['La clase es $\\{r + nk\\}$: busca el primero en el intervalo y cuenta saltos de $n$.'],
      explicacion: 'Una clase es una progresión de paso $n$: en un intervalo de $m$ enteros seguidos hay $\\lfloor m/n \\rfloor$ o uno más.',
    },
    {
      id: 'cl-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Módulo $n$ hay exactamente $n$ clases.', verdad: true, porque: 'Una por cada resto $0, \\ldots, n - 1$.' },
        { texto: 'Dos clases distintas pueden tener elementos en común.', verdad: false, porque: 'Si comparten un elemento, son la misma clase.' },
        { texto: '$-2 \\in [3]$ módulo 5.', verdad: true, porque: '$-2 - 3 = -5$.' },
        { texto: '$[a] = [b]$ si y solo si $a \\equiv b \\pmod n$.', verdad: true, porque: 'Así se definen las clases.' },
        { texto: 'La congruencia no es transitiva: de $a \\equiv b$ y $b \\equiv c$ no se sigue $a \\equiv c$.', verdad: false, porque: 'Sí lo es: $a - c = (a - b) + (b - c)$.' },
      ],
    },
    {
      id: 'cl-error', tipo: 'error', enunciado: 'Una prueba de la transitividad con un error. ¿Cuál?',
      pasos: ['$n \\mid a - b$ y $n \\mid b - c$.', 'Entonces $n \\mid (a - b)(b - c)$.', 'Y $(a - b)(b - c) = a - c$.', 'Luego $n \\mid a - c$.'],
      falla: 2,
      explicacion: 'Lo que da $a - c$ es la <b>suma</b>: $(a - b) + (b - c) = a - c$, y $n$ divide a la suma.',
    },
    {
      id: 'cl-elegir', tipo: 'elegir', enunciado: '¿Qué número está en la misma clase que 17 módulo 6?',
      opciones: ['$-1$', '$3$', '$7$', '$12$'],
      correcta: 0,
      porQueNo: [null, '3 está en $[3]$; 17 deja resto 5.', '7 deja resto 1.', '12 deja resto 0.'],
      explicacion: '$17 - (-1) = 18 = 6 \\cdot 3$: los dos están en $[5]$.',
    },
    {
      id: 'cl-dem', tipo: 'demostrar', enunciado: 'Demuestra que dos clases módulo $n$ o son iguales o son disjuntas.',
      solucion: [
        { texto: 'Supón que $x \\in [a] \\cap [b]$: $x \\equiv a$ y $x \\equiv b$.', porque: 'Tienen un elemento común.' },
        { texto: 'Por simetría y transitividad, $a \\equiv b$.', porque: 'Es una relación de equivalencia.' },
        { texto: 'Entonces todo $y \\equiv a$ cumple $y \\equiv b$ y al revés: $[a] = [b]$.', porque: 'Transitividad.' },
      ],
    },
  ],

  '4-3-operar': [
    {
      id: 'op-casos', tipo: 'casos', enunciado: 'Calcula cada resto operando en el reloj: reduce antes de multiplicar o elevar.',
      caso: (rng) => {
        const n = entero(rng, 3, 13);
        if (rng() < 0.5) { const a = entero(rng, 2, 50), k = entero(rng, 20, 2000); return { dato: `resto de $${a}^{${k}}$ entre $${n}$`, respuesta: potMod(a, k, n), p: { t: 'p', a, k, n } }; }
        const a = entero(rng, 1000, 99999), b = entero(rng, 1000, 99999), c = entero(rng, 1, 9999);
        return { dato: `resto de $${a} \\cdot ${b} + ${c}$ entre $${n}$`, respuesta: mod(a * b + c, n), p: { t: 'e', a, b, c, n } };
      },
      fuerzaBruta: (q) => (q.t === 'p' ? potLenta(q.a, q.k, q.n) : Number((BigInt(q.a) * BigInt(q.b) + BigInt(q.c)) % BigInt(q.n))),
      pistas: ['Cambia cada número por su resto antes de operar.', 'Para potencias, busca cuándo se repiten los restos de $a, a^2, a^3, \\ldots$'],
      explicacion: 'Las congruencias se conservan al sumar, multiplicar y elevar: se puede trabajar siempre con restos pequeños.',
    },
    {
      id: 'op-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $a \\equiv b \\pmod n$, entonces $a^k \\equiv b^k \\pmod n$.', verdad: true, porque: 'Multiplicando la congruencia $k$ veces.' },
        { texto: 'Si $a \\equiv b \\pmod n$, entonces $k^a \\equiv k^b \\pmod n$.', verdad: false, porque: '$1 \\equiv 4 \\pmod 3$ pero $2^1 = 2$ y $2^4 = 16 \\equiv 1$. Los exponentes no se reducen módulo $n$.' },
        { texto: 'Si $a \\equiv b \\pmod n$ y $d \\mid n$, entonces $a \\equiv b \\pmod d$.', verdad: true, porque: '$d \\mid n \\mid a - b$.' },
        { texto: 'Si $ac \\equiv bc \\pmod n$, entonces $a \\equiv b \\pmod n$.', verdad: false, porque: '$2 \\cdot 2 \\equiv 2 \\cdot 5 \\pmod 6$ y $2 \\not\\equiv 5$. Cancelar necesita $(c, n) = 1$.' },
      ],
    },
    {
      id: 'op-error', tipo: 'error', enunciado: 'Se busca el resto de $2^{100}$ entre 7. ¿Qué paso falla?',
      pasos: ['Se quiere $2^{100} \\bmod 7$.', '$100 \\equiv 2 \\pmod 7$.', 'Así que $2^{100} \\equiv 2^2 \\pmod 7$.', 'El resto es 4.'],
      falla: 2,
      explicacion: 'Los exponentes no se reducen módulo 7. Como $2^3 = 8 \\equiv 1$, se reducen módulo 3: $2^{100} = 2^{99} \\cdot 2 \\equiv 2$.',
    },
    {
      id: 'op-elegir', tipo: 'elegir', enunciado: '¿Qué resto deja $7^{2026}$ al dividir entre 6?',
      opciones: ['$1$', '$5$', '$0$', '$2$'],
      correcta: 0,
      porQueNo: [null, 'Sería el caso de $(-1)^{\\text{impar}}$; pero $7 \\equiv +1$.', '7 no es múltiplo de 2 ni de 3: ninguna potencia suya lo es de 6.', 'No sale de reducir: $7 \\equiv 1$.'],
      explicacion: '$7 \\equiv 1 \\pmod 6$, así que $7^{2026} \\equiv 1^{2026} = 1$.',
    },
    {
      id: 'op-dem', tipo: 'demostrar', enunciado: 'Demuestra que $7 \\mid 3^{2n+1} + 2^{n+2}$ para todo $n \\ge 0$.',
      pistas: ['$3^{2n+1} = 3 \\cdot 9^n$ y $9 \\equiv 2 \\pmod 7$.'],
      solucion: [
        { texto: '$3^{2n+1} = 3 \\cdot 9^n \\equiv 3 \\cdot 2^n \\pmod 7$.', porque: '$9 \\equiv 2$ y se conserva al elevar.' },
        { texto: '$2^{n+2} = 4 \\cdot 2^n$.', porque: 'Potencias.' },
        { texto: 'La suma es $\\equiv 3 \\cdot 2^n + 4 \\cdot 2^n = 7 \\cdot 2^n \\equiv 0 \\pmod 7$.', porque: 'Se conserva al sumar.' },
      ],
    },
  ],

  '4-5-cancelar': [
    {
      id: 'can-casos', tipo: 'casos', enunciado: '¿Cuántas soluciones $x \\in \\{0, 1, \\ldots, n - 1\\}$ tiene cada congruencia?',
      caso: (rng) => { const n = entero(rng, 4, 40), c = entero(rng, 2, n - 1), a = entero(rng, 0, n - 1); return { dato: `$${c}x \\equiv ${mod(c * a, n)} \\pmod{${n}}$`, respuesta: mcd(c, n), p: { c, b: mod(c * a, n), n } }; },
      fuerzaBruta: ({ c, b, n }) => { let k = 0; for (let x = 0; x < n; x++) if (mod(c * x - b, n) === 0) k++; return k; },
      pistas: ['$cx \\equiv ca \\pmod n$ se cancela a $x \\equiv a \\pmod{n/d}$ con $d = (c, n)$.', '¿Cuántas clases módulo $n$ caben en una clase módulo $n/d$?'],
      explicacion: 'Cancelando, $x \\equiv a \\pmod{n/d}$: eso son $d$ clases distintas módulo $n$.',
    },
    {
      id: 'can-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $ca \\equiv cb \\pmod n$ y $(c, n) = 1$, entonces $a \\equiv b \\pmod n$.', verdad: true, porque: 'Es el corolario de la cancelación.' },
        { texto: 'De $6 \\cdot 2 \\equiv 6 \\cdot 7 \\pmod{10}$ se sigue $2 \\equiv 7 \\pmod{10}$.', verdad: false, porque: '$(6, 10) = 2$: solo se sigue $2 \\equiv 7 \\pmod 5$.' },
        { texto: 'Si $p$ es primo y $p \\nmid c$, se puede cancelar $c$ módulo $p$.', verdad: true, porque: '$(c, p) = 1$.' },
        { texto: '$ca \\equiv cb \\pmod n$ implica $a \\equiv b \\pmod{n/(c, n)}$.', verdad: true, porque: 'Es el teorema de cancelación.' },
      ],
    },
    {
      id: 'can-error', tipo: 'error', enunciado: 'Se resuelve $4x \\equiv 8 \\pmod{12}$. ¿Dónde falla?',
      pasos: ['$4x \\equiv 4 \\cdot 2 \\pmod{12}$.', 'Cancelando el 4: $x \\equiv 2 \\pmod{12}$.', 'Así la única solución entre 0 y 11 es $x = 2$.', 'Comprobación: $4 \\cdot 2 = 8$.'],
      falla: 1,
      explicacion: '$(4, 12) = 4$: al cancelar, el módulo se divide entre 4. $x \\equiv 2 \\pmod 3$: $x = 2, 5, 8, 11$. Por ejemplo, $4 \\cdot 5 = 20 \\equiv 8$.',
    },
    {
      id: 'can-elegir', tipo: 'elegir', enunciado: '¿Qué se deduce correctamente de $15x \\equiv 25 \\pmod{35}$?',
      opciones: ['$3x \\equiv 5 \\pmod 7$', '$3x \\equiv 5 \\pmod{35}$', 'Que no tiene solución', '$x \\equiv 5 \\pmod 7$'],
      correcta: 0,
      porQueNo: [null, 'Al dividir entre 5 hay que dividir también el módulo, porque $(5, 35) = 5$.', 'Sí tiene: $(15, 35) = 5$ divide a 25.', 'Has quitado el 3 sin más: $3x \\equiv 5$ da $x \\equiv 4 \\pmod 7$.'],
      explicacion: 'Se cancela el 5 dividiendo también el módulo: $3x \\equiv 5 \\pmod 7$, y de ahí $x \\equiv 4 \\pmod 7$.',
    },
    {
      id: 'can-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $ca \\equiv cb \\pmod n$ y $(c, n) = 1$, entonces $a \\equiv b \\pmod n$.',
      solucion: [
        { texto: '$n \\mid c(a - b)$.', porque: 'Definición de congruencia.' },
        { texto: 'Como $(c, n) = 1$, $n \\mid a - b$.', porque: 'Si $n \\mid cm$ y $(n, c) = 1$, entonces $n \\mid m$.' },
        { texto: 'Es decir, $a \\equiv b \\pmod n$.', porque: 'Definición.' },
      ],
    },
  ],

  '4-6-polinomios': [
    {
      id: 'pol-casos', tipo: 'casos', enunciado: 'Dos cuentas: el resto de $f(a)$ entre $n$ con $a$ enorme, o cuántas soluciones tiene $f(x) \\equiv 0 \\pmod n$ entre $0$ y $n - 1$.',
      caso: (rng) => {
        const b = entero(rng, -5, 5), c = entero(rng, -9, 9), n = entero(rng, 3, 24);
        const f = `x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
        if (rng() < 0.5) { const a = entero(rng, 10000, 999999); return { dato: `resto de $f(${a})$ entre $${n}$, con $f(x) = ${f}$`, respuesta: mod(mod(a, n) ** 2 + b * mod(a, n) + c, n), p: { t: 'v', a, b, c, n } }; }
        let k = 0; for (let x = 0; x < n; x++) if (mod(x * x + b * x + c, n) === 0) k++;
        return { dato: `soluciones de $${f} \\equiv 0 \\pmod{${n}}$`, respuesta: k, p: { t: 's', b, c, n } };
      },
      fuerzaBruta: (q) => { if (q.t === 'v') { const a = BigInt(q.a); return Number((((a * a + BigInt(q.b) * a + BigInt(q.c)) % BigInt(q.n)) + BigInt(q.n)) % BigInt(q.n)); } let k = 0; for (let x = 0; x < q.n; x++) if (((x * x + q.b * x + q.c) % q.n + q.n) % q.n === 0) k++; return k; },
      pistas: ['Si $a \\equiv r$, entonces $f(a) \\equiv f(r)$: reduce $a$ primero.', 'Para contar soluciones basta probar los $n$ restos.'],
      explicacion: 'Un polinomio con coeficientes enteros respeta las congruencias: solo importa la clase de $x$.',
    },
    {
      id: 'pol-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $a \\equiv b \\pmod n$, entonces $f(a) \\equiv f(b) \\pmod n$ para todo polinomio con coeficientes enteros.', verdad: true, porque: 'Sumas, productos y potencias respetan la congruencia.' },
        { texto: '$x^2 \\equiv 1 \\pmod 8$ tiene exactamente 2 soluciones entre 0 y 7.', verdad: false, porque: 'Tiene 4: 1, 3, 5 y 7.' },
        { texto: 'Si $x_0$ es solución de $f(x) \\equiv 0 \\pmod n$, todo $x \\equiv x_0$ también lo es.', verdad: true, porque: '$f(x) \\equiv f(x_0) \\equiv 0$.' },
        { texto: 'Una congruencia de grado 2 tiene como mucho 2 soluciones módulo cualquier $n$.', verdad: false, porque: 'Módulo 8, $x^2 \\equiv 1$ tiene 4. Con módulo primo sí está el límite de 2.' },
      ],
    },
    {
      id: 'pol-error', tipo: 'error', enunciado: 'Se resuelve $x^2 \\equiv 1 \\pmod 8$. ¿Qué paso falla?',
      pasos: ['$x^2 - 1 \\equiv 0$, es decir, $(x - 1)(x + 1) \\equiv 0 \\pmod 8$.', 'Si un producto es $\\equiv 0$, algún factor es $\\equiv 0$.', 'Así $x \\equiv 1$ o $x \\equiv -1 \\equiv 7$.', 'Las soluciones son 1 y 7.'],
      falla: 1,
      explicacion: 'Eso es el Lema de Euclides y solo vale con módulo primo. Módulo 8, $(3 - 1)(3 + 1) = 8 \\equiv 0$ sin que ningún factor lo sea. Faltan 3 y 5.',
    },
    {
      id: 'pol-elegir', tipo: 'elegir', enunciado: '¿Qué resto deja $1000^2 + 3 \\cdot 1000 + 5$ entre 7?',
      opciones: ['$3$', '$5$', '$6$', '$0$'],
      correcta: 0,
      porQueNo: [null, 'Es el término independiente: has tomado $1000 \\equiv 0$, pero $1000 \\equiv 6$.', 'Es el resto de 1000, no del polinomio.', 'Pruébalo: $1000 \\equiv -1$ da $1 - 3 + 5 = 3$.'],
      explicacion: '$1000 = 7 \\cdot 142 + 6 \\equiv -1$: $f \\equiv 1 - 3 + 5 = 3$.',
    },
    {
      id: 'pol-dem', tipo: 'demostrar', enunciado: 'Demuestra que $n^2 + n + 1$ nunca es múltiplo de 5.',
      solucion: [
        { texto: 'Basta mirar $n$ módulo 5: $f(n) \\equiv f(r)$ con $r \\in \\{0, 1, 2, 3, 4\\}$.', porque: 'El polinomio respeta las congruencias.' },
        { texto: '$f(0) = 1$, $f(1) = 3$, $f(2) = 7 \\equiv 2$, $f(3) = 13 \\equiv 3$, $f(4) = 21 \\equiv 1$.', porque: 'Cinco casos.' },
        { texto: 'Ninguno es 0: $5 \\nmid n^2 + n + 1$.', porque: 'Cubren todos los enteros.' },
      ],
    },
  ],

  '4-4-fermat': [
    {
      id: 'fe-casos', tipo: 'casos', enunciado: 'Calcula cada resto con el Pequeño Teorema de Fermat (los exponentes son enormes a propósito).',
      caso: (rng) => { const p = uno(rng, P), a = entero(rng, 2, 60) * (rng() < 0.85 ? 1 : p), k = entero(rng, 10000, 9999999); return { dato: `resto de $${a}^{${k}}$ entre $${p}$`, respuesta: potMod(a, k, p), p: { a, k, p } }; },
      fuerzaBruta: ({ a, k, p }) => { let r = 1n, x = BigInt(a) % BigInt(p), e = BigInt(k); const m = BigInt(p); while (e > 0n) { if (e % 2n) r = (r * x) % m; x = (x * x) % m; e /= 2n; } return Number(r); },
      pistas: ['Si $p \\nmid a$, $a^{p-1} \\equiv 1$: reduce el exponente módulo $p - 1$.', 'Si $p \\mid a$, el resto es 0.'],
      explicacion: '$a^k \\equiv a^{k \\bmod (p-1)} \\pmod p$ cuando $p \\nmid a$.',
    },
    {
      id: 'fe-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $p$ es primo y $p \\nmid a$, $a^{p-1} \\equiv 1 \\pmod p$.', verdad: true, porque: 'Es el teorema.' },
        { texto: '$3^6 \\equiv 1 \\pmod 6$.', verdad: false, porque: '$729 = 6 \\cdot 121 + 3$: Fermat exige módulo primo (y aquí $(3, 6) \\ne 1$).' },
        { texto: '$2^{10} \\equiv 1 \\pmod{11}$.', verdad: true, porque: '$1024 = 11 \\cdot 93 + 1$.' },
        { texto: 'Si $a^{n-1} \\equiv 1 \\pmod n$, entonces $n$ es primo.', verdad: false, porque: '$2^{340} \\equiv 1 \\pmod{341}$ y $341 = 11 \\cdot 31$.' },
        { texto: '$a^p \\equiv a \\pmod p$ para todo entero $a$.', verdad: true, porque: 'Si $p \\mid a$ los dos lados son 0; si no, se multiplica el teorema por $a$.' },
      ],
    },
    {
      id: 'fe-error', tipo: 'error', enunciado: 'Se busca el resto de $2^9$ entre 9. ¿Qué paso falla?',
      pasos: ['$(2, 9) = 1$.', 'Por el Pequeño Teorema de Fermat, $2^8 \\equiv 1 \\pmod 9$.', 'Así $2^9 = 2^8 \\cdot 2 \\equiv 2$.', 'El resto es 2.'],
      falla: 1,
      explicacion: '9 no es primo: Fermat no se aplica. $2^8 = 256 \\equiv 4 \\pmod 9$ y $2^9 = 512 \\equiv 8$. (Con Euler, $2^{\\varphi(9)} = 2^6 \\equiv 1$.)',
    },
    {
      id: 'fe-elegir', tipo: 'elegir', enunciado: '¿Qué resto deja $5^{122}$ entre 11?',
      opciones: ['$3$', '$5$', '$1$', '$4$'],
      correcta: 0,
      porQueNo: [null, 'Has reducido el exponente módulo 11 ($122 \\equiv 1$): se reduce módulo $p - 1 = 10$.', 'Sería si 10 dividiera a 122.', 'Error al reducir $5^2 = 25$: se restó 21 en vez de 22, y $25 = 2 \\cdot 11 + 3$.'],
      explicacion: '$5^{10} \\equiv 1 \\pmod{11}$ y $122 = 120 + 2$: $5^{122} \\equiv 25 \\equiv 3$.',
    },
    {
      id: 'fe-dem', tipo: 'demostrar', enunciado: 'Demuestra que $42 \\mid n^7 - n$ para todo entero $n$.',
      pistas: ['$42 = 2 \\cdot 3 \\cdot 7$. Para cada primo $p$, ¿divide $p - 1$ a 6?'],
      solucion: [
        { texto: 'Con $p = 7$: $n^7 \\equiv n \\pmod 7$.', porque: 'Corolario de Fermat.' },
        { texto: 'Con $p = 3$: $n^3 \\equiv n$, así $n^7 = (n^3)^2 n \\equiv n^2 \\cdot n = n^3 \\equiv n \\pmod 3$.', porque: 'Fermat aplicado dos veces.' },
        { texto: 'Con $p = 2$: $n^7$ y $n$ tienen la misma paridad.', porque: '$n^2 \\equiv n \\pmod 2$.' },
        { texto: '2, 3 y 7 son primos distintos y dividen a $n^7 - n$: su producto 42 también.', porque: 'Coprimos que dividen a un número.' },
      ],
    },
  ],
};
