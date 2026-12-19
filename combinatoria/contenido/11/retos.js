// Retos del Libro XI (Computabilidad).
import { entero, uno } from '../retos-comun.js';
import { ejecutar, codigoTransicion, decodificar } from '../../nucleo/turing.js';
import { TERMINA_A } from '../10/maquinas.js';

const NUM = { estados: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'], simbolos: ['0', '1', '$'] };
const MOV = { 1: 'I', 2: 'D', 3: 'P' };
const MOVN = { 1: -1, 2: 1, 3: 0 };
const codW = (w) => [...w].map((x) => (x === '0' ? '0' : '00')).join('1');

export default {
  '11-1-church-turing': [
    {
      id: 'ct-casos', tipo: 'casos', enunciado: '¿Cuántas raíces enteras $x$ con $-30 \\le x \\le 30$ tiene cada polinomio? (Es lo que haría un buscador que prueba valores uno a uno, con la búsqueda acotada.)',
      caso: (rng) => {
        let b, c; if (rng() < 0.7) { const r1 = entero(rng, -12, 12), r2 = entero(rng, -12, 12); b = -(r1 + r2); c = r1 * r2; } else { b = entero(rng, -15, 15); c = entero(rng, -20, 20); }
        const d = b * b - 4 * c, r = d < 0 ? -1 : Math.round(Math.sqrt(d)); let k = 0;
        if (d >= 0 && r * r === d) k = [...new Set([(-b + r) / 2, (-b - r) / 2])].filter((x) => Number.isInteger(x) && Math.abs(x) <= 30).length;
        const f = `x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}`; return { dato: `$${f}$`, respuesta: k, p: { b, c } };
      },
      fuerzaBruta: ({ b, c }) => { let k = 0; for (let x = -30; x <= 30; x++) if (x * x + b * x + c === 0) k++; return k; },
      pistas: ['Factoriza o usa la fórmula de la ecuación de segundo grado.', 'Una raíz doble cuenta una vez.'],
      explicacion: 'Con una variable se puede acotar la búsqueda; con varias variables (décimo problema de Hilbert) no hay cota general y el buscador solo sabe decir «sí».',
    },
    {
      id: 'ct-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La tesis de Church-Turing es un teorema demostrado.', verdad: false, porque: 'Relaciona una idea informal (algoritmo) con una formal (máquina de Turing): no se puede demostrar.' },
        { texto: 'Todos los modelos de cómputo razonables propuestos calculan las mismas funciones.', verdad: true, porque: 'Es la evidencia a favor de la tesis.' },
        { texto: 'La tesis dice que una computadora moderna es tan rápida como una máquina de Turing.', verdad: false, porque: 'Habla de qué se puede calcular, no de la velocidad.' },
        { texto: 'Matiyasévich probó en 1970 que no hay algoritmo para el décimo problema de Hilbert.', verdad: true, porque: '70 años después de la pregunta (1900).' },
      ],
    },
    {
      id: 'ct-error', tipo: 'error', enunciado: '«Decidimos» si un polinomio con varias variables tiene raíz entera. ¿Qué paso falla?',
      pasos: ['Se prueban todas las tuplas de enteros en orden de tamaño creciente.', 'Si alguna anula el polinomio, se responde «sí».', 'Se fija una cota grande, por ejemplo $10^6$.', 'Si ninguna tupla hasta la cota es raíz, se responde «no».'],
      falla: 3,
      explicacion: 'Puede haber raíces más allá de cualquier cota fija. Con varias variables no existe una cota calculable (Matiyasévich): el procedimiento solo reconoce.',
    },
    {
      id: 'ct-elegir', tipo: 'elegir', enunciado: '¿Por qué la tesis de Church-Turing no se puede demostrar?',
      opciones: ['Porque «algoritmo» es una noción informal', 'Porque es falsa', 'Porque nadie lo ha intentado', 'Porque las máquinas de Turing son infinitas'],
      correcta: 0,
      porQueNo: [null, 'No se conoce ningún contraejemplo.', 'Se ha discutido mucho; el obstáculo es de principio.', 'Una máquina de Turing es un objeto finito (la cinta es lo ilimitado).'],
      explicacion: 'Solo se puede demostrar entre objetos definidos con precisión.',
    },
    {
      id: 'ct-dem', tipo: 'demostrar', enunciado: 'Explica por qué el lenguaje de los polinomios enteros (en varias variables) con raíz entera es reconocible.',
      solucion: [
        { texto: 'Las tuplas de enteros se pueden enumerar: por suma de valores absolutos creciente hay finitas de cada tamaño.', porque: 'Es un conjunto numerable.' },
        { texto: 'Se evalúa el polinomio en cada tupla, en orden.', porque: 'Evaluar es un cálculo finito.' },
        { texto: 'Si hay raíz, aparece tras finitos pasos y se responde «sí»; si no, la búsqueda no termina.', porque: 'Eso es reconocer.' },
      ],
    },
  ],

  '11-2-codificacion': [
    {
      id: 'cod-casos', tipo: 'casos', enunciado: 'Con la codificación de la conferencia ($\\delta(q_i, X_j) = (q_k, X_l, D_m) \\mapsto 0^i10^j10^k10^l10^m$; $X_1 = 0$, $X_2 = 1$, $X_3 = \\$$; $D_1$ = izquierda, $D_2$ = derecha, $D_3$ = quieto): longitud del código de una regla, o un número leído de un código.',
      caso: (rng) => {
        const i = entero(rng, 1, 6), j = entero(rng, 1, 3), k = entero(rng, 1, 6), l = entero(rng, 1, 3), m = entero(rng, 1, 3);
        const sim = (n) => (NUM.simbolos[n - 1] === '$' ? '\\$' : NUM.simbolos[n - 1]);
        const regla = `$\\delta(q_{${i}}, ${sim(j)}) = (q_{${k}}, ${sim(l)}, \\text{${MOV[m]}})$`;
        const cod = codigoTransicion(NUM, `q${i}`, NUM.simbolos[j - 1], `q${k}`, NUM.simbolos[l - 1], MOVN[m]);
        if (rng() < 0.5) return { dato: `símbolos del código de ${regla}`, respuesta: i + j + k + l + m + 4, p: { t: 'l', cod } };
        const q = uno(rng, ['i', 'k']); return { dato: `en <code>${cod}</code>, ¿cuánto vale $${q}$?`, respuesta: q === 'i' ? i : k, p: { t: q, cod } };
      },
      fuerzaBruta: ({ t, cod }) => (t === 'l' ? cod.length : decodificar(cod)[0][t === 'i' ? 0 : 2]),
      pistas: ['Cuenta: $i + j + k + l + m$ ceros y 4 unos.', 'Para leer, separa por los 1: cada bloque de ceros es un número.'],
      explicacion: 'Los cinco números se escriben en unario con 0 y se separan con un 1; las reglas se separan con 11.',
    },
    {
      id: 'cod-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '«11» no puede aparecer dentro del código de una regla.', verdad: true, porque: 'Cada número es al menos 1, así que entre dos 1 siempre hay algún 0.' },
        { texto: 'Una misma máquina puede tener varios códigos.', verdad: true, porque: 'Basta cambiar el orden de las reglas.' },
        { texto: 'Hay más máquinas de Turing que números naturales.', verdad: false, porque: 'Cada una es una cadena binaria: hay numerables.' },
        { texto: 'Hay lenguajes sobre $\\{0, 1\\}$ que ninguna máquina reconoce.', verdad: true, porque: 'Los lenguajes no son numerables y las máquinas sí.' },
      ],
    },
    {
      id: 'cod-error', tipo: 'error', enunciado: 'Se codifica $\\delta(q_2, 0) = (q_1, 1, D)$. ¿Qué paso falla?',
      pasos: ['$i = 2$, $j = 1$ (el 0 es $X_1$).', '$k = 1$, $l = 2$ (el 1 es $X_2$).', 'D es derecha, $D_1$: $m = 1$.', 'Código: 00 1 0 1 0 1 00 1 0.'],
      falla: 2,
      explicacion: '$D_1$ es izquierda; derecha es $D_2$: $m = 2$ y el código termina en 00.',
    },
    {
      id: 'cod-elegir', tipo: 'elegir', enunciado: '¿Para qué sirve codificar las máquinas como cadenas?',
      opciones: ['Para que una máquina pueda recibir otra máquina como entrada', 'Para que ejecuten más rápido', 'Para ahorrar memoria', 'Para que todas tengan un solo estado'],
      correcta: 0,
      porQueNo: [null, 'La velocidad no cambia.', 'No es el objetivo.', 'No cambia sus estados.'],
      explicacion: 'Es lo que permite la máquina universal y el problema de la parada.',
    },
    {
      id: 'cod-dem', tipo: 'demostrar', enunciado: 'Demuestra que hay tantas máquinas de Turing (con entrada $\\{0, 1\\}$) como números naturales.',
      solucion: [
        { texto: 'Cada máquina tiene un código binario, y es distinto para máquinas distintas.', porque: 'Codificación inyectiva.' },
        { texto: 'Las cadenas binarias se ponen en lista (por longitud y luego en orden): son numerables.', porque: 'Finitas de cada longitud.' },
        { texto: 'Hay infinitas máquinas (por ejemplo, con 1, 2, 3, … estados), así que son infinitas numerables.', porque: 'Subconjunto infinito de un numerable.' },
      ],
    },
  ],

  '11-3-universal': [
    {
      id: 'un-casos', tipo: 'casos', enunciado: 'U guarda la entrada $w$ en su cinta 2 codificada: cada 0 como <code>0</code>, cada 1 como <code>00</code>, separados por <code>1</code>. ¿Cuántas casillas ocupa?',
      caso: (rng) => { const w = Array.from({ length: entero(rng, 1, 12) }, () => uno(rng, ['0', '1'])).join(''); return { dato: `$w = ${w}$`, respuesta: codW(w).length, p: w }; },
      fuerzaBruta: (w) => [...w].filter((x) => x === '0').length + 2 * [...w].filter((x) => x === '1').length + w.length - 1,
      pistas: ['Un 0 por cada 0, dos por cada 1, y $|w| - 1$ separadores.'],
      explicacion: '$\\#0 + 2\\cdot\\#1 + (|w| - 1)$.',
    },
    {
      id: 'un-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $M$ no se detiene con $w$, U tampoco se detiene con $\\langle M, w\\rangle$.', verdad: true, porque: 'U simula paso a paso.' },
        { texto: 'U decide $A_{MT}$.', verdad: false, porque: 'Solo lo reconoce: puede no detenerse.' },
        { texto: 'U usa tres cintas: el código de $M$, la cinta simulada y el estado actual.', verdad: true, porque: 'Es la construcción de la conferencia.' },
        { texto: 'U necesita un estado propio por cada estado de $M$.', verdad: false, porque: 'Guarda el estado de $M$ en una cinta: tiene un número fijo de estados.' },
      ],
    },
    {
      id: 'un-error', tipo: 'error', enunciado: '«$A_{MT}$ es decidible.» ¿Qué paso falla?',
      pasos: ['Con $\\langle M, w\\rangle$, se ejecuta U.', 'Si U acepta, $M$ acepta $w$: se responde «sí».', 'Si U rechaza, se responde «no».', 'Así se responde siempre.'],
      falla: 3,
      explicacion: 'Si $M$ no se detiene con $w$, U tampoco: no responde nunca.',
    },
    {
      id: 'un-elegir', tipo: 'elegir', enunciado: 'Si $M$ no se detiene con $w$, ¿qué hace U con $\\langle M, w\\rangle$?',
      opciones: ['Tampoco se detiene', 'Rechaza', 'Acepta', 'Da un error'],
      correcta: 0,
      porQueNo: [null, 'No puede saber que $M$ no va a parar.', 'Solo acepta si $M$ acepta.', 'Las máquinas no «dan error».'],
      explicacion: 'Simula fielmente, incluido el no detenerse.',
    },
    {
      id: 'un-dem', tipo: 'demostrar', enunciado: 'Explica con la máquina universal por qué $A_{MT}$ es reconocible.',
      solucion: [
        { texto: 'Dada $\\langle M, w\\rangle$, U simula $M$ con $w$ paso a paso.', porque: 'Teorema 1.' },
        { texto: 'Si $M$ acepta $w$, la simulación llega a aceptar en finitos pasos y U acepta.', porque: 'Cada paso de $M$ son finitos pasos de U.' },
        { texto: 'Si no, U no acepta. Así $L(U) = A_{MT}$.', porque: 'Definición de reconocer.' },
      ],
    },
  ],

  '11-4-decidir': [
    {
      id: 'dec-casos', tipo: 'casos', enunciado: 'ACEPTA-EN-$k$ ejecuta la máquina «termina en a» como mucho $k$ pasos. ¿Cuál es el menor $k$ con el que responde «sí» para cada entrada? Escribe 0 si no existe.',
      caso: (rng) => { const w = Array.from({ length: entero(rng, 0, 10) }, () => uno(rng, ['a', 'b'])).join(''); const r = ejecutar(TERMINA_A, w); return { dato: `<b>${w || 'ε'}</b>`, respuesta: r.fin === 'acepta' ? r.reglas.length : 0, p: w }; },
      fuerzaBruta: (w) => (w.endsWith('a') ? w.length + 2 : 0),
      pistas: ['Acepta tras recorrer la cadena, retroceder y avanzar: $|w| + 2$ pasos.', 'Si no termina en a, ningún $k$ sirve.'],
      explicacion: 'ACEPTA-EN-$k$ siempre se detiene: por eso es decidible aunque $A_{MT}$ no lo sea.',
    },
    {
      id: 'dec-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Todo lenguaje decidible es reconocible.', verdad: true, porque: 'Un decisor es un reconocedor que además siempre para.' },
        { texto: 'Todo lenguaje reconocible es decidible.', verdad: false, porque: '$A_{MT}$ es reconocible y no decidible.' },
        { texto: 'Todo lenguaje finito es decidible.', verdad: true, porque: 'Se compara con la lista.' },
        { texto: 'Un reconocedor de $L$ puede quedarse sin parar con cadenas que no están en $L$.', verdad: true, porque: 'Solo debe aceptar las de $L$.' },
        { texto: '«Decidible» y «recursivo» son lo mismo.', verdad: true, porque: 'Son otros nombres.' },
      ],
    },
    {
      id: 'dec-error', tipo: 'error', enunciado: '«Todo lenguaje infinito es indecidible.» ¿Qué paso falla?',
      pasos: ['Un decisor tiene un número finito de estados.', 'Un lenguaje infinito tiene infinitas cadenas.', 'Una máquina finita no puede guardar infinitas cadenas.', 'Por tanto, no puede decidirlo.'],
      falla: 3,
      explicacion: 'No hace falta guardar las cadenas, solo una regla para reconocerlas: «termina en a» es infinito y decidible.',
    },
    {
      id: 'dec-elegir', tipo: 'elegir', enunciado: '¿Qué puede hacer un reconocedor de $L$ con una cadena que no está en $L$?',
      opciones: ['Rechazar o no detenerse nunca', 'Solo rechazar', 'Aceptarla', 'Solo no detenerse'],
      correcta: 0,
      porQueNo: [null, 'Eso sería un decisor.', 'Entonces la cadena estaría en $L(M)$.', 'También puede rechazar.'],
      explicacion: 'Lo único prohibido es aceptarla.',
    },
    {
      id: 'dec-dem', tipo: 'demostrar', enunciado: 'Demuestra que todo lenguaje finito es decidible.',
      solucion: [
        { texto: 'Sea $L = \\{w_1, \\ldots, w_n\\}$.', porque: 'Finito.' },
        { texto: 'La máquina compara la entrada con cada $w_i$; cada comparación es finita.', porque: 'Cadenas finitas.' },
        { texto: 'Acepta si coincide con alguna y rechaza si no: siempre para.', porque: 'Son $n$ comparaciones.' },
      ],
    },
  ],

  '11-5-complemento': [
    {
      id: 'com-casos', tipo: 'casos', enunciado: '$T$ alterna un paso de $M_1$ (reconoce $L$) y uno de $M_2$ (reconoce $\\overline L$), empezando por $M_1$. ¿Cuántos pasos en total han dado las dos al enterarse $T$?',
      caso: (rng) => { const quien = uno(rng, [1, 2]), s = entero(rng, 1, 40); return { dato: `$M_${quien}$ acepta en su paso $${s}$`, respuesta: quien === 1 ? 2 * s - 1 : 2 * s, p: { quien, s } }; },
      fuerzaBruta: ({ quien, s }) => { const c = [0, 0]; let tot = 0; for (;;) { for (const m of [1, 2]) { c[m - 1]++; tot++; if (m === quien && c[m - 1] === s) return tot; } } },
      pistas: ['En la ronda $s$, $M_1$ da su paso $s$ (paso total $2s - 1$) y luego $M_2$ (paso total $2s$).'],
      explicacion: '$2s - 1$ si acepta $M_1$, $2s$ si acepta $M_2$.',
    },
    {
      id: 'com-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $L$ es decidible, $\\overline L$ también.', verdad: true, porque: 'Se intercambian aceptar y rechazar.' },
        { texto: 'Si $L$ es reconocible, $\\overline L$ también.', verdad: false, porque: 'PARADA es reconocible y su complemento no.' },
        { texto: '$L$ es decidible si y solo si $L$ y $\\overline L$ son reconocibles.', verdad: true, porque: 'Teorema 3.' },
        { texto: 'Para el Teorema 3 basta ejecutar $M_1$ hasta que termine y luego $M_2$.', verdad: false, porque: '$M_1$ puede no terminar nunca.' },
      ],
    },
    {
      id: 'com-error', tipo: 'error', enunciado: 'Una «prueba» de que el complemento de un reconocible es reconocible. ¿Qué paso falla?',
      pasos: ['Sea $M$ un reconocedor de $L$.', 'Construye $M\'$ igual, pero con aceptar y rechazar intercambiados.', 'Si $w \\notin L$, $M$ rechaza, así que $M\'$ acepta.', 'Luego $M\'$ reconoce $\\overline L$.'],
      falla: 2,
      explicacion: 'Si $w \\notin L$, $M$ puede no detenerse: entonces $M\'$ tampoco, y no acepta. El truco solo vale con decisores.',
    },
    {
      id: 'com-elegir', tipo: 'elegir', enunciado: '¿Qué falla si $T$ ejecuta primero $M_1$ hasta que termine y luego $M_2$?',
      opciones: ['Si $w \\notin L$, $M_1$ puede no terminar y $M_2$ nunca llega a ejecutarse', 'Nada, es equivalente', 'Tardaría el doble', 'Aceptaría cadenas de más'],
      correcta: 0,
      porQueNo: [null, 'No lo es: el orden importa si una no para.', 'El problema no es la velocidad.', 'No acepta de más; se queda sin responder.'],
      explicacion: 'Alternar garantiza que la que acepta llega a hacerlo.',
    },
    {
      id: 'com-dem', tipo: 'demostrar', enunciado: 'Sea $L$ reconocible pero no decidible. Demuestra que $\\overline L$ no es reconocible.',
      solucion: [
        { texto: 'Supón que $\\overline L$ fuera reconocible.', porque: 'Reducción al absurdo.' },
        { texto: 'Entonces $L$ y $\\overline L$ serían reconocibles, y por el Teorema 3, $L$ sería decidible.', porque: 'Teorema 3.' },
        { texto: 'Contradice la hipótesis.', porque: 'Absurdo.' },
      ],
    },
  ],

  '11-6-parada': [
    {
      id: 'pa-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'PARADA es reconocible.', verdad: true, porque: 'Se simula $M$ con $w$ y se acepta si para.' },
        { texto: 'Restringida a la entrada vacía (¿para $M$ con la cinta en blanco?), PARADA se vuelve decidible.', verdad: false, porque: 'Sigue siendo indecidible: con $M_w$ se reduce la general a ella.' },
        { texto: 'La máquina $D$ hace lo contrario de lo que $H$ predice sobre $\\langle M, \\langle M\\rangle\\rangle$.', verdad: true, porque: 'Así se construye.' },
        { texto: 'El complemento de PARADA es reconocible.', verdad: false, porque: 'Si lo fuera, PARADA sería decidible (Teorema 3).' },
        { texto: 'Turing publicó este resultado en 1936.', verdad: true, porque: 'En «On computable numbers».' },
      ],
    },
    {
      id: 'pa-error', tipo: 'error', enunciado: 'La prueba de la indecidibilidad de PARADA. ¿Qué paso está mal?',
      pasos: ['Supón que $H$ decide PARADA.', '$D$, con entrada $\\langle M\\rangle$, pregunta a $H$ por $\\langle M, \\langle M\\rangle\\rangle$.', 'Si $H$ dice «para», $D$ también para.', 'Con $D$ como entrada de sí misma se llega a contradicción.'],
      falla: 2,
      explicacion: '$D$ hace lo <b>contrario</b>: si $H$ dice «para», $D$ entra en un bucle; si dice «no para», $D$ para. Si copiara a $H$ no habría contradicción.',
    },
    {
      id: 'pa-elegir', tipo: 'elegir', enunciado: '¿Qué diferencia hay entre $R$ (el reconocedor del Teorema 4) y la supuesta $H$?',
      opciones: ['$H$ debería parar siempre; $R$ puede no parar cuando $M$ no para', '$R$ es más rápida', '$H$ reconoce y $R$ decide', 'Ninguna'],
      correcta: 0,
      porQueNo: [null, 'La velocidad no es la cuestión.', 'Es al revés.', 'Esa diferencia es la que hace que $R$ exista y $H$ no.'],
      explicacion: '$R$ existe; $H$ no.',
    },
    {
      id: 'pa-elegir2', tipo: 'elegir', enunciado: '¿Qué le pregunta $D$ a $H$ cuando recibe $\\langle M\\rangle$?',
      opciones: ['Si $M$ para con su propio código como entrada', 'Si $M$ para con la cadena vacía', 'Si $D$ para', 'Si $M$ acepta alguna cadena'],
      correcta: 0,
      porQueNo: [null, 'La entrada es $\\langle M\\rangle$, no la vacía.', 'Pregunta por $M$; luego $M$ será $D$.', 'Eso sería otro problema.'],
      explicacion: 'La diagonal: $M$ sobre $\\langle M\\rangle$.',
    },
    {
      id: 'pa-dem', tipo: 'demostrar', enunciado: 'Demuestra que el complemento de PARADA no es reconocible.',
      solucion: [
        { texto: 'PARADA es reconocible (Teorema 4).', porque: 'Simulación.' },
        { texto: 'Si su complemento también lo fuera, PARADA sería decidible (Teorema 3).', porque: 'Los dos reconocibles.' },
        { texto: 'Pero PARADA no es decidible (Teorema 5): el complemento no es reconocible.', porque: 'Contradicción.' },
      ],
    },
  ],

  '11-7-diagonal': [
    {
      id: 'dg-casos', tipo: 'casos', enunciado: 'En la tabla, la casilla $(i, j)$ dice si la máquina $M_i$ para (1) o no (0) con $\\langle M_j\\rangle$. La fila de $D$ es la diagonal cambiada. ¿En cuántas columnas dice «para» la fila de $D$?',
      caso: (rng) => { const n = entero(rng, 4, 6), T = Array.from({ length: n }, () => Array.from({ length: n }, () => (rng() < 0.5 ? 1 : 0))); const tex = `\\begin{array}{${'c'.repeat(n)}}${T.map((f) => f.join(' & ')).join(' \\\\ ')}\\end{array}`; return { dato: `$${tex}$`, respuesta: T.filter((f, i) => !f[i]).length, p: T }; },
      fuerzaBruta: (T) => T.map((f, i) => 1 - f[i]).reduce((a, b) => a + b, 0),
      pistas: ['$D$ para con $\\langle M_i\\rangle$ exactamente cuando $M_i$ no para con $\\langle M_i\\rangle$: mira los 0 de la diagonal.'],
      explicacion: 'La fila de $D$ difiere de cada fila $i$ en la columna $i$: no puede ser ninguna fila de la tabla.',
    },
    {
      id: 'dg-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La fila de $D$ no coincide con ninguna fila de la tabla.', verdad: true, porque: 'Difiere de la fila $i$ en la casilla $(i, i)$.' },
        { texto: 'Cantor usó la misma idea para ver que los reales no son numerables.', verdad: true, porque: 'Cambiar la diagonal de una lista de decimales.' },
        { texto: '$A_{MT}$ es decidible.', verdad: false, porque: 'Es reconocible pero no decidible.' },
        { texto: 'Hay lenguajes que no son ni reconocibles.', verdad: true, porque: 'Por ejemplo, el complemento de PARADA.' },
      ],
    },
    {
      id: 'dg-error', tipo: 'error', enunciado: '«El conjunto de los lenguajes sobre $\\{0,1\\}$ es numerable.» ¿Qué paso falla?',
      pasos: ['Cada lenguaje es un conjunto de cadenas binarias.', 'Las cadenas binarias son numerables.', 'Un conjunto de elementos numerables es numerable.', 'Así que se pueden listar todos los lenguajes.'],
      falla: 3,
      explicacion: 'Cada lenguaje es numerable, pero el <b>conjunto de todos</b> los lenguajes es el de los subconjuntos de un numerable: no es numerable (diagonal).',
    },
    {
      id: 'dg-elegir', tipo: 'elegir', enunciado: '¿En qué nivel está $A_{MT}$?',
      opciones: ['Reconocible pero no decidible', 'Decidible', 'Ni siquiera reconocible', 'Finito'],
      correcta: 0,
      porQueNo: [null, 'Si lo fuera, PARADA también.', 'U lo reconoce.', 'Es infinito.'],
      explicacion: 'Igual que PARADA.',
    },
    {
      id: 'dg-dem', tipo: 'demostrar', enunciado: 'Demuestra que el conjunto de todos los lenguajes sobre $\\{0, 1\\}$ no se puede poner en una lista $L_1, L_2, \\ldots$',
      solucion: [
        { texto: 'Lista las cadenas: $w_1, w_2, \\ldots$', porque: 'Son numerables.' },
        { texto: 'Define $L_D = \\{w_i : w_i \\notin L_i\\}$.', porque: 'La diagonal cambiada.' },
        { texto: '$L_D \\ne L_i$ para todo $i$: difieren en $w_i$. Ninguna lista los contiene a todos.', porque: 'Diagonalización.' },
      ],
    },
  ],

  '11-8-reducir': [
    {
      id: 'red-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Para probar que $B$ es indecidible, se reduce un problema indecidible conocido a $B$.', verdad: true, porque: 'Si $B$ fuera decidible, el conocido también.' },
        { texto: 'Para probar que $B$ es indecidible, se reduce $B$ a PARADA.', verdad: false, porque: 'Es al revés: eso solo diría que $B$ no es más difícil que PARADA.' },
        { texto: 'Una reducción convierte un decisor de $B$ en un decisor de $A$.', verdad: true, porque: 'Es su utilidad.' },
        { texto: 'HOLA (¿imprime el programa «hola»?) es indecidible.', verdad: true, porque: 'Ejemplo 7.' },
      ],
    },
    {
      id: 'red-error', tipo: 'error', enunciado: '«SUMA (¿el programa calcula bien la suma?) es indecidible porque se reduce a PARADA.» ¿Qué paso falla?',
      pasos: ['Con un decisor de PARADA se podría decidir SUMA (supongamos).', 'Eso es una reducción de SUMA a PARADA.', 'PARADA es indecidible.', 'Así que SUMA es indecidible.'],
      falla: 3,
      explicacion: 'Reducir SUMA a PARADA no dice nada de SUMA. Hay que reducir PARADA a SUMA: con un decisor de SUMA, decidir PARADA.',
    },
    {
      id: 'red-elegir', tipo: 'elegir', enunciado: 'Quieres probar que el problema $B$ es indecidible. ¿Qué tienes que mostrar?',
      opciones: ['Que un decisor de $B$ daría un decisor de PARADA', 'Que un decisor de PARADA daría un decisor de $B$', 'Que $B$ es reconocible', 'Que $B$ es infinito'],
      correcta: 0,
      porQueNo: [null, 'Dirección equivocada.', 'Ser reconocible no impide ser indecidible, ni lo prueba.', 'Hay infinitos decidibles.'],
      explicacion: 'PARADA $\\le$ $B$.',
    },
    {
      id: 'red-elegir2', tipo: 'elegir', enunciado: 'En el Ejemplo 7, ¿por qué $Q$ descarta lo que imprime $P$?',
      opciones: ['Para que «hola» solo salga si $P$ termina', 'Para ahorrar tiempo', 'Porque $P$ no imprime nada', 'Para que $Q$ no termine'],
      correcta: 0,
      porQueNo: [null, 'No es por eficiencia.', '$P$ podría imprimir «hola» y estropear la reducción.', 'Es al revés.'],
      explicacion: 'Así $Q$ imprime «hola» si y solo si $P$ se detiene.',
    },
    {
      id: 'red-dem', tipo: 'demostrar', enunciado: 'Demuestra que es indecidible saber si un programa $P$, con entrada $x$, llega a ejecutar su última línea.',
      solucion: [
        { texto: 'Dado $(P, x)$, construye $P\'$: ejecuta $P$ con $x$ y luego una línea final nueva.', porque: 'Reducción desde PARADA.' },
        { texto: '$P\'$ ejecuta su última línea si y solo si $P$ se detiene con $x$.', porque: 'Construcción (y $P$ no salta a esa línea).' },
        { texto: 'Un decisor de «última línea» decidiría PARADA: imposible.', porque: 'PARADA es indecidible.' },
      ],
    },
  ],

  '11-9-mapeo': [
    {
      id: 'map-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Si $M$ se detiene con $w$, entonces $L(M_w) = \\Sigma^*$.', verdad: true, porque: '$M_w$ ignora su entrada, ejecuta $M$ con $w$ y acepta.' },
        { texto: 'Si $M$ no se detiene con $w$, $L(M_w) = \\emptyset$.', verdad: true, porque: 'Nunca llega a aceptar.' },
        { texto: 'Si $A \\le_m B$ y $B$ es decidible, $A$ es decidible.', verdad: true, porque: 'Se calcula $f(w)$ y se decide en $B$.' },
        { texto: 'Si $A \\le_m B$ y $A$ es decidible, $B$ es decidible.', verdad: false, porque: 'La reducción solo transporta la decidibilidad de $B$ a $A$.' },
        { texto: 'VACÍO$_{MT}$ es indecidible.', verdad: true, porque: 'Ejemplo 8.' },
      ],
    },
    {
      id: 'map-error', tipo: 'error', enunciado: 'Se usa el Ejemplo 8 como reducción por mapeo de PARADA a VACÍO$_{MT}$. ¿Qué paso falla?',
      pasos: ['$f(\\langle M, w\\rangle) = \\langle M_w\\rangle$ es calculable.', 'Si $M$ para con $w$, $L(M_w) = \\Sigma^*$.', 'Así que $\\langle M, w\\rangle \\in$ PARADA $\\iff \\langle M_w\\rangle \\in$ VACÍO$_{MT}$.', 'Es una reducción por mapeo.'],
      falla: 2,
      explicacion: 'Es al revés: para $\\iff$ $L(M_w)$ <b>no</b> es vacío. Es una reducción de PARADA al complemento de VACÍO$_{MT}$.',
    },
    {
      id: 'map-elegir', tipo: 'elegir', enunciado: 'Si $A \\le_m B$ y $A$ no es reconocible, ¿qué sabes de $B$?',
      opciones: ['Que $B$ no es reconocible', 'Que $B$ es decidible', 'Que $B$ es reconocible', 'Nada'],
      correcta: 0,
      porQueNo: [null, 'Entonces $A$ sería decidible.', 'Entonces $A$ también lo sería.', 'Sí se sabe: el contrarrecíproco del Teorema 7.'],
      explicacion: 'Si $B$ fuera reconocible, $A$ también.',
    },
    {
      id: 'map-dem', tipo: 'demostrar', enunciado: 'Demuestra que TODO$_{MT} = \\{\\langle M\\rangle \\mid L(M) = \\Sigma^*\\}$ es indecidible.',
      solucion: [
        { texto: 'Dado $\\langle M, w\\rangle$, construye $M_w$: ignora su entrada, ejecuta $M$ con $w$ y acepta si para.', porque: 'La técnica de $M_w$.' },
        { texto: '$M$ para con $w$ $\\iff$ $L(M_w) = \\Sigma^*$.', porque: 'Si no para, $L(M_w) = \\emptyset$.' },
        { texto: 'Un decisor de TODO$_{MT}$ decidiría PARADA.', porque: 'Reducción.' },
      ],
    },
  ],

  '11-10-rice': [
    {
      id: 'ri-vf', tipo: 'vf', enunciado: '¿Se aplica el teorema de Rice (propiedad no trivial del <b>lenguaje</b> reconocido)? Verdadero si se aplica.',
      afirmaciones: [
        { texto: '«$L(M)$ es finito».', verdad: true, porque: 'Habla del lenguaje y hay máquinas que la cumplen y que no.' },
        { texto: '«$M$ tiene 5 estados».', verdad: false, porque: 'Habla de la máquina, no de su lenguaje (y es decidible).' },
        { texto: '«$L(M)$ es reconocible».', verdad: false, porque: 'Es trivial: todo $L(M)$ lo es.' },
        { texto: '«$L(M)$ contiene la cadena 01».', verdad: true, porque: 'Propiedad del lenguaje, no trivial.' },
        { texto: '«$M$ se detiene en menos de 100 pasos con la vacía».', verdad: false, porque: 'Habla de la máquina y es decidible: se simulan 100 pasos.' },
      ],
    },
    {
      id: 'ri-error', tipo: 'error', enunciado: '«Para decidir PARADA, ejecuto $M$ con $w$ y, si termina, le paso el resultado a $R$.» ¿Qué paso falla?',
      pasos: ['Recibo $\\langle M, w\\rangle$.', 'Ejecuto $M$ con $w$.', 'Si termina, respondo «sí».', 'Si no termina, respondo «no».'],
      falla: 3,
      explicacion: 'Nunca se sabe que «no termina»: el procedimiento se queda esperando. Solo reconoce.',
    },
    {
      id: 'ri-elegir', tipo: 'elegir', enunciado: '¿A cuál de estas preguntas se aplica el teorema de Rice?',
      opciones: ['¿Acepta $M$ alguna cadena?', '¿Tiene $M$ más de 3 estados?', '¿Escribe $M$ alguna vez una X?', '¿Es $L(M)$ un lenguaje?'],
      correcta: 0,
      porQueNo: [null, 'Es sobre la máquina, y decidible.', 'Es sobre el comportamiento, no sobre $L(M)$ (aunque también es indecidible por otras vías).', 'Es trivial: siempre sí.'],
      explicacion: '«$L(M) \\ne \\emptyset$» es no trivial y del lenguaje.',
    },
    {
      id: 'ri-elegir2', tipo: 'elegir', enunciado: '¿Cuántos pasos tiene la receta de la conferencia para demostrar indecidibilidad?',
      opciones: ['$4$', '$3$', '$2$', '$5$'],
      correcta: 0,
      porQueNo: [null, 'Falta uno: suponer, construir, comprobar y concluir.', 'Faltan pasos.', 'Sobra uno.'],
      explicacion: 'Suponer el decisor, construir la máquina, comprobar la equivalencia y concluir.',
    },
    {
      id: 'ri-dem', tipo: 'demostrar', enunciado: 'Demuestra con la técnica de $M_w$ que $\\{\\langle M\\rangle \\mid L(M) \\text{ es finito}\\}$ es indecidible.',
      solucion: [
        { texto: 'Dado $\\langle M, w\\rangle$, construye $M_w$: ignora la entrada, ejecuta $M$ con $w$ y acepta si para.', porque: 'Técnica de $M_w$.' },
        { texto: 'Si $M$ para, $L(M_w) = \\Sigma^*$ (infinito); si no, $L(M_w) = \\emptyset$ (finito).', porque: 'Construcción.' },
        { texto: '$M$ para con $w$ $\\iff$ $L(M_w)$ <b>no</b> es finito. Un decisor de FINITO decidiría PARADA.', porque: 'Se invierte la respuesta.' },
      ],
    },
  ],
};
