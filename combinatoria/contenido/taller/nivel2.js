// Retos de nivel 2: ir y volver por la cinta, marcar símbolos, acarreos.
import { todas, numeros, parejas, unario } from './casos.js';

const m = (txt) => txt.trim().split('\n').map((l) => l.trim()).join('\n');

/** Divisible entre 3 en decimal: tres estados de resto, una regla por cifra. */
function div3Decimal() {
  const lineas = ['inicial: r0', 'finales: si'];
  for (let r = 0; r < 3; r++) for (let d = 0; d <= 9; d++) lineas.push(`r${r}, ${d} -> r${(r + d) % 3}, ${d}, D`);
  lineas.push('r0, _ -> si, _, P');
  return lineas.join('\n');
}

/** Sumar 1 en decimal: la cifra d pasa a d + 1, y el 9 a 0 con acarreo. */
function sumar1Decimal() {
  const lineas = ['inicial: q0', 'finales: qf'];
  for (let d = 0; d <= 9; d++) lineas.push(`q0, ${d} -> q0, ${d}, D`);
  lineas.push('q0, _ -> q1, _, I');
  for (let d = 0; d <= 8; d++) lineas.push(`q1, ${d} -> qf, ${d + 1}, P`);
  lineas.push('q1, 9 -> q1, 0, I', 'q1, _ -> qf, 1, P');
  return lineas.join('\n');
}

const equilibrados = (w) => { let h = 0; for (const c of w) { h += c === '(' ? 1 : -1; if (h < 0) return false; } return h === 0; };

export default [
  {
    id: 'bin-div3', nivel: 2, tipo: 'reconocer', titulo: 'Binario divisible entre 3', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario sin ceros a la izquierda. Acepta si es múltiplo de 3.',
    ejemplos: [['110', true], ['111', false], ['0', true]],
    casos: () => numeros(0, 400, 2), esperado: (w) => parseInt(w, 2) % 3 === 0,
    pistas: ['Leyendo de izquierda a derecha, añadir una cifra c a un número x da 2x + c.', 'Basta recordar el resto de x entre 3: tres estados.'],
    idea: 'El estado es el resto r de lo leído; al leer c pasa a (2r + c) mod 3. Acepta si al final el resto es 0.',
    referencia: m(`
      inicial: r0
      finales: si
      r0, 0 -> r0, 0, D
      r0, 1 -> r1, 1, D
      r1, 0 -> r2, 0, D
      r1, 1 -> r0, 1, D
      r2, 0 -> r1, 0, D
      r2, 1 -> r2, 1, D
      r0, _ -> si, _, P`),
  },
  {
    id: 'dec-div3', nivel: 2, tipo: 'reconocer', titulo: 'Decimal divisible entre 3', alfabeto: '0123456789', etiquetas: ['aritmetica'], base: 10,
    enunciado: 'La entrada es un número en decimal sin ceros a la izquierda. Acepta si es múltiplo de 3.',
    ejemplos: [['123', true], ['100', false]],
    casos: () => numeros(0, 1200, 10), esperado: (w) => +w % 3 === 0,
    pistas: ['Recuerda el criterio de divisibilidad entre 3.', 'La suma de cifras módulo 3: tres estados y una regla por cifra.'],
    idea: 'El estado guarda la suma de cifras módulo 3: r leyendo d pasa a (r + d) mod 3. Acepta si termina en r0.',
    referencia: div3Decimal(),
  },
  {
    id: 'ceros-unos', nivel: 2, tipo: 'reconocer', titulo: '0ⁿ1ⁿ', alfabeto: '01',
    enunciado: 'Acepta las cadenas formadas por n ceros seguidos de n unos (n ≥ 0). Es la máquina de «tachar parejas» de la conferencia.',
    ejemplos: [['0011', true], ['010', false], ['', true]],
    casos: () => todas('01', 10), esperado: (w) => w.length % 2 === 0 && w === '0'.repeat(w.length / 2) + '1'.repeat(w.length / 2),
    pistas: ['Empareja cada 0 con un 1 tachándolos con símbolos nuevos.', 'Tacha el primer 0 (X), busca el primer 1 (Y), vuelve y repite. Al final no puede quedar nada sin tachar.'],
    idea: 'Tacha un 0 con X, corre a la derecha hasta el primer 1 y táchalo con Y, vuelve hasta la X y repite. Cuando ya no hay 0, comprueba que solo quedan Y.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, 0 -> q1, X, D
      q0, Y -> q3, Y, D
      q0, _ -> si, _, P
      q1, 0 -> q1, 0, D
      q1, Y -> q1, Y, D
      q1, 1 -> q2, Y, I
      q2, Y -> q2, Y, I
      q2, 0 -> q2, 0, I
      q2, X -> q0, X, D
      q3, Y -> q3, Y, D
      q3, _ -> si, _, P`),
  },
  {
    id: 'parentesis', nivel: 2, tipo: 'reconocer', titulo: 'Paréntesis equilibrados', alfabeto: '()',
    enunciado: 'Acepta las cadenas de paréntesis bien equilibradas, como <code>(()())</code>.',
    ejemplos: [['(()())', true], ['())(', false], ['', true]],
    casos: () => todas('()', 10), esperado: equilibrados,
    pistas: ['Cada ) se empareja con el ( abierto más cercano a su izquierda.', 'Busca el primer ), táchalo, vuelve al ( más cercano y táchalo. Al final no puede quedar ningún (.'],
    idea: 'Corre a la derecha hasta un ); táchalo (X) y vuelve a la izquierda hasta el primer ( sin tachar; táchalo y sigue. Si un ) no encuentra su (, rechaza. Al llegar al final, comprueba que no queda ningún (.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, ( -> q0, (, D
      q0, X -> q0, X, D
      q0, ) -> q1, X, I
      q0, _ -> q3, _, I
      q1, X -> q1, X, I
      q1, ( -> q0, X, D
      q3, X -> q3, X, I
      q3, _ -> si, _, P`),
  },
  {
    id: 'unario-mayor-igual', nivel: 2, tipo: 'reconocer', titulo: 'Comparar en unario', alfabeto: '1#', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es <code>a#b</code> con a y b en unario (pueden ser vacíos). Acepta si a ≥ b.',
    ejemplos: [['111#11', true], ['1#11', false], ['#', true]],
    casos: () => parejas(7, (x, y) => `${unario(x)}#${unario(y)}`), esperado: (w) => w.indexOf('#') >= w.length - w.indexOf('#') - 1,
    pistas: ['Ve tachando un 1 de cada lado a la vez.', '¿Qué lado se queda antes sin unos?'],
    idea: 'Tacha un 1 de a, cruza el # y tacha un 1 de b; vuelve al principio. Si b se acaba primero (o a la vez), a ≥ b; si a se acaba y en b queda un 1, rechaza.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, X -> q0, X, D
      q0, 1 -> q1, X, D
      q0, # -> q4, #, D
      q1, 1 -> q1, 1, D
      q1, # -> q2, #, D
      q2, X -> q2, X, D
      q2, 1 -> q3, X, I
      q2, _ -> si, _, P
      q3, X -> q3, X, I
      q3, 1 -> q3, 1, I
      q3, # -> q3, #, I
      q3, _ -> q0, _, D
      q4, X -> q4, X, D
      q4, _ -> si, _, P`),
  },
  {
    id: 'sumar1-bin', nivel: 2, tipo: 'calcular', titulo: 'Sumar 1 en binario', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario sin ceros a la izquierda. Deja ese número más 1. <code>1011 → 1100</code>.',
    ejemplos: [['1011', '1100'], ['111', '1000'], ['0', '1']],
    casos: () => numeros(0, 300, 2), esperado: (w) => (parseInt(w, 2) + 1).toString(2),
    pistas: ['Se suma por la derecha, como a mano.', 'Los 1 del final se vuelven 0 (acarreo) hasta encontrar un 0, que se vuelve 1. ¿Y si no hay ningún 0?'],
    idea: 'Corre al final; de derecha a izquierda cambia cada 1 por 0 hasta encontrar un 0 (lo cambia por 1) o un blanco (escribe un 1 nuevo).',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 0 -> q0, 0, D
      q0, 1 -> q0, 1, D
      q0, _ -> q1, _, I
      q1, 1 -> q1, 0, I
      q1, 0 -> qf, 1, P
      q1, _ -> qf, 1, P`),
  },
  {
    id: 'restar1-bin', nivel: 2, tipo: 'calcular', titulo: 'Restar 1 en binario', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario mayor que 0, sin ceros a la izquierda. Deja ese número menos 1, también sin ceros a la izquierda. <code>1000 → 111</code>, <code>1 → 0</code>.',
    ejemplos: [['1000', '111'], ['110', '101'], ['1', '0']],
    casos: () => numeros(1, 300, 2), esperado: (w) => (parseInt(w, 2) - 1).toString(2),
    pistas: ['Es el acarreo al revés: los 0 del final se vuelven 1 hasta encontrar un 1.', 'Puede quedar un 0 a la izquierda (1000 → 0111). Bórralo, salvo que el resultado sea el propio 0.'],
    idea: 'Corre al final; de derecha a izquierda cambia 0 por 1 hasta encontrar un 1 (lo cambia por 0). Luego va al principio: si la primera cifra es 0 y hay más cifras detrás, la borra.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 0 -> q0, 0, D
      q0, 1 -> q0, 1, D
      q0, _ -> q1, _, I
      q1, 0 -> q1, 1, I
      q1, 1 -> q2, 0, I
      q2, 0 -> q2, 0, I
      q2, 1 -> q2, 1, I
      q2, _ -> q3, _, D
      q3, 1 -> qf, 1, P
      q3, 0 -> q4, _, D
      q4, _ -> qf, 0, P
      q4, 0 -> qf, 0, P
      q4, 1 -> qf, 1, P`),
  },
  {
    id: 'sumar1-dec', nivel: 2, tipo: 'calcular', titulo: 'Sumar 1 en decimal', alfabeto: '0123456789', etiquetas: ['aritmetica'], base: 10,
    enunciado: 'La entrada es un número en decimal sin ceros a la izquierda. Deja ese número más 1. <code>199 → 200</code>.',
    ejemplos: [['199', '200'], ['9', '10'], ['41', '42']],
    casos: () => numeros(0, 1200, 10), esperado: (w) => String(+w + 1),
    pistas: ['Como en binario, pero con diez cifras: el 9 es el que se lleva una.', 'Una regla por cifra: d se vuelve d + 1 y termina; 9 se vuelve 0 y sigue a la izquierda.'],
    idea: 'Corre al final y, de derecha a izquierda, cambia 9 por 0 y sigue; la primera cifra d distinta de 9 se vuelve d + 1. Si se acaban las cifras, escribe un 1.',
    referencia: sumar1Decimal(),
  },
  {
    id: 'duplicar-unario', nivel: 2, tipo: 'calcular', titulo: 'Duplicar en unario', alfabeto: '1', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es n en unario. Deja 2n en unario. <code>111 → 111111</code>.',
    ejemplos: [['111', '111111'], ['', '']],
    casos: () => numeros(0, 25, 10).map((x) => unario(+x)), esperado: (w) => w + w,
    pistas: ['Por cada 1 de la entrada hay que añadir otro al final.', 'Marca el 1 que estás copiando (X) y los que añades (Y) para no confundirlos; al final vuelve todo a 1.'],
    idea: 'Cambia el primer 1 por X, corre al final y escribe Y; vuelve hasta la X y sigue con el siguiente 1. Cuando no quedan 1, convierte las X y las Y en 1.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 1 -> q1, X, D
      q0, Y -> q3, 1, D
      q0, _ -> qf, _, P
      q1, 1 -> q1, 1, D
      q1, Y -> q1, Y, D
      q1, _ -> q2, Y, I
      q2, 1 -> q2, 1, I
      q2, Y -> q2, Y, I
      q2, X -> q0, X, D
      q3, Y -> q3, 1, D
      q3, _ -> q4, _, I
      q4, 1 -> q4, 1, I
      q4, X -> q4, 1, I
      q4, _ -> qf, _, P`),
  },
  {
    id: 'contar-a', nivel: 2, tipo: 'calcular', titulo: 'Contar las a', alfabeto: 'ab', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'Sobre {a, b}, deja en la cinta el número de <code>a</code> en unario. <code>abbab → 11</code>.',
    ejemplos: [['abbab', '11'], ['bbb', '']],
    casos: () => todas('ab', 8), esperado: (w) => '1'.repeat([...w].filter((c) => c === 'a').length),
    pistas: ['El resultado no puede tener huecos: escríbelo aparte, después de la entrada.', 'Pon una marca # al final; luego borra la entrada de izquierda a derecha y, por cada a, añade un 1 tras la marca.'],
    idea: 'Escribe # al final. Desde el principio, borra cada símbolo; si era a, corre al final y añade un 1. Al encontrar el #, bórralo: solo quedan los unos.',
    referencia: m(`
      inicial: s0
      finales: qf
      s0, a -> s0, a, D
      s0, b -> s0, b, D
      s0, _ -> s1, #, I
      s1, a -> s1, a, I
      s1, b -> s1, b, I
      s1, _ -> q0, _, D
      q0, a -> q1, _, D
      q0, b -> q0, _, D
      q0, # -> qf, _, P
      q1, a -> q1, a, D
      q1, b -> q1, b, D
      q1, # -> q1, #, D
      q1, 1 -> q1, 1, D
      q1, _ -> q2, 1, I
      q2, a -> q2, a, I
      q2, b -> q2, b, I
      q2, # -> q2, #, I
      q2, 1 -> q2, 1, I
      q2, _ -> q0, _, D`),
  },
  {
    id: 'restar-unario', nivel: 2, tipo: 'calcular', titulo: 'Restar en unario', alfabeto: '1-', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es <code>a-b</code> en unario con a ≥ b. Deja a − b en unario. <code>11111-11 → 111</code>.',
    ejemplos: [['11111-11', '111'], ['11-11', '']],
    casos: () => parejas(8, (x, y) => `${unario(x)}-${unario(y)}`, (x, y) => x >= y), esperado: (w) => unario(w.indexOf('-') - (w.length - w.indexOf('-') - 1)),
    pistas: ['Tacha un 1 de b y otro de a, a la vez, hasta que b se acabe.', 'Tacha los de a empezando por los más cercanos al −: así los que sobran quedan juntos. Al final borra todo lo tachado.'],
    idea: 'Tacha el primer 1 de b (X) y el 1 de a más cercano al − (X); repite. Cuando b no tiene unos, borra de derecha a izquierda todo lo tachado y el −: quedan los unos de a que sobraron, seguidos.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 1 -> q0, 1, D
      q0, X -> q0, X, D
      q0, - -> q1, -, D
      q1, X -> q1, X, D
      q1, 1 -> q2, X, I
      q1, _ -> q5, _, I
      q2, X -> q2, X, I
      q2, - -> q3, -, I
      q3, X -> q3, X, I
      q3, 1 -> q4, X, D
      q4, X -> q4, X, D
      q4, - -> q1, -, D
      q5, X -> q5, _, I
      q5, - -> q5, _, I
      q5, 1 -> qf, 1, P
      q5, _ -> qf, _, P`),
  },
];
