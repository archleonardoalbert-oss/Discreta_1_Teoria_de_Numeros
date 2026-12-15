// Retos de nivel 3: varias fases, marcas que recuerdan valores, bucles de ida y vuelta.
import { todas, numeros, parejas, unario } from './casos.js';

const m = (txt) => txt.trim().split('\n').map((l) => l.trim()).join('\n');

export default [
  {
    id: 'palindromo', nivel: 3, tipo: 'reconocer', titulo: 'Palíndromos', alfabeto: 'ab',
    enunciado: 'Acepta las cadenas sobre {a, b} que se leen igual al derecho y al revés.',
    ejemplos: [['abba', true], ['aba', true], ['ab', false], ['', true]],
    casos: () => todas('ab', 10), esperado: (w) => w === [...w].reverse().join(''),
    pistas: ['Compara el primer símbolo con el último, y luego el segundo con el penúltimo…', 'Borra el primero recordándolo con el estado, corre al final, compara y borra el último. Repite con lo que queda.'],
    idea: 'Borra el primer símbolo y recuérdalo (estado «a» o «b»); corre al último y comprueba que es igual, bórralo y vuelve. Si en algún momento no queda nada o solo uno, acepta.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, a -> pa, _, D
      q0, b -> pb, _, D
      q0, _ -> si, _, P
      pa, a -> pa, a, D
      pa, b -> pa, b, D
      pa, _ -> ca, _, I
      ca, a -> vu, _, I
      ca, _ -> si, _, P
      pb, a -> pb, a, D
      pb, b -> pb, b, D
      pb, _ -> cb, _, I
      cb, b -> vu, _, I
      cb, _ -> si, _, P
      vu, a -> vu, a, I
      vu, b -> vu, b, I
      vu, _ -> q0, _, D`),
  },
  {
    id: 'anbncn', nivel: 3, tipo: 'reconocer', titulo: 'aⁿbⁿcⁿ', alfabeto: 'abc',
    enunciado: 'Acepta las cadenas de la forma n letras a, luego n b y luego n c (n ≥ 0). Ningún autómata finito ni de pila puede; una máquina de Turing sí.',
    ejemplos: [['aabbcc', true], ['abcabc', false], ['', true]],
    casos: () => [...todas('abc', 6), 'aaabbbccc', 'aaabbbcc', 'aaabbccc', 'aabbbccc', 'aaabbbcccc'], esperado: (w) => { const n = w.length / 3; return Number.isInteger(n) && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n); },
    pistas: ['Es como 0ⁿ1ⁿ, pero tachando tres a la vez.', 'Tacha una a (X), la primera b (Y) y la primera c (Z); vuelve y repite. Comprueba también el orden.'],
    idea: 'Tacha una a con X, corre a la primera b y táchala con Y, corre a la primera c y táchala con Z, y vuelve hasta la X. Cuando no quedan a, recorre el resto: solo puede haber Y y Z.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, a -> q1, X, D
      q0, Y -> q5, Y, D
      q0, _ -> si, _, P
      q1, a -> q1, a, D
      q1, Y -> q1, Y, D
      q1, b -> q2, Y, D
      q2, b -> q2, b, D
      q2, Z -> q2, Z, D
      q2, c -> q3, Z, I
      q3, a -> q3, a, I
      q3, b -> q3, b, I
      q3, Y -> q3, Y, I
      q3, Z -> q3, Z, I
      q3, X -> q0, X, D
      q5, Y -> q5, Y, D
      q5, Z -> q5, Z, D
      q5, _ -> si, _, P`),
  },
  {
    id: 'bin-menor', nivel: 3, tipo: 'reconocer', titulo: 'Comparar en binario', alfabeto: '01<', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es <code>x&lt;y</code> con x e y en binario sin ceros a la izquierda. Acepta si de verdad x &lt; y.',
    ejemplos: [['101<110', true], ['11<10', false], ['10<10', false]],
    casos: () => parejas(13, (x, y) => `${x.toString(2)}<${y.toString(2)}`), esperado: (w) => { const [x, y] = w.split('<'); return parseInt(x, 2) < parseInt(y, 2); },
    pistas: ['Sin ceros a la izquierda, el número con más cifras es el mayor.', 'Primero compara largos tachando una cifra de cada lado (pero sin olvidar su valor: 0 → A, 1 → B). Si los largos son iguales, compara cifra a cifra desde la izquierda.'],
    idea: 'Fase 1: marca la primera cifra sin marcar de x y luego la de y (0 → A, 1 → B). Si x se queda sin cifras antes, x < y; si es y, no. Fase 2 (largos iguales): recorre por parejas desde la izquierda marcando con C; la primera pareja distinta decide.',
    referencia: m(`
      inicial: L0
      finales: si
      L0, A -> L0, A, D
      L0, B -> L0, B, D
      L0, 0 -> L1, A, D
      L0, 1 -> L1, B, D
      L0, < -> Lx, <, D
      L1, 0 -> L1, 0, D
      L1, 1 -> L1, 1, D
      L1, A -> L1, A, D
      L1, B -> L1, B, D
      L1, < -> L2, <, D
      L2, A -> L2, A, D
      L2, B -> L2, B, D
      L2, 0 -> L3, A, I
      L2, 1 -> L3, B, I
      L3, 0 -> L3, 0, I
      L3, 1 -> L3, 1, I
      L3, A -> L3, A, I
      L3, B -> L3, B, I
      L3, < -> L3, <, I
      L3, _ -> L0, _, D
      Lx, A -> Lx, A, D
      Lx, B -> Lx, B, D
      Lx, 0 -> si, 0, P
      Lx, 1 -> si, 1, P
      Lx, _ -> Rv, _, I
      Rv, A -> Rv, A, I
      Rv, B -> Rv, B, I
      Rv, < -> Rv, <, I
      Rv, _ -> C0, _, D
      C0, C -> C0, C, D
      C0, A -> C1a, C, D
      C0, B -> C1b, C, D
      C1a, A -> C1a, A, D
      C1a, B -> C1a, B, D
      C1a, < -> C2a, <, D
      C2a, C -> C2a, C, D
      C2a, A -> C3, C, I
      C2a, B -> si, B, P
      C1b, A -> C1b, A, D
      C1b, B -> C1b, B, D
      C1b, < -> C2b, <, D
      C2b, C -> C2b, C, D
      C2b, B -> C3, C, I
      C3, A -> C3, A, I
      C3, B -> C3, B, I
      C3, C -> C3, C, I
      C3, < -> C3, <, I
      C3, _ -> C0, _, D`),
  },
  {
    id: 'sumar-bin', nivel: 3, tipo: 'calcular', titulo: 'Sumar en binario', alfabeto: '01+', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es <code>x+y</code> con x e y en binario sin ceros a la izquierda. Deja x + y en binario. <code>101+11 → 1000</code>.',
    ejemplos: [['101+11', '1000'], ['0+0', '0'], ['1+1', '10']],
    casos: () => parejas(15, (x, y) => `${x.toString(2)}+${y.toString(2)}`), esperado: (w) => { const [x, y] = w.split('+'); return (parseInt(x, 2) + parseInt(y, 2)).toString(2); },
    pistas: ['Ya sabes sumar 1 y restar 1 en binario.', 'Mientras y no sea 0: resta 1 a y y suma 1 a x. Al restar 1 a un y que es todo ceros, te encuentras el + sin haber visto un 1: ahí y valía 0.'],
    idea: 'Bucle: resta 1 a y (de derecha a izquierda, los 0 se vuelven 1 hasta un 1 que se vuelve 0) y suma 1 a x. Si al restar se llega al + sin encontrar un 1, y valía 0: se borra el + y todo lo que hay a su derecha.',
    referencia: m(`
      inicial: S
      finales: qf
      S, 0 -> S, 0, D
      S, 1 -> S, 1, D
      S, + -> S, +, D
      S, _ -> T, _, I
      T, 0 -> T, 1, I
      T, 1 -> U, 0, I
      T, + -> Z, _, D
      U, 0 -> U, 0, I
      U, 1 -> U, 1, I
      U, + -> V, +, I
      V, 1 -> V, 0, I
      V, 0 -> W, 1, P
      V, _ -> W, 1, P
      W, 0 -> W, 0, D
      W, 1 -> W, 1, D
      W, + -> W, +, D
      W, _ -> T, _, I
      Z, 0 -> Z, _, D
      Z, 1 -> Z, _, D
      Z, _ -> qf, _, P`),
  },
  {
    id: 'copiar', nivel: 3, tipo: 'calcular', titulo: 'Copiar', alfabeto: 'ab',
    enunciado: 'Sobre {a, b}, deja la cadena, un <code>#</code> y una copia. <code>abb → abb#abb</code>.',
    ejemplos: [['abb', 'abb#abb'], ['', '#']],
    casos: () => todas('ab', 6), esperado: (w) => `${w}#${w}`,
    pistas: ['Copia símbolo a símbolo, recordando cada uno con el estado.', 'Marca el que estás copiando (a → X, b → Y) para saber por dónde vas; al final vuelve a ponerlos como estaban.'],
    idea: 'Escribe # al final. Luego, con cada símbolo de la izquierda: márcalo (X o Y), corre al final, escribe el mismo símbolo y vuelve hasta la última marca. Al llegar al #, recorre hacia la izquierda deshaciendo las marcas.',
    referencia: m(`
      inicial: S
      finales: qf
      S, a -> S, a, D
      S, b -> S, b, D
      S, _ -> R, #, I
      R, a -> R, a, I
      R, b -> R, b, I
      R, _ -> Q, _, D
      Q, a -> Ca, X, D
      Q, b -> Cb, Y, D
      Q, # -> F, #, I
      Ca, a -> Ca, a, D
      Ca, b -> Ca, b, D
      Ca, # -> Ca, #, D
      Ca, _ -> B, a, I
      Cb, a -> Cb, a, D
      Cb, b -> Cb, b, D
      Cb, # -> Cb, #, D
      Cb, _ -> B, b, I
      B, a -> B, a, I
      B, b -> B, b, I
      B, # -> B, #, I
      B, X -> Q, X, D
      B, Y -> Q, Y, D
      B, _ -> Q, _, D
      F, X -> F, a, I
      F, Y -> F, b, I
      F, _ -> qf, _, P`),
  },
  {
    id: 'invertir', nivel: 3, tipo: 'calcular', titulo: 'Invertir', alfabeto: 'ab',
    enunciado: 'Sobre {a, b}, deja la cadena al revés. <code>aab → baa</code>.',
    ejemplos: [['aab', 'baa'], ['ab', 'ba']],
    casos: () => todas('ab', 7), esperado: (w) => [...w].reverse().join(''),
    pistas: ['Construye el resultado aparte, a la derecha de una marca #.', 'Toma siempre el último símbolo que aún no has usado y llévalo al final del resultado.'],
    idea: 'Escribe # al final. Repite: busca hacia la izquierda el último símbolo sin marcar, márcalo y añádelo al final de la cinta. Cuando no quedan, borra la parte marcada y el #.',
    referencia: m(`
      inicial: S
      finales: qf
      S, a -> S, a, D
      S, b -> S, b, D
      S, _ -> R, #, I
      R, X -> R, X, I
      R, Y -> R, Y, I
      R, a -> Ca, X, D
      R, b -> Cb, Y, D
      R, _ -> F, _, D
      Ca, X -> Ca, X, D
      Ca, Y -> Ca, Y, D
      Ca, a -> Ca, a, D
      Ca, b -> Ca, b, D
      Ca, # -> Ca, #, D
      Ca, _ -> B, a, I
      Cb, X -> Cb, X, D
      Cb, Y -> Cb, Y, D
      Cb, a -> Cb, a, D
      Cb, b -> Cb, b, D
      Cb, # -> Cb, #, D
      Cb, _ -> B, b, I
      B, a -> B, a, I
      B, b -> B, b, I
      B, # -> R, #, I
      F, X -> F, _, D
      F, Y -> F, _, D
      F, # -> qf, _, P`),
  },
  {
    id: 'mult-unario', nivel: 3, tipo: 'calcular', titulo: 'Multiplicar en unario', alfabeto: '1*', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es <code>a*b</code> en unario (pueden ser vacíos). Deja a·b en unario. <code>11*111 → 111111</code>.',
    ejemplos: [['11*111', '111111'], ['*111', '']],
    casos: () => parejas(6, (x, y) => `${unario(x)}*${unario(y)}`), esperado: (w) => { const [x, y] = w.split('*'); return unario(x.length * y.length); },
    pistas: ['a·b es copiar b una vez por cada 1 de a.', 'Dos bucles anidados: por cada 1 de a (márcalo), copia b al final (marcando sus unos y desmarcándolos después). Escribe el producto tras un =.'],
    idea: 'Escribe = al final. Por cada 1 de a: márcalo X y, por cada 1 de b, márcalo Y y añade un 1 al final; luego desmarca las Y. Cuando a no tiene unos, borra todo salvo lo que hay tras el =.',
    referencia: m(`
      inicial: S
      finales: qf
      S, 1 -> S, 1, D
      S, * -> S, *, D
      S, _ -> R, =, I
      R, 1 -> R, 1, I
      R, * -> R, *, I
      R, = -> R, =, I
      R, _ -> A, _, D
      A, X -> A, X, D
      A, 1 -> B, X, D
      A, * -> P, _, I
      B, 1 -> B, 1, D
      B, * -> C, *, D
      C, Y -> C, Y, D
      C, 1 -> Dd, Y, D
      C, = -> E, =, I
      Dd, 1 -> Dd, 1, D
      Dd, = -> Dd, =, D
      Dd, _ -> G, 1, I
      G, 1 -> G, 1, I
      G, = -> G, =, I
      G, Y -> C, Y, D
      E, Y -> E, 1, I
      E, * -> H, *, I
      H, 1 -> H, 1, I
      H, X -> A, X, D
      P, X -> P, _, I
      P, _ -> Q, _, D
      Q, _ -> Q, _, D
      Q, 1 -> Q, _, D
      Q, = -> qf, _, P`),
  },
  {
    id: 'bin-a-unario', nivel: 3, tipo: 'calcular', titulo: 'Binario a unario', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario sin ceros a la izquierda. Déjalo en unario. <code>101 → 11111</code>; <code>0 → </code>vacía.',
    ejemplos: [['101', '11111'], ['0', '']],
    casos: () => numeros(0, 40, 2), esperado: (w) => unario(parseInt(w, 2)),
    pistas: ['Resta 1 al número binario y añade un 1 en unario, una y otra vez.', 'Pon un # entre el binario y el resultado. Al restar 1 a un binario que vale 0 llegas al borde sin encontrar un 1: ahí termina.'],
    idea: 'Escribe # al final. Bucle: resta 1 al binario (de derecha a izquierda) y añade un 1 tras el #. Cuando restar llega al borde izquierdo, el binario valía 0: bórralo junto con el #.',
    referencia: m(`
      inicial: S
      finales: qf
      S, 0 -> S, 0, D
      S, 1 -> S, 1, D
      S, _ -> T, #, I
      T, 0 -> T, 1, I
      T, 1 -> U, 0, D
      T, _ -> Z, _, D
      U, 0 -> U, 0, D
      U, 1 -> U, 1, D
      U, # -> U, #, D
      U, _ -> V, 1, I
      V, 1 -> V, 1, I
      V, # -> T, #, I
      Z, 1 -> Z, _, D
      Z, # -> qf, _, P`),
  },
];
