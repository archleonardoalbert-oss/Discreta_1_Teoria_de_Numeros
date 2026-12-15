// Retos de nivel 1: una pasada por la cinta, unos pocos estados.
import { todas, numeros, parejas, unario } from './casos.js';

const m = (txt) => txt.trim().split('\n').map((l) => l.trim()).join('\n');

export default [
  {
    id: 'termina-a', nivel: 1, tipo: 'reconocer', titulo: 'Termina en a', alfabeto: 'ab',
    enunciado: 'Acepta las cadenas sobre {a, b} que terminan en <code>a</code>. Es la primera máquina de la conferencia.',
    ejemplos: [['abba', true], ['ab', false], ['', false]],
    casos: () => todas('ab', 8), esperado: (w) => w.endsWith('a'),
    pistas: ['Primero hay que llegar al final de la cadena. ¿Cómo sabe la máquina que ya llegó?', 'Al ver el blanco, vuelve una casilla atrás y mira qué hay.'],
    idea: 'Avanza a la derecha sin tocar nada hasta el primer blanco; retrocede una casilla y, si lee a, pasa a un estado final.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, a -> q0, a, D
      q0, b -> q0, b, D
      q0, _ -> q1, _, I
      q1, a -> qf, a, P`),
  },
  {
    id: 'mismo-extremo', nivel: 1, tipo: 'reconocer', titulo: 'Empieza y termina igual', alfabeto: 'ab',
    enunciado: 'Acepta las cadenas no vacías sobre {a, b} cuyo primer y último símbolo coinciden.',
    ejemplos: [['abba', true], ['a', true], ['ab', false], ['', false]],
    casos: () => todas('ab', 8), esperado: (w) => w.length > 0 && w[0] === w.at(-1),
    pistas: ['La máquina tiene que recordar el primer símbolo. Las máquinas recuerdan con sus estados.', 'Usa un estado distinto para «empezó por a» y para «empezó por b».'],
    idea: 'Según el primer símbolo pasa a «empezó por a» o «empezó por b»; corre hasta el blanco, retrocede una casilla y compara.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, a -> pa, a, D
      q0, b -> pb, b, D
      pa, a -> pa, a, D
      pa, b -> pa, b, D
      pa, _ -> ua, _, I
      ua, a -> si, a, P
      pb, a -> pb, a, D
      pb, b -> pb, b, D
      pb, _ -> ub, _, I
      ub, b -> si, b, P`),
  },
  {
    id: 'contiene-aba', nivel: 1, tipo: 'reconocer', titulo: 'Contiene «aba»', alfabeto: 'ab',
    enunciado: 'Acepta las cadenas sobre {a, b} que contienen <code>aba</code> seguidas.',
    ejemplos: [['bbabab', true], ['aabb', false]],
    casos: () => todas('ab', 8), esperado: (w) => w.includes('aba'),
    pistas: ['Basta una pasada de izquierda a derecha recordando cuánto del patrón llevas visto.', 'Tres estados de memoria: nada, «a», «ab». Ojo con lo que pasa al leer una a después de «ab».'],
    idea: 'Es un autómata: n (nada), a (vi una a), ab (vi «ab»). Leer a en «ab» acepta; leer b en «ab» vuelve a «nada»; leer a en «a» se queda en «a».',
    referencia: m(`
      inicial: n
      finales: si
      n, a -> va, a, D
      n, b -> n, b, D
      va, a -> va, a, D
      va, b -> vab, b, D
      vab, a -> si, a, P
      vab, b -> n, b, D`),
  },
  {
    id: 'par-unos', nivel: 1, tipo: 'reconocer', titulo: 'Número par de unos', alfabeto: '01',
    enunciado: 'Acepta las cadenas sobre {0, 1} con un número par de unos (cero unos también es par).',
    ejemplos: [['1001', true], ['10', false], ['', true]],
    casos: () => todas('01', 9), esperado: (w) => [...w].filter((c) => c === '1').length % 2 === 0,
    pistas: ['Solo importa si llevas un número par o impar de unos.', 'Dos estados que se intercambian cada vez que leen un 1.'],
    idea: 'Estados «par» e «impar»: cada 1 cambia de uno a otro, los 0 no cambian nada. Al llegar al blanco en «par», acepta.',
    referencia: m(`
      inicial: par
      finales: si
      par, 0 -> par, 0, D
      par, 1 -> imp, 1, D
      imp, 0 -> imp, 0, D
      imp, 1 -> par, 1, D
      par, _ -> si, _, P`),
  },
  {
    id: 'largo-3', nivel: 1, tipo: 'reconocer', titulo: 'Largo múltiplo de 3', alfabeto: 'a',
    enunciado: 'Acepta las cadenas de <code>a</code> cuyo largo es múltiplo de 3 (la vacía incluida).',
    ejemplos: [['aaa', true], ['aaaa', false], ['', true]],
    casos: () => todas('a', 20), esperado: (w) => w.length % 3 === 0,
    pistas: ['Cuenta módulo 3 con los estados.', 'Tres estados en círculo: 0, 1, 2.'],
    idea: 'Tres estados r0 → r1 → r2 → r0 que avanzan con cada a; en r0, al ver el blanco, acepta.',
    referencia: m(`
      inicial: r0
      finales: si
      r0, a -> r1, a, D
      r1, a -> r2, a, D
      r2, a -> r0, a, D
      r0, _ -> si, _, P`),
  },
  {
    id: 'bin-par', nivel: 1, tipo: 'reconocer', titulo: 'Binario par', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario, sin ceros a la izquierda (el cero es <code>0</code>). Acepta si es par.',
    ejemplos: [['110', true], ['111', false], ['0', true]],
    casos: () => numeros(0, 300, 2), esperado: (w) => parseInt(w, 2) % 2 === 0,
    pistas: ['En base 2, ¿qué cifra decide si un número es par?', 'La última: ve al final, retrocede y mírala.'],
    idea: 'Un número binario es par si termina en 0: llega al blanco, vuelve una casilla y acepta si hay un 0.',
    referencia: m(`
      inicial: q0
      finales: si
      q0, 0 -> q0, 0, D
      q0, 1 -> q0, 1, D
      q0, _ -> q1, _, I
      q1, 0 -> si, 0, P`),
  },
  {
    id: 'unario-par', nivel: 1, tipo: 'reconocer', titulo: 'Par en unario', alfabeto: '1', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es un número n en unario (n unos; el cero es la cadena vacía). Acepta si n es par.',
    ejemplos: [['1111', true], ['111', false], ['', true]],
    casos: () => numeros(0, 40, 10).map((x) => unario(+x)), esperado: (w) => w.length % 2 === 0,
    pistas: ['En unario, el número es el largo de la cadena.', 'Dos estados que se alternan.'],
    idea: 'Alterna entre «par» e «impar» con cada 1; en «par», al ver el blanco, acepta.',
    referencia: m(`
      inicial: par
      finales: si
      par, 1 -> imp, 1, D
      imp, 1 -> par, 1, D
      par, _ -> si, _, P`),
  },
  {
    id: 'complemento', nivel: 1, tipo: 'calcular', titulo: 'Complemento', alfabeto: '01',
    enunciado: 'Cambia cada 0 por 1 y cada 1 por 0. Ejemplo: <code>0110 → 1001</code>.',
    ejemplos: [['0110', '1001'], ['111', '000'], ['', '']],
    casos: () => todas('01', 8), esperado: (w) => [...w].map((c) => (c === '0' ? '1' : '0')).join(''),
    pistas: ['Una sola pasada a la derecha escribiendo sobre cada símbolo.', 'Al llegar al blanco, para en un estado final.'],
    idea: 'Un estado que lee 0 y escribe 1, lee 1 y escribe 0, siempre a la derecha; con el blanco pasa al final.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 0 -> q0, 1, D
      q0, 1 -> q0, 0, D
      q0, _ -> qf, _, P`),
  },
  {
    id: 'a-por-b', nivel: 1, tipo: 'calcular', titulo: 'Cambiar a por b', alfabeto: 'abc',
    enunciado: 'Sobre {a, b, c}, cambia cada <code>a</code> por <code>b</code> y deja lo demás igual. <code>acab → bcbb</code>.',
    ejemplos: [['acab', 'bcbb'], ['cc', 'cc']],
    casos: () => todas('abc', 6), esperado: (w) => w.replaceAll('a', 'b'),
    pistas: ['Un solo estado basta para recorrer.', 'Las b y las c se reescriben tal cual.'],
    idea: 'Recorre a la derecha escribiendo b sobre cada a y el mismo símbolo sobre b y c; con el blanco, termina.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, a -> q0, b, D
      q0, b -> q0, b, D
      q0, c -> q0, c, D
      q0, _ -> qf, _, P`),
  },
  {
    id: 'sumar1-unario', nivel: 1, tipo: 'calcular', titulo: 'Sumar 1 en unario', alfabeto: '1', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es n en unario (n unos). Deja n + 1 en unario. <code>111 → 1111</code>; la vacía da <code>1</code>.',
    ejemplos: [['111', '1111'], ['', '1']],
    casos: () => numeros(0, 30, 10).map((x) => unario(+x)), esperado: (w) => w + '1',
    pistas: ['Sumar 1 en unario es añadir un 1.', 'Al final de la cadena hay un blanco: escribe ahí.'],
    idea: 'Avanza sobre los unos y escribe un 1 en el primer blanco.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 1 -> q0, 1, D
      q0, _ -> qf, 1, P`),
  },
  {
    id: 'restar1-unario', nivel: 1, tipo: 'calcular', titulo: 'Restar 1 en unario', alfabeto: '1', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es n en unario. Deja n − 1 (y 0 si n = 0). <code>111 → 11</code>, <code>1 → </code>vacía.',
    ejemplos: [['111', '11'], ['1', ''], ['', '']],
    casos: () => numeros(0, 30, 10).map((x) => unario(+x)), esperado: (w) => w.slice(1),
    pistas: ['Restar 1 es borrar un 1. ¿Cuál es fácil de borrar sin dejar un hueco?', 'El último: ve al final, retrocede y bórralo.'],
    idea: 'Llega al blanco, retrocede y borra el último 1. Si la cadena era vacía, al retroceder también hay blanco: termina sin hacer nada.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 1 -> q0, 1, D
      q0, _ -> q1, _, I
      q1, 1 -> qf, _, P
      q1, _ -> qf, _, P`),
  },
  {
    id: 'sumar-unario', nivel: 1, tipo: 'calcular', titulo: 'Sumar en unario', alfabeto: '1+', etiquetas: ['aritmetica'], base: 1,
    enunciado: 'La entrada es <code>a+b</code> con a y b en unario (pueden ser vacíos). Deja a + b en unario. <code>11+111 → 11111</code>.',
    ejemplos: [['11+111', '11111'], ['+1', '1'], ['+', '']],
    casos: () => parejas(8, (x, y) => `${unario(x)}+${unario(y)}`), esperado: (w) => w.replace('+', ''),
    pistas: ['¿Y si el + se convirtiera en un 1? ¿Cuántos unos sobrarían?', 'Sobra exactamente uno: bórralo al final.'],
    idea: 'Escribe 1 sobre el +, corre hasta el blanco, retrocede y borra el último 1.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 1 -> q0, 1, D
      q0, + -> q1, 1, D
      q1, 1 -> q1, 1, D
      q1, _ -> q2, _, I
      q2, 1 -> qf, _, P`),
  },
  {
    id: 'paridad', nivel: 1, tipo: 'calcular', titulo: 'Bit de paridad', alfabeto: '01',
    enunciado: 'Sobre {0, 1}, deja en la cinta solo <code>1</code> si hay un número impar de unos, o <code>0</code> si es par. <code>1011 → 1</code>.',
    ejemplos: [['1011', '1'], ['11', '0'], ['', '0']],
    casos: () => todas('01', 8), esperado: (w) => String([...w].filter((c) => c === '1').length % 2),
    pistas: ['La entrada tiene que desaparecer: bórrala mientras la lees.', 'Lleva la paridad en el estado y escribe el resultado al final.'],
    idea: 'Estados «par» e «impar» que borran cada símbolo al pasar; en el blanco final escriben 0 o 1.',
    referencia: m(`
      inicial: par
      finales: qf
      par, 0 -> par, _, D
      par, 1 -> imp, _, D
      imp, 0 -> imp, _, D
      imp, 1 -> par, _, D
      par, _ -> qf, 0, P
      imp, _ -> qf, 1, P`),
  },
  {
    id: 'por2-bin', nivel: 1, tipo: 'calcular', titulo: 'Multiplicar por 2 en binario', alfabeto: '01', etiquetas: ['aritmetica'], base: 2,
    enunciado: 'La entrada es un número en binario sin ceros a la izquierda. Deja el doble. <code>101 → 1010</code>; <code>0 → 0</code>.',
    ejemplos: [['101', '1010'], ['0', '0']],
    casos: () => numeros(0, 200, 2), esperado: (w) => (parseInt(w, 2) * 2).toString(2),
    pistas: ['Multiplicar por la base es añadir un 0 al final.', 'Cuidado con el cero: el doble de 0 es 0, no 00.'],
    idea: 'Si empieza por 0, el número es 0 y no se toca. Si empieza por 1, corre al final y escribe un 0.',
    referencia: m(`
      inicial: q0
      finales: qf
      q0, 0 -> qf, 0, P
      q0, 1 -> q1, 1, D
      q1, 0 -> q1, 0, D
      q1, 1 -> q1, 1, D
      q1, _ -> qf, 0, P`),
  },
];
