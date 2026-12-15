// Retos de nivel 4: algoritmos con varias fases y bucles anidados. Tres máquinas escritas a mano y tres fabricadas
// por programa con las piezas de piezas.js.
import { todas, numeros, parejas, unario } from './casos.js';
import { Constructor, deUnario, barrer, dosOperandos, multiplicarUnario } from './piezas.js';

const m = (txt) => txt.trim().split('\n').map((l) => l.trim()).join('\n');

/** Multiplicar en binario: a unario, producto en unario, de vuelta a binario. */
function multBinario() {
  const C = new Constructor(['0', '1', '*']);
  dosOperandos(C, 'p', { base: 2, op: '*', salida: 'm0' });
  multiplicarUnario(C, 'm', { salida: 'ci' });
  deUnario(C, 'c', { base: 2, ancla: '=', cuenta: ['u'], salta: ['z'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

/** Unario a binario: un = a la izquierda como ancla y se cuentan los 1 con un contador binario. */
function unarioBinario() {
  const C = new Constructor(['0', '1']);
  C.r('s', '1', 's2', '1', 'I');
  C.r('s', '_', 's2', '_', 'I');
  C.r('s2', '_', 'ci', '=', 'P');
  deUnario(C, 'c', { base: 2, ancla: '=', cuenta: ['1'], salta: ['z'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('s', 'qf');
}

/** Sumar en base 3: a unario y se cuentan en base 3 las unidades de los dos (saltando el &). */
function sumaBase3() {
  const C = new Constructor(['0', '1', '2', '+']);
  dosOperandos(C, 'p', { base: 3, op: '+', salida: 'ci' });
  deUnario(C, 'c', { base: 3, ancla: '|', cuenta: ['u'], salta: ['z', '&'], fin: ';', sep: ';', salida: 'fs' });
  barrer(C, 'f', { fin: 'qf' });
  return C.texto('p0', 'qf');
}

const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const mcd = (a, b) => (b ? mcd(b, a % b) : a);

export default [
  {
    id: 'ww', nivel: 4, tipo: 'reconocer', titulo: 'Una mitad repetida (ww)', alfabeto: 'ab',
    enunciado: 'Acepta las cadenas sobre {a, b} que son una mitad escrita dos veces, como <code>abab</code> o <code>abbabb</code>.',
    ejemplos: [['abab', true], ['abba', false], ['', true]],
    casos: () => todas('ab', 10), esperado: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2),
    pistas: ['Primero hay que encontrar la mitad: marca un símbolo por la izquierda y otro por la derecha, alternando.', 'Usa marcas distintas para cada mitad (a → A, b → B a la izquierda; a → X, b → Y a la derecha). Luego compara la primera mitad con la segunda, símbolo a símbolo.'],
    idea: 'Fase 1: marca alternando el primer símbolo sin marcar (A, B) y el último (X, Y); donde se encuentran está la mitad (si sobra uno, el largo es impar: rechaza). Fase 2: desde el principio, toma cada A/B (márcala Z), busca la primera X/Y de la segunda mitad y comprueba que es la misma letra (márcala W).',
    referencia: m(`
      inicial: M0
      finales: si
      M0, a -> M1, A, D
      M0, b -> M1, B, D
      M0, X -> Rr, X, I
      M0, Y -> Rr, Y, I
      M0, _ -> si, _, P
      M1, a -> M1, a, D
      M1, b -> M1, b, D
      M1, X -> M2, X, I
      M1, Y -> M2, Y, I
      M1, _ -> M2, _, I
      M2, a -> M3, X, I
      M2, b -> M3, Y, I
      M3, a -> M3, a, I
      M3, b -> M3, b, I
      M3, A -> M0, A, D
      M3, B -> M0, B, D
      Rr, A -> Rr, A, I
      Rr, B -> Rr, B, I
      Rr, _ -> K0, _, D
      K0, Z -> K0, Z, D
      K0, A -> Ka, Z, D
      K0, B -> Kb, Z, D
      K0, W -> si, W, P
      Ka, A -> Ka, A, D
      Ka, B -> Ka, B, D
      Ka, W -> Ka, W, D
      Ka, X -> Kv, W, I
      Kb, A -> Kb, A, D
      Kb, B -> Kb, B, D
      Kb, W -> Kb, W, D
      Kb, Y -> Kv, W, I
      Kv, W -> Kv, W, I
      Kv, A -> Kv, A, I
      Kv, B -> Kv, B, I
      Kv, Z -> K0, Z, D`),
  },
  {
    id: 'primo-unario', nivel: 4, tipo: 'reconocer', titulo: 'Primo en unario', alfabeto: '1', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es n en unario. Acepta si n es primo.',
    ejemplos: [['11111', true], ['1111', false], ['1', false]],
    casos: () => numeros(0, 28, 10).map((x) => unario(+x)), esperado: (w) => esPrimo(w.length),
    pistas: ['Prueba los divisores d = 2, 3, … uno tras otro. Escribe d en unario tras un #.', 'Para ver si d divide a n, tacha n en tramos de d. Si d llega a valer n sin haber dividido nunca, n es primo.'],
    idea: 'Escribe #11 (d = 2). Bucle: si d = n (se comparan tachando de dos en dos), acepta. Si no, tacha n en tramos de d: si se acaba justo al cerrar un tramo, d divide a n y rechaza; si se acaba a mitad de tramo, desmarca todo, añade un 1 a d y repite.',
    referencia: m(`
      inicial: I0
      finales: si
      I0, 1 -> I1, 1, D
      I1, 1 -> I2, 1, D
      I2, 1 -> I2, 1, D
      I2, _ -> I3, #, D
      I3, _ -> I4, 1, D
      I4, _ -> H, 1, I
      H, 1 -> H, 1, I
      H, x -> H, x, I
      H, # -> H, #, I
      H, y -> H, y, I
      H, _ -> E0, _, D
      E0, x -> E0, x, D
      E0, 1 -> E1, x, D
      E0, # -> E5, #, D
      E1, 1 -> E1, 1, D
      E1, x -> E1, x, D
      E1, # -> E2, #, D
      E2, y -> E2, y, D
      E2, 1 -> E3, y, I
      E2, _ -> U0, _, I
      E3, y -> E3, y, I
      E3, # -> E3, #, I
      E3, 1 -> E3, 1, I
      E3, x -> E3, x, I
      E3, _ -> E0, _, D
      E5, y -> E5, y, D
      E5, _ -> si, _, P
      U0, y -> U0, 1, I
      U0, 1 -> U0, 1, I
      U0, # -> U0, #, I
      U0, x -> U0, 1, I
      U0, _ -> V0, _, D
      V0, 1 -> V0, 1, D
      V0, x -> V0, x, D
      V0, # -> V1, #, D
      V1, y -> V1, y, D
      V1, 1 -> V2, y, I
      V1, _ -> V5, _, I
      V2, y -> V2, y, I
      V2, 1 -> V2, 1, I
      V2, # -> V3, #, I
      V3, 1 -> V3, 1, I
      V3, x -> V3, x, I
      V3, _ -> V4, _, D
      V4, x -> V4, x, D
      V4, 1 -> V0, x, D
      V4, # -> N1, #, D
      V5, y -> V5, 1, I
      V5, 1 -> V5, 1, I
      V5, # -> V6, #, I
      V6, x -> V6, x, I
      V6, 1 -> V7, 1, I
      V7, 1 -> V7, 1, I
      V7, x -> V7, x, I
      V7, _ -> V0, _, D
      N1, y -> N1, 1, D
      N1, 1 -> N1, 1, D
      N1, _ -> N2, 1, I
      N2, 1 -> N2, 1, I
      N2, # -> N2, #, I
      N2, x -> N2, 1, I
      N2, _ -> E0, _, D`),
  },
  {
    id: 'mult-bin', nivel: 4, tipo: 'calcular', titulo: 'Multiplicar en binario', alfabeto: '01*', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es <code>x*y</code> con x e y en binario sin ceros a la izquierda. Deja x·y en binario. <code>101*11 → 1111</code>.',
    ejemplos: [['101*11', '1111'], ['0*111', '0']],
    casos: () => parejas(11, (x, y) => `${x.toString(2)}*${y.toString(2)}`), esperado: (w) => { const [x, y] = w.split('*'); return (parseInt(x, 2) * parseInt(y, 2)).toString(2); },
    pistas: ['Puedes reutilizar lo que ya sabes: pasar a unario, multiplicar en unario y volver a binario.', 'Para volver a binario, cuenta las unidades con un contador binario al final de la cinta. Marca en vez de borrar: así la cinta nunca tiene huecos.'],
    idea: 'Pasa x y luego y a unario al final de la cinta (restándoles 1 y añadiendo una u cada vez). Multiplica en unario: por cada unidad de x copia las de y tras un =. Cuenta el producto con un contador binario al final y borra todo lo que hay a su izquierda.',
    referencia: multBinario(),
  },
  {
    id: 'unario-bin', nivel: 4, tipo: 'calcular', titulo: 'Unario a binario', alfabeto: '1', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es n en unario. Deja n en binario sin ceros a la izquierda (n = 0 da <code>0</code>). <code>11111 → 101</code>.',
    ejemplos: [['11111', '101'], ['', '0']],
    casos: () => numeros(0, 60, 10).map((x) => unario(+x)), esperado: (w) => w.length.toString(2),
    pistas: ['Ya sabes sumar 1 en binario: usa un contador.', 'Pon el contador al final de la cinta, tras un separador; por cada 1 de la entrada, táchalo y suma 1 al contador. Al final borra lo de la izquierda.'],
    idea: 'Escribe ;0 al final. Por cada 1 de la entrada (de izquierda a derecha), táchalo y suma 1 al contador. Cuando no quedan, borra todo hasta el ; incluido. Al desbordar (111 + 1), la primera cifra pasa a 1 y se añade un 0 al final.',
    referencia: unarioBinario(),
  },
  {
    id: 'suma-base3', nivel: 4, tipo: 'calcular', titulo: 'Sumar en base 3', alfabeto: '012+', etiquetas: ['aritmetica'], base: 3,
    enunciado: 'La entrada es <code>x+y</code> con x e y en base 3 sin ceros a la izquierda. Deja x + y en base 3. <code>212+21 → 1010</code>.',
    ejemplos: [['212+21', '1010'], ['0+2', '2']],
    casos: () => parejas(30, (x, y) => `${x.toString(3)}+${y.toString(3)}`), esperado: (w) => { const [x, y] = w.split('+'); return (parseInt(x, 3) + parseInt(y, 3)).toString(3); },
    pistas: ['Se puede sumar cifra a cifra con acarreo, como a mano, o reutilizar piezas: a unario y de vuelta.', 'En base 3, restar 1 convierte los 0 del final en 2; sumar 1 convierte los 2 del final en 0.'],
    idea: 'Pasa x e y a unario (restando 1 en base 3 y añadiendo una u cada vez). Luego cuenta todas las u con un contador en base 3 al final de la cinta y borra lo demás.',
    referencia: sumaBase3(),
  },
  {
    id: 'mcd-unario', nivel: 4, tipo: 'calcular', titulo: 'Máximo común divisor', alfabeto: '1#', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es <code>a#b</code> con a, b ≥ 1 en unario. Deja mcd(a, b) en unario. <code>1111#111111 → 11</code>.',
    ejemplos: [['1111#111111', '11'], ['111#11', '1']],
    casos: () => parejas(12, (x, y) => `${unario(x)}#${unario(y)}`, (x, y) => x >= 1 && y >= 1), esperado: (w) => { const [x, y] = w.split('#'); return unario(mcd(x.length, y.length)); },
    pistas: ['El algoritmo de Euclides por restas: mientras a ≠ b, resta el menor al mayor.', 'Tacha unidades de los dos a la vez: el que se queda con unidades vivas pierde las tachadas (se vuelven z); el otro las recupera.'],
    idea: 'Tacha (x) la primera unidad viva de a y la de b, una y otra vez. Si a se acaba y b no, b pierde las que tachó (z) y a las recupera; al revés igual. Si se acaban a la vez, a = b: ese es el mcd; se borra todo salvo las unidades de a.',
    referencia: m(`
      inicial: G0
      finales: qf
      G0, z -> G0, z, D
      G0, x -> G0, x, D
      G0, 1 -> G1, x, D
      G0, # -> GA, #, D
      G1, 1 -> G1, 1, D
      G1, z -> G1, z, D
      G1, x -> G1, x, D
      G1, # -> G2, #, D
      G2, z -> G2, z, D
      G2, x -> G2, x, D
      G2, 1 -> G3, x, I
      G2, _ -> GB, _, I
      G3, 1 -> G3, 1, I
      G3, z -> G3, z, I
      G3, x -> G3, x, I
      G3, # -> G3, #, I
      G3, _ -> G0, _, D
      GA, z -> GA, z, D
      GA, x -> GA, x, D
      GA, 1 -> KB, 1, I
      GA, _ -> FN, _, I
      KB, 1 -> KB, 1, I
      KB, z -> KB, z, I
      KB, x -> KB, z, I
      KB, # -> K2, #, I
      K2, x -> K2, 1, I
      K2, z -> K2, z, I
      K2, _ -> G0, _, D
      GB, 1 -> GB, 1, I
      GB, z -> GB, z, I
      GB, x -> GB, 1, I
      GB, # -> GC, #, I
      GC, 1 -> GC, 1, I
      GC, x -> GD, 1, I
      GD, x -> GD, z, I
      GD, z -> GD, z, I
      GD, _ -> G0, _, D
      FN, x -> FN, _, I
      FN, z -> FN, _, I
      FN, # -> FA, _, I
      FA, x -> FA, 1, I
      FA, z -> FA, _, I
      FA, _ -> qf, _, P`),
  },
];

