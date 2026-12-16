// Retos del Libro II (mcd · Diofánticas · mcm).
import { entero, uno, mcd, mcm, divisores, par } from '../retos-comun.js';

const mcdLento = (a, b) => { for (let d = Math.max(Math.abs(a), Math.abs(b)); d >= 1; d--) if (a % d === 0 && b % d === 0) return d; return 0; };

export default {
  '2-1-mcd': [
    {
      id: 'mcd-casos', tipo: 'casos', enunciado: 'Calcula cada máximo común divisor. Recuerda: el mcd es siempre positivo.',
      caso: (rng) => {
        const g = entero(rng, 1, 15), a = g * entero(rng, 1, 25) * uno(rng, [1, -1]), b = g * entero(rng, 1, 25) * uno(rng, [1, 1, -1]);
        return { dato: `$(${a}, ${b})$`, respuesta: mcd(a, b), p: [a, b] };
      },
      fuerzaBruta: ([a, b]) => mcdLento(a, b),
      pistas: ['$(a, b) = (|a|, |b|)$: el signo no cambia los divisores.'],
      explicacion: 'Los divisores de $a$ y de $-a$ son los mismos, así que el mcd solo depende de los valores absolutos.',
    },
    {
      id: 'mcd-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$(a, b) = (-a, b)$.', verdad: true, porque: '$a$ y $-a$ tienen los mismos divisores.' },
        { texto: 'Si $a$ y $b$ son primos, entonces $(a, b) = 1$.', verdad: false, porque: 'Si son el mismo primo, $(p, p) = p$.' },
        { texto: 'Dos enteros consecutivos son primos relativos.', verdad: true, porque: 'Un divisor común divide a su diferencia, que es 1.' },
        { texto: 'Si $a \\mid b$, entonces $(a, b) = |a|$.', verdad: true, porque: '$|a|$ divide a los dos y ningún divisor de $a$ es mayor.' },
        { texto: 'El mcd de dos números es siempre menor que los dos.', verdad: false, porque: '$(6, 12) = 6$.' },
      ],
    },
    {
      id: 'mcd-error', tipo: 'error', enunciado: '«Si $(a, b) = 1$ y $(a, c) = 1$, entonces $(b, c) = 1$». Es falso ($a = 2$, $b = c = 3$). ¿Dónde falla?',
      pasos: ['$(a, b) = 1$: $a$ y $b$ no tienen divisores comunes mayores que 1.', '$(a, c) = 1$: $a$ y $c$ tampoco.', 'Si $b$ y $c$ tuvieran un divisor común $d > 1$, entonces $d$ dividiría a $a$.', 'Eso es imposible, así que $(b, c) = 1$.'],
      falla: 2,
      explicacion: 'Nada obliga a un divisor común de $b$ y $c$ a dividir a $a$. Con $a = 2$, $b = c = 3$, el 3 divide a $b$ y a $c$ y no a $a$.',
    },
    {
      id: 'mcd-signo', tipo: 'elegir', enunciado: '¿Cuánto vale $(-12, 18)$?',
      opciones: ['$6$', '$-6$', '$36$', '$3$'],
      correcta: 0,
      porQueNo: [null, 'El mcd se define positivo: es el <b>mayor</b> divisor común, y $6 > -6$.', 'Ese es el mínimo común múltiplo.', 'Divide a los dos, pero no es el mayor: 6 también los divide.'],
      explicacion: 'Los divisores comunes de $12$ y $18$ son $\\pm 1, \\pm 2, \\pm 3, \\pm 6$; el mayor es 6.',
    },
    {
      id: 'mcd-dem', tipo: 'demostrar', enunciado: 'Demuestra que $(2n + 1, 3n + 1) = 1$ para todo entero $n$.',
      pistas: ['Busca una combinación de $2n + 1$ y $3n + 1$ que no dependa de $n$.'],
      solucion: [
        { texto: 'Sea $d$ un divisor común de $2n + 1$ y $3n + 1$.', porque: 'Planteamiento.' },
        { texto: '$d$ divide a $3(2n + 1) - 2(3n + 1) = 1$.', porque: 'Un divisor común divide a cualquier combinación lineal.' },
        { texto: 'Así $d = \\pm 1$, y $(2n + 1, 3n + 1) = 1$.', porque: 'Los divisores de 1.' },
      ],
    },
  ],

  '2-2-combinaciones': [
    {
      id: 'comb-cuantos', tipo: 'casos', enunciado: '¿Cuántos enteros $c$ entre $1$ y $N$ se pueden escribir como $ax + by$ con $x$, $y$ enteros?',
      caso: (rng) => { const g = entero(rng, 1, 9), a = g * entero(rng, 1, 12), b = g * entero(rng, 1, 12), N = entero(rng, 40, 300); return { dato: `$a = ${a}$, $b = ${b}$, $N = ${N}$`, respuesta: Math.floor(N / mcd(a, b)), p: { a, b, N } }; },
      fuerzaBruta: ({ a, b, N }) => { let k = 0; for (let c = 1; c <= N; c++) { for (let x = -b; x <= b; x++) if ((c - a * x) % b === 0) { k++; break; } } return k; },
      pistas: ['¿Qué números son combinaciones lineales de $a$ y $b$? Todos múltiplos de un mismo número.'],
      explicacion: 'Las combinaciones $ax + by$ son exactamente los múltiplos de $(a, b)$: entre 1 y $N$ hay $\\lfloor N/(a, b) \\rfloor$.',
    },
    {
      id: 'comb-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $ax + by = 6$ tiene solución entera, entonces $(a, b) = 6$.', verdad: false, porque: 'Solo se sabe que $(a, b) \\mid 6$: con $a = b = 1$, $x = y = 3$.' },
        { texto: 'Si $ax + by = 1$ tiene solución entera, entonces $(a, b) = 1$.', verdad: true, porque: '$(a, b)$ divide a 1.' },
        { texto: 'El conjunto $\\{ax + by\\}$ es exactamente el de los múltiplos de $(a, b)$.', verdad: true, porque: 'Cada combinación es múltiplo del mcd, y el mcd es una combinación (luego sus múltiplos también).' },
        { texto: '$(a, b)$ es el mayor entero que se puede escribir como $ax + by$.', verdad: false, porque: 'No hay un mayor: si $c$ lo es, $2c$ también. Es el <b>menor positivo</b>.' },
      ],
    },
    {
      id: 'comb-error', tipo: 'error', enunciado: '¿Dónde está el error?',
      pasos: ['$4 \\cdot 4 + 6 \\cdot (-1) = 10$.', 'El mcd de dos números se puede escribir como combinación lineal de ellos.', '10 es una combinación lineal de 4 y 6.', 'Por tanto $(4, 6) = 10$.'],
      falla: 3,
      explicacion: 'Que el mcd sea una combinación no hace que toda combinación sea el mcd. El mcd es la <b>menor positiva</b>: $4 \\cdot (-1) + 6 \\cdot 1 = 2$, y $(4, 6) = 2$.',
    },
    {
      id: 'comb-c', tipo: 'elegir', enunciado: 'Si $15x + 21y = c$ tiene solución entera, ¿qué se puede decir de $c$?',
      opciones: ['Que es múltiplo de 3', 'Que es múltiplo de 105', 'Nada: cualquier $c$ vale', 'Que $c = 3$'],
      correcta: 0,
      porQueNo: [null, 'Eso es el mcm: $15 \\cdot 1 + 21 \\cdot (-1) = -6$ no es múltiplo de 105.', '$c = 1$ no vale: $3$ divide a $15x + 21y$ siempre.', 'No solo 3: también vale 6, porque $15 \\cdot (-1) + 21 \\cdot 1 = 6$.'],
      explicacion: '$(15, 21) = 3$ divide a toda combinación, y todo múltiplo de 3 es una combinación.',
    },
    {
      id: 'comb-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $a \\mid c$, $b \\mid c$ y $(a, b) = 1$, entonces $ab \\mid c$.',
      pistas: ['Escribe $1 = ax + by$ y multiplica por $c$.'],
      solucion: [
        { texto: 'Como $(a, b) = 1$, existen $x$, $y$ con $ax + by = 1$, y multiplicando, $c = acx + bcy$.', porque: 'El mcd es combinación lineal.' },
        { texto: '$b \\mid c$ da $ab \\mid ac$; $a \\mid c$ da $ab \\mid bc$.', porque: 'Multiplicar una divisibilidad.' },
        { texto: 'Así $ab$ divide a $acx + bcy = c$.', porque: 'Divide a cada sumando.' },
      ],
    },
  ],

  '2-3-divisores-comunes': [
    {
      id: 'dc-cuantos', tipo: 'casos', enunciado: '¿Cuántos divisores comunes positivos tienen $a$ y $b$?',
      caso: (rng) => { const g = entero(rng, 1, 60), a = g * entero(rng, 1, 15), b = g * entero(rng, 1, 15); return { dato: `$a = ${a}$, $b = ${b}$`, respuesta: divisores(mcd(a, b)).length, p: [a, b] }; },
      fuerzaBruta: ([a, b]) => { let k = 0; for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) k++; return k; },
      pistas: ['Los divisores comunes de $a$ y $b$ son exactamente los divisores de un solo número.'],
      explicacion: 'Son los divisores de $(a, b)$: basta contar los de ese número.',
    },
    {
      id: 'dc-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Todo divisor común de $a$ y $b$ divide a $(a, b)$.', verdad: true, porque: 'Es el teorema de la parada: divide a la combinación que da el mcd.' },
        { texto: 'Si $d = (a, b)$, entonces $(a/d, b/d) = 1$.', verdad: true, porque: 'Un divisor común $e > 1$ de los cocientes haría de $de$ un divisor común mayor que $d$.' },
        { texto: 'Si $a \\mid bc$ y $a \\nmid b$, entonces $a \\mid c$.', verdad: false, porque: '$4 \\mid 2 \\cdot 2$, $4 \\nmid 2$ y $4 \\nmid 2$. Hace falta $(a, b) = 1$.' },
        { texto: 'Si $a \\mid bc$ y $(a, b) = 1$, entonces $a \\mid c$.', verdad: true, porque: '$c = c(ax + by) = acx + bcy$ y $a$ divide a los dos sumandos.' },
        { texto: 'Si $(a, b) = 12$, entonces $a$ y $b$ tienen 12 divisores comunes positivos.', verdad: false, porque: 'Tienen los divisores de 12, que son 6.' },
      ],
    },
    {
      id: 'dc-error', tipo: 'error', enunciado: '«Si $a \\mid c$ y $b \\mid c$, entonces $ab \\mid c$». Falso ($a = b = c = 2$). ¿Qué paso falla?',
      pasos: ['$a \\mid c$: $c = ak$.', '$b \\mid c$: $b \\mid ak$.', 'Como $b \\mid ak$, $b \\mid k$; escribamos $k = bm$.', 'Entonces $c = abm$ y $ab \\mid c$.'],
      falla: 2,
      explicacion: 'De $b \\mid ak$ se deduce $b \\mid k$ solo si $(a, b) = 1$. Con $a = b = 2$, $c = 2$: $k = 1$ y $2 \\nmid 1$.',
    },
    {
      id: 'dc-elegir', tipo: 'elegir', enunciado: 'Si $(a, b) = 12$, ¿cuántos divisores comunes positivos tienen $a$ y $b$?',
      opciones: ['$6$', '$12$', '$2$', 'Infinitos'],
      correcta: 0,
      porQueNo: [null, 'Confunde el mcd con la cantidad de divisores comunes.', 'Solo serían los primos de 12; faltan 1, 4, 6 y 12.', 'Un divisor común no supera a $|a|$ (si $a \\ne 0$): hay finitos.'],
      explicacion: 'Son los divisores de 12: 1, 2, 3, 4, 6, 12.',
    },
    {
      id: 'dc-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $(a, b) = d$, entonces $(a/d, b/d) = 1$.',
      solucion: [
        { texto: 'Escribe $d = ax + by$ y divide entre $d$: $1 = (a/d)x + (b/d)y$.', porque: 'El mcd es combinación lineal; $a/d$ y $b/d$ son enteros.' },
        { texto: 'Un divisor común de $a/d$ y $b/d$ divide a esa combinación, que vale 1.', porque: 'Divide a cualquier combinación.' },
        { texto: 'Así $(a/d, b/d) = 1$.', porque: 'Solo $\\pm 1$ divide a 1.' },
      ],
    },
  ],

  '2-4-euclides': [
    {
      id: 'eu-casos', tipo: 'casos', enunciado: 'Con el algoritmo de Euclides: escribe el mcd o el número de divisiones que hace el algoritmo hasta llegar a resto 0.',
      caso: (rng) => {
        const a = entero(rng, 200, 9999), b = entero(rng, 30, a - 1);
        if (rng() < 0.5) return { dato: `$(${a}, ${b})$`, respuesta: mcd(a, b), p: { a, b, t: 'mcd' } };
        let x = a, y = b, k = 0; while (y) { [x, y] = [y, x % y]; k++; }
        return { dato: `divisiones de Euclides con $${a}$ y $${b}$`, respuesta: k, p: { a, b, t: 'pasos' } };
      },
      fuerzaBruta: ({ a, b, t }) => { if (t === 'mcd') return mcdLento(a, b); let x = a, y = b, k = 0; while (y) { const r = x - y * Math.floor(x / y); x = y; y = r; k++; } return k; },
      pistas: ['$(a, b) = (b, r)$ con $a = bq + r$; repite hasta que el resto sea 0.', 'Las divisiones se cuentan incluida la última, la que da resto 0.'],
      explicacion: 'El último resto distinto de cero es el mcd.',
    },
    {
      id: 'eu-error', tipo: 'error', enunciado: 'Alguien calcula $(1071, 462)$. ¿Qué paso falla?',
      pasos: ['$1071 = 462 \\cdot 2 + 147$.', 'Así que $(1071, 462) = (462, 2)$.', '$462 = 2 \\cdot 231 + 0$.', 'Luego $(1071, 462) = 2$.'],
      falla: 1,
      explicacion: 'Se sigue con el <b>resto</b>, no con el cociente: $(1071, 462) = (462, 147) = (147, 21) = 21$. Y 2 ni siquiera divide a 1071.',
    },
    {
      id: 'eu-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $a = bq + r$, entonces $(a, b) = (b, r)$.', verdad: true, porque: 'Los divisores comunes de $a$ y $b$ son los de $b$ y $r = a - bq$.' },
        { texto: '$(a, b) = (a - b, b)$.', verdad: true, porque: 'Es el caso $q = 1$.' },
        { texto: 'El mcd es el último resto del algoritmo.', verdad: false, porque: 'El último resto es 0: el mcd es el último resto <b>distinto de cero</b>.' },
        { texto: 'El algoritmo termina siempre porque los restos son naturales estrictamente decrecientes.', verdad: true, porque: 'Buen orden: no hay sucesiones infinitas decrecientes de naturales.' },
      ],
    },
    {
      id: 'eu-termina', tipo: 'elegir', enunciado: '¿Por qué el algoritmo de Euclides termina siempre?',
      opciones: ['Porque los restos forman una sucesión estrictamente decreciente de naturales', 'Porque el mcd divide a los dos números', 'Porque los cocientes van decreciendo', 'Porque $b < a$'],
      correcta: 0,
      porQueNo: [null, 'Es cierto, pero explica por qué el resultado es correcto, no por qué el algoritmo termina.', 'Los cocientes pueden subir y bajar: con $(13, 8)$ son todos 1 y luego 2.', 'Eso solo dice algo del primer paso.'],
      explicacion: '$b > r_1 > r_2 > \\cdots \\ge 0$: tras como mucho $b$ pasos se llega a 0.',
    },
    {
      id: 'eu-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $a = bq + r$, entonces $(a, b) = (b, r)$.',
      solucion: [
        { texto: 'Si $d \\mid a$ y $d \\mid b$, entonces $d \\mid a - bq = r$.', porque: 'Combinación lineal.' },
        { texto: 'Si $d \\mid b$ y $d \\mid r$, entonces $d \\mid bq + r = a$.', porque: 'Combinación lineal.' },
        { texto: 'Así los pares $(a, b)$ y $(b, r)$ tienen los mismos divisores comunes, y el mismo mayor.', porque: 'Mismo conjunto, mismo máximo.' },
      ],
    },
  ],

  '2-5-al-reves': [
    {
      id: 'ar-casos', tipo: 'casos', enunciado: 'Para cada par, escribe el único $x$ con $0 \\le x < b/d$ tal que $ax + by = d$ para algún entero $y$, donde $d = (a, b)$.',
      caso: (rng) => {
        let a, b; do { a = entero(rng, 10, 400); b = entero(rng, 10, 400); } while (a === b || b / mcd(a, b) < 3);
        const d = mcd(a, b), m = b / d; let x = 0; while ((a * x - d) % b !== 0) x++;
        return { dato: `$a = ${a}$, $b = ${b}$`, respuesta: x % m, p: { a, b } };
      },
      fuerzaBruta: ({ a, b }) => { const d = mcd(a, b); for (let x = 0; x < b / d; x++) if ((a * x - d) % b === 0) return x; return NaN; },
      pistas: ['Saca una solución con Euclides al revés y suma o resta $b/d$ hasta caer en $[0, b/d)$.'],
      explicacion: 'Todas las $x$ que sirven difieren en múltiplos de $b/d$; en $[0, b/d)$ hay exactamente una.',
    },
    {
      id: 'ar-error', tipo: 'error', enunciado: 'Euclides al revés con $(30, 21) = 3$. ¿Dónde está el error?',
      pasos: ['$30 = 21 \\cdot 1 + 9$ y $21 = 9 \\cdot 2 + 3$.', 'Despejando, $3 = 21 - 2 \\cdot 9$.', 'Como $9 = 30 - 21$: $3 = 21 - 2(30 - 21) = 21 - 2 \\cdot 30 - 2 \\cdot 21$.', 'Así $3 = -21 - 2 \\cdot 30$.'],
      falla: 2,
      explicacion: '$-2 \\cdot (-21) = +2 \\cdot 21$: queda $3 = 3 \\cdot 21 - 2 \\cdot 30$. Comprueba siempre al final: $-21 - 60 = -81 \\ne 3$.',
    },
    {
      id: 'ar-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Los $x$, $y$ con $ax + by = (a, b)$ son únicos.', verdad: false, porque: 'Si $(x, y)$ sirve, $(x + b/d, y - a/d)$ también.' },
        { texto: 'Siempre se puede elegir $x \\ge 0$.', verdad: true, porque: 'Sumando $b/d$ las veces necesarias.' },
        { texto: 'Se empieza despejando el último resto no nulo y se sustituyen los restos de abajo hacia arriba.', verdad: true, porque: 'Es el procedimiento: cada sustitución sube una ecuación.' },
        { texto: 'Si $ax + by = 1$, entonces $x$ cumple $ax \\equiv 1 \\pmod b$.', verdad: true, porque: '$ax - 1 = -by$ es múltiplo de $b$.' },
        { texto: 'Hay que despejar el resto 0 de la última ecuación.', verdad: false, porque: 'La última ecuación (resto 0) no aporta nada: se empieza por la penúltima.' },
      ],
    },
    {
      id: 'ar-empezar', tipo: 'elegir', enunciado: 'En Euclides al revés, ¿por qué ecuación se empieza?',
      opciones: ['Por la penúltima, despejando el último resto no nulo', 'Por la primera, despejando el primer resto', 'Por la última, la del resto 0', 'Por cualquiera'],
      correcta: 0,
      porQueNo: [null, 'Despejar el primer resto no da el mcd; hay que acabar con él a la izquierda.', 'Esa ecuación no contiene el mcd como resto.', 'Hay que encadenar las sustituciones en orden para que solo queden $a$ y $b$.'],
      explicacion: 'El último resto no nulo es el mcd: se despeja y se van sustituyendo los restos anteriores.',
    },
    {
      id: 'ar-dem', tipo: 'demostrar', enunciado: 'Halla enteros $x$, $y$ con $1071x + 462y = 21$, explicando cada paso.',
      solucion: [
        { texto: '$1071 = 462 \\cdot 2 + 147$, $462 = 147 \\cdot 3 + 21$, $147 = 21 \\cdot 7$: el mcd es 21.', porque: 'Algoritmo de Euclides.' },
        { texto: '$21 = 462 - 3 \\cdot 147$.', porque: 'Se despeja el último resto no nulo.' },
        { texto: '$147 = 1071 - 2 \\cdot 462$, así $21 = 462 - 3(1071 - 2 \\cdot 462) = 7 \\cdot 462 - 3 \\cdot 1071$.', porque: 'Se sustituye el resto anterior.' },
        { texto: '$x = -3$, $y = 7$. Comprobación: $-3213 + 3234 = 21$.', porque: 'Comprobar evita errores de signo.' },
      ],
    },
  ],

  '2-6-diofanticas': [
    {
      id: 'dio-casos', tipo: 'casos', enunciado: '¿Cuántas soluciones con $x \\ge 0$, $y \\ge 0$ enteros tiene cada ecuación? (Puede ser 0.)',
      caso: (rng) => { const a = entero(rng, 2, 15), b = entero(rng, 2, 15), c = entero(rng, 0, 220); let k = 0; for (let x = 0; a * x <= c; x++) if ((c - a * x) % b === 0) k++; return { dato: `$${a}x + ${b}y = ${c}$`, respuesta: k, p: { a, b, c } }; },
      fuerzaBruta: ({ a, b, c }) => { let k = 0; for (let x = 0; x <= c; x++) for (let y = 0; y <= c; y++) if (a * x + b * y === c) k++; return k; },
      pistas: ['Si $(a, b) \\nmid c$, no hay ninguna.', 'Si hay una, las demás se obtienen sumando $b/d$ a $x$ y restando $a/d$ a $y$: cuenta cuántas veces cabe sin que $y$ sea negativa.'],
      explicacion: 'Las soluciones forman una progresión: $x = x_0 + (b/d)t$, $y = y_0 - (a/d)t$. Se cuentan las $t$ que dejan ambas no negativas.',
    },
    {
      id: 'dio-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$6x + 10y = 7$ no tiene soluciones enteras.', verdad: true, porque: '$(6, 10) = 2 \\nmid 7$.' },
        { texto: 'Si $(x_0, y_0)$ es solución de $ax + by = c$, todas son $(x_0 + bt, y_0 - at)$.', verdad: false, porque: 'Faltan soluciones si $d = (a, b) > 1$: son $(x_0 + \\frac{b}{d}t, y_0 - \\frac{a}{d}t)$.' },
        { texto: 'Si $(a, b) = 1$, $ax + by = c$ tiene solución para todo $c$.', verdad: true, porque: '$1 = ax + by$; multiplicando por $c$.' },
        { texto: 'Una ecuación diofántica lineal con solución (y $a$, $b$ no nulos) tiene infinitas.', verdad: true, porque: 'Una para cada $t \\in \\mathbb{Z}$.' },
      ],
    },
    {
      id: 'dio-error', tipo: 'error', enunciado: 'Se resuelve $6x + 10y = 8$. ¿Qué paso falla?',
      pasos: ['$(6, 10) = 2$ divide a 8: hay soluciones.', 'Una solución es $x_0 = 3$, $y_0 = -1$: $18 - 10 = 8$.', 'Todas son $x = 3 + 10t$, $y = -1 - 6t$.', 'Así que la única con $0 \\le x \\le 10$ es $x = 3$.'],
      falla: 2,
      explicacion: 'Hay que dividir entre $d = 2$: $x = 3 + 5t$, $y = -1 - 3t$. También sirve $x = 8$, $y = -4$, que la fórmula equivocada se salta.',
    },
    {
      id: 'dio-elegir', tipo: 'elegir', enunciado: '¿Cuál de estas ecuaciones <b>no</b> tiene soluciones enteras?',
      opciones: ['$14x + 21y = 50$', '$12x + 18y = 30$', '$15x + 7y = 1$', '$9x + 6y = 3$'],
      correcta: 0,
      porQueNo: [null, '$(12, 18) = 6$ divide a 30: sí tiene (por ejemplo, $x = 1$, $y = 1$).', '$(15, 7) = 1$: tiene para cualquier $c$.', '$(9, 6) = 3 \\mid 3$: $x = 1$, $y = -1$.'],
      explicacion: '$(14, 21) = 7$ y $7 \\nmid 50$.',
    },
    {
      id: 'dio-dem', tipo: 'demostrar', enunciado: 'Si $(x_0, y_0)$ es una solución de $ax + by = c$ y $d = (a, b)$, demuestra que todas las soluciones son $x = x_0 + \\frac{b}{d}t$, $y = y_0 - \\frac{a}{d}t$.',
      pistas: ['Resta dos soluciones y divide entre $d$; usa que $(a/d, b/d) = 1$.'],
      solucion: [
        { texto: 'Esas parejas son solución: $a(x_0 + \\frac{b}{d}t) + b(y_0 - \\frac{a}{d}t) = c$.', porque: 'Los términos en $t$ se cancelan.' },
        { texto: 'Si $(x, y)$ es otra solución, $a(x - x_0) = b(y_0 - y)$, y dividiendo entre $d$, $\\frac{a}{d}(x - x_0) = \\frac{b}{d}(y_0 - y)$.', porque: 'Restando las dos ecuaciones.' },
        { texto: 'Como $(\\frac{a}{d}, \\frac{b}{d}) = 1$, $\\frac{b}{d} \\mid x - x_0$: $x = x_0 + \\frac{b}{d}t$.', porque: 'Si $m \\mid nk$ y $(m, n) = 1$, entonces $m \\mid k$.' },
        { texto: 'Sustituyendo, $y = y_0 - \\frac{a}{d}t$.', porque: 'Despejando.' },
      ],
    },
  ],

  '2-7-mcm': [
    {
      id: 'mcm-casos', tipo: 'casos', enunciado: 'Calcula cada mínimo común múltiplo.',
      caso: (rng) => {
        const a = entero(rng, 2, 60), b = entero(rng, 2, 60);
        if (rng() < 0.6) return { dato: `$[${a}, ${b}]$`, respuesta: mcm(a, b), p: [a, b] };
        const c = entero(rng, 2, 30); return { dato: `$[${a}, ${b}, ${c}]$`, respuesta: mcm(mcm(a, b), c), p: [a, b, c] };
      },
      fuerzaBruta: (xs) => { let m = 1; while (!xs.every((x) => m % x === 0)) m++; return m; },
      pistas: ['$[a, b] = \\frac{|ab|}{(a, b)}$, y $[a, b, c] = [[a, b], c]$.'],
      explicacion: 'Con tres números, la fórmula del producto entre el mcd ya no vale: se encadena de dos en dos.',
    },
    {
      id: 'mcm-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$(a, b) \\cdot [a, b] = |ab|$.', verdad: true, porque: 'Es la relación de la parada.' },
        { texto: '$[a, b, c] = \\frac{|abc|}{(a, b, c)}$.', verdad: false, porque: 'Con $a = b = c = 2$: $[2, 2, 2] = 2$, pero $8/2 = 4$.' },
        { texto: 'Todo múltiplo común de $a$ y $b$ es múltiplo de $[a, b]$.', verdad: true, porque: 'Al dividir entre $[a, b]$, el resto es múltiplo común y menor que él: tiene que ser 0.' },
        { texto: 'Si $(a, b) = 1$, entonces $[a, b] = |ab|$.', verdad: true, porque: 'Por la relación con el mcd.' },
        { texto: '$[a, b]$ divide a $(a, b)$.', verdad: false, porque: 'Es al revés: $(a, b) \\mid [a, b]$.' },
      ],
    },
    {
      id: 'mcm-error', tipo: 'error', enunciado: 'Se calcula $[12, 18, 30]$. ¿Dónde está el error?',
      pasos: ['$(12, 18, 30) = 6$.', 'Para dos números, $[a, b] = \\frac{ab}{(a, b)}$.', 'Así $[12, 18, 30] = \\frac{12 \\cdot 18 \\cdot 30}{6} = 1080$.', 'Comprobación: 1080 es múltiplo de 12, 18 y 30.'],
      falla: 2,
      explicacion: 'La fórmula es solo para dos números. $[12, 18] = 36$ y $[36, 30] = 180$. 1080 es <b>un</b> múltiplo común, pero no el menor (la comprobación del paso 4 no lo detecta).',
    },
    {
      id: 'mcm-engranajes', tipo: 'elegir', enunciado: 'Dos engranajes de 12 y 18 dientes encajan, con una marca en un diente de cada uno, juntas. ¿Cuántas vueltas da el pequeño hasta que las marcas vuelven a coincidir?',
      opciones: ['$3$', '$36$', '$2$', '$6$'],
      correcta: 0,
      porQueNo: [null, 'Eso son dientes, no vueltas: 36 dientes son 3 vueltas del de 12.', 'Son las vueltas del grande: $36/18 = 2$.', 'Es el mcd, no tiene que ver con cuándo coinciden.'],
      explicacion: 'Coinciden cuando han pasado un múltiplo común de dientes: el primero es $[12, 18] = 36$, es decir, $36/12 = 3$ vueltas del pequeño.',
    },
    {
      id: 'mcm-dem', tipo: 'demostrar', enunciado: 'Demuestra que todo múltiplo común de $a$ y $b$ es múltiplo de $[a, b]$.',
      solucion: [
        { texto: 'Sea $m$ un múltiplo común y $L = [a, b]$. Divide: $m = Lq + r$, $0 \\le r < L$.', porque: 'Algoritmo de la división.' },
        { texto: '$r = m - Lq$ es múltiplo de $a$ y de $b$, porque $m$ y $L$ lo son.', porque: 'Diferencia de múltiplos.' },
        { texto: 'Si $r > 0$, sería un múltiplo común positivo menor que $L$: imposible. Así $r = 0$ y $L \\mid m$.', porque: '$L$ es el menor múltiplo común positivo.' },
      ],
    },
  ],
};
